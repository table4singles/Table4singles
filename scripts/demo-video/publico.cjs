// Vídeo 2: para el público general (vertical 1080x1920, móvil, con subtítulos y locución). Uso: node scripts/demo-video/publico.cjs
const { WEB, start, finish, login } = require('./lib.cjs')

;(async () => {
  const rec = await start({ name: 'publico', width: 1080, height: 1920, scale: 2, mobile: true })
  const { page } = rec
  const scene = async (title, speech, actions) => {
    rec.say(speech)
    if (title) await rec.caption(title, 0)
    if (actions) await actions()
    await rec.sync()
    await rec.hideCaption()
  }
  try {
    // 1) Portada
    await rec.goto(WEB)
    await rec.wait(600)
    await scene('Cenas compartidas, amigos nuevos',
      '¿Te apetece cenar en buena compañía y conocer gente nueva? Con Table4Singles te apuntas a una mesa de un restaurante real de tu ciudad. Sin deslizar perfiles ni citas a ciegas: solo una buena cena.',
      async () => { await rec.wait(3500); await rec.scrollBy(700, 3000) })
    await rec.scrollTo(0, 1200)

    // 2) Entrar
    rec.say('Entras con tu cuenta y ves las próximas cenas de tu ciudad.')
    await rec.caption('Entra y descubre las próximas cenas', 0)
    await login(rec, 'ana.demo@table4singles.test')
    await rec.sync(); await rec.hideCaption()

    // 3) Explorar
    await scene('Mesas reales, con la gente que ya se ha apuntado',
      'Cada tarjeta es una mesa: el restaurante, el día, la hora y las plazas que quedan. Ves las fotos de quien ya se ha apuntado, y te avisamos de los intereses que tenéis en común.',
      async () => { await rec.wait(2500); await rec.scrollBy(650, 3000); await rec.wait(1200); await rec.scrollBy(650, 3000) })
    await rec.scrollTo(0, 1400)
    await scene('Cenas con invitado especial',
      'Además hay cenas con un invitado especial: chefs, sumilleres o música en directo, para una noche diferente.',
      async () => { await rec.wait(1500) })

    // 4) Detalle de una cena especial
    const especial = page.getByText(/Trattoria Fiorella|Olivia Fusión/).first()
    await rec.click(especial, { pause: 2200 })
    await scene('Precio claro antes de pagar',
      'Antes de reservar ves el precio completo, sin sorpresas. Y si cancelas hasta el día anterior, te devolvemos el importe de las cenas especiales.',
      async () => { await rec.wait(3500); await rec.scrollBy(520, 2200) })
    await scene('Conoces al invitado',
      'Lees quién es el invitado de la noche y con quién vas a compartir mesa.',
      async () => { await rec.scrollBy(500, 2500); await rec.scrollTo(0, 1800) })

    // 5) Reservar
    rec.say('Reservas tu plaza con un pago seguro, en un solo toque.')
    await rec.caption('Reserva en un toque', 0)
    await rec.click(page.getByRole('button', { name: /Reservar plaza/ }).first(), { pause: 4500 })
    await rec.sync(); await rec.hideCaption()

    // 6) Mis reservas
    await scene('Tus reservas, siempre a mano',
      'En tus reservas encuentras todas tus cenas. Puedes hablar con el resto de la mesa por el chat, y te recordamos la cena el día anterior.',
      async () => { await rec.click(page.getByRole('button', { name: /^(Mis )?[Rr]eservas$/ }).or(page.getByRole('link', { name: /^(Mis )?[Rr]eservas$/ })), { pause: 2500 }); await rec.wait(2500) })

    // 7) Cierre
    await rec.goto(WEB)
    await scene('Table4Singles · Buena cena, gente nueva',
      'Table4Singles: buena cena, gente nueva. Pruébala hoy en table4singles punto online y reserva tu mesa.',
      async () => { await rec.wait(1500) })
    await rec.wait(800)
  } finally {
    await finish(rec, 'video_publico').catch(e => console.error('finish', e.message))
  }
})().catch(e => { console.error('ERROR', e.message); process.exit(1) })
