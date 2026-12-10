// Rellena el entorno de DEMOSTRACIÓN con restaurantes, comensales, mesas, reservas, reseñas y cobros ficticios.
// Repetible: borra lo anterior de la demo y lo vuelve a crear con fechas relativas a hoy (lanzarlo antes de grabar).
// Uso: node scripts/seed-demo.mjs        (lee .env.demo; se niega a ejecutarse contra producción)
import fs from 'node:fs'
import crypto from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const PROD_REF = 'jcuonaxmworztegolvyf'
const env = Object.fromEntries(fs.readFileSync(new URL('../.env.demo', import.meta.url), 'utf8').split('\n').filter(l => l.includes('=')).map(l => [l.split('=')[0], l.split('=').slice(1).join('=')]))
const URL_ = env.VITE_SUPABASE_URL
if (!URL_ || URL_.includes(PROD_REF)) { console.error('Protección: .env.demo apunta a producción o no está definido. Abortado.'); process.exit(1) }
const sb = createClient(URL_, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } })
const WEB = 'https://table4singles-demo.vercel.app'
const PASS = 'Demo1234!'
const DOMAIN_DEMO = '@table4singles.test'
const DOMAIN_FAKE = '@demo.invalid'

// ---------- utilidades ----------
let seed = 20261210
const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const pick = a => a[Math.floor(rnd() * a.length)]
const sample = (a, n) => { const c = [...a]; const o = []; while (o.length < n && c.length) o.push(c.splice(Math.floor(rnd() * c.length), 1)[0]); return o }
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '')
const todayMadrid = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' }))
const dayStr = n => { const d = todayMadrid(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA') }
const uuid = () => crypto.randomUUID()
const must = (r, what) => { if (r.error) { console.error('ERROR', what, r.error.message); process.exit(1) } return r.data }

// ---------- avatares ilustrados (SVG) ----------
const SKIN = ['#F2C9A0', '#E8B48A', '#D79B6E', '#B97A50', '#8D5A3A', '#F5D5B8']
const HAIR = ['#2B1B12', '#4A2C17', '#7A4B24', '#C08A3E', '#1A1A1A', '#8A8A8A', '#A5361F']
const BG = ['#CDE7E4', '#F6E3B4', '#F2C6C2', '#D5D9F2', '#DCEBCB', '#F0D9F0', '#FBD9B5']
const SHIRT = ['#129A93', '#D4AF37', '#C73652', '#3F5BA9', '#6B8E4E', '#8E5BA9', '#E07B39']
function avatarSvg(i) {
  const r = (n, k) => (i * 7919 + k * 104729 + n) % 9973
  const skin = SKIN[r(1, 1) % SKIN.length], hair = HAIR[r(2, 2) % HAIR.length], bg = BG[r(3, 3) % BG.length], shirt = SHIRT[r(4, 4) % SHIRT.length]
  const style = r(5, 5) % 4
  const hairShapes = [
    `<path d="M62 70 Q64 30 100 30 Q136 30 138 70 Q128 52 100 52 Q72 52 62 70Z" fill="${hair}"/>`,
    `<path d="M58 96 Q54 28 100 28 Q146 28 142 96 Q140 60 100 56 Q60 60 58 96Z" fill="${hair}"/>`,
    `<path d="M60 74 Q62 32 100 32 Q138 32 140 74 L132 62 Q100 46 68 62Z" fill="${hair}"/><circle cx="100" cy="30" r="14" fill="${hair}"/>`,
    `<path d="M64 66 Q70 36 100 36 Q130 36 136 66 Q118 50 100 50 Q82 50 64 66Z" fill="${hair}"/>`,
  ]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${bg}"/>` +
    `<path d="M24 200 Q28 140 100 136 Q172 140 176 200Z" fill="${shirt}"/>` +
    `<rect x="88" y="112" width="24" height="30" rx="10" fill="${skin}"/>` +
    `<ellipse cx="100" cy="86" rx="38" ry="44" fill="${skin}"/>` + hairShapes[style] +
    `<circle cx="86" cy="88" r="4" fill="#2B1B12"/><circle cx="114" cy="88" r="4" fill="#2B1B12"/>` +
    `<path d="M88 108 Q100 118 112 108" stroke="#8A3B2E" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`
}
function logoSvg(name, color) {
  const ini = name.split(/\s+/).filter(w => /^[A-ZÁÉÍÓÚÑ]/.test(w)).slice(0, 2).map(w => w[0]).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="40" fill="${color}"/><circle cx="100" cy="100" r="74" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><text x="100" y="124" text-anchor="middle" font-family="Georgia,serif" font-size="76" font-weight="700" fill="#fff">${ini}</text></svg>`
}
async function uploadFile(path, file) {
  const ext = file.split('.').pop().toLowerCase()
  const ct = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg'
  const r = await sb.storage.from('restaurant-photos').upload(path, fs.readFileSync(new URL(file, PHOTO_DIR)), { contentType: ct, upsert: true })
  if (r.error) { console.error('storage', r.error.message); process.exit(1) }
  return sb.storage.from('restaurant-photos').getPublicUrl(path).data.publicUrl
}
async function uploadSvg(path, svg) {
  const r = await sb.storage.from('restaurant-photos').upload(path, Buffer.from(svg), { contentType: 'image/svg+xml', upsert: true })
  if (r.error) { console.error('storage', r.error.message); process.exit(1) }
  return sb.storage.from('restaurant-photos').getPublicUrl(path).data.publicUrl
}

// ---------- datos ----------
const CITIES = { Madrid: [40.4168, -3.7038, 'Madrid'], Barcelona: [41.3874, 2.1686, 'Barcelona'], 'Málaga': [36.7213, -4.4214, 'Málaga'], Valencia: [39.4699, -0.3763, 'Valencia'] }
// Fotos de los restaurantes: se leen de demo-assets/restaurants/ (puedes soltar ahí tus fotos reales .jpg/.png).
const PHOTO_DIR = new URL('../demo-assets/restaurants/', import.meta.url)
const PHOTO_FILES = fs.existsSync(PHOTO_DIR) ? fs.readdirSync(PHOTO_DIR).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).sort() : []
const PHOTOS = []   // se rellena al subirlas
const RESTAURANTS = [
  ['Bistró Luna Nueva', 'Mediterránea', 'Madrid', 'Calle del Pez 14', '50€-100€', 'Cocina mediterránea de mercado en un local acogedor del barrio de Malasaña. Mesa larga central pensada para compartir.', ['Arroz meloso', 'Pulpo a la brasa', 'Tarta de queso'], '#129A93'],
  ['Taberna Almendro Azul', 'Española', 'Madrid', 'Calle Argumosa 8', '0€-50€', 'Tapas y raciones de siempre con producto de temporada. Barra y mesa común en pleno Lavapiés.', ['Croquetas caseras', 'Tortilla jugosa', 'Vermut de grifo'], '#3F5BA9'],
  ['Umami Jardín', 'Japonesa', 'Madrid', 'Calle Fuencarral 120', '50€-100€', 'Cocina japonesa contemporánea con terraza interior. Menú omakase los jueves.', ['Nigiri de temporada', 'Ramen de pollo', 'Mochi'], '#C73652'],
  ['Brasa & Sal', 'Americana', 'Madrid', 'Calle Doctor Esquerdo 22', '50€-100€', 'Carnes a la brasa y cócteles de autor. Ambiente animado con mesa corrida.', ['Costillas ahumadas', 'Burger de la casa', 'Old Fashioned'], '#E07B39'],
  ['Cal Peret del Born', 'Mediterránea', 'Barcelona', 'Carrer dels Flassaders 18', '50€-100€', 'Cocina catalana renovada en el corazón del Born, con mesa para compartir junto a la cocina.', ['Fideuà', 'Escalivada', 'Crema catalana'], '#129A93'],
  ['Trattoria Fiorella', 'Italiana', 'Barcelona', 'Carrer de Verdi 31', '0€-50€', 'Pasta fresca hecha cada mañana y horno de leña. Platos para compartir.', ['Tagliatelle al ragú', 'Pizza margherita', 'Tiramisú'], '#6B8E4E'],
  ['Mesa de Lola', 'Española', 'Barcelona', 'Carrer de Blai 40', '0€-50€', 'Pinchos y tapas en el barrio de Poble-sec. Ambiente de bar de toda la vida.', ['Pintxos', 'Bravas', 'Cava'], '#8E5BA9'],
  ['Kimchi Garden', 'Coreana', 'Barcelona', 'Carrer de Provença 205', '50€-100€', 'Barbacoa coreana en mesa y platos fermentados caseros.', ['Bulgogi', 'Bibimbap', 'Kimchi casero'], '#C73652'],
  ['Cala Blanca', 'Mediterránea', 'Málaga', 'Calle Larios 9', '50€-100€', 'Pescado fresco de la bahía y arroces. Terraza con vistas a la calle más viva de Málaga.', ['Espeto de sardinas', 'Arroz del señorito', 'Helado de almendra'], '#3F5BA9'],
  ['Sabor Andaluz del Perchel', 'Española', 'Málaga', 'Calle Mármoles 12', '0€-50€', 'Cocina andaluza casera: salmorejo, fritura malagueña y carnes en salsa.', ['Salmorejo', 'Fritura malagueña', 'Torrijas'], '#D4AF37'],
  ['Olivia Fusión', 'Fusión', 'Valencia', 'Carrer de Colón 27', '50€-100€', 'Cocina de fusión mediterránea y asiática en el centro de Valencia.', ['Paella de autor', 'Bao de cerdo', 'Coulant'], '#129A93'],
  ['La Cantina de Chelo', 'Mexicana', 'Valencia', 'Carrer de Russafa 33', '0€-50€', 'Cocina mexicana con ingredientes frescos y mezcales. Mesa comunal los viernes.', ['Tacos al pastor', 'Guacamole', 'Mezcal tonic'], '#E07B39'],
]
const FEM = ['Ana Beltrán', 'Lucía Marín', 'Carmen Ortega', 'Elena Roca', 'Marta Quintana', 'Sofía Lara', 'Paula Herrero', 'Irene Solís', 'Laura Vidal', 'Claudia Reyes', 'Nuria Campos', 'Alba Serrano', 'Raquel Pardo', 'Patricia Ibáñez', 'Silvia Montes', 'Beatriz Cano', 'Marina Gil', 'Teresa Navarro', 'Julia Esteban', 'Inés Cortés', 'Rocío Peña', 'Cristina Duran', 'Gemma Ferrer', 'Sara Molina', 'Natalia Prieto', 'Eva Arroyo', 'Mónica Santos', 'Lola Aguilar', 'Verónica Rivas', 'Aitana Mora']
const MAS = ['Javier Ruiz', 'Daniel Costa', 'Pablo Vera', 'Álvaro Núñez', 'Sergio Blanco', 'Miguel Ángel Soto', 'David Lozano', 'Adrián Cuesta', 'Carlos Beltrán', 'Hugo Salas', 'Rubén Palacios', 'Iván Crespo', 'Jorge Lamas', 'Marcos Ródenas', 'Alberto Fuentes', 'Óscar Domingo', 'Víctor Mena', 'Nacho Barrios', 'Raúl Ibarra', 'Andrés Rueda', 'Tomás Villar', 'Guillermo Bravo', 'Enrique Lago', 'Samuel Nieto', 'Fran Carrasco', 'Diego Paredes', 'Lucas Mateos', 'Borja Escudero', 'Jaime Segura', 'Mario Toledo']
const BIOS = ['Me encanta descubrir restaurantes nuevos y conocer gente con quien compartir una buena conversación.', 'Viajera incansable. Busco planes tranquilos con buena comida y mejor compañía.', 'Trabajo en tecnología y los jueves necesito una cena distinta. ¡Me apunto a casi todo!', 'Cinéfilo y amante del buen vino. Prefiero las mesas pequeñas y las charlas largas.', 'Recién llegado a la ciudad y con ganas de hacer amigos. Pregúntame por mis rutas favoritas.', 'Cocino los domingos y salgo a cenar los viernes. Siempre con ganas de probar algo nuevo.', 'Amante de los perros, el yoga y el buen café. Cenas con gente nueva, mi plan favorito.', 'Fotógrafo aficionado. Si hay buena luz y buena mesa, ahí estaré.', 'Me gusta la música en directo y cenar sin prisas. Abierta a conocer gente de todo tipo.', 'Deportista de fin de semana y gourmet de lunes a viernes.', 'Curioso por naturaleza. Cenar acompañado es mucho más divertido.', 'Docente de día, cenas con amigos nuevos de noche.']
const LANGS = ['Español', 'Inglés', 'Francés', 'Alemán', 'Italiano', 'Portugués', 'Catalán']
const INTERESTS = ['Viajar', 'Deporte', 'Música', 'Cine', 'Arte', 'Gastronomía', 'Lectura', 'Tecnología', 'Naturaleza', 'Fotografía', 'Baile', 'Yoga', 'Mascotas', 'Vida nocturna']
const R_COMMENTS = ['Una cena genial, el ambiente perfecto para conocer gente.', 'La comida estuvo buenísima y el trato del equipo fue excelente.', 'Muy buena idea compartir mesa, conocí a gente encantadora.', 'Volveré seguro. Platos generosos y mucha conversación.', 'El local es precioso y la mesa compartida funciona de maravilla.', 'Cenamos genial y nos trataron de lujo. Muy recomendable.', 'Una experiencia diferente y muy divertida. Repetiré.', 'Buen producto y mejor compañía. Ideal para ir solo o sola.']
const GUESTS = [
  ['Chef Marina Valdés', 'Chef con quince años de trayectoria en cocina de producto. Presenta un menú degustación pensado para compartir.', 45],
  ['Sumiller Álvaro Cruz', 'Sumiller y divulgador de vinos de pequeñas bodegas. Maridaje de cinco copas durante la cena.', 60],
  ['Clara Nogal, maestra de aceites', 'Catadora profesional de aceites de oliva. Cena con cata guiada entre platos.', 40],
  ['Chef Hiroshi Tanaka', 'Chef invitado con experiencia en cocina kaiseki. Menú cerrado de temporada.', 75],
  ['Dani Costa, cantautor', 'Cantautor local. Cena con un pequeño concierto acústico en directo.', 50],
  ['Laura Ferrer, ilustradora', 'Ilustradora gastronómica. Dibuja los platos mientras cenas y te regala una lámina.', 55],
]
const CHAT = ['¡Hola a todos! Qué ganas de esta cena.', '¿Alguien sabe si hay opciones vegetarianas?', 'Sí, el restaurante tiene varias. Yo ya miré la carta.', 'Genial, entonces nos vemos allí. ¡Seré el de la camisa azul!', 'Yo llegaré cinco minutos tarde, ¡empezad sin mí!', '¡Perfecto! Guardamos tu sitio.']

// ---------- limpieza ----------
console.log('Limpiando datos anteriores de la demo…')
{
  let page = 1; const old = []
  for (;;) {
    const { data } = await sb.auth.admin.listUsers({ page, perPage: 200 })
    if (!data?.users?.length) break
    old.push(...data.users.filter(u => /@(table4singles\.test|demo\.invalid)$/.test(u.email ?? '')))
    if (data.users.length < 200) break
    page++
  }
  for (const u of old) { await sb.from('dining_tables').delete().eq('host_id', u.id); await sb.auth.admin.deleteUser(u.id) }
  const { data: fl } = await sb.storage.from('restaurant-photos').list('demo')
  if (fl?.length) await sb.storage.from('restaurant-photos').remove(fl.map(f => 'demo/' + f.name))
  const { data: ph } = await sb.storage.from('restaurant-photos').list('demo/photos')
  if (ph?.length) await sb.storage.from('restaurant-photos').remove(ph.map(f => 'demo/photos/' + f.name))
  const { data: sub } = await sb.storage.from('restaurant-photos').list('demo/avatars')
  if (sub?.length) await sb.storage.from('restaurant-photos').remove(sub.map(f => 'demo/avatars/' + f.name))
}

// ---------- usuarios ----------
async function mkUser(email, role, name) {
  const { data, error } = await sb.auth.admin.createUser({ email, password: PASS, email_confirm: true, user_metadata: { display_name: name, role } })
  if (error) { console.error('createUser', email, error.message); process.exit(1) }
  return data.user.id
}
let avIdx = 0
const jitter = () => (rnd() - 0.5) * 0.04

console.log('Subiendo fotos de restaurantes…')
for (let i = 0; i < PHOTO_FILES.length; i++) PHOTOS.push(await uploadFile(`demo/photos/${i}-${PHOTO_FILES[i]}`, PHOTO_FILES[i]))
if (!PHOTOS.length) PHOTOS.push(WEB + '/hero-dinner.jpg')
console.log('Creando restaurantes…')
const restaurants = []
for (let i = 0; i < RESTAURANTS.length; i++) {
  const [name, cuisine, city, street, price, desc, specialties, color] = RESTAURANTS[i]
  const email = i === 0 ? 'restaurante.demo' + DOMAIN_DEMO : slug(name) + DOMAIN_FAKE
  const id = await mkUser(email, 'restaurant', name)
  const logo = await uploadSvg(`demo/avatars/rest-${i}.svg`, logoSvg(name, color))
  const [lat, lng] = CITIES[city]
  const photos = [0, 1, 2].map(k => PHOTOS[(i * 3 + k) % PHOTOS.length])
  const up = await sb.from('profiles').update({
    display_name: name, restaurant_name: name, restaurant_cuisine: cuisine, restaurant_description: desc, restaurant_address: street,
    city, country: 'España', province: city, latitude: lat + jitter(), longitude: lng + jitter(), restaurant_price_range: price,
    restaurant_photos: photos, restaurant_specialties: specialties, restaurant_phone: '+34 111 22 33 4' + (i % 10), restaurant_website: `https://www.${slug(name)}.example`,
    restaurant_hours: 'Mar–Dom 13:30–16:00 y 20:00–23:30', restaurant_offers: i % 3 === 0 ? 'Cóctel de bienvenida para quien reserve en mesa compartida' : null,
    avatar_url: logo, onboarding_completed: true, subscription_status: 'active', subscription_id: 'sub_demo_' + i, stripe_customer_id: 'cus_demo_' + i,
    email_notifications: false, push_notifications: false, role: 'restaurant',
  }).eq('id', id)
  must(up, 'perfil restaurante ' + name)
  restaurants.push({ id, name, cuisine, city, street, photos, price })
}

