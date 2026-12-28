#!/usr/bin/env python3
"""Vídeos de Table4Singles (mismo motor que los de ComandIA Solutions/Stay): escenas HTML renderizadas fotograma a fotograma
con Playwright + voz ElevenLabs + música propia. Cada vídeo sale en HORIZONTAL (16:9, ordenador) y VERTICAL (9:16, móvil).
Uso: python3 build.py publico|restaurantes [--solo-guion] [--solo H|V]
Necesita ELEVENLABS_API_KEY y ELEVENLABS_VOICE_ID en el entorno. Capturas: demo-assets/shots (capture.cjs)."""
import os, re, subprocess, json, sys, shutil, hashlib, urllib.request
from multiprocessing import Pool
BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(BASE, '../..'))
LANG = sys.argv[sys.argv.index('--lang') + 1] if '--lang' in sys.argv else 'es'
SHOTS = os.path.join(ROOT, 'demo-assets/shots' if LANG == 'es' else f'demo-assets/shots_{LANG}')
MUSICA = os.path.join(ROOT, 'demo-assets/musica.wav')
CACHE = os.path.join(ROOT, 'demo-assets/voz-cache')
OUTDIR = os.path.join(ROOT, 'demo-assets/videos_motor')
WORK = os.path.join(ROOT, f'demo-assets/work_motor_{LANG}')
FPS = 30; LEAD = 0.4; TAIL = 0.6
PRON = [('Table4Singles', 'Table for Singles')]   # la marca se dice en inglés

