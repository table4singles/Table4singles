// Vídeo para RESTAURANTES: solo la app, en el móvil, desde el registro (vertical 1080x1920, con locución).
// Uso: node scripts/demo-video/restaurantes.cjs
const fs = require('fs')
const path = require('path')
const { WEB, start, finish } = require('./lib.cjs')

const env = Object.fromEntries(fs.readFileSync(path.join(__dirname, '../../.env.demo'), 'utf8').split('\n').filter(l => l.includes('=')).map(l => [l.split('=')[0], l.split('=').slice(1).join('=')]))

// Sesión de un usuario de la demo (para entrar ya dentro, sin enseñar la web)
async function sessionFor(email) {
  const r = await fetch(env.VITE_SUPABASE_URL + '/auth/v1/token?grant_type=password', {
    method: 'POST', headers: { apikey: env.VITE_SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: 'Demo1234!' }),
  })
  return r.json()
}

;(async () => {
  const rec = await start({ name: 'restaurantes' })
  const { page, ctx } = rec
  const stamp = Date.now().toString().slice(-6)
  const scene = async (speech, actions, title) => {
    rec.say(speech)
    if (title) await rec.caption(title)
    if (actions) await actions()
    await rec.sync()
    await rec.hideCaption()
  }
  const nav = name => rec.click(page.getByRole('button', { name: new RegExp('^' + name + '$') }).or(page.getByRole('link', { name: new RegExp('^' + name + '$') })), { pause: 1800 })
  try {
    await rec.card('Table4Singles', 'Para restaurantes', 2600)

    // 1) Registro
    await rec.goto(WEB, true)
    await scene('Si tienes un restaurante, empezar es igual de sencillo. Te registras como restaurante con tu correo y una contraseña.',
      async () => {
        await rec.click(page.getByRole('button', { name: /Registro/ }).first(), { pause: 900 })
        await rec.click(page.getByRole('button', { name: /Restaurante/ }).first(), { pause: 600 })
        await rec.type(page.getByPlaceholder('Tu nombre'), 'Casa Olivar', 75)
        await rec.type(page.getByPlaceholder('tu@email.com'), `casa.olivar.${stamp}@table4singles.test`, 35)
        await rec.type(page.locator('input[type=password]'), 'Demo1234!', 55)
        await rec.wait(300)
        await rec.click(page.getByRole('button', { name: 'Únete a Table4Singles' }), { pause: 1200 })
        await rec.cloak(false); await rec.wait(2000)
      }, 'Alta de restaurante')

    // 2) Asistente
    await scene('Después le cuentas a la app cómo es tu restaurante: el tipo de cocina, dónde está y cómo contactar contigo. Con esos datos, los comensales de tu ciudad podrán encontrarte.',
      async () => {
        await page.locator('select').first().selectOption({ label: 'Mediterránea' }); await rec.wait(700)
        await rec.type(page.locator('textarea').first(), 'Cocina mediterránea de mercado, con mesa larga para compartir.', 26)
        await rec.click(page.getByRole('button', { name: /Siguiente/ }).last())
        await rec.type(page.getByPlaceholder('Calle Mayor 12, local 1'), 'Calle del Pez 14', 45)
        await rec.type(page.getByPlaceholder('Madrid'), 'Madrid', 70)
        await rec.click(page.getByRole('button', { name: /Siguiente/ }).last())
        await rec.wait(700)
        await rec.click(page.getByRole('button', { name: /Siguiente/ }).last())
        await rec.wait(700)
        await rec.click(page.getByRole('button', { name: /Activar|Continuar|Empezar/ }).last(), { pause: 3200 })
      }, 'Cuéntanos cómo es tu restaurante')

    // 3) Suscripción
    await scene('Hay un único plan: diez euros al mes, sin permanencia y sin comisiones por cada mesa que publiques. Incluye todo: la agenda, las reservas, las valoraciones y las cenas especiales.',
      async () => { await rec.wait(5500); await rec.click(page.getByRole('button', { name: /Suscribirse/ }), { pause: 3500 }) }, 'Un solo plan: 10 € al mes')

    // 4) Publicar mesa con invitado especial
    await scene('Publicar una mesa lleva un minuto: eliges el día, la hora y las plazas. Y si quieres, añades un invitado especial, como un chef o un sumiller, y pones tú el precio.',
      async () => {
        await nav('Mis mesas')
        await rec.click(page.getByRole('button', { name: /Nueva mesa|Crear/ }).first(), { pause: 1500 })
        await rec.click(page.locator('input[type=time]').first(), { pause: 250 })
        await page.locator('input[type=time]').first().fill('21:00'); await rec.wait(600)
        await rec.click(page.getByText('Añadir invitado especial').first(), { pause: 800 })
        await rec.type(page.getByPlaceholder('Ej. Chef María López'), 'Chef Marina Valdés', 55)
        await rec.click(page.locator('input[type=number]').last(), { pause: 200 })
        await page.locator('input[type=number]').last().fill('45'); await rec.wait(700)
      }, 'Mesa con invitado especial')
    await scene('Nosotros cobramos al comensal, y te pagamos tu importe cuando la cena se ha celebrado.',
      async () => { await rec.click(page.getByRole('button', { name: /Crear mesa/ }), { pause: 3000 }) }, '¡Mesa publicada!')

    // 5) Un restaurante en marcha (entra ya dentro, sin enseñar la web)
    rec.say('Así se ve un restaurante con la app en marcha.')
    await rec.card('Un restaurante en marcha', 'Bistró Luna Nueva · Madrid', 2800)
    const s = await sessionFor('restaurante.demo@table4singles.test')
    await ctx.addInitScript(([k, v]) => { try { localStorage.setItem(k, v) } catch { /* nada */ } }, ['sb-pvfbzlgurpuknnmixabx-auth-token', JSON.stringify(s)])
    await rec.goto(WEB)
    await rec.sync()
    await scene('En el panel ves de un vistazo cuántas mesas tienes, cuántos comensales han pasado, tu valoración media y lo que te corresponde cobrar de las cenas especiales.',
      async () => { await rec.wait(2500); await rec.scrollBy(380, 3500); await rec.wait(1200); await rec.scrollTo(0, 1500) }, 'Tu panel')
    await scene('En la agenda ves quién viene cada día, en tiempo real, antes de que llegue.',
      async () => { await nav('Agenda') }, 'Agenda en tiempo real')
    await scene('En Mis mesas controlas cada mesa con sus plazas libres. Puedes pausarlas o cancelarlas cuando quieras, y si cancelas, devolvemos el dinero a los comensales automáticamente.',
      async () => { await nav('Mis mesas'); await rec.scrollBy(380, 3200) }, 'Todas tus mesas')
    await scene('Y en Reseñas lees lo que opinan tus comensales y puedes responderles.',
      async () => { await nav('Reseñas') }, 'Valoraciones de tus comensales')

    // 6) Cierre
    await rec.say('Table4Singles: llena tus mesas, sin gastar en publicidad.')
    await rec.card('Table4Singles', 'Llena tus mesas', 3200)
    await rec.sync()
  } finally {
    await finish(rec, 'video_restaurantes').catch(e => console.error('finish', e.message))
  }
})().catch(e => { console.error('ERROR', e.message); process.exit(1) })
