// Utilidades para grabar los vídeos de demostración de la APP (móvil, formato vertical 1080x1920) con Playwright:
// captura nítida a pantalla completa (CDP), cursor táctil visible, subtítulos discretos, tarjetas de marca y locución neuronal.
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { execFileSync } = require('child_process')
const { chromium } = require('playwright')

const WEB = 'https://table4singles-demo.vercel.app'
const OUT = path.join(__dirname, '../../demo-assets/videos')
const AUDIO = path.join(__dirname, '../../demo-assets/audio2')
const VOICE = process.env.DEMO_VOICE || 'es-ES-XimenaNeural'   // voz neuronal de mujer de España (alternativa: es-ES-ElviraNeural)
const RATE = process.env.DEMO_RATE || '-4%'                    // ligeramente pausada, natural

// Locución: genera (y cachea) la voz de un texto; devuelve { file, dur }
function tts(text) {
  fs.mkdirSync(AUDIO, { recursive: true })
  const h = crypto.createHash('sha1').update(VOICE + RATE + text).digest('hex').slice(0, 14)
  const mp3 = path.join(AUDIO, h + '.mp3'), wav = path.join(AUDIO, h + '.wav')
  if (!fs.existsSync(wav)) {
    let ok = false
    for (let i = 0; i < 3 && !ok; i++) {
      try { execFileSync('python3', ['-m', 'edge_tts', '--voice', VOICE, '--rate=' + RATE, '--text', text, '--write-media', mp3], { stdio: 'ignore' }); ok = true } catch { /* reintento */ }
    }
    if (!ok) throw new Error('No se pudo generar la voz (¿sin internet?)')
    execFileSync('ffmpeg', ['-y', '-i', mp3, '-af', 'highpass=f=70,loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-ac', '1', wav], { stdio: 'ignore' })
    fs.rmSync(mp3, { force: true })
  }
  const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).toString())
  return { file: wav, dur }
}

const OVERLAY_CSS = `
html{scroll-behavior:auto!important}
#__cur{position:fixed;z-index:2147483647;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;pointer-events:none;left:0;top:0;
  background:rgba(255,255,255,.28);border:2px solid rgba(255,255,255,.85);box-shadow:0 2px 10px rgba(0,0,0,.35)}
#__cur.click{animation:__p .5s ease-out}
@keyframes __p{0%{box-shadow:0 0 0 0 rgba(212,175,55,.7)}100%{box-shadow:0 0 0 34px rgba(212,175,55,0)}}
#__cap{position:fixed;z-index:2147483646;left:50%;bottom:92px;transform:translateX(-50%);max-width:88%;padding:10px 20px;border-radius:14px;
  background:rgba(10,14,14,.78);color:#fff;font:600 17px/1.3 Inter,system-ui,sans-serif;text-align:center;border:1px solid rgba(212,175,55,.45);
  opacity:0;transition:opacity .35s;pointer-events:none}
#__cap.on{opacity:1}
`
const OVERLAY_JS = `(() => {
  try { document.documentElement.style.background = '#07100f' } catch (e) {}
  if (window.__ovl) return; window.__ovl = true
  const add = () => {
    if (!document.body || document.getElementById('__cur')) return
    const st = document.createElement('style'); st.textContent = ${JSON.stringify(OVERLAY_CSS)}; document.head.appendChild(st)
    const c = document.createElement('div'); c.id = '__cur'; c.style.display = 'none'; document.body.appendChild(c)
    const cap = document.createElement('div'); cap.id = '__cap'; document.body.appendChild(cap)
    document.addEventListener('mousemove', e => { c.style.display = 'block'; c.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)' }, true)
    document.addEventListener('mousedown', () => { c.classList.remove('click'); void c.offsetWidth; c.classList.add('click') }, true)
  }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add)
  new MutationObserver(add).observe(document.documentElement, { childList: true })
})()`