# '|' = corte de subtítulo; *palabra* = resaltada.  shots: (captura, kb opcional)
VIDEOS = {
 'publico': dict(title='Para comensales', scenes=[
  dict(h='¿Cenar solo, <em>otra vez</em>?', chips=['🍽️ Cena rica', '🤝 Gente nueva', '📍 En tu ciudad'], shots=['p_explorar'],
       text="¿Te apetece cenar rico… | y conocer gente nueva? | Con Table4Singles | te sientas en una *mesa compartida* | de un buen restaurante, | con personas que también quieren *conocer gente*."),
  dict(h='Regístrate en <em>segundos</em>', chips=['Tu nombre y tu correo', 'Tu foto', 'Lo que te gusta'], shots=['p_registro_vacio', 'p_registro'],
       text="Empezar es muy fácil: | te registras con tu nombre y tu correo, | subes tu foto | y eliges *lo que te gusta*. | Así, en la mesa saben quién eres."),
  dict(h='Las próximas <em>cenas</em> de tu ciudad', chips=['El día y la hora', 'Las plazas que quedan'], shots=['p_explorar', 'p_explorar2'],
       text="Y ya estás dentro. | Aquí ves las *próximas cenas* de tu ciudad, | con el día, la hora | y las plazas que quedan."),
  dict(h='Sabes con <em>quién</em> vas a cenar', chips=['Sus caras', 'Intereses en común'], shots=['p_explorar2', 'p_detalle2'],
       text="Ves las caras de quienes ya se han apuntado, | y la app te avisa | de los *intereses que tenéis en común*."),
  dict(h='Cenas con <em>invitado especial</em>', chips=['Un chef', 'Un sumiller', 'Música en directo'], shots=['p_detalle2'],
       text="Y si quieres algo distinto, | hay cenas con *invitado especial*: | un chef, | un sumiller | o música en directo."),
  dict(h='Precio <em>claro</em>, sin sorpresas', chips=['Precio completo', 'Cancela hasta el día anterior'], shots=['p_detalle', 'p_detalle2'],
       text="Antes de reservar ves el *precio completo*, | sin sorpresas, | y quién es el invitado de la noche. | Y si te surge algo, | *cancelas hasta el día anterior*."),
  dict(h='Reserva con <em>un toque</em>', chips=['Pago seguro', 'Chat con la mesa', 'Te avisamos el día antes'], shots=['p_reservas'],
       text="Reservas tu plaza con *un pago seguro*, | y todas tus cenas quedan en *Reservas*, | con chat para hablar con la mesa | y un aviso el día antes."),
  dict(closing=True, kicker='CENAS COMPARTIDAS', tag='Buena cena. Gente nueva.', cta='Reserva tu mesa · table4singles.online',
       text="Table4Singles. | *Buena cena*, | gente nueva. | Reserva tu mesa hoy."),
 ]),
 'restaurantes': dict(title='Para restaurantes', scenes=[
  dict(h='¿Mesas <em>vacías</em> entre semana?', chips=['🪑 Sitios sin llenar', '📣 Publicidad que no rinde'], shots=['r_mesas'],
       text="¿Tienes mesas vacías entre semana? | Table4Singles *llena tus mesas* | con comensales que quieren cenar en buena compañía, | *sin gastar en publicidad*."),
  dict(h='Date de alta en <em>un minuto</em>', chips=['Elige «Restaurante»', 'El nombre de tu local', 'Tu correo'], shots=['r_registro'],
       text="Darte de alta es sencillo: | eliges *restaurante*, | pones el nombre de tu local y tu correo, | y le cuentas a la app cómo es."),
  dict(h='Un solo plan: <em>10 € al mes</em>', chips=['Sin permanencia', 'Sin comisiones por mesa', 'Todo incluido'], shots=[('r_panel', '1.0,1.12,0,0,0,-12')],
       text="Solo hay *un plan*: diez euros al mes, | sin permanencia | y *sin comisiones* por mesa. | Y lo incluye todo."),
  dict(h='Publica una mesa en <em>un minuto</em>', chips=['El día y la hora', 'Las plazas', 'La ubicación'], shots=['r_mesas', 'r_nueva_mesa'],
       text="Publicar una mesa lleva *un minuto*: | eliges el día, la hora | y las plazas, | y listo."),
  dict(h='Con <em>invitado especial</em>', chips=['Un chef o un sumiller', 'Tú pones el precio', 'Te pagamos tras la cena'], shots=['r_nueva_mesa2'],
       text="Y si quieres, añades un *invitado especial*, | como un chef o un sumiller, | con el precio que tú decidas. | Nosotros cobramos al comensal | y *te pagamos* cuando la cena se ha celebrado."),
  dict(h='Todo en tu <em>panel</em>', chips=['Tus mesas', 'Tus comensales', 'Tu valoración', 'Lo que te toca cobrar'], shots=['r_panel', 'r_panel2'],
       text="En tu *panel* ves de un vistazo tus mesas, | los comensales que han pasado, | tu valoración | y lo que te toca cobrar."),
  dict(h='Agenda y <em>reseñas</em>', chips=['Quién viene cada día', 'Respondes a tus comensales', 'Si cancelas, devolvemos el dinero'], shots=['r_agenda', 'r_resenas'],
       text="En la *agenda*, quién viene cada día, | en tiempo real. | En *Reseñas*, lo que opinan tus comensales, | para que les respondas. | Y si cancelas una mesa, | *devolvemos el dinero* a los comensales."),
  dict(closing=True, kicker='PARA RESTAURANTES', tag='Llena tus mesas.', cta='Date de alta · table4singles.online',
       text="Table4Singles. | *Llena tus mesas*, | sin gastar en publicidad."),
 ]),
}

def tts_text(t):
    t = t.replace('|', '').replace('*', '')
    for a, b in PRON: t = t.replace(a, b)
    return re.sub(r'\s+', ' ', t).strip()

def synth(text, out):
    os.makedirs(CACHE, exist_ok=True)
    vid = os.environ.get('T4S_VOICE') or os.environ['ELEVENLABS_VOICE_ID']   # el lanzador elige la voz de cada idioma
    cf = os.path.join(CACHE, hashlib.md5((vid + text).encode()).hexdigest() + '.mp3')
    if not os.path.exists(cf):
        body = {'text': text, 'model_id': 'eleven_multilingual_v2', 'voice_settings': {'stability': 0.4, 'similarity_boost': 0.75, 'style': 0.45, 'use_speaker_boost': True}}
        req = urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/' + vid + '?output_format=mp3_44100_128',
            data=json.dumps(body).encode(), headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY'], 'Content-Type': 'application/json'})
        open(cf, 'wb').write(urllib.request.urlopen(req, timeout=120).read())
    shutil.copy(cf, out); return out

def dur(path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]).decode().strip())