console.log('Creando comensales…')
const DINERS = []
const people = [...FEM.map(n => [n, 'f']), ...MAS.map(n => [n, 'm'])]
const cityList = Object.keys(CITIES)
for (let i = 0; i < people.length; i++) {
  const [full] = people[i]
  const isAna = i === 0
  const email = isAna ? 'ana.demo' + DOMAIN_DEMO : slug(full) + DOMAIN_FAKE
  const city = isAna ? 'Madrid' : cityList[i % 4 === 3 ? 3 : i % 3]
  const id = await mkUser(email, 'user', full.split(' ')[0])
  const avatar = await uploadSvg(`demo/avatars/diner-${i}.svg`, avatarSvg(++avIdx + (people[i][1] === 'f' ? 3 : 11)))
  const [lat, lng] = CITIES[city]
  const age = 24 + Math.floor(rnd() * 28)
  const dob = `${todayMadrid().getFullYear() - age}-${String(1 + Math.floor(rnd() * 12)).padStart(2, '0')}-${String(1 + Math.floor(rnd() * 27)).padStart(2, '0')}`
  const up = await sb.from('profiles').update({
    full_name: full, display_name: full.split(' ')[0], bio: pick(BIOS), city, province: city, country: 'España', languages: ['Español', ...sample(LANGS.slice(1), Math.floor(rnd() * 3))],
    interests: sample(INTERESTS, 3 + Math.floor(rnd() * 4)), date_of_birth: dob, avatar_url: avatar, onboarding_completed: true, show_age: rnd() > 0.35, show_city: rnd() > 0.2,
    latitude: lat + jitter(), longitude: lng + jitter(), instagram: rnd() > 0.6 ? '@' + slug(full).replace(/\./g, '_') : null, email_notifications: false, push_notifications: false,
    ...(isAna ? { interests: ['Cine', 'Viajar', 'Gastronomía', 'Música', 'Yoga'], bio: 'Me encanta descubrir restaurantes nuevos y conocer gente con quien compartir una buena conversación.', show_age: true, show_city: true } : {}),
  }).eq('id', id)
  must(up, 'perfil comensal ' + full)
  DINERS.push({ id, name: full, city, interests: up.data?.interests })
}
const ana = DINERS[0]