// Vídeo vertical de la app: viewport 540x960 a 2x => 1080x1920 nítidos
async function start({ name, width = 1080, height = 1920, scale = 2 }) {
  fs.mkdirSync(OUT, { recursive: true })
  const tmp = path.join(OUT, '_tmp_' + name)
  fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true })
  const browser = await chromium.launch()
  const vw = Math.round(width / scale), vh = Math.round(height / scale)
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: scale, locale: 'es-ES', isMobile: true, hasTouch: true })
  await ctx.addInitScript(OVERLAY_JS)
  const page = await ctx.newPage()
  page.setDefaultTimeout(20000)
  // Captura de pantalla a resolución completa
  const cdp = await ctx.newCDPSession(page)
  const frames = []
  cdp.on('Page.screencastFrame', async ev => {
    const i = frames.length
    fs.writeFileSync(path.join(tmp, `f${String(i).padStart(6, '0')}.jpg`), Buffer.from(ev.data, 'base64'))
    frames.push(ev.metadata.timestamp)
    cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId }).catch(() => {})
  })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 86, maxWidth: width, maxHeight: height, everyNthFrame: 1 })
  await page.setContent('<html><body style="margin:0;background:#07100f"></body></html>')
  const state = { clips: [], speechEnd: 0, frames }
  const api = makeApi(page, { vw, vh }, state)
  return { browser, ctx, page, cdp, tmp, name, state, width, height, ...api }
}

function makeApi(page, { vw, vh }, state) {
  let mx = vw / 2, my = vh * 0.7
  // Si el equipo se suspende, la grabación sale rota: se aborta
  const wait = async ms => { const t = Date.now(); await page.waitForTimeout(ms); const el = Date.now() - t; if (el > ms + 12000) throw new Error('SUSPENSIÓN DETECTADA: el equipo estuvo parado ' + Math.round(el / 1000) + ' s. Conecta el Mac a la corriente y no cierres la tapa.') }
  async function caption(text, ms = 0) {
    await page.evaluate(t => { const c = document.getElementById('__cap'); if (!c) return; c.textContent = t; c.classList.add('on') }, text).catch(() => {})
    if (ms) { await wait(ms); await hideCaption() }
  }
  async function hideCaption() { await page.evaluate(() => document.getElementById('__cap')?.classList.remove('on')).catch(() => {}); await wait(250) }
  // Locución: empieza ya (no bloquea); sync() espera a que acabe la frase en curso
  function say(text, gap = 0.35) {
    const { file, dur } = tts(text)
    const start = Math.max(Date.now(), state.speechEnd)
    state.clips.push({ file, at: start })
    state.speechEnd = start + (dur + gap) * 1000
  }
  async function sync() { const d = state.speechEnd - Date.now(); if (d > 0) await wait(d) }
  async function moveTo(x, y, steps = 24) {
    const sx = mx, sy = my
    for (let i = 1; i <= steps; i++) { const t = i / steps, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; await page.mouse.move(sx + (x - sx) * e, sy + (y - sy) * e) }
    mx = x; my = y
  }
  async function click(locator, { pause = 450, scroll = true } = {}) {
    const el = locator.first()
    if (scroll) await el.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })).catch(() => {})   // centrado: así no queda bajo el menú inferior
    // esperar a que la posición se estabilice antes de calcular dónde pulsar
    let box = null
    for (let i = 0; i < 25; i++) {
      const b = await el.boundingBox()
      if (!b) { await wait(80); continue }
      if (box && Math.abs(b.y - box.y) < 0.5 && Math.abs(b.x - box.x) < 0.5) { box = b; break }
      box = b; await wait(90)
    }
    if (!box) throw new Error('sin caja para clic')
    await moveTo(box.x + box.width / 2, box.y + box.height / 2)
    await wait(140)
    await page.mouse.down(); await page.mouse.up()
    await wait(pause)
  }
  async function type(locator, text, delay = 60) {
    await click(locator, { pause: 120 })
    await locator.first().pressSequentially(text, { delay })
    await wait(250)
  }
  async function scrollTo(y, ms = 1800) {
    await page.evaluate(([target, dur]) => new Promise(res => {
      const start = window.scrollY, d = target - start, t0 = performance.now()
      const step = now => { const t = Math.min(1, (now - t0) / dur), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; window.scrollTo(0, start + d * e); t < 1 ? requestAnimationFrame(step) : res() }
      requestAnimationFrame(step)
    }), [y, ms])
    await wait(200)
  }
  async function scrollBy(dy, ms = 1800) { const y = await page.evaluate(() => window.scrollY); await scrollTo(y + dy, ms) }
  async function scrollToEl(locator, ms = 2000, offset = 90) {
    const y = await locator.first().evaluate((el, off) => el.getBoundingClientRect().top + window.scrollY - off, offset)
    await scrollTo(Math.max(0, y), ms)
  }
  async function goto(url, covered = false) {
    if (covered) {   // la tapa se pone nada más cargar el documento, antes de que se pinte la web
      await page.goto(url, { waitUntil: 'commit' })
      await page.waitForFunction(() => !!document.body, null, { timeout: 15000 })
      await cloak(true)
      await page.waitForLoadState('networkidle'); await wait(500)
      await cloak(true)
    } else { await page.goto(url, { waitUntil: 'networkidle' }); await wait(700) }
  }
  // Tapa la web de fondo (el modal queda por encima): así solo se ve la app
  async function cloak(on) {
    await page.evaluate(on => {
      document.getElementById('__cloak')?.remove()
      if (!on) return
      const d = document.createElement('div'); d.id = '__cloak'
      d.style.cssText = 'position:fixed;inset:0;z-index:45;background:radial-gradient(circle at 30% 20%,#14423f 0%,#07100f 62%)'
      document.body.appendChild(d)
    }, on).catch(() => {})
  }
  // Tarjeta de marca a pantalla completa (inicio y cierre)
  async function card(title, subtitle, ms) {
    await page.setContent(`<html><body style="margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;
      background:radial-gradient(circle at 30% 20%,#14423f 0%,#07100f 60%);font-family:'Playfair Display',Georgia,serif;color:#fff;padding:0 40px">
      <img src="${WEB}/icons/icon-192x192.png" style="width:120px;height:120px;border-radius:28px;box-shadow:0 12px 40px rgba(0,0,0,.5)">
      <div style="font-size:42px;font-weight:700;line-height:1.15">${title}</div>
      <div style="font:500 19px Inter,system-ui,sans-serif;color:#d4af37;letter-spacing:.04em">${subtitle}</div></body></html>`)
    await wait(ms)
  }
  return { wait, caption, hideCaption, say, sync, moveTo, click, type, scrollTo, scrollToEl, scrollBy, goto, card, cloak }
}

