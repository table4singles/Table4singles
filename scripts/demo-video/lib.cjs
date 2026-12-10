// Utilidades para grabar los vídeos de demostración con Playwright (cursor visible, subtítulos, escritura lenta).
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')
const crypto = require('crypto')
const { chromium } = require('playwright')

const WEB = 'https://table4singles-demo.vercel.app'
const OUT = path.join(__dirname, '../../demo-assets/videos')
const AUDIO = path.join(__dirname, '../../demo-assets/audio')
const VOICE = process.env.DEMO_VOICE || 'Mónica'      // voz de mujer de España (macOS)
const RATE = process.env.DEMO_RATE || '168'           // palabras por minuto: pausada y serena

// Genera (y cachea) la locución de un texto; devuelve { file, dur }
function tts(text) {
  fs.mkdirSync(AUDIO, { recursive: true })
  const h = crypto.createHash('sha1').update(VOICE + RATE + text).digest('hex').slice(0, 14)
  const aiff = path.join(AUDIO, h + '.aiff'), wav = path.join(AUDIO, h + '.wav')
  if (!fs.existsSync(wav)) {
    execFileSync('say', ['-v', VOICE, '-r', RATE, '-o', aiff, text])
    // suavizado: paso alto/bajo para quitar aspereza y normalizar el volumen
    execFileSync('ffmpeg', ['-y', '-i', aiff, '-af', 'highpass=f=90,lowpass=f=7800,loudnorm=I=-18:TP=-2', '-ar', '44100', '-ac', '1', wav], { stdio: 'ignore' })
    fs.rmSync(aiff, { force: true })
  }
  const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).toString())
  return { file: wav, dur }
}

const OVERLAY_CSS = `
#__cur{position:fixed;z-index:2147483647;width:26px;height:26px;pointer-events:none;left:0;top:0;transform:translate(-4px,-2px);transition:transform .02s}
#__cur svg{filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))}
#__cur.click::after{content:"";position:absolute;left:-14px;top:-12px;width:44px;height:44px;border-radius:50%;background:rgba(212,175,55,.45);animation:__p .45s ease-out}
@keyframes __p{from{transform:scale(.3);opacity:1}to{transform:scale(1.3);opacity:0}}
#__cap{position:fixed;z-index:2147483646;left:50%;bottom:7%;transform:translateX(-50%);max-width:82%;padding:14px 30px;border-radius:16px;
  background:rgba(8,12,12,.82);color:#fff;font:600 var(--capsize,30px)/1.3 Inter,system-ui,sans-serif;text-align:center;letter-spacing:.01em;
  border:1px solid rgba(212,175,55,.5);box-shadow:0 10px 40px rgba(0,0,0,.4);opacity:0;transition:opacity .35s;pointer-events:none}
#__cap.on{opacity:1}
`
const OVERLAY_JS = `(() => {
  if (window.__ovl) return; window.__ovl = true
  const add = () => {
    if (document.getElementById('__cur')) return
    const st = document.createElement('style'); st.textContent = ${JSON.stringify(OVERLAY_CSS)}; document.head.appendChild(st)
    const c = document.createElement('div'); c.id = '__cur'
    c.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l15 9-6.5 1.5L9 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>'
    document.body.appendChild(c)
    const cap = document.createElement('div'); cap.id = '__cap'; document.body.appendChild(cap)
    document.addEventListener('mousemove', e => { c.style.transform = 'translate(' + (e.clientX - 4) + 'px,' + (e.clientY - 2) + 'px)' }, true)
    document.addEventListener('mousedown', () => { c.classList.remove('click'); void c.offsetWidth; c.classList.add('click') }, true)
  }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add)
  new MutationObserver(add).observe(document.documentElement, { childList: true })
})()`

async function start({ name, width, height, scale = 1, mobile = false }) {
  fs.mkdirSync(OUT, { recursive: true })
  const tmp = path.join(OUT, '_tmp_' + name)
  fs.rmSync(tmp, { recursive: true, force: true })
  const browser = await chromium.launch()
  const vw = Math.round(width / scale), vh = Math.round(height / scale)
  const ctx = await browser.newContext({
    viewport: { width: vw, height: vh }, deviceScaleFactor: scale, locale: 'es-ES', isMobile: mobile, hasTouch: mobile,
    recordVideo: { dir: tmp, size: { width, height } },
  })
  await ctx.addInitScript(OVERLAY_JS)
  const page = await ctx.newPage()
  page.setDefaultTimeout(20000)
  const state = { t0: Date.now(), clips: [], speechEnd: 0 }
  const api = makeApi(page, { vw, vh, mobile }, state)
  return { browser, ctx, page, tmp, name, state, ...api }
}