console.log('Creando administrador…')
const adminId = await mkUser('admin.demo' + DOMAIN_DEMO, 'user', 'Administración')
must(await sb.from('profiles').update({ is_admin: true, onboarding_completed: true, full_name: 'Administración Demo', display_name: 'Administración', email_notifications: false }).eq('id', adminId), 'admin')

// ---------- mesas ----------
console.log('Creando mesas, reservas y cobros…')
const tables = []
const addTable = async (r, dayOffset, opts = {}) => {
  const time = opts.time === undefined ? pick(['20:30', '21:00', '21:30', '14:00']) : opts.time
  const max = opts.max ?? pick([4, 6, 6, 8])
  const row = {
    host_id: r.id, restaurant_name: r.name, restaurant_address: r.street, restaurant_city: r.city, restaurant_country: 'España', restaurant_image_url: r.photos[0],
    date: dayStr(dayOffset), time, max_seats: max, available_seats: max, status: 'open', is_active: true, description: pick(['Salón', 'Terraza', 'Mesa corrida', 'Barra alta']),
    cuisine_type: r.cuisine, languages: ['Español'], deposit_amount: 2, ...(opts.special ? {
      is_special: true, special_guest_name: opts.special[0], special_guest_bio: opts.special[1], special_guest_photo_url: null, deposit_amount: opts.special[2], special_price_by: 'restaurant',
    } : {}),
  }
  const d = must(await sb.from('dining_tables').insert(row).select('*').single(), 'mesa ' + r.name)
  const t = { ...d, r, joined: [], past: dayOffset < 0 }
  tables.push(t); return t
}
const join = async (t, diner, paidOut = false) => {
  must(await sb.from('table_participants').insert({ table_id: t.id, user_id: diner.id, status: 'approved', join_type: 'deposit', deposit_paid: true }), 'participante')
  t.joined.push(diner)
  const special = t.is_special
  const P = special ? Math.round(Number(t.deposit_amount) * 100) : 200
  const fee = special ? Math.round(P * 0.1) : 0
  const sid = uuid()
  must(await sb.from('reservation_payments').insert({
    user_id: diner.id, table_id: t.id, stripe_session_id: 'cs_demo_' + sid, stripe_payment_intent_id: 'pi_demo_' + sid, amount: P + fee, currency: 'eur', status: 'paid',
    restaurant_amount: special ? P : 0, fee_amount: special ? fee : P, payout_status: special ? (paidOut ? 'paid' : 'pending') : 'none', paid_out_at: special && paidOut ? new Date().toISOString() : null,
  }), 'pago')
}
const byCity = c => DINERS.filter(d => d.city === c && d.id !== ana.id)