async function finish(rec, finalName) {
  await rec.cdp.send('Page.stopScreencast').catch(() => {})
  await rec.ctx.close(); await rec.browser.close()
  const { frames, clips } = rec.state
  if (!frames.length) throw new Error('sin fotogramas')
  const t0 = frames[0] * 1000
  // Lista de fotogramas con su duración real
  const list = []
  frames.forEach((t, i) => {
    const dur = i + 1 < frames.length ? Math.max(0.001, frames[i + 1] - t) : 1.2
    list.push(`file 'f${String(i).padStart(6, '0')}.jpg'`, `duration ${dur.toFixed(4)}`)
  })
  list.push(`file 'f${String(frames.length - 1).padStart(6, '0')}.jpg'`)
  fs.writeFileSync(path.join(rec.tmp, 'list.txt'), list.join('\n'))
  const mp4 = path.join(OUT, finalName + '.mp4')
  const vfilter = `fps=30,scale=${rec.width}:${rec.height}:flags=lanczos,format=yuv420p`
  const base = ['-y', '-f', 'concat', '-safe', '0', '-i', path.join(rec.tmp, 'list.txt')]
  if (clips.length) {
    const inputs = [...base]; clips.forEach(c => inputs.push('-i', c.file))
    const delays = clips.map((c, i) => { const ms = Math.max(0, Math.round(c.at - t0)); return `[${i + 1}:a]adelay=${ms}|${ms}[a${i}]` }).join(';')
    const mix = clips.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${clips.length}:normalize=0:dropout_transition=0,volume=1.5[aud]`
    execFileSync('ffmpeg', [...inputs, '-filter_complex', `[0:v]${vfilter}[v];${delays};${mix}`, '-map', '[v]', '-map', '[aud]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4], { stdio: 'ignore' })
  } else {
    execFileSync('ffmpeg', [...base, '-vf', vfilter, '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-movflags', '+faststart', mp4], { stdio: 'ignore' })
  }
  fs.rmSync(rec.tmp, { recursive: true, force: true })
  const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).toString())
  if (dur > 210) console.error('AVISO: el vídeo dura ' + Math.round(dur) + ' s (tope 3 min 30 s)')
  console.log('VÍDEO', mp4, Math.round(dur) + ' s')
  return mp4
}

async function login(rec, email, password = 'Demo1234!') {
  const { page } = rec
  await rec.click(page.getByRole('button', { name: /^Entrar$/ }))
  await rec.type(page.getByPlaceholder('tu@email.com'), email, 45)
  await rec.type(page.locator('input[type=password]'), password, 45)
  await rec.click(page.locator('form button[type=submit]'))
  await rec.wait(3500)
}

module.exports = { WEB, OUT, tts, start, finish, login }