def caption_chunks(text, d):
    parts = [p.strip() for p in text.split('|') if p.strip()]
    w = [max(1, len(re.sub(r'[*]', '', p).split())) + 0.6 for p in parts]
    tot = sum(w); t = LEAD; out = []
    for p, x in zip(parts, w):
        L = d * x / tot
        out.append([round(t, 3), round(t + L, 3), re.sub(r'\*(.+?)\*', r'<b>\1</b>', p)]); t += L
    return out

G, T, GOLD = '#14b8a6', '#0f766e', '#d4af37'
CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{width:WPXpx;height:HPXpx;overflow:hidden;font-family:-apple-system,'Helvetica Neue',Arial,sans-serif;color:#fff;position:relative;
 background:radial-gradient(1200px 800px at 85% 5%,#14423f 0%,transparent 60%),radial-gradient(900px 700px at 0% 100%,#0c2a28 0%,transparent 60%),#07100f}
.brand{position:absolute;left:LEFTpx;top:TOPBpx;display:flex;align-items:center;gap:16px;font-size:BRSZpx;font-weight:700;z-index:5}
.brand img{width:BRIMGpx;height:BRIMGpx;border-radius:50%}
.brand span{color:GOLD}
.txt{position:absolute;left:LEFTpx;top:TXTTOPpx;width:TXTWpx}
.h{font-weight:800;line-height:1.06;font-size:HSZpx;opacity:0}
.h em{font-style:normal;color:G}
.chips{display:flex;flex-wrap:wrap;gap:14px;margin-top:CHGAPpx}
.chip{padding:CHPYpx CHPXpx;border-radius:60px;font-size:CHSZpx;font-weight:700;background:#0f2f2c;border:2px solid G;color:#d9fffa;opacity:0}
.phone{position:absolute;width:PWpx;height:PHpx;left:PXpx;top:PYpx;border-radius:64px;background:#05080d;border:7px solid #2a3a38;padding:14px;box-shadow:0 40px 100px rgba(0,0,0,.6),0 0 140px rgba(20,184,166,.18);opacity:0}
.screen{position:relative;width:100%;height:100%;border-radius:50px;overflow:hidden;background:#fff}
.screen img{position:absolute;left:0;top:0;width:100%;transform-origin:50% 0;opacity:0}
.cap{position:absolute;left:0;right:0;bottom:CAPBpx;text-align:center;z-index:9}
.cap div{display:inline-block;max-width:CAPWpx;padding:14px 34px;border-radius:18px;background:rgba(3,10,10,.8);font-size:CAPSZpx;font-weight:700;line-height:1.25;opacity:0}
.cap b{color:GOLD}
.center{position:absolute;left:0;right:0;text-align:center;opacity:0}
""".replace('G}', 'G}')

JS = """
const D=%(D)s, CAPS=%(CAPS)s;
const E=(t,s,d=0.5)=>{const x=Math.min(1,Math.max(0,(t-s)/d));return 1-Math.pow(1-x,3)};
function setT(t){
 document.querySelectorAll('[data-in]').forEach(el=>{
  const s=parseFloat(el.dataset.in), o=el.dataset.out?parseFloat(el.dataset.out):1e9, fx=el.dataset.fx||'up';
  const p=E(t,s,0.55), q=el.dataset.out?E(t,o,0.4):0, op=p*(1-q);
  const k=(1-p)*40; let tr='';
  if(fx==='up')tr=`translateY(${k}px)`; if(fx==='left')tr=`translateX(${-k*2}px)`; if(fx==='right')tr=`translateX(${k*2}px)`;
  if(fx==='pop')tr=`scale(${0.85+0.15*p}) translateY(${k/2}px)`; if(fx==='zoom')tr=`scale(${0.96+0.04*p})`;
  el.style.opacity=op; if(!el.dataset.kb) el.style.transform=tr;
 });
 document.querySelectorAll('[data-kb]').forEach(el=>{
  const [z0,z1,x0,x1,y0,y1]=el.dataset.kb.split(',').map(Number), a=parseFloat(el.dataset.kbs), b=el.dataset.kbe?parseFloat(el.dataset.kbe):D;
  const u=Math.min(1,Math.max(0,(t-a)/(b-a))), e=u*u*(3-2*u);
  el.style.transform=`translate(${(x0+(x1-x0)*e)}%%,${(y0+(y1-y0)*e)}%%) scale(${z0+(z1-z0)*e})`;
 });
 const cap=document.querySelector('.cap div'); let cur=null;
 for(const c of CAPS){ if(t>=c[0]&&t<c[1]) cur=c; }
 if(cur){cap.innerHTML=cur[2]; const a=E(t,cur[0],0.18), b=E(t,cur[1]-0.18,0.18); cap.style.opacity=a*(1-b);} else cap.style.opacity=0;
}
"""

def layout(o):
    if o == 'H':
        return dict(WPX=1920, HPX=1080, LEFT=100, TOPB=48, BRSZ=34, BRIMG=56, TXTTOP=210, TXTW=900, HSZ=96, CHGAP=44, CHPY=14, CHPX=28, CHSZ=34,
                    PW=455, PH=942, PX=1150, PY=62, CAPB=56, CAPW=1500, CAPSZ=46)
    return dict(WPX=1080, HPX=1920, LEFT=70, TOPB=60, BRSZ=40, BRIMG=66, TXTTOP=190, TXTW=940, HSZ=100, CHGAP=36, CHPY=14, CHPX=28, CHSZ=34,
                PW=500, PH=1030, PX=290, PY=655, CAPB=70, CAPW=940, CAPSZ=52)

def build_scene(sc, D, caps, o, idx):
    L = layout(o); f = lambda x: round(x * D, 2)
    css = CSS
    for k, v in sorted(L.items(), key=lambda kv: -len(kv[0])): css = css.replace(k + 'px', f'{v}px')
    css = css.replace('GOLD', GOLD).replace('border:2px solid G', f'border:2px solid {G}').replace('color:G}', f'color:{G}}}')
    css = re.sub(r'(?<![A-Za-z])G(?=[;}])', G, css)
    head = f'<div class="brand"><img src="{SHOTS}/logo.png"><div>Table4<span>Singles</span></div></div>'
    if sc.get('closing'):
        big = 150 if o == 'H' else 118
        top = 120 if o == 'H' else 520
        body = f"""
<div class="center" style="top:{top}px;font-size:{34 if o=='H' else 38}px;color:{GOLD};font-weight:700;letter-spacing:6px" data-in="0.2">{sc['kicker']}</div>
<div class="center" style="top:{top+60}px" data-in="0.3" data-fx="zoom"><img src="{SHOTS}/logo.png" style="width:{250 if o=='H' else 380}px;height:{250 if o=='H' else 380}px;border-radius:50%"></div>
<div class="center" style="top:{top+(330 if o=='H' else 480)}px;font-size:{big}px;font-weight:800" data-in="0.4" data-fx="zoom">Table4<span style="color:{GOLD}">Singles</span></div>
<div class="center" style="top:{top+(520 if o=='H' else 660)}px;font-size:{54 if o=='H' else 60}px;color:#d9fffa" data-in="{f(.25)}">{sc['tag']}</div>
<div class="center" style="top:{top+(640 if o=='H' else 830)}px" data-in="{f(.55)}"><span style="display:inline-block;padding:20px 44px;border-radius:50px;background:{G};color:#032221;font-size:{40 if o=='H' else 42}px;font-weight:800">{sc['cta']}</span></div>"""
        head = head
    else:
        n = len(sc['chips']); chips = ''.join(f'<div class="chip" data-fx="left" data-in="{f(.22 + i*(0.5/max(1,n)))}">{c}</div>' for i, c in enumerate(sc['chips']))
        shots = sc['shots']; m = len(shots); imgs = ''
        for i, s in enumerate(shots):
            name, kb = (s, None) if isinstance(s, str) else s
            a = f(.10 + i * (0.85 / m)) if i else 0.0
            out = f(.10 + (i + 1) * (0.85 / m)) if i < m - 1 else None
            kb = kb or ('1.0,1.06,0,0,0,-1' if i % 2 == 0 else '1.0,1.06,0,0,-1,-3')
            imgs += f'<img src="{SHOTS}/{name}.png" data-in="{a}"' + (f' data-out="{out}"' if out else '') + f' data-fx="zoom" data-kb="{kb}" data-kbs="{a}"' + (f' data-kbe="{out}"' if out else '') + '>'
        body = f"""
<div class="txt"><div class="h" data-in="0.3">{sc['h']}</div><div class="chips">{chips}</div></div>
<div class="phone" data-fx="pop" data-in="0.2"><div class="screen">{imgs}</div></div>"""
    caps_js = json.dumps(caps, ensure_ascii=False)
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>
{head}
{body}
<div class="cap"><div></div></div>
<script>{JS % dict(D=D, CAPS=caps_js)}</script></body></html>"""

def render_frames(args):
    html_path, frames_dir, n, w, h = args
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        br = p.chromium.launch(); pg = br.new_page(viewport={'width': w, 'height': h})
        pg.goto('file://' + html_path); pg.wait_for_timeout(800)
        for i in range(n):
            pg.evaluate(f'setT({i / FPS})')
            pg.screenshot(path=f'{frames_dir}/{i:05d}.jpg', type='jpeg', quality=90)
        br.close()
    return html_path

if __name__ == '__main__':
    name = sys.argv[1]; V = VIDEOS[name]
    if LANG != 'es':
        from tr import TR
        V = dict(V); V['scenes'] = [{**base, **tr} for base, tr in zip(V['scenes'], TR[name][LANG])]
    orients = ['H', 'V']
    if '--solo' in sys.argv: orients = [sys.argv[sys.argv.index('--solo') + 1]]
    shutil.rmtree(f'{WORK}/{name}', ignore_errors=True); os.makedirs(f'{WORK}/{name}'); os.makedirs(OUTDIR, exist_ok=True)
    info = []
    for i, s in enumerate(V['scenes']):
        mp3 = synth(tts_text(s['text']), f'{WORK}/{name}/s{i}.mp3'); d = dur(mp3); D = round(LEAD + d + TAIL, 2)
        wav = f'{WORK}/{name}/s{i}.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-af', f'adelay={int(LEAD*1000)}|{int(LEAD*1000)},apad=pad_dur={TAIL}', '-ar', '48000', '-ac', '2', '-t', str(D), wav], check=True)
        info.append((i, d, D)); print(name, f's{i+1}', 'voz', round(d, 1), 'escena', D, flush=True)
    T = round(sum(x[2] for x in info), 2); print('total', T, 's', flush=True)
    if '--solo-guion' in sys.argv: sys.exit()
    for o in orients:
        w, h = (1920, 1080) if o == 'H' else (1080, 1920)
        jobs = []
        for i, d, D in info:
            sc = V['scenes'][i]; hp = f'{WORK}/{name}/s{i}_{o}.html'
            open(hp, 'w').write(build_scene(sc, D, caption_chunks(sc['text'], d), o, i))
            fd = f'{WORK}/{name}/s{i}_{o}_f'; os.makedirs(fd); jobs.append((hp, fd, int(D * FPS), w, h))
        with Pool(6) as pool:
            for r in pool.imap_unordered(render_frames, jobs): print('frames', os.path.basename(r), 'ok', flush=True)
        parts = []
        for i, d, D in info:
            mov = f'{WORK}/{name}/s{i}_{o}.mov'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{WORK}/{name}/s{i}_{o}_f/%05d.jpg', '-i', f'{WORK}/{name}/s{i}.wav',
                            '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-c:a', 'pcm_s16le', '-shortest', mov], check=True); parts.append(mov)
        lst = f'{WORK}/{name}/list_{o}.txt'; open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
        voz = f'{WORK}/{name}/voz_{o}.mov'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', voz], check=True)
        out = os.path.join(OUTDIR, f'{name}_{LANG}_{"horizontal" if o == "H" else "vertical"}.mp4')
        fc = (f"[1:a]atrim=0:{T},afade=t=in:d=1.5,afade=t=out:st={T-3}:d=3,volume=0.5[m];"
              "[0:a]asplit[v1][v2];[m][v1]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];"
              "[v2][md]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,alimiter=limit=0.95[a]")
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', voz, '-i', MUSICA, '-filter_complex', fc, '-map', '0:v', '-map', '[a]',
                        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', out], check=True)
        print('LISTO', out, round(dur(out), 1), 's', flush=True)
