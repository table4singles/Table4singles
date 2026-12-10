// Vídeo 1: para restaurantes (horizontal 1920x1080, con subtítulos y locución). Uso: node scripts/demo-video/restaurantes.cjs
const { WEB, start, finish, login } = require('./lib.cjs')

;(async () => {
  const rec = await start({ name: 'restaurantes', width: 1920, height: 1080, scale: 1 })
  const { page } = rec
  const stamp = Date.now().toString().slice(-6)
  const scene = async (title, speech, actions) => {           // título en pantalla + locución; la escena dura lo que dure la voz
    rec.say(speech)
    if (title) await rec.caption(title, 0)
    if (actions) await actions()
    await rec.sync()
    await rec.hideCaption()
  }
  try {
    // 1) Landing
    await rec.goto(WEB + '/restaurantes')
    await rec.wait(700)
    await scene('Tus mesas vacías, llenas de gente nueva',
      '¿Cuántas noches tienes mesas vacías? Table4Singles las llena con gente que quiere cenar acompañada. Tú publicas cuándo te interesa, y nosotros traemos a los comensales.',
      async () => { await rec.wait(3500); await rec.scrollToEl(page.getByText('Un martes a las 21h'), 3000) })
    await scene('Tres pasos, sin trabajo extra',
      'Funciona en tres pasos: te registras, publicas una mesa cuando quieras, y los comensales reservan su plaza. Sin llamadas, sin descuentos en tu carta y sin gastar en publicidad.',
      async () => { await rec.wait(800); await rec.scrollToEl(page.getByText('Así de simple'), 3000) })
    await scene('Todo en un solo panel',
      'Desde un único panel gestionas tu agenda en tiempo real, ves las analíticas de tu restaurante, imprimes un cartel con código QR para tu local y lees las valoraciones de tus clientes.',
      async () => { await rec.wait(500); await rec.scrollToEl(page.getByText('Todo lo que tienes en tu panel'), 3200) })
    await scene('Cenas con invitado especial',
      'Y si quieres algo especial, puedes organizar cenas con un invitado destacado, como un chef, un sumiller o música en directo. Tú pones el precio, nosotros cobramos al comensal y te pagamos tu importe cuando la cena se ha celebrado.',
      async () => { await rec.wait(500); await rec.scrollToEl(page.getByText('Una mesa con alguien que atrae'), 3200) })
    await rec.scrollTo(0, 1600)

    // 2) Alta
    rec.say('Darte de alta lleva dos minutos. Escribe el nombre de tu restaurante, tu correo y una contraseña.')
    await rec.caption('Alta en dos minutos', 0)
    await rec.click(page.getByRole('button', { name: /Registra tu restaurante/ }))
    await rec.type(page.getByPlaceholder('Tu nombre'), 'Casa Olivar', 70)
    await rec.type(page.getByPlaceholder('tu@email.com'), `casa.olivar.${stamp}@table4singles.test`, 35)
    await rec.type(page.locator('input[type=password]'), 'Demo1234!', 55)
    await rec.sync(); await rec.hideCaption()
    await rec.click(page.getByRole('button', { name: 'Únete a Table4Singles' }), { pause: 3500 })

    // 3) Asistente
    rec.say('Cuéntanos qué tipo de cocina ofreces, dónde estás y cómo contactar contigo. Con esos datos, los comensales de tu ciudad podrán encontrarte.')
    await rec.caption('Cuéntanos cómo es tu restaurante', 0)
    await page.locator('select').first().selectOption({ label: 'Mediterránea' }); await rec.wait(600)
    await rec.type(page.locator('textarea').first(), 'Cocina mediterránea de mercado, con mesa larga para compartir.', 32)
    await rec.click(page.getByRole('button', { name: /Siguiente/ }).last())
    await rec.type(page.getByPlaceholder('Calle Mayor 12, local 1'), 'Calle del Pez 14', 50)
    await rec.type(page.getByPlaceholder('Madrid'), 'Madrid', 70)
    await rec.click(page.getByRole('button', { name: /Siguiente/ }).last())
    await rec.wait(900)
    await rec.click(page.getByRole('button', { name: /Siguiente/ }).last())
    await rec.sync(); await rec.hideCaption()
    await rec.click(page.getByRole('button', { name: /Activar|Continuar|Empezar/ }).last(), { pause: 3000 })

    // 4) Suscripción
    await scene('Un solo plan: 10 € al mes',
      'El precio es sencillo: diez euros al mes, sin permanencia y sin comisiones por mesa publicada. Eso incluye todo el panel, las reservas y las cenas especiales.',
      async () => { await rec.wait(4500); await rec.click(page.getByRole('button', { name: /Suscribirse/ }), { pause: 3000 }) })

    // 5) Primera mesa
    rec.say('Publicar tu primera mesa es cuestión de un minuto: eliges el día, la hora si quieres, y el número de plazas.')
    await rec.caption('Publica tu primera mesa', 0)
    await rec.click(page.getByRole('button', { name: /Mis mesas/ }).or(page.getByRole('link', { name: /Mis mesas/ })), { pause: 1500 })
    await rec.click(page.getByRole('button', { name: /Nueva mesa|Crear/ }), { pause: 1500 })
    await rec.click(page.locator('input[type=time]').first(), { pause: 300 })
    await page.locator('input[type=time]').first().fill('21:00'); await rec.wait(800)
    await rec.sync(); await rec.hideCaption()
    await rec.click(page.getByRole('button', { name: 'Crear mesa' }), { pause: 1500 })
    await scene('¡Mesa publicada!', 'Y listo: tu mesa ya es visible para los comensales de tu ciudad.', async () => { await rec.wait(1500) })

    // 6) Restaurante en marcha
    await page.context().clearCookies()
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear() })
    await rec.goto(WEB)
    rec.say('Así se ve un restaurante en marcha.')
    await rec.caption('Un restaurante en marcha', 0)
    await rec.sync(); await rec.hideCaption()
    await login(rec, 'restaurante.demo@table4singles.test')
    await scene('Tu panel',
      'En tu panel ves de un vistazo cuántas mesas tienes activas, cuántos comensales han pasado, tu valoración media y lo que te corresponde cobrar de las cenas especiales.',
      async () => { await rec.wait(3500); await rec.scrollBy(520, 3500); await rec.wait(1500); await rec.scrollTo(0, 1500) })
    await scene('Agenda en tiempo real',
      'En la agenda ves quién viene cada día, en tiempo real, antes de que llegue.',
      async () => { await rec.click(page.getByRole('button', { name: /^Agenda$/ }).or(page.getByRole('link', { name: /^Agenda$/ })), { pause: 1500 }) })
    await scene('Todas tus mesas',
      'En Mis mesas controlas cada mesa con sus plazas libres. Puedes pausarlas o cancelarlas cuando quieras, y si cancelas, devolvemos el dinero a los comensales automáticamente.',
      async () => { await rec.click(page.getByRole('button', { name: /^Mis mesas$/ }).or(page.getByRole('link', { name: /^Mis mesas$/ })), { pause: 1500 }); await rec.scrollBy(380, 3000) })
    await scene('Valoraciones de tus comensales',
      'Y en Reseñas lees lo que opinan tus comensales y puedes responderles.',
      async () => { await rec.click(page.getByRole('button', { name: /^Reseñas$/ }).or(page.getByRole('link', { name: /^Reseñas$/ })), { pause: 1500 }) })
    await rec.goto(WEB + '/restaurantes')
    await scene('Table4Singles · Llena tus mesas, sin gastar en publicidad',
      'Table4Singles: llena tus mesas, sin gastar en publicidad. Date de alta hoy en table4singles punto online.',
      async () => { await rec.wait(1500) })
    await rec.wait(800)
  } finally {
    await finish(rec, 'video_restaurantes').catch(e => console.error('finish', e.message))
  }
})().catch(e => { console.error('ERROR', e.message); process.exit(1) })