function makeApi(page, { vw, vh, mobile }, state) {
  let mx = vw / 2, my = vh / 2
  // Si el equipo se suspende, la grabación sale rota: se aborta en vez de producir un vídeo de 10 minutos
  const wait = async ms => { const t = Date.now(); await page.waitForTimeout(ms); const el = Date.now() - t; if (el > ms + 12000) throw new Error('SUSPENSIÓN DETECTADA: el equipo estuvo parado ' + Math.round(el / 1000) + ' s. Conecta el Mac a la corriente y no cierres la tapa.') }
  async function caption(text, ms = 3200) {
    await page.evaluate(([t, size]) => { const c = document.getElementById('__cap'); if (!c) return; c.style.setProperty('--capsize', size); c.textContent = t; c.classList.add('on') }, [text, mobile ? '27px' : '30px'])
    if (ms) { await wait(ms); await page.evaluate(() => document.getElementById('__cap')?.classList.remove('on')); await wait(350) }
  }
  // Locución: empieza ya (no bloquea); sync() espera a que acabe la frase en curso
  function say(text, gap = 0.45) {
    const { file, dur } = tts(text)
    const start = Math.max(Date.now(), state.speechEnd)
    state.clips.push({ file, at: (start - state.t0) / 1000 })
    state.speechEnd = start + (dur + gap) * 1000
  }
  async function sync() { const d = state.speechEnd - Date.now(); if (d > 0) await wait(d) }
  async function hideCaption() { await page.evaluate(() => document.getElementById('__cap')?.classList.remove('on')); await wait(300) }
  async function moveTo(x, y, steps = 28) {
    const sx = mx, sy = my
    for (let i = 1; i <= steps; i++) { const t = i / steps, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; await page.mouse.move(sx + (x - sx) * e, sy + (y - sy) * e) }
    mx = x; my = y
  }
  async function click(locator, { pause = 500, scroll = true } = {}) {
    const el = locator.first()
    if (scroll) await el.scrollIntoViewIfNeeded().catch(() => {})
    await wait(250)
    const box = await el.boundingBox()
    if (!box) throw new Error('sin caja para clic')
    await moveTo(box.x + box.width / 2, box.y + box.height / 2)
    await wait(180)
    await page.mouse.down(); await page.mouse.up()
    await wait(pause)
  }
  async function type(locator, text, delay = 70) {
    await click(locator, { pause: 150 })
    await locator.first().pressSequentially(text, { delay })
    await wait(300)
  }
  async function scrollTo(y, ms = 1800) {
    await page.evaluate(([target, dur]) => new Promise(res => {
      const start = window.scrollY, d = target - start, t0 = performance.now()
      const step = now => { const t = Math.min(1, (now - t0) / dur), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; window.scrollTo(0, start + d * e); t < 1 ? requestAnimationFrame(step) : res() }
      requestAnimationFrame(step)
    }), [y, ms])
    await wait(250)
  }
  async function scrollToEl(locator, ms = 2200, offset = 90) {
    const y = await locator.first().evaluate((el, off) => el.getBoundingClientRect().top + window.scrollY - off, offset)
    await scrollTo(Math.max(0, y), ms)
  }
  async function scrollBy(dy, ms = 1800) { const y = await page.evaluate(() => window.scrollY); await scrollTo(y + dy, ms) }
  async function goto(url) { await page.goto(url, { waitUntil: 'networkidle' }); await wait(900) }
  return { wait, caption, hideCaption, say, sync, moveTo, click, type, scrollTo, scrollToEl, scrollBy, goto }
}

async function finish(rec, finalName) {
  const video = rec.page.video()
  await rec.ctx.close()
  const src = await video.path()
  await rec.browser.close()
  const mp4 = path.join(OUT, finalName + '.mp4')
  const clips = rec.state.clips
  const OFFSET = parseFloat(process.env.DEMO_SYNC_OFFSET || '0.6')   // el vídeo empieza algo antes que el reloj de la grabación
  if (clips.length) {
    const inputs = ['-i', src]; clips.forEach(c => inputs.push('-i', c.file))
    const delays = clips.map((c, i) => `[${i + 1}:a]adelay=${Math.round((c.at + OFFSET) * 1000)}|${Math.round((c.at + OFFSET) * 1000)}[a${i}]`).join(';')
    const mix = clips.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${clips.length}:normalize=0:dropout_transition=0,volume=1.6[aud]`
    execFileSync('ffmpeg', ['-y', ...inputs, '-filter_complex', delays + ';' + mix, '-map', '0:v', '-map', '[aud]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4], { stdio: 'ignore' })
  } else {
    execFileSync('ffmpeg', ['-y', '-i', src, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4], { stdio: 'ignore' })
  }
  fs.rmSync(rec.tmp, { recursive: true, force: true })
  const MAXS = 215   // tope: 3 min 35 s
  const dur0 = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).toString())
  if (dur0 > MAXS) console.error('AVISO: el vídeo dura ' + Math.round(dur0) + ' s, más de 3 min 35 s')
  const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).toString().trim()
  console.log('VÍDEO', mp4, Math.round(parseFloat(dur)) + ' s')
  return mp4
}

async function login(rec, email, password = 'Demo1234!') {
  const { page } = rec
  await rec.click(page.getByRole('button', { name: /^Entrar$/ }))
  await rec.type(page.getByPlaceholder('tu@email.com'), email, 55)
  await rec.type(page.locator('input[type=password]'), password, 55)
  await rec.click(page.locator('form button[type=submit]'))
  await rec.wait(3500)
}

module.exports = { WEB, OUT, tts, start, finish, login }
