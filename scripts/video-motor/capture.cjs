// Capturas reales de la app DEMO (móvil) para los vídeos. Uso: NODE_PATH=... node capture.cjs
const fs = require('fs'), path = require('path')
const { chromium } = require('playwright')
const ROOT = path.join(__dirname, '../..')
const env = Object.fromEntries(fs.readFileSync(path.join(ROOT, '.env.demo'), 'utf8').split('\n').filter(l => l.includes('=')).map(l => [l.split('=')[0], l.split('=').slice(1).join('=')]))
const LANG = process.argv[2] || 'es'
const T = { es: { reg: 'Registro', rest: /Restaurante/, name: 'Tu nombre', mail: 'tu@email.com', res: '(Mis )?[Rr]eservas', agenda: 'Agenda', tables: 'Mis mesas', reviews: 'Reseñas', create: /Nueva mesa|Crear/, guest: 'Añadir invitado especial', gname: 'Ej. Chef María López' },
  en: { reg: 'Sign up', rest: /Restaurant/, name: 'Your name', mail: 'you@email.com', res: '(My )?[Rr]eservations', agenda: 'Agenda', tables: 'My tables', reviews: 'Reviews', create: /New table|Create/, guest: 'Add a special guest', gname: 'E.g. Chef Maria Lopez' },
  de: { reg: 'Registrieren', rest: /Restaurant/, name: 'Dein Name', mail: 'du@email.com', res: '(Meine )?Reservierungen', agenda: 'Agenda', tables: 'Meine Tische', reviews: 'Bewertungen', create: /Neuer Tisch|Tisch erstellen/, guest: 'Besonderen Gast hinzufügen', gname: 'z. B. Koch' } }[LANG]
const WEB = 'https://table4singles-demo.vercel.app', OUT = path.join(ROOT, LANG === 'es' ? 'demo-assets/shots' : 'demo-assets/shots_' + LANG)
fs.mkdirSync(OUT, { recursive: true }); fs.copyFileSync(path.join(ROOT, 'demo-assets/shots/logo.png'), path.join(OUT, 'logo.png'))
const KEY = 'sb-pvfbzlgurpuknnmixabx-auth-token'
const session = async email => (await fetch(env.VITE_SUPABASE_URL + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: env.VITE_SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: 'Demo1234!' }) })).json()
;(async () => {
  const br = await chromium.launch()
  const mk = async email => {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'es-ES' })
    if (email) { const s = await session(email); await ctx.addInitScript(([k, v]) => { try { localStorage.setItem(k, v) } catch {} }, [KEY, JSON.stringify(s)]) }
    await ctx.addInitScript(l => { try { localStorage.setItem('t4s-lang', l) } catch {} }, LANG)
    const p = await ctx.newPage(); await p.goto(WEB, { waitUntil: 'networkidle' }); await p.waitForTimeout(2500); return { ctx, p }
  }
  const shot = async (p, name) => { console.log('paso', name); await p.waitForTimeout(900); await p.screenshot({ path: path.join(OUT, name + '.png') }); console.log('ok', name) }
  const nav = (p, n) => p.getByRole('button', { name: new RegExp('^' + n + '$') }).or(p.getByRole('link', { name: new RegExp('^' + n + '$') })).first().click().then(() => p.waitForTimeout(1800))
  // público (sin sesión): registro
  { const { ctx, p } = await mk(null)
    await p.getByRole('button', { name: T.reg }).first().evaluate(e => e.click()); await p.waitForTimeout(700)
    await shot(p, 'p_registro_vacio')
    await p.getByPlaceholder(T.name).fill('Marcos'); await p.getByPlaceholder(T.mail).fill('marcos@ejemplo.test'); await p.locator('input[type=password]').fill('Demo1234!')
    await shot(p, 'p_registro'); await p.getByRole('button', { name: T.rest }).first().click().catch(() => {}); await shot(p, 'r_registro')
    await ctx.close() }
  // comensal
  { const { ctx, p } = await mk('ana.demo@table4singles.test')
    await shot(p, 'p_explorar')
    await p.evaluate(() => window.scrollBy(0, 560)); await shot(p, 'p_explorar2')
    await p.evaluate(() => window.scrollTo(0, 0))
    await p.getByText(/Trattoria Fiorella|Olivia Fusión/).first().click().catch(() => {}); await p.waitForTimeout(1800); await shot(p, 'p_detalle')
    await p.evaluate(() => window.scrollBy(0, 600)); await shot(p, 'p_detalle2')
    await nav(p, T.res).catch(() => {}); await shot(p, 'p_reservas')
    await ctx.close() }
  // restaurante
  { const { ctx, p } = await mk('restaurante.demo@table4singles.test')
    await shot(p, 'r_panel'); await p.evaluate(() => window.scrollBy(0, 480)); await shot(p, 'r_panel2'); await p.evaluate(() => window.scrollTo(0, 0))
    await nav(p, T.agenda).catch(() => {}); await shot(p, 'r_agenda')
    await nav(p, T.tables).catch(() => {}); await shot(p, 'r_mesas')
    await p.getByRole('button', { name: T.create }).first().click().catch(() => {}); await p.waitForTimeout(1500)
    await p.getByText(T.guest).first().click().catch(() => {}); await p.waitForTimeout(500)
    await p.getByPlaceholder(T.gname).fill('Chef Marina Valdés').catch(() => {}); await shot(p, 'r_nueva_mesa')
    await p.evaluate(() => window.scrollBy(0, 500)); await shot(p, 'r_nueva_mesa2')
    await nav(p, T.reviews).catch(() => {}); await shot(p, 'r_resenas')
    await ctx.close() }
  await br.close()
})().catch(e => { console.error('ERROR', e.message); process.exit(1) })