let spIdx = 0
for (let i = 0; i < restaurants.length; i++) {
  const r = restaurants[i]; const pool = byCity(r.city)
  const hero = i === 0
  // Mesas pasadas (con reseñas)
  for (const off of hero ? [-24, -17, -10, -4] : [-20, -9]) {
    const t = await addTable(r, off, { max: 6 }); t.status = 'completed'
    const n = 4 + Math.floor(rnd() * 3)
    for (const d of sample(pool, n)) await join(t, d, off < -12)
    if (hero && off === -10) await join(t, ana, false)
    await sb.from('dining_tables').update({ status: 'completed', available_seats: 6 - t.joined.length }).eq('id', t.id)
  }
  // Mesas próximas
  const upcoming = hero ? [1, 3, 5, 8, 12] : [2 + (i % 4), 7 + (i % 5), 13]
  for (const off of upcoming) {
    const sp = (hero && off === 5) || (!hero && off === 7 && spIdx < GUESTS.length) ? GUESTS[spIdx++ % GUESTS.length] : null
    const t = await addTable(r, off, { max: sp ? 8 : pick([4, 6, 6, 8]), special: sp, time: sp ? '21:00' : undefined })
    const fill = Math.floor(t.max_seats * (off === 3 && hero ? 1 : rnd() * 0.85))
    for (const d of sample(pool, Math.min(fill, pool.length))) await join(t, d)
    if (hero && off === 1) await join(t, ana)
    const left = t.max_seats - t.joined.length
    await sb.from('dining_tables').update({ available_seats: left, status: left === 0 ? 'full' : 'open' }).eq('id', t.id)
    t.available_seats = left
  }
}

