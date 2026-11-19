/* ==========================================================================
   CONSOLA · lo que hay adentro de las carpetas

   Acá está escrito a mano lo que se lee con `cat` en la terminal.
   (Lo que ya está en la página —biografía, hitos, contacto, las tarjetas de
   proyectos— lo lee consola.js directamente del HTML; no hace falta repetirlo.)

   Cómo se escribe:
   · Una carpeta es un nombre que termina en "/":   'fotos/': { … }
   · Un archivo es un texto, o { es: '…', en: '…' } si cambia con el idioma.
   · Si además tiene  enlace: 'https://…', `open archivo` abre ese link.
   · { github: 'usuario/repo/rama/ruta' } muestra el código real desde GitHub.
   ========================================================================== */
window.ARCHIVOS_CONSOLA = {

  /* ---- Archivos sueltos en ~ (los que empiezan con "." están ocultos: ls -a) ---- */
  casa: {
    'ideas.txt': {
      es: `ideas para después (no juzgar)

- que LAIKA traiga el mate
- un bot que me avise cuando un deploy falla… antes que el cliente
- NeuroLinked v2: prender la luz pensando en la mano derecha también
- terminar un proyecto antes de empezar otro (en proceso)`,
      en: `ideas for later (no judging)

- teach LAIKA to bring the mate
- a bot that tells me a deploy failed… before the client does
- NeuroLinked v2: turn the light on by thinking about the right hand too
- finish one project before starting another (in progress)`,
    },
    '.secreto': {
      es: `🔓 Encontraste el archivo secreto.

Si llegaste hasta acá, ya te ganaste un café.
Escribime y lo arreglamos:  email`,
      en: `🔓 You found the secret file.

If you made it this far, you’ve earned a coffee.
Write to me and let’s set it up:  email`,
    },
    '.bash_history': `npm run dev
git commit -m "arreglo final"
git commit -m "arreglo final (ahora sí)"
ssh laika
python server/server_core.py --host 0.0.0.0 --port 8000
git push
vercel --prod
mate --cebar
git push --force   # perdón
ls`,
  },

  /* ---- Carpetas extra dentro de ~/proyectos/<proyecto>/ ---- */
  proyectos: {
    laika: {
      'arquitectura.txt': {
        es: `LAIKA · conexión en 3 capas

  [ Unitree GO2 ]
        │
        ▼
  [ 1 · EDGE  Raspberry Pi arriba del robot ]
        │   guardia de seguridad sobre el LiDAR crudo
        │   cámara térmica USB · Arducam · audio
        │
        ├── MQTT ⇄ broker ⇄ servidor ....... control · telemetría · heartbeat · ACK
        └── WebSocket binario ─► servidor .. video · térmica · LiDAR · audio
                                                (≈33% más liviano que base64)
  [ 2 · SERVIDOR  Python / FastAPI ]
        │   percepción · personas · exploración · misiones
        │
        ├── /ws/live ─────► panel del operador (en vivo)
        └── API HTTP ─────► biblioteca de misiones, mapas y reproductor

  [ 3 · FRONTEND  panel del operador ]`,
        en: `LAIKA · 3-layer connection

  [ Unitree GO2 ]
        │
        ▼
  [ 1 · EDGE  Raspberry Pi on the robot ]
        │   safety guard on the raw LiDAR
        │   USB thermal camera · Arducam · audio
        │
        ├── MQTT ⇄ broker ⇄ server ......... control · telemetry · heartbeat · ACK
        └── binary WebSocket ─► server ..... video · thermal · LiDAR · audio
                                                (≈33% lighter than base64)
  [ 2 · SERVER  Python / FastAPI ]
        │   perception · people · exploration · missions
        │
        ├── /ws/live ─────► operator dashboard (live)
        └── HTTP API ─────► mission library, maps and player

  [ 3 · FRONTEND  operator dashboard ]`,
      },
      'seguridad.md': {
        es: `# Guardia de seguridad (edge/safety_guard.py)

Es la capa de "nunca chocar, nunca caerse".
- Corre en la Raspberry Pi, directo sobre el LiDAR crudo, antes de comprimir o enviar nada.
- Si el servidor o el operador mandan una velocidad que lo haría chocar o caerse de un desnivel, la limita o la frena ahí mismo.
- Funciona aunque haya latencia o se corte la red.
- Es numpy puro, sin depender del robot: se puede testear aislada.`,
        en: `# Safety guard (edge/safety_guard.py)

The "never collide, never fall" layer.
- Runs on the Raspberry Pi, directly on the raw LiDAR, before anything is compressed or sent.
- If the server or the operator sends a speed that would crash it or drive it off a ledge, it clamps or vetoes it right there.
- Works even with latency or a dropped network.
- Pure numpy, no robot imports: it can be tested in isolation.`,
      },
      'personas.md': {
        es: `# Identificación de personas (server/people.py)

Por cada cuadro de la Arducam (hasta 5 por segundo):
- YOLOX detecta los cuerpos.
- YuNet busca la cara en la parte de arriba de cada cuerpo.
- SFace convierte la cara en un vector de 128 números y lo compara con la galería.
- Un seguimiento por cuadros mantiene el número de cada persona aunque se dé vuelta.

Cada persona nueva recibe un número ("Persona 3") y se guarda en disco:
la reconoce también otro día. En el panel se le puede poner nombre.`,
        en: `# Person identification (server/people.py)

For every Arducam frame (up to 5 per second):
- YOLOX detects bodies.
- YuNet looks for the face in the top part of each body.
- SFace turns the face into a 128-number vector and compares it with the gallery.
- Frame-to-frame tracking keeps each person's number even if they turn around.

Each new person gets a number ("Person 3") saved to disk,
so it recognizes them on another day too. They can be named in the dashboard.`,
      },
      'termica.md': {
        es: `# Cámara térmica en vivo

- La Raspberry Pi lee la cámara térmica USB todo el tiempo, aunque el GO2 esté desconectado.
- Cada captura es una matriz de temperaturas en °C, comprimida con zlib.
- El servidor detecta personas por temperatura y área, dibuja el mapa de calor con recuadros
  y lo manda al panel como cuadros JPEG por el mismo /ws/live.
- No se escriben miles de archivos: todo pasa en memoria.`,
        en: `# Live thermal camera

- The Raspberry Pi reads the USB thermal camera all the time, even if the GO2 is disconnected.
- Each capture is a temperature matrix in °C, compressed with zlib.
- The server detects people by temperature and area, draws the heat map with boxes
  and sends it to the dashboard as JPEG frames over the same /ws/live.
- No thousands of files written: everything happens in memory.`,
      },
      'misiones.md': {
        es: `# Misiones

Iniciar misión → Finalizar y guardar → Abrir reproductor.

El servidor guarda cada misión con:
- video del GO2
- video de la Arducam
- video térmico con detección
- un mapa LiDAR propio

Para ver una misión guardada no hace falta que el robot esté prendido.`,
        en: `# Missions

Start mission → Finish and save → Open player.

The server stores each mission with:
- GO2 video
- Arducam video
- thermal video with detection
- its own LiDAR map

Watching a saved mission doesn't need the robot to be on.`,
      },
      'codigo/': {
        'LEEME.txt': {
          es: 'Estos archivos se leen en vivo desde GitHub (github.com/Bensagra/go2_Raspi).\nProbá:  cat edge/safety_guard.py',
          en: 'These files are read live from GitHub (github.com/Bensagra/go2_Raspi).\nTry:  cat edge/safety_guard.py',
        },
        'edge/': {
          'safety_guard.py': { github: 'Bensagra/go2_Raspi/main/edge/safety_guard.py' },
          'thermal_camera.py': { github: 'Bensagra/go2_Raspi/main/edge/thermal_camera.py' },
        },
        'server/': {
          'people.py': { github: 'Bensagra/go2_Raspi/main/server/people.py' },
          'perception.py': { github: 'Bensagra/go2_Raspi/main/server/perception.py' },
          'autonomy.py': { github: 'Bensagra/go2_Raspi/main/server/autonomy.py' },
          'missions.py': { github: 'Bensagra/go2_Raspi/main/server/missions.py' },
        },
        'termica/': {
          'detector_csv.py': { github: 'Bensagra/go2_Raspi/main/termica/detector_csv.py' },
        },
        'robot_media_protocol.py': { github: 'Bensagra/go2_Raspi/main/robot_media_protocol.py' },
      },
    },

    neurolinked: {
      'pipeline.txt': {
        es: `NeuroLinked · del cerebro a la luz

  archivo .edf (EEG)
        │
        ▼
  MNE ─ filtro paso banda · notch · resampleo · normalización por canal
        │
        ▼
  modelo PyTorch (EEGNet · Conv-RNN · Transformer)
        │
        ▼
  predicción: reposo · mano izquierda · mano derecha   (0,2 – 2 s)
        │
        ▼
  API Tuya ─► switch_led = true   💡`,
        en: `NeuroLinked · from brain to light

  .edf file (EEG)
        │
        ▼
  MNE ─ band-pass filter · notch · resampling · per-channel normalization
        │
        ▼
  PyTorch model (EEGNet · Conv-RNN · Transformer)
        │
        ▼
  prediction: rest · left hand · right hand   (0.2 – 2 s)
        │
        ▼
  Tuya API ─► switch_led = true   💡`,
      },
      'equipo.md': {
        es: `# Equipo

NeuroLinked es un proyecto en equipo, hecho en ORT.
Repositorio: https://github.com/emitejadaa/NeuroLinked

Probá la demo:  neurolinked --demo`,
        en: `# Team

NeuroLinked is a team project, built at ORT.
Repository: https://github.com/emitejadaa/NeuroLinked

Try the demo:  neurolinked --demo`,
      },
    },
  },

  /* ---- ~/github: otros repos que valen la pena ---- */
  github: {
    'LEEME.txt': {
      es: 'Más proyectos de github.com/Bensagra. Para ver la lista en vivo:  gh repo list',
      en: 'More projects from github.com/Bensagra. For the live list:  gh repo list',
    },
    'liba.md': {
      es: `# LIBA · Liga amateur de básquet 3v3

Sitio de la liga con inscripciones y cobro con Mercado Pago.
- Reserva el cupo 30 minutos con un lock en SQL: dos equipos nunca se quedan con el último lugar.
- El backend verifica cada pago contra la API de Mercado Pago (nunca confía en lo que llega).
- Next.js 16 · TypeScript · Supabase · Mercado Pago Checkout Pro

https://liba-gamma.vercel.app`,
      en: `# LIBA · 3v3 amateur basketball league

League site with sign-ups and payments through Mercado Pago.
- Holds the spot for 30 minutes with a SQL lock: two teams can never take the last place.
- The backend checks every payment against the Mercado Pago API (never trusts what arrives).
- Next.js 16 · TypeScript · Supabase · Mercado Pago Checkout Pro

https://liba-gamma.vercel.app`,
      enlace: 'https://liba-gamma.vercel.app',
    },
    'gastos-del-viaje.md': {
      es: `# Gastos del viaje

App para dividir los gastos de un viaje entre dos amigos.
- Subís la foto de un ticket o el PDF de una factura y lee total, fecha, moneda, comercio
  y los últimos 4 dígitos de la tarjeta (OCR con tesseract.js).
- Verifica con qué tarjeta se pagó, divide por gasto y convierte monedas.
- React · Supabase · pdf.js · tesseract.js

https://viaje-eosin.vercel.app`,
      en: `# Trip expenses

App to split a trip's expenses between two friends.
- Upload a photo of a receipt or an invoice PDF and it reads total, date, currency, store
  and the card's last 4 digits (OCR with tesseract.js).
- Checks which card paid, splits per expense and converts currencies.
- React · Supabase · pdf.js · tesseract.js

https://viaje-eosin.vercel.app`,
      enlace: 'https://viaje-eosin.vercel.app',
    },
    'vipers.md': {
      es: `# Vipers · pager para restaurantes

El local crea el pedido, se genera un QR único, el cliente lo escanea
y recibe un aviso (y una notificación push) cuando el pedido está listo.
- Next.js · Prisma · PostgreSQL · Firebase

https://vipers-ten.vercel.app`,
      en: `# Vipers · restaurant pager

The venue creates the order, a unique QR is generated, the customer scans it
and gets an alert (and a push notification) when the order is ready.
- Next.js · Prisma · PostgreSQL · Firebase

https://vipers-ten.vercel.app`,
      enlace: 'https://vipers-ten.vercel.app',
    },
    'el-teen.md': {
      es: `# EL TEEN

Experiencia web grupal sobre la carrera de un teen en BBYO:
13 escenas que siempre terminan en un puesto de liderazgo regional.
- React · TypeScript

https://el-teen.vercel.app`,
      en: `# EL TEEN

Group web experience about a teen's journey in BBYO:
13 scenes that always end in a regional leadership role.
- React · TypeScript

https://el-teen.vercel.app`,
      enlace: 'https://el-teen.vercel.app',
    },
    'mundial-or-hanoar.md': {
      es: `# Mundial Or Hanoar

Fixture mobile-first para manejar varios torneos a la vez,
en formato liga o eliminación directa.
- React · TypeScript · Supabase

https://github.com/Bensagra/fixture_wolfsohn`,
      en: `# Mundial Or Hanoar

Mobile-first fixture to run several tournaments at once,
league or knockout format.
- React · TypeScript · Supabase

https://github.com/Bensagra/fixture_wolfsohn`,
      enlace: 'https://github.com/Bensagra/fixture_wolfsohn',
    },
    'proyecto-5to.md': {
      es: `# Proyecto 5to · antes de LAIKA

Pruebas de control y visión con el Unitree GO2:
conexión WebRTC, seguimiento de personas y caras, lectura de LiDAR,
y entrenamiento de detectores con YOLOv8 y Faster R-CNN.

https://github.com/Bensagra/Proyecto_5to`,
      en: `# 5th-year project · before LAIKA

Control and vision tests with the Unitree GO2:
WebRTC connection, person and face tracking, LiDAR reading,
and detector training with YOLOv8 and Faster R-CNN.

https://github.com/Bensagra/Proyecto_5to`,
      enlace: 'https://github.com/Bensagra/Proyecto_5to',
    },
    'fps-parkour.md': {
      es: `# FPS Parkour

Juego de parkour en primera persona hecho en Unity (C# y shaders).

https://github.com/Bensagra/FPS_Parkour--Benyamin-Sagranichne`,
      en: `# FPS Parkour

First-person parkour game made in Unity (C# and shaders).

https://github.com/Bensagra/FPS_Parkour--Benyamin-Sagranichne`,
      enlace: 'https://github.com/Bensagra/FPS_Parkour--Benyamin-Sagranichne',
    },
  },

  /* ---- git log: la carrera contada como commits ---- */
  gitLog: [
    { hash: 'a7c41f2', fecha: '2026', es: 'feat(laika): guardia LiDAR en el edge — nunca choca, nunca se cae', en: 'feat(laika): LiDAR guard on the edge — never crashes, never falls' },
    { hash: '3e9d0b8', fecha: '2026', es: 'feat(laika): identificación de personas que las reconoce otro día', en: 'feat(laika): person ID that recognizes people on another day' },
    { hash: 'c51a7e4', fecha: '2026', es: 'feat: CartaLista — cartas digitales que lee la IA', en: 'feat: CartaLista — digital menus read by AI' },
    { hash: '8f2b6d1', fecha: '2026', es: 'feat: QR Studio + app de iPhone con Core NFC', en: 'feat: QR Studio + iPhone app with Core NFC' },
    { hash: '0d4e9a3', fecha: '2026', es: 'feat(bbyo): BBYO Connect, red social cerrada para teens', en: 'feat(bbyo): BBYO Connect, closed social network for teens' },
    { hash: 'e6b3c90', fecha: '2025', es: 'feat: NeuroLinked — EEG → IA → 💡 (en equipo)', en: 'feat: NeuroLinked — EEG → AI → 💡 (team project)' },
    { hash: '71fa2c5', fecha: '2025', es: 'freelance: Scraping App para Los Ángeles', en: 'freelance: Scraping App for Los Angeles' },
    { hash: 'b29e8d7', fecha: '2025', es: 'deploy: Menta Café en producción', en: 'deploy: Menta Café in production' },
    { hash: '5c0f1ab', fecha: '2023', es: 'feat: guía en el Museo Ana Frank', en: 'feat: guide at the Anne Frank Museum' },
    { hash: '9a8d3e6', fecha: '2022', es: 'init: entro a ORT · TIC', en: 'init: start at ORT · ICT' },
  ],

  /* ---- fortune: frases cortas ---- */
  fortunas: [
    { es: 'El mejor código es el que no tuviste que escribir.', en: 'The best code is the code you didn’t have to write.' },
    { es: 'Si funciona en tu compu, todavía no funciona.', en: 'If it works on your machine, it doesn’t work yet.' },
    { es: 'Un buen equipo arregla un mal plan. Un mal equipo rompe uno bueno.', en: 'A good team fixes a bad plan. A bad team breaks a good one.' },
    { es: 'Primero que funcione, después que sea lindo. Después, que sea rápido.', en: 'Make it work, then make it nice. Then make it fast.' },
    { es: 'Los robots no se cansan. Las baterías, sí.', en: 'Robots don’t get tired. Batteries do.' },
    { es: 'Leer el error completo ahorra media hora.', en: 'Reading the whole error message saves half an hour.' },
    { es: 'Liderar es hacer que el equipo no te necesite.', en: 'Leading is making the team not need you.' },
    { es: 'Todo deploy un viernes es una historia para el lunes.', en: 'Every Friday deploy is a Monday story.' },
    { es: 'Mate y commits chiquitos.', en: 'Mate and small commits.' },
  ],
};
