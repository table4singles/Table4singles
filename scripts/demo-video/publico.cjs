// Vídeo para el PÚBLICO GENERAL: solo la app, en el móvil, desde el registro (vertical 1080x1920, con locución).
// Uso: node scripts/demo-video/publico.cjs
const fs = require('fs')
const path = require('path')
const { WEB, start, finish } = require('./lib.cjs')

const AVATAR = path.join(__dirname, '../../demo-assets/avatar_marcos.png')

// PNG de la foto de perfil (una de las ilustraciones de la demo)
async function makeAvatar(browser) {
  if (fs.existsSync(AVATAR)) return
  const svgUrl = 'https://pvfbzlgurpuknnmixabx.supabase.co/storage/v1/object/public/restaurant-photos/demo/avatars/diner-12.svg'
  const svg = await (await fetch(svgUrl)).text()
  const p = await browser.newPage({ viewport: { width: 600, height: 600 } })
  await p.setContent(`<body style="margin:0">${svg.replace('<svg ', '<svg width="600" height="600" ')}</body>`)
  await p.screenshot({ path: AVATAR }); await p.close()
}

;(async () => {
  const rec = await start({ name: 'publico' })
  const { page } = rec
  const stamp = Date.now().toString().slice(-6)
  const scene = async (speech, actions, title) => {
    rec.say(speech)
    if (title) await rec.caption(title)
    if (actions) await actions()
    await rec.sync()
    await rec.hideCaption()
  }
  try {
    await makeAvatar(rec.browser)
    // 0) Tarjeta de entrada
    await rec.card('Table4Singles', 'Cena rica. Gente nueva.', 2600)

    // 1) Registro
    await rec.goto(WEB, true)
    await scene('Empezar es muy fácil. Te registras con tu nombre, tu correo y una contraseña, y en unos segundos ya estás dentro.',
      async () => {
        await rec.click(page.getByRole('button', { name: /Registro/ }).first(), { pause: 900 })
        await rec.type(page.getByPlaceholder('Tu nombre'), 'Marcos', 80)
        await rec.type(page.getByPlaceholder('tu@email.com'), `marcos.${stamp}@table4singles.test`, 35)
        await rec.type(page.locator('input[type=password]'), 'Demo1234!', 55)
        await rec.wait(400)
        await rec.click(page.getByRole('button', { name: 'Únete a Table4Singles' }), { pause: 1200 })
        await rec.cloak(false); await rec.wait(2000)
      }, 'Crea tu cuenta')

    // 2) Perfil
    await scene('Después completas tu perfil: tu foto, tu fecha de nacimiento y los intereses que te definen. Así, el resto de la mesa sabe con quién va a cenar, y tú descubres qué tenéis en común.',
      async () => {
        await page.locator('input[type=file]').first().setInputFiles(AVATAR); await rec.wait(2200)
        await rec.type(page.getByPlaceholder('Ciudad'), 'Madrid', 70)
        await rec.type(page.getByPlaceholder('País'), 'España', 60)
        await rec.click(page.locator('input[type=date]'), { pause: 200 })
        await page.locator('input[type=date]').fill('1992-04-18'); await rec.wait(500)
        await rec.type(page.locator('textarea').first(), 'Me gusta descubrir sitios nuevos y cenar sin prisas.', 28)
        for (const i of ['Cine', 'Viajar', 'Gastronomía']) await rec.click(page.getByRole('button', { name: i, exact: true }), { pause: 350 })
        await rec.click(page.getByRole('button', { name: /^Continuar/ }), { pause: 3500 })
      }, 'Tu perfil')

    // 3) Explorar
    await scene('Y ya estás dentro. Aquí tienes las próximas cenas de tu ciudad. Cada tarjeta es una mesa de un restaurante real: el día, la hora y las plazas que quedan.',
      async () => { await rec.wait(2500); await rec.scrollBy(520, 3500) }, 'Próximas cenas')
    await scene('Ves las caras de las personas que ya se han apuntado, y la app te avisa de los intereses que tenéis en común.',
      async () => { await rec.scrollBy(420, 3500) })
    await rec.scrollTo(0, 1200)
    await scene('También hay cenas con invitado especial: un chef, un sumiller o música en directo, para una noche diferente.',
      async () => { await rec.wait(2500) }, 'Cenas con invitado especial')

    // 4) Detalle y reserva
    await scene('Elige la que más te guste. Antes de reservar ves el precio completo, sin sorpresas, y quién es el invitado de la noche.',
      async () => {
        await rec.click(page.getByText(/Trattoria Fiorella|Olivia Fusión/).first(), { pause: 2000 })
        await rec.wait(1500); await rec.scrollBy(520, 3000)
      }, 'Precio claro')
    await scene('Si cancelas hasta el día anterior, te devolvemos el importe completo de las cenas especiales.',
      async () => { await rec.scrollTo(0, 1800) })
    await scene('Y reservas tu plaza con un pago seguro, en un solo toque.',
      async () => {
        await rec.click(page.getByRole('button', { name: /Reservar plaza/ }).first(), { pause: 1500 })
        await page.getByText(/Pago realizado/).first().waitFor({ timeout: 25000 })   // espera a que el pago simulado se confirme
        await rec.wait(3500)
      }, '¡Plaza reservada!')

    // 5) Mis reservas
    await scene('Después encuentras todas tus cenas en Reservas. Puedes hablar con el resto de la mesa por el chat, y te recordamos la cena el día anterior.',
      async () => {
        await rec.click(page.getByRole('button', { name: /^(Mis )?[Rr]eservas$/ }).or(page.getByRole('link', { name: /^(Mis )?[Rr]eservas$/ })), { pause: 2500 })
        for (let i = 0; i < 3 && await page.getByText('No tienes reservas').first().isVisible().catch(() => false); i++) { await page.reload({ waitUntil: 'networkidle' }); await rec.wait(1500) }
        await rec.wait(2500)
      }, 'Tus reservas')

    // 6) Cierre
    await rec.say('Table4Singles: buena cena y gente nueva. Reserva tu mesa hoy.')
    await rec.card('Table4Singles', 'Buena cena. Gente nueva.', 3200)
    await rec.sync()
  } finally {
    await finish(rec, 'video_publico').catch(e => console.error('finish', e.message))
  }
})().catch(e => { console.error('ERROR', e.message); process.exit(1) })