// ---------- reseñas ----------
console.log('Creando reseñas, favoritos y chats…')
const reviewedRestaurant = new Set()
for (const t of tables.filter(x => x.past)) {
  for (const d of t.joined) {
    if (rnd() < 0.75) {
      must(await sb.from('reviews').insert({ table_id: t.id, host_id: t.r.id, reviewer_id: d.id, rating: 4 + (rnd() > 0.45 ? 1 : 0), comment: pick(R_COMMENTS), ambiance_rating: 4 + Math.round(rnd()), food_rating: 4 + Math.round(rnd()), company_rating: 4 + Math.round(rnd()) }), 'reseña mesa')
    }
    const k = d.id + t.r.id
    if (!reviewedRestaurant.has(k) && rnd() < 0.7) {
      reviewedRestaurant.add(k)
      const rv = must(await sb.from('restaurant_reviews').insert({ user_id: d.id, restaurant_id: t.r.id, rating: 4 + (rnd() > 0.4 ? 1 : 0), comment: pick(R_COMMENTS) }).select('id').single(), 'reseña restaurante')
      if (rnd() < 0.4) await sb.from('restaurant_review_replies').insert({ review_id: rv.id, restaurant_id: t.r.id, reply: pick(['¡Muchas gracias por venir! Os esperamos pronto.', 'Gracias por tus palabras, nos hace mucha ilusión.', 'Un placer teneros en nuestra mesa. ¡Hasta la próxima!']) })
    }
    // valoraciones entre comensales
    const mate = pick(t.joined)
    if (mate.id !== d.id && rnd() < 0.5) await sb.from('diner_reviews').insert({ table_id: t.id, reviewer_id: d.id, reviewee_id: mate.id, rating: 4 + (rnd() > 0.4 ? 1 : 0) })
  }
}
for (const d of sample(DINERS, 30)) for (const r of sample(restaurants.filter(x => x.city === d.city), 2)) await sb.from('favorites').insert({ user_id: d.id, restaurant_id: r.id })
for (const r of restaurants.slice(0, 3)) await sb.from('favorites').insert({ user_id: ana.id, restaurant_id: r.id })
const chatTable = tables.find(t => !t.past && t.joined.some(j => j.id === ana.id))
if (chatTable) {
  const mates = chatTable.joined
  for (let i = 0; i < CHAT.length; i++) await sb.from('messages').insert({ table_id: chatTable.id, sender_id: mates[i % mates.length].id, content: CHAT[i], created_at: new Date(Date.now() - (CHAT.length - i) * 3600e3).toISOString() })
}
// lista de espera en una mesa llena
const full = tables.find(t => t.status === 'full' || t.available_seats === 0)
if (full) await sb.from('table_waitlist').insert({ table_id: full.id, user_id: ana.id, status: 'waiting' })
// alertas de demanda
await sb.from('demand_requests').insert([{ user_id: ana.id, city: 'Madrid', cuisine: 'Japonesa', status: 'active' }])
// embajadora
await sb.from('ambassadors').insert({ user_id: ana.id, status: 'active', commission_rate: 5, referral_code: 'ANA-DEMO' })
for (const r of restaurants.slice(1, 4)) await sb.from('profiles').update({ referred_by: ana.id }).eq('id', r.id)

// ---------- admin: reembolso pendiente e informe ----------
const spTable = tables.find(t => !t.past && t.is_special)
if (spTable && spTable.joined[0]) await sb.from('refund_claims').insert({ table_id: spTable.id, user_id: spTable.joined[0].id, reason: 'Cancelación de cena especial: el reembolso automático falló', status: 'pending' })
if (tables[3]?.joined[1]) await sb.from('reports').insert({ table_id: tables[3].id, reporter_id: tables[3].joined[0].id, reported_id: tables[3].joined[1].id, category: 'other', details: 'Comentarios fuera de tono durante la cena.', status: 'pending' })

// ---------- avisos a medida (los automáticos de los triggers se descartan) ----------
console.log('Preparando avisos…')
await sb.from('notifications').delete().neq('id', '00000000-0000-0000-0000-000000000000')
const mins = m => new Date(Date.now() - m * 60000).toISOString()
const rest = restaurants[0]; const nextHero = tables.find(t => t.r.id === rest.id && !t.past && t.joined.length)
const restNotifs = [
  ['new_reservation', '¡Nueva reserva!', 'Marta se ha apuntado a tu mesa', { restaurant: rest.name, name: 'Marta', occupied: 5, max_seats: 6, date: dayStr(3), time: '21:00' }, false, 25],
  ['new_participant', 'Nuevo comensal', 'Javier se ha unido a tu mesa', { name: 'Javier', restaurant: rest.name }, false, 140],
  ['new_restaurant_review', 'Nueva reseña', 'Lucía ha valorado tu restaurante', { name: 'Lucía', rating: 5 }, false, 600],
  ['reminder_host', 'Tu mesa es mañana', 'Mañana recibes comensales', { restaurant: rest.name, time: '21:00' }, true, 1500],
]
for (const [type, title, body, metadata, read, m] of restNotifs) await sb.from('notifications').insert({ user_id: rest.id, type, title, body, metadata: { ...metadata, table_id: nextHero?.id }, read, created_at: mins(m) })
const anaNotifs = [
  ['table_match', 'Una mesa para ti', 'Hay una mesa que encaja con lo que buscas', { restaurant: 'Umami Jardín', date: dayStr(4), city: 'Madrid' }, false, 40],
  ['reminder_guest', 'Tu cena es mañana', 'Recuerda tu cena', { restaurant: rest.name, date: dayStr(1), time: '21:00' }, false, 300],
  ['special_guest_proposed', 'Cena especial', 'Hay una cena con invitado especial en tu ciudad', { name: GUESTS[0][0] }, true, 2000],
]
for (const [type, title, body, metadata, read, m] of anaNotifs) await sb.from('notifications').insert({ user_id: ana.id, type, title, body, metadata, read, created_at: mins(m) })

// ---------- resumen ----------
const count = async t => (await sb.from(t).select('*', { count: 'exact', head: true })).count
console.log('\nHecho. Resumen:')
for (const t of ['profiles', 'dining_tables', 'table_participants', 'reservation_payments', 'reviews', 'restaurant_reviews', 'messages', 'refund_claims']) console.log(' ', t, await count(t))
console.log('\nCuentas de demostración (contraseña ' + PASS + '):')
console.log('  Restaurante:', 'restaurante.demo' + DOMAIN_DEMO, '→', rest.name)
console.log('  Comensal:   ', 'ana.demo' + DOMAIN_DEMO)
console.log('  Admin:      ', 'admin.demo' + DOMAIN_DEMO)
console.log('  Web:', WEB)
