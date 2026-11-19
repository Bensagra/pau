/* ==========================================================================
   PORTFOLIO DE BENYAMIN SAGRANICHNE · la terminal

   Se comporta como una terminal de verdad: hay carpetas (ls, cd, cat, tree),
   programas que corren solos (ssh laika, top, matrix…) y se cortan con Ctrl+C,
   Tab completa, ↑ ↓ recorre lo escrito y "cd x && ls" encadena comandos.
   Lo que hay en las carpetas está en consola-archivos.js.

   1. Conexión con la página y ayudas
   2. Archivos: el árbol de carpetas
   3. Pantalla: imprimir líneas, cajas y el prompt
   4. Abrir y cerrar la terminal flotante
   5. Programas que corren solos (y Ctrl+C)
   6. Comandos  ← para agregar uno, sumalo a la lista COMANDOS
   7. Ejecutar lo que se escribe
   8. Escribir: sugerencias, Tab, historial
   9. Atajos de teclado
   ========================================================================== */
(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. CONEXIÓN CON LA PÁGINA Y AYUDAS
     ------------------------------------------------------------------------ */
  const pagina = window.portfolio;
  const DATOS = window.ARCHIVOS_CONSOLA || {};
  if (!pagina) return;
  const { segunIdioma } = pagina;
  const raiz = document.documentElement;
  const abiertaDesde = Date.now();
  const pocoMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

  const ventana = document.querySelector('[data-ventana-terminal]');
  const capaFlotante = document.querySelector('[data-consola-flotante]');
  const lugarFlotante = document.querySelector('[data-lugar-flotante]');
  const consola = document.querySelector('[data-consola]');
  const pantalla = document.querySelector('[data-consola-historial]');
  const formulario = document.querySelector('[data-consola-formulario]');
  const campo = document.querySelector('[data-consola-campo]');
  const etiquetaRuta = document.querySelector('[data-consola-ruta]');
  const tituloVentana = document.querySelector('[data-consola-titulo]');
  const listaSugerencias = document.querySelector('[data-consola-sugerencias]');
  if (!ventana || !consola || !campo) return;
  const lugarOriginal = { padre: ventana.parentElement, siguiente: ventana.nextElementSibling };

  // Botón para cortar un programa (en el celular no hay Ctrl+C)
  const botonParar = document.createElement('button');
  botonParar.type = 'button';
  botonParar.className = 'consola__parar';
  formulario.after(botonParar);

  const sinHtml = (texto) => String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const conEnlaces = (texto) => sinHtml(texto).replace(/https?:\/\/[^\s<]+/g, (url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`);
  const traducir = (valor) => (valor && typeof valor === 'object' && 'es' in valor ? segunIdioma(valor.es, valor.en) : valor);
  const textoDe = (selector, base = document) => {
    const elemento = base.querySelector(selector);
    return elemento ? elemento.textContent.trim().replace(/\s+/g, ' ') : '';
  };
  const color = (nombre, html) => `<span class="c-${nombre}">${html}</span>`;
  const pre = (html) => `<pre class="consola__pre">${html}</pre>`;
  const boton = (comando, etiqueta = comando) => `<button type="button" class="consola__comando-boton" data-comando="${sinHtml(comando)}">${sinHtml(etiqueta)}</button>`;
  const ok = (mensaje) => `${color('verde', '✓')} ${mensaje}`;
  const tabla = (filas) => `<dl class="consola__tabla">${filas.map(([izquierda, derecha]) => `<dt>${izquierda}</dt><dd>${derecha}</dd>`).join('')}</dl>`;
  const azar = (minimo, maximo) => minimo + Math.random() * (maximo - minimo);
  const elegir = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const PARADO = Symbol('programa cortado');
  const minutosAbierta = () => Math.max(1, Math.round((Date.now() - abiertaDesde) / 60000));

  // Cuántas letras entran en una línea de la terminal (para las animaciones)
  function letrasPorLinea() {
    const medida = document.createElement('span');
    medida.className = 'consola__pre';
    medida.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
    medida.textContent = '0'.repeat(20);
    pantalla.append(medida);
    const anchoLetra = medida.getBoundingClientRect().width / 20 || 8.4;
    medida.remove();
    const escala = ventana.getBoundingClientRect().width / ventana.offsetWidth || 1;
    return Math.max(24, Math.floor((pantalla.clientWidth * escala) / anchoLetra) - 2);
  }


  /* ------------------------------------------------------------------------
     2. ARCHIVOS
     ~ (la carpeta personal) se arma con lo que ya está en la página
     y con lo que se escribió a mano en consola-archivos.js.
     ------------------------------------------------------------------------ */
  const carpeta = (hijos, extra = {}) => ({ carpeta: true, hijos, ...extra });

  // Convierte lo escrito en consola-archivos.js a carpetas y archivos
  function desdeDatos(datos = {}) {
    const hijos = {};
    Object.entries(datos).forEach(([nombre, valor]) => {
      if (nombre.endsWith('/')) hijos[nombre.slice(0, -1)] = carpeta(desdeDatos(valor));
      else if (valor && valor.github) hijos[nombre] = { remoto: valor.github };
      else hijos[nombre] = { texto: valor, enlace: valor && valor.enlace };
    });
    return hijos;
  }

  function readmeDeProyecto(tarjeta) {
    const enlaces = Array.from(tarjeta.querySelectorAll('.proyecto__botones > *')).map((enlace) => {
      if (!enlace.href) return `${segunIdioma('código', 'code')}: ${enlace.textContent.trim()}`;
      const tipo = enlace.classList.contains('proyecto__boton--web') ? 'web' : segunIdioma('código', 'code');
      return `${tipo}: ${enlace.href}`;
    });
    return [
      `# ${textoDe('.proyecto__nombre', tarjeta)}`,
      `${textoDe('.proyecto__subtitulo', tarjeta)} · ${textoDe('.proyecto__etiqueta', tarjeta)}`,
      '',
      ...Array.from(tarjeta.querySelectorAll('.proyecto__ficha > p')).map((parrafo) => parrafo.textContent.trim()),
      '',
      ...Array.from(tarjeta.querySelectorAll('.ficha__lista li')).map((item) => `- ${item.textContent.trim()}`),
      '',
      `stack: ${Array.from(tarjeta.querySelectorAll('.proyecto__tecnologias li')).map((chip) => chip.textContent.trim()).join(' · ')}`,
      ...enlaces,
      '',
      segunIdioma('→ open .   abre la ficha completa en la página', '→ open .   opens the full project on the page'),
    ].join('\n');
  }

  const stack = () => Array.from(document.querySelectorAll('.stack__chip')).map((chip) => chip.textContent.trim());

  function armarArbol() {
    const proyectos = {};
    pagina.tarjetas().forEach((tarjeta) => {
      const slug = tarjeta.dataset.proyecto;
      const abrir = () => abrirProyecto(slug);
      const hijos = { 'README.md': { texto: readmeDeProyecto(tarjeta), abrir } };
      const fotos = Array.from(tarjeta.querySelectorAll('.ficha__fotos img'));
      if (fotos.length) {
        hijos.fotos = carpeta(Object.fromEntries(fotos.map((foto, numero) => {
          const nombre = (foto.getAttribute('src') || '').split('/').pop() || `foto-${numero + 1}.jpg`;
          return [nombre, { imagen: foto }];
        })));
      }
      Object.assign(hijos, desdeDatos((DATOS.proyectos || {})[slug]));
      proyectos[slug] = carpeta(hijos, { abrir });
    });

    const canalCv = document.querySelector('[data-canal="cv"]');
    return carpeta({
      'sobre-mi.md': {
        texto: `# Benyamin Sagranichne\n${textoDe('#inicio .antetitulo').replace(/^\d+\s*—\s*/, '')}\n\n${textoDe('.sobre-mi__biografia .texto-cuerpo')}`,
        abrir: () => irDesdeConsola('sobre-mi'),
      },
      'benyamin.config.ts': { texto: (document.querySelector('.sobre-mi__codigo .codigo') || {}).textContent || '', abrir: () => irDesdeConsola('sobre-mi') },
      'stack.json': { texto: JSON.stringify({ stack: stack(), idiomas: ['es', 'en (C1)'], ciudad: 'Buenos Aires' }, null, 2) },
      'contacto.txt': {
        texto: Array.from(document.querySelectorAll('.canal')).map((enlace) => `${enlace.dataset.canal.padEnd(10)}${enlace.href.replace(/^mailto:/, '')}`).join('\n'),
        abrir: () => irDesdeConsola('contacto'),
      },
      'frase.txt': { texto: `“${textoDe('.frase__texto')}”\n   ${textoDe('.frase__nombre')} · ${textoDe('.frase__contexto')}`, abrir: () => irDesdeConsola('frase') },
      'cv.pdf': { binario: true, enlace: canalCv ? canalCv.href : null },
      liderazgo: carpeta({
        'hitos.md': {
          texto: `# ${segunIdioma('Hitos', 'Milestones')}\n\n${Array.from(document.querySelectorAll('.hito')).map((hito) => `- ${textoDe('.hito__fecha', hito).padEnd(12)} ${textoDe('.hito__titulo', hito)} — ${textoDe('.hito__detalle', hito)}`).join('\n')}`,
        },
        'ort.md': { texto: `# ${textoDe('.liderazgo__titulo')}\n\n${textoDe('.liderazgo__texto .texto-cuerpo')}` },
      }, { abrir: () => irDesdeConsola('liderazgo') }),
      proyectos: carpeta(proyectos, { abrir: () => irDesdeConsola('proyectos') }),
      github: carpeta(desdeDatos(DATOS.github), { enlace: 'https://github.com/Bensagra' }),
      ...desdeDatos(DATOS.casa),
    });
  }

  let arbol = armarArbol();
  let directorio = [];            // [] es ~ ; ['proyectos', 'laika'] es ~/proyectos/laika
  let directorioAnterior = [];

  const rutaVisible = (camino) => (camino.length ? `~/${camino.join('/')}` : '~');
  const rutaCompleta = (camino) => `/home/benyamin${camino.length ? `/${camino.join('/')}` : ''}`;
  const nombreDe = (camino) => camino[camino.length - 1] || '~';

  function nodoEn(camino) {
    let nodo = arbol;
    for (const nombre of camino) {
      if (!nodo.carpeta || !nodo.hijos[nombre]) return null;
      nodo = nodo.hijos[nombre];
    }
    return nodo;
  }

  // "proyectos/laika", "../github", "~", "/", "-" → { nodo, camino } (o null si no existe)
  function resolver(ruta = '.') {
    let camino;
    if (ruta === '-') camino = [...directorioAnterior];
    else {
      camino = /^(~|\/)/.test(ruta) ? [] : [...directorio];
      const resto = ruta.replace(/^~\/?/, '').replace(/^\/(home\/benyamin\/?)?/, '');
      for (const parte of resto.split('/')) {
        if (!parte || parte === '.') continue;
        if (parte === '..') { camino.pop(); continue; }
        const padre = nodoEn(camino);
        if (!padre || !padre.carpeta) return null;
        const nombre = padre.hijos[parte] ? parte : Object.keys(padre.hijos).find((n) => n.toLowerCase() === parte.toLowerCase());
        if (!nombre) return null;
        camino.push(nombre);
      }
    }
    const nodo = nodoEn(camino);
    return nodo ? { nodo, camino } : null;
  }

  const entradasDe = (nodo, ocultos) => Object.entries(nodo.hijos)
    .filter(([nombre]) => ocultos || !nombre.startsWith('.'))
    .sort(([a], [b]) => a.localeCompare(b));


  /* ------------------------------------------------------------------------
     3. PANTALLA
     ------------------------------------------------------------------------ */
  const bajarAlFinal = () => { consola.scrollTop = consola.scrollHeight; };
  const ajustarAncho = () => campo.style.setProperty('--letras', String(campo.value.length));

  // tipo "simple": texto como en un shell · tipo "caja": la caja punteada del Figma
  function imprimir(html, tipo = 'simple') {
    const bloque = document.createElement('div');
    if (tipo === 'caja') {
      bloque.className = 'consola__respuesta';
      bloque.innerHTML = `<svg class="borde-punteado" aria-hidden="true"><rect width="100%" height="100%" rx="10.67"/></svg><div>${html}</div>`;
    } else {
      bloque.className = 'consola__salida';
      bloque.innerHTML = html;
    }
    pantalla.append(bloque);
    bajarAlFinal();
    return bloque;
  }

  function imprimirPrompt(escrito) {
    const linea = document.createElement('p');
    linea.className = 'consola__linea';
    linea.innerHTML = `<span class="consola__flecha">${sinHtml(rutaVisible(directorio))}</span> <span class="consola__comando">${sinHtml(escrito)}</span>`;
    pantalla.append(linea);
    bajarAlFinal();
  }

  function actualizarPrompt() {
    if (etiquetaRuta) etiquetaRuta.textContent = rutaVisible(directorio);
    if (tituloVentana) tituloVentana.textContent = `benyamin@portfolio ${rutaVisible(directorio)} zsh`;
  }

  function temblar() {
    ventana.classList.remove('ventana--temblor');
    void ventana.offsetWidth;
    ventana.classList.add('ventana--temblor');
    window.setTimeout(() => ventana.classList.remove('ventana--temblor'), 700);
  }


  /* ------------------------------------------------------------------------
     4. ABRIR Y CERRAR LA TERMINAL FLOTANTE
     Desde cualquier pantalla (⌘K, Ctrl+K, "/") la misma terminal se muda a
     una ventana flotante; al cerrarla vuelve a su lugar en la pantalla 06.
     ------------------------------------------------------------------------ */
  let flotando = false;
  let focoAnterior = null;
  const estaALaVista = () => flotando || pagina.seccionActual() === 'terminal';

  function abrirConsola(textoInicial = '') {
    pagina.cerrarFoto();
    if (pagina.fichaAbierta()) pagina.cerrarFicha();
    const enLaPantallaTerminal = pagina.seccionActual() === 'terminal' && !pagina.esCelular();
    if (!enLaPantallaTerminal && !flotando) {
      focoAnterior = document.activeElement;
      lugarFlotante.append(ventana);
      capaFlotante.hidden = false;
      raiz.classList.add('consola-abierta');
      flotando = true;
    }
    campo.value = textoInicial;
    ajustarAncho();
    mostrarSugerencias();
    window.setTimeout(() => { campo.focus({ preventScroll: true }); bajarAlFinal(); }, 30);
  }

  function cerrarConsola() {
    if (proceso) proceso.parar('cerrar');
    if (!flotando) { campo.blur(); return; }
    lugarOriginal.padre.insertBefore(ventana, lugarOriginal.siguiente);
    capaFlotante.hidden = true;
    raiz.classList.remove('consola-abierta');
    flotando = false;
    if (focoAnterior && document.contains(focoAnterior)) focoAnterior.focus({ preventScroll: true });
  }

  document.querySelectorAll('[data-abrir-consola]').forEach((elemento) => elemento.addEventListener('click', () => abrirConsola()));
  document.querySelectorAll('[data-cerrar-consola]').forEach((elemento) => elemento.addEventListener('click', cerrarConsola));

  // Comandos que cambian de pantalla: la terminal flotante se cierra sola
  const navegarYCerrar = (accion) => {
    window.setTimeout(() => {
      if (flotando) cerrarConsola();
      else campo.blur();   // si no, al seguir escribiendo el navegador vuelve a la terminal
      accion();
    }, 380);
  };
  function irDesdeConsola(id) {
    const nombre = textoDe(`#${id} .antetitulo`) || id;
    navegarYCerrar(() => pagina.irA(id));
    return ok(segunIdioma(`yendo a ${sinHtml(nombre)}`, `going to ${sinHtml(nombre)}`));
  }
  function abrirProyecto(pedido) {
    const indice = pagina.indiceDeProyecto(pedido);
    const tarjeta = pagina.tarjetas()[indice];
    if (!tarjeta) {
      return { error: segunIdioma(`no encontré “${sinHtml(pedido)}”. Mirá la lista con ${boton('/proyectos')}`, `couldn’t find “${sinHtml(pedido)}”. See the list with ${boton('/proyectos')}`) };
    }
    navegarYCerrar(() => { pagina.irA('proyectos', { guardarEnHistorial: false }); pagina.abrirFicha(indice); });
    return ok(segunIdioma(`abriendo ${sinHtml(textoDe('.proyecto__nombre', tarjeta))}`, `opening ${sinHtml(textoDe('.proyecto__nombre', tarjeta))}`));
  }
  function abrirEnlace(direccion, nombre) {
    if (!direccion) return { error: segunIdioma('no hay link para abrir', 'there’s no link to open') };
    window.open(direccion, '_blank', 'noopener');
    return ok(segunIdioma(`abriendo ${sinHtml(nombre)}…`, `opening ${sinHtml(nombre)}…`));
  }


  /* ------------------------------------------------------------------------
     5. PROGRAMAS QUE CORREN SOLOS
     Mientras corren, la línea para escribir se esconde. Se cortan con
     Ctrl+C, q, Esc o el botón "^C".
     ------------------------------------------------------------------------ */
  let proceso = null;

  async function correrPrograma(programa) {
    let parado = false;
    const relojes = new Set();
    const control = {
      get parado() { return parado; },
      alParar: null,
      imprimir,
      esperar: (milisegundos) => new Promise((seguir, cortar) => {
        if (parado) { cortar(PARADO); return; }
        const reloj = { cortar };
        reloj.id = window.setTimeout(() => { relojes.delete(reloj); seguir(); }, milisegundos);
        relojes.add(reloj);
      }),
    };
    proceso = {
      parar(motivo = 'ctrl-c') {
        if (parado) return;
        parado = true;
        if (motivo === 'ctrl-c') imprimir(color('gris', '^C'));
        if (typeof control.alParar === 'function') control.alParar();
        relojes.forEach((reloj) => { window.clearTimeout(reloj.id); reloj.cortar(PARADO); });
      },
    };
    botonParar.textContent = segunIdioma('^C  cortar', '^C  stop');
    consola.classList.add('consola--ocupada');
    try {
      await programa(control);
    } catch (error) {
      if (error !== PARADO) {
        console.error(error);
        imprimir(color('rojo', segunIdioma('algo falló adentro del programa', 'something failed inside the program')));
      }
    } finally {
      proceso = null;
      consola.classList.remove('consola--ocupada');
      bajarAlFinal();
      if (estaALaVista()) campo.focus({ preventScroll: true });
    }
  }
  botonParar.addEventListener('click', () => { if (proceso) proceso.parar(); });

  // ---- ssh laika: telemetría en vivo (simulada) ----
  async function sshLaika(control) {
    const pasos = segunIdioma(
      [`${color('verde', '✓')} MQTT        broker:1883 · heartbeat ok`, `${color('verde', '✓')} WebSocket   /ws/edge-media/go2_01`, `${color('verde', '✓')} ${'sensores'.padEnd(11)} LiDAR · Arducam · térmica · audio`],
      [`${color('verde', '✓')} MQTT        broker:1883 · heartbeat ok`, `${color('verde', '✓')} WebSocket   /ws/edge-media/go2_01`, `${color('verde', '✓')} ${'sensors'.padEnd(11)} LiDAR · Arducam · thermal · audio`]);
    control.imprimir(color('gris', segunIdioma('Conectando a go2_01 a través del edge (Raspberry Pi)…', 'Connecting to go2_01 through the edge (Raspberry Pi)…')));
    for (const paso of pasos) { await control.esperar(azar(350, 650)); control.imprimir(pre(paso)); }
    await control.esperar(300);
    control.imprimir(`${color('rojo', '<b>laika@go2_01</b>')} · ${segunIdioma('telemetría en vivo (demo) — Ctrl+C para salir', 'live telemetry (demo) — Ctrl+C to exit')}`);
    const panel = control.imprimir('');
    control.alParar = () => imprimir(color('gris', segunIdioma('Conexión con go2_01 cerrada.', 'Connection to go2_01 closed.')));

    const posturas = segunIdioma(['parado', 'caminando', 'caminando', 'explorando', 'sentado'], ['standing', 'walking', 'walking', 'exploring', 'sitting']);
    const estado = { bateria: azar(68, 92), velocidad: 0.3, motores: 36, ping: 24, puntos: 14200, obstaculo: 1.6, personas: 1, postura: 1 };
    for (let vuelta = 0; vuelta < 60; vuelta += 1) {
      estado.bateria = Math.max(5, estado.bateria - azar(0, 0.25));
      estado.velocidad = Math.max(0, Math.min(1.2, estado.velocidad + azar(-0.12, 0.12)));
      estado.motores = Math.max(30, Math.min(52, estado.motores + azar(-0.6, 0.8)));
      estado.ping = Math.round(Math.max(9, Math.min(80, estado.ping + azar(-6, 6))));
      estado.puntos = Math.round(estado.puntos + azar(-400, 400));
      estado.obstaculo = Math.max(0.25, Math.min(3.5, estado.obstaculo + azar(-0.35, 0.3)));
      if (Math.random() < 0.12) estado.personas = Math.max(0, Math.min(4, estado.personas + (Math.random() < 0.5 ? -1 : 1)));
      if (Math.random() < 0.1) estado.postura = Math.floor(Math.random() * posturas.length);

      const llenos = Math.round(estado.bateria / 10);
      const freno = estado.obstaculo < 0.5;
      const filas = [
        [segunIdioma('batería', 'battery'), `${color('verde', '▮'.repeat(llenos))}${color('gris', '▯'.repeat(10 - llenos))}  ${estado.bateria.toFixed(0)}%`],
        [segunIdioma('postura', 'posture'), `${posturas[estado.postura].padEnd(14)}${segunIdioma('velocidad', 'speed')}  ${(freno ? 0.1 : estado.velocidad).toFixed(2)} m/s`],
        [segunIdioma('motores', 'motors'), `${`${estado.motores.toFixed(0)} °C`.padEnd(14)}ping       ${estado.ping} ms`],
        ['LiDAR', `${`${estado.puntos.toLocaleString('es-AR')} pts`.padEnd(14)}${segunIdioma('obstáculo', 'obstacle')}  ${estado.obstaculo.toFixed(2)} m`],
        [segunIdioma('personas', 'people'), estado.personas ? `${estado.personas}  (${Array.from({ length: estado.personas }, (_, i) => `${segunIdioma('Persona', 'Person')} ${[1, 3, 4, 7][i]}`).join(', ')})` : '0'],
        [segunIdioma('guardia', 'guard'), freno ? color('ambar', segunIdioma(`⚠ frenando: obstáculo a ${estado.obstaculo.toFixed(2)} m`, `⚠ braking: obstacle at ${estado.obstaculo.toFixed(2)} m`)) : color('verde', segunIdioma('✓ camino libre', '✓ path clear'))],
      ];
      panel.innerHTML = pre(filas.map(([nombre, valor]) => `${color('gris', nombre.padEnd(11))}${valor}`).join('\n'));
      bajarAlFinal();
      await control.esperar(700);
    }
    control.alParar = null;
    control.imprimir(color('gris', segunIdioma('Conexión con go2_01 cerrada.', 'Connection to go2_01 closed.')));
  }

  // ---- top: procesos "corriendo" ----
  async function top(control) {
    const procesos = [   // (usuario, comando, %CPU de base)
      ['laika', 'edge_gateway_service.py', 30], ['laika', 'perception.py (YOLOX)', 26], ['laika', 'safety_guard.py', 9],
      ['mqtt', 'mosquitto', 4], ['neuro', 'neurolinked-api', 7], ['carta', 'cartalista-worker', 6],
      ['bbyo', 'bbyo-connect (socket.io)', 5], ['menta', 'menta-backend', 3], ['benja', 'mate.sh 🧉', 2],
      ['benja', 'portfolio.html', 1], ['benja', segunIdioma('motivacion.service', 'motivation.service'), 1],
    ].map(([usuario, comando, base], numero) => ({ pid: 1201 + numero * 7, usuario, comando, base }));
    const panel = control.imprimir('');
    for (let vuelta = 0; vuelta < 90; vuelta += 1) {
      procesos.forEach((p) => { p.cpu = Math.max(0, p.base + azar(-p.base * 0.5, p.base * 0.6)); p.mem = p.mem || azar(0.5, 9); });
      const total = procesos.reduce((suma, proceso) => suma + proceso.cpu, 0);
      const hora = new Date().toLocaleTimeString('es-AR', { hour12: false });
      const cabecera = [
        `top - ${hora} up ${minutosAbierta()} min, 1 ${segunIdioma('visitante', 'visitor')}, load average: ${(total / 100).toFixed(2)} ${(total / 110).toFixed(2)} ${(total / 125).toFixed(2)}`,
        `Tasks: ${procesos.length} total, ${procesos.filter((p) => p.cpu > 8).length} running · ${color('gris', segunIdioma('q o Ctrl+C para salir', 'q or Ctrl+C to quit'))}`,
        '',
        color('blanco', `<b>${'PID'.padStart(5)}  ${'USER'.padEnd(7)} ${'%CPU'.padStart(5)} ${'%MEM'.padStart(5)}  COMMAND</b>`),
      ];
      const filas = [...procesos].sort((a, b) => b.cpu - a.cpu).map((p) => {
        const fila = `${String(p.pid).padStart(5)}  ${p.usuario.padEnd(7)} ${p.cpu.toFixed(1).padStart(5)} ${p.mem.toFixed(1).padStart(5)}  ${sinHtml(p.comando)}`;
        return p.cpu > 20 ? color('rojo', fila) : fila;
      });
      panel.innerHTML = pre([...cabecera, ...filas].join('\n'));
      bajarAlFinal();
      await control.esperar(1000);
    }
  }

  // ---- matrix: lluvia de letras en rojo ----
  async function matrix(control) {
    const bloque = control.imprimir('');
    const lienzo = document.createElement('canvas');
    lienzo.className = 'consola__matrix';
    bloque.append(lienzo);
    bajarAlFinal();
    const ancho = lienzo.clientWidth || 600;
    const alto = lienzo.clientHeight || 260;
    const densidad = window.devicePixelRatio || 1;
    lienzo.width = ancho * densidad;
    lienzo.height = alto * densidad;
    const pincel = lienzo.getContext('2d');
    pincel.scale(densidad, densidad);
    const tamano = 15;
    const letras = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ01LAIKA{}<>/=';
    const gotas = Array.from({ length: Math.floor(ancho / tamano) }, () => azar(-25, 0));
    pincel.font = `${tamano}px "JetBrains Mono", monospace`;
    const cuadros = pocoMovimiento.matches ? 1 : 170;
    for (let cuadro = 0; cuadro < cuadros; cuadro += 1) {
      pincel.fillStyle = 'rgba(10, 10, 10, 0.2)';
      pincel.fillRect(0, 0, ancho, alto);
      gotas.forEach((y, columna) => {
        pincel.fillStyle = Math.random() < 0.06 ? '#FFFFFF' : '#E52421';
        pincel.fillText(elegir(letras), columna * tamano, y * tamano);
        gotas[columna] = y * tamano > alto && Math.random() > 0.96 ? 0 : y + 1;
      });
      await control.esperar(45);
    }
    control.imprimir(segunIdioma(`Saliste de la Matrix. Seguí explorando: ${boton('ls')}`, `You left the Matrix. Keep exploring: ${boton('ls')}`));
  }

  // ---- sl: LAIKA cruza la terminal (en vez del trencito) ----
  const LAIKA_DIBUJO = [
    ['   __          ', '  /o \\_______  ', ' <___ LAIKA  ] ', '     /\\    /\\  '],
    ['   __          ', '  /o \\_______  ', ' <___ LAIKA  ] ', '     ||    ||  '],
  ];
  async function laikaCamina(control) {
    const ancho = Math.min(letrasPorLinea(), 110);
    const panel = control.imprimir('');
    const largo = LAIKA_DIBUJO[0][0].length;
    const pasos = pocoMovimiento.matches ? [Math.floor(ancho / 2)] : Array.from({ length: ancho + largo }, (_, i) => ancho - i);
    for (const [numero, x] of pasos.entries()) {
      const dibujo = LAIKA_DIBUJO[Math.floor(numero / 2) % 2];
      const lineas = dibujo.map((linea) => {
        const visible = x >= 0 ? ' '.repeat(x) + linea : linea.slice(-x);
        return sinHtml(visible.slice(0, ancho));
      });
      panel.innerHTML = pre(color('rojo', lineas.join('\n')));
      await control.esperar(38);
    }
    panel.innerHTML = '';
    control.imprimir(segunIdioma('LAIKA cruzó la terminal sin chocar con nada (guardia LiDAR ✓) 🐕', 'LAIKA crossed the terminal without hitting anything (LiDAR guard ✓) 🐕'));
  }

  // ---- hack: el clásico de las películas ----
  async function hackear(control, objetivo = 'nasa') {
    const blanco = sinHtml(objetivo);
    control.imprimir(color('verde', segunIdioma(`Iniciando hackeo sobre ${blanco}…`, `Starting hack on ${blanco}…`)));
    const tareas = segunIdioma(
      ['salteando el firewall', 'descifrando contraseñas', 'entrando al mainframe', 'borrando huellas'],
      ['bypassing firewall', 'cracking passwords', 'accessing mainframe', 'covering tracks']);
    for (const tarea of tareas) {
      const linea = control.imprimir('');
      for (let avance = 0; avance <= 100; avance += Math.round(azar(6, 19))) {
        const lleno = Math.round(Math.min(avance, 100) / 10);
        linea.innerHTML = pre(`[${color('verde', '█'.repeat(lleno))}${'░'.repeat(10 - lleno)}] ${tarea} ${Math.min(avance, 100)}%`);
        await control.esperar(70);
      }
      linea.innerHTML = pre(`[${color('verde', '██████████')}] ${tarea} 100%`);
    }
    await control.esperar(400);
    control.imprimir(color('rojo', `<b>${segunIdioma('ACCESO DENEGADO', 'ACCESS DENIED')}</b>`));
    control.imprimir(segunIdioma(
      `Esto es un portfolio, no la NASA 😅 (aunque tengo un repo que se llama nasa…). Si te gusta romper cosas, hablemos: ${boton('/contacto')}`,
      `This is a portfolio, not NASA 😅 (although I do have a repo called nasa…). If you like breaking things, let’s talk: ${boton('/contacto')}`));
  }

  // ---- neurolinked --demo: EEG → predicción → luz ----
  async function neurolinkedDemo(control) {
    const pasos = segunIdioma(
      ['Cargando EEGClassificationModel_best.pt', 'Leyendo demo.edf (EEG · imaginación motora)', 'MNE: paso banda · notch · normalización por canal'],
      ['Loading EEGClassificationModel_best.pt', 'Reading demo.edf (EEG · motor imagery)', 'MNE: band-pass · notch · per-channel normalization']);
    for (const paso of pasos) {
      const linea = control.imprimir(color('gris', `${sinHtml(paso)}…`));
      await control.esperar(azar(450, 800));
      linea.innerHTML = `${sinHtml(paso)}… ${color('verde', '✓')}`;
    }
    const ancho = Math.min(letrasPorLinea() - 6, 64);
    const barras = '▁▂▃▄▅▆▇█';
    const canales = ['C3', 'Cz', 'C4'].map((nombre, i) => ({ nombre, fase: azar(0, 6), frecuencia: 0.35 + i * 0.12, muestras: [] }));
    const panel = control.imprimir('');
    const cuadros = pocoMovimiento.matches ? ancho : ancho + 30;
    for (let t = 0; t < cuadros; t += 1) {
      canales.forEach((canal) => {
        const valor = Math.sin(t * canal.frecuencia + canal.fase) * 0.6 + azar(-0.4, 0.4);
        canal.muestras.push(barras[Math.max(0, Math.min(7, Math.round((valor + 1) * 3.5)))]);
        if (canal.muestras.length > ancho) canal.muestras.shift();
      });
      if (t >= ancho - 1 || !pocoMovimiento.matches) {
        panel.innerHTML = pre(canales.map((canal) => `${color('gris', canal.nombre.padEnd(4))}${color('rojo', canal.muestras.join(''))}`).join('\n'));
      }
      if (!pocoMovimiento.matches) await control.esperar(55);
    }
    const probabilidad = azar(0.78, 0.94).toFixed(2);
    control.imprimir(pre([
      `${segunIdioma('Predicción', 'Prediction')}: ${color('blanco', `<b>${segunIdioma('mano izquierda', 'left hand')}</b>`)}  (p = ${probabilidad})`,
      `→ Tuya: switch_led = true   💡 ${segunIdioma('luz encendida', 'light on')}`,
    ].join('\n')));
    control.imprimir(color('gris', segunIdioma(`demo con datos simulados · el proyecto real: `, `demo with simulated data · the real project: `)) + boton('cd ~/proyectos/neurolinked && ls', '~/proyectos/neurolinked'));
  }

  // ---- ping ----
  async function hacerPing(control, destino = 'benyamin') {
    const host = sinHtml(destino);
    control.imprimir(pre(`PING ${host}: 56 data bytes`));
    const tiempos = [];
    for (let secuencia = 0; secuencia < 4; secuencia += 1) {
      await control.esperar(650);
      const tiempo = azar(8, 32);
      tiempos.push(tiempo);
      control.imprimir(pre(`64 bytes from ${host}: icmp_seq=${secuencia} ttl=64 time=${tiempo.toFixed(1)} ms`));
    }
    const promedio = tiempos.reduce((a, b) => a + b, 0) / tiempos.length;
    control.imprimir(pre(`--- ${host} ping statistics ---\n4 packets transmitted, 4 received, 0% packet loss\nround-trip avg = ${promedio.toFixed(1)} ms`));
    if (/benyamin|benja/i.test(destino)) control.imprimir(segunIdioma(`Responde rápido. Escribile: ${boton('/email')}`, `Fast reply. Write to him: ${boton('/email')}`));
  }

  // ---- café y mate ----
  async function preparar(control, bebida) {
    const esMate = bebida === 'mate';
    const pasos = esMate
      ? segunIdioma(['calentando el agua a 80 °C (nunca hervida)', 'cargando la yerba', 'cebando'], ['heating water to 80 °C (never boiling)', 'loading the yerba', 'pouring'])
      : segunIdioma(['moliendo el café', 'calentando el agua', 'sirviendo'], ['grinding the coffee', 'heating the water', 'pouring']);
    for (const paso of pasos) {
      const linea = control.imprimir('');
      for (let avance = 0; avance <= 10; avance += 1) {
        linea.innerHTML = pre(`${esMate ? '🧉' : '☕'} [${'█'.repeat(avance)}${'░'.repeat(10 - avance)}] ${paso}`);
        await control.esperar(60);
      }
    }
    control.imprimir(esMate
      ? segunIdioma('Listo, mate servido 🧉 Ahora sí, a programar.', 'Done, mate served 🧉 Now let’s code.')
      : segunIdioma(`Listo ☕ Si querés uno de verdad: ${boton('/proyecto menta', 'Menta Café')}`, `Done ☕ If you want a real one: ${boton('/proyecto menta', 'Menta Café')}`));
  }

  // ---- npm install ----
  async function instalar(control, paquete) {
    const nombre = sinHtml(paquete || segunIdioma('motivacion', 'motivation'));
    const linea = control.imprimir('');
    const giro = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
    for (let vuelta = 0; vuelta < 18; vuelta += 1) {
      linea.innerHTML = pre(`${color('rojo', giro[vuelta % giro.length])} ${segunIdioma('instalando', 'installing')} ${nombre}…`);
      await control.esperar(70);
    }
    linea.innerHTML = pre(`added 1 package (${nombre}@latest) in 1.3s\n${color('verde', '0 vulnerabilities')}`);
  }

  // ---- gh repo list: los repos en vivo desde GitHub ----
  async function listarRepos(control) {
    control.imprimir(color('gris', segunIdioma('Consultando github.com/Bensagra…', 'Asking github.com/Bensagra…')));
    try {
      const respuesta = await fetch('https://api.github.com/users/Bensagra/repos?per_page=100&sort=pushed');
      if (control.parado) return;
      if (!respuesta.ok) throw new Error(String(respuesta.status));
      const repos = (await respuesta.json()).filter((repo) => !repo.fork);
      const filas = repos.slice(0, 14).map((repo) => [
        `<a href="${sinHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">${sinHtml(repo.name)}</a>`,
        `${sinHtml(repo.language || '—')} · ${sinHtml((repo.pushed_at || '').slice(0, 7))}`,
      ]);
      control.imprimir(tabla(filas), 'caja');
      control.imprimir(segunIdioma(
        `${repos.length} repos públicos · los más interesantes están en ${boton('cd ~/github && ls', '~/github')} y ${boton('cd ~/proyectos && ls', '~/proyectos')}`,
        `${repos.length} public repos · the most interesting ones are in ${boton('cd ~/github && ls', '~/github')} and ${boton('cd ~/proyectos && ls', '~/proyectos')}`));
    } catch {
      control.imprimir(segunIdioma(`No pude conectarme con GitHub. Mirá los que tengo guardados: ${boton('cd ~/github && ls', '~/github')}`, `Couldn’t reach GitHub. See the saved ones: ${boton('cd ~/github && ls', '~/github')}`));
    }
  }

  // ---- cat de un archivo que vive en GitHub (código real de LAIKA) ----
  const codigoDescargado = new Map();
  const LINEAS_A_MOSTRAR = 45;
  async function leerDeGithub(control, ruta) {
    const [usuario, repo, rama, ...resto] = ruta.split('/');
    const enlace = `https://github.com/${usuario}/${repo}/blob/${rama}/${resto.join('/')}`;
    let codigo = codigoDescargado.get(ruta);
    if (!codigo) {
      const linea = control.imprimir(color('gris', segunIdioma(`descargando ${sinHtml(resto.join('/'))} de GitHub…`, `downloading ${sinHtml(resto.join('/'))} from GitHub…`)));
      try {
        const respuesta = await fetch(`https://raw.githubusercontent.com/${ruta}`);
        if (!respuesta.ok) throw new Error(String(respuesta.status));
        codigo = await respuesta.text();
        codigoDescargado.set(ruta, codigo);
        linea.remove();
      } catch {
        linea.innerHTML = segunIdioma(`No pude descargarlo. Miralo en GitHub: <a href="${enlace}" target="_blank" rel="noopener noreferrer">${enlace}</a>`, `Couldn’t download it. See it on GitHub: <a href="${enlace}" target="_blank" rel="noopener noreferrer">${enlace}</a>`);
        return;
      }
    }
    if (control.parado) return;
    const lineas = codigo.split('\n');
    control.imprimir(pre(resaltarCodigo(lineas.slice(0, LINEAS_A_MOSTRAR))));
    if (lineas.length > LINEAS_A_MOSTRAR) {
      control.imprimir(color('gris', segunIdioma(`… ${lineas.length - LINEAS_A_MOSTRAR} líneas más · `, `… ${lineas.length - LINEAS_A_MOSTRAR} more lines · `)) + `<a href="${enlace}" target="_blank" rel="noopener noreferrer">${segunIdioma('ver completo en GitHub', 'see it all on GitHub')}</a>`);
    }
  }

  // Colores simples para código y markdown
  const PALABRAS_CLAVE = /\b(const|let|var|function|return|import|from|export|default|class|def|if|elif|else|for|while|with|try|except|finally|raise|async|await|lambda|in|not|and|or|is|None|True|False|self|pass|yield|new|this|null|true|false)\b/g;
  function resaltarCodigo(lineas) {
    let enDocstring = false;
    return lineas.map((linea) => {
      const triples = (linea.match(/"""|'''/g) || []).length;
      if (enDocstring || triples) {
        if (triples % 2 === 1) enDocstring = !enDocstring;
        return color('gris', sinHtml(linea));
      }
      const limpia = linea.trim();
      if (limpia.startsWith('#') || limpia.startsWith('//')) return color('gris', sinHtml(linea));
      return linea.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/)
        .map((trozo, numero) => (numero % 2 ? color('ambar', sinHtml(trozo)) : sinHtml(trozo).replace(PALABRAS_CLAVE, (palabra) => color('rojo', palabra))))
        .join('');
    }).join('\n');
  }
  function pintarArchivo(nombre, contenido) {
    const lineas = String(contenido).split('\n');
    if (/\.(py|ts|js|json)$/.test(nombre)) return resaltarCodigo(lineas);
    if (nombre.endsWith('.md')) {
      return lineas.map((linea) => {
        if (/^#\s/.test(linea)) return color('rojo', `<b>${conEnlaces(linea)}</b>`);
        if (/^- /.test(linea)) return `${color('rojo', '→')} ${conEnlaces(linea.slice(2))}`;
        return conEnlaces(linea);
      }).join('\n');
    }
    return lineas.map(conEnlaces).join('\n');
  }


  /* ------------------------------------------------------------------------
     6. COMANDOS
     Cada comando: nombre, alias, grupo (para /help), qué hace (es / en),
     y correr(argumentos) que devuelve lo que se imprime.
     · barra: true    se muestra como /comando en la ayuda
     · caja: true     la respuesta va en la caja punteada del Figma
     · rutas: true    Tab completa carpetas y archivos
     · muestra        cómo aparece en /help (si lleva algo después)
     ------------------------------------------------------------------------ */
  const sinArchivo = (comando, ruta) => ({ error: `${comando}: ${sinHtml(ruta)}: ${segunIdioma('no existe ese archivo o carpeta', 'no such file or directory')}` });

  function listar(argumentos) {
    const opciones = argumentos.filter((a) => a.startsWith('-')).join('');
    const ruta = argumentos.find((a) => !a.startsWith('-')) || '.';
    const destino = resolver(ruta);
    if (!destino) return sinArchivo('ls', ruta);
    const { nodo, camino } = destino;
    if (!nodo.carpeta) return sinHtml(nombreDe(camino));
    const entradas = entradasDe(nodo, opciones.includes('a'));
    if (!entradas.length) return color('gris', segunIdioma('(carpeta vacía)', '(empty folder)'));

    const entrada = ([nombre, hijo]) => {
      const ruta = rutaVisible([...camino, nombre]);
      if (hijo.carpeta) return `<button type="button" class="consola__archivo ls--carpeta" data-comando="${sinHtml(`cd ${ruta} && ls`)}">${sinHtml(nombre)}/</button>`;
      const tipo = nombre.startsWith('.') ? 'ls--oculto' : hijo.remoto ? 'ls--codigo' : hijo.binario || hijo.imagen ? 'ls--binario' : 'ls--texto';
      const accion = hijo.binario || hijo.imagen ? `open ${ruta}` : `cat ${ruta}`;
      return `<button type="button" class="consola__archivo ${tipo}" data-comando="${sinHtml(accion)}">${sinHtml(nombre)}</button>`;
    };
    if (opciones.includes('l')) {
      const fecha = new Date().toLocaleDateString('es-AR', { day: '2-digit', month: 'short' });
      const filas = entradas.map(([nombre, hijo]) => {
        const tamano = hijo.carpeta ? '4.0K' : hijo.remoto ? '—' : hijo.binario || hijo.imagen ? '1.2M' : `${(String(traducir(hijo.texto) || '').length / 1000).toFixed(1)}K`;
        return `${color('gris', hijo.carpeta ? 'drwxr-xr-x' : '-rw-r--r--')}  benyamin  ${tamano.padStart(5)}  ${fecha}  ${entrada([nombre, hijo])}`;
      });
      return pre(filas.join('\n'));
    }
    return `<div class="consola__ls">${entradas.map(entrada).join('')}</div>`;
  }

  function dibujarArbol(argumentos) {
    const ocultos = argumentos.includes('-a');
    const ruta = argumentos.find((a) => !a.startsWith('-')) || '.';
    const destino = resolver(ruta);
    if (!destino) return sinArchivo('tree', ruta);
    if (!destino.nodo.carpeta) return sinHtml(nombreDe(destino.camino));
    const lineas = [color('rojo', `<b>${sinHtml(rutaVisible(destino.camino))}</b>`)];
    let carpetas = 0;
    let archivos = 0;
    const recorrer = (nodo, sangria) => {
      const entradas = entradasDe(nodo, ocultos);
      entradas.forEach(([nombre, hijo], numero) => {
        const ultimo = numero === entradas.length - 1;
        lineas.push(`${color('gris', `${sangria}${ultimo ? '└── ' : '├── '}`)}${hijo.carpeta ? color('rojo', `<b>${sinHtml(nombre)}</b>`) : sinHtml(nombre)}`);
        if (hijo.carpeta) { carpetas += 1; recorrer(hijo, sangria + (ultimo ? '    ' : '│   ')); } else archivos += 1;
      });
    };
    recorrer(destino.nodo, '');
    lineas.push('', segunIdioma(`${carpetas} carpetas, ${archivos} archivos`, `${carpetas} directories, ${archivos} files`));
    return pre(lineas.join('\n'));
  }

  async function leer(argumentos) {
    const rutas = argumentos.filter((a) => !a.startsWith('-'));
    if (!rutas.length) return { error: segunIdioma(`cat: falta el archivo. Probá ${boton('cat sobre-mi.md')}`, `cat: missing file. Try ${boton('cat sobre-mi.md')}`) };
    for (const ruta of rutas) {
      const destino = resolver(ruta);
      if (!destino) { imprimir(sinArchivo('cat', ruta).error); return false; }
      const { nodo, camino } = destino;
      const nombre = nombreDe(camino);
      if (nodo.carpeta) { imprimir(segunIdioma(`cat: ${sinHtml(nombre)}: es una carpeta. Probá ${boton(`ls ${rutaVisible(camino)}`)}`, `cat: ${sinHtml(nombre)}: is a directory. Try ${boton(`ls ${rutaVisible(camino)}`)}`)); return false; }
      if (nodo.binario || nodo.imagen) { imprimir(segunIdioma(`cat: ${sinHtml(nombre)} no es texto. Probá ${boton(`open ${rutaVisible(camino)}`)}`, `cat: ${sinHtml(nombre)} isn’t text. Try ${boton(`open ${rutaVisible(camino)}`)}`)); continue; }
      if (nodo.remoto) { await correrPrograma((control) => leerDeGithub(control, nodo.remoto)); continue; }
      const contenido = pintarArchivo(nombre, traducir(nodo.texto) || '');
      // Los .md se ajustan al ancho; diagramas y código mantienen su forma (scroll de costado)
      imprimir(nombre.endsWith('.md') ? `<pre class="consola__pre consola__pre--parrafos">${contenido}</pre>` : pre(contenido));
    }
    return null;
  }

  function abrir(argumentos) {
    const ruta = argumentos[0];
    if (!ruta) return { error: segunIdioma(`open: ¿qué abro? Ej: ${boton('open cv.pdf')} · ${boton('open ~/proyectos/laika')}`, `open: open what? E.g. ${boton('open cv.pdf')} · ${boton('open ~/proyectos/laika')}`) };
    if (/^https?:\/\//i.test(ruta)) return abrirEnlace(ruta, ruta);
    const destino = resolver(ruta);
    if (!destino) {
      if (pagina.indiceDeProyecto(ruta) >= 0) return abrirProyecto(ruta);
      return sinArchivo('open', ruta);
    }
    const { nodo, camino } = destino;
    if (nodo.abrir) return nodo.abrir();
    if (nodo.imagen) {
      pagina.ampliarFoto(nodo.imagen.currentSrc || nodo.imagen.src, nodo.imagen.alt);
      return ok(segunIdioma('abriendo la foto', 'opening the photo'));
    }
    if (nodo.enlace) return abrirEnlace(nodo.enlace, nombreDe(camino));
    if (nodo.remoto) {
      const [usuario, repo, rama, ...resto] = nodo.remoto.split('/');
      return abrirEnlace(`https://github.com/${usuario}/${repo}/blob/${rama}/${resto.join('/')}`, nombreDe(camino));
    }
    if (nodo.carpeta) return listar([rutaVisible(camino)]);
    return leer([rutaVisible(camino)]);
  }

  const SECCIONES = {
    inicio: 'inicio', home: 'inicio',
    'sobre-mi': 'sobre-mi', sobre: 'sobre-mi', about: 'sobre-mi',
    liderazgo: 'liderazgo', ort: 'liderazgo', leadership: 'liderazgo',
    frase: 'frase', quote: 'frase', jobs: 'frase',
    proyectos: 'proyectos', projects: 'proyectos', trabajo: 'proyectos', work: 'proyectos',
    terminal: 'terminal', consola: 'terminal',
    contacto: 'contacto', contact: 'contacto',
  };
  const canal = (nombre) => document.querySelector(`[data-canal="${nombre}"]`);
  const LAIKA_HABLA = ['    \\', '     \\    __', '         /o \\_______', '        <___ LAIKA  ]', '            /\\    /\\'];

  const COMANDOS = [
    /* ---- archivos ---- */
    { nombre: 'ls', alias: ['dir'], grupo: 'archivos', muestra: 'ls [-la]', es: 'lo que hay en la carpeta', en: 'what’s in the folder', rutas: true,
      correr: listar },
    { nombre: 'll', alias: [], grupo: 'oculto', es: 'ls -l', en: 'ls -l', rutas: true, correr: (a) => listar(['-l', ...a]) },
    { nombre: 'cd', alias: [], grupo: 'archivos', muestra: 'cd <carpeta>', es: 'entrar a una carpeta (cd .. para volver)', en: 'go into a folder (cd .. to go back)', rutas: 'carpetas', prellenar: true,
      correr: ([ruta = '~']) => {
        const destino = resolver(ruta);
        if (!destino) return sinArchivo('cd', ruta);
        if (!destino.nodo.carpeta) return { error: `cd: ${segunIdioma('no es una carpeta', 'not a directory')}: ${sinHtml(ruta)}` };
        directorioAnterior = directorio;
        directorio = destino.camino;
        actualizarPrompt();
        return null;
      } },
    { nombre: 'pwd', alias: [], grupo: 'archivos', es: 'dónde estás', en: 'where you are', correr: () => sinHtml(rutaCompleta(directorio)) },
    { nombre: 'cat', alias: ['less', 'more', 'bat', 'head'], grupo: 'archivos', muestra: 'cat <archivo>', es: 'leer un archivo', en: 'read a file', rutas: true, prellenar: true, correr: leer },
    { nombre: 'tree', alias: [], grupo: 'archivos', es: 'todas las carpetas de una', en: 'every folder at once', rutas: 'carpetas', correr: dibujarArbol },
    { nombre: 'open', alias: ['abrir', 'xdg-open', 'start'], grupo: 'archivos', muestra: 'open <algo>', es: 'abrir un proyecto, un link o el CV', en: 'open a project, a link or the CV', rutas: true, prellenar: true, correr: abrir },

    /* ---- navegar por la página ---- */
    { nombre: 'ir', alias: ['go', 'goto'], grupo: 'navegar', barra: true, muestra: '/ir <pantalla>', es: 'ir a una pantalla de la página', en: 'go to a screen of the page', prellenar: true,
      argumentos: ['inicio', 'sobre-mi', 'liderazgo', 'frase', 'proyectos', 'terminal', 'contacto'],
      correr: ([destino = '']) => {
        const id = SECCIONES[destino.toLowerCase().replace(/^\.?\/?|\/$/g, '')];
        if (id) return irDesdeConsola(id);
        const opciones = ['inicio', 'sobre-mi', 'proyectos', 'contacto'].map((d) => boton(`/ir ${d}`)).join(' ');
        return { error: segunIdioma(`no existe la pantalla “${sinHtml(destino)}”. Probá: ${opciones}`, `there’s no screen “${sinHtml(destino)}”. Try: ${opciones}`) };
      } },
    { nombre: 'inicio', alias: ['home'], grupo: 'navegar', barra: true, es: 'pantalla de inicio', en: 'home screen', correr: () => irDesdeConsola('inicio') },
    { nombre: 'sobre-mi', alias: ['about', 'sobremi'], grupo: 'navegar', barra: true, es: 'quién soy', en: 'about me', correr: () => irDesdeConsola('sobre-mi') },
    { nombre: 'liderazgo', alias: ['ort', 'leadership'], grupo: 'navegar', barra: true, es: 'liderazgo y ORT', en: 'leadership & ORT', correr: () => irDesdeConsola('liderazgo') },
    { nombre: 'frase', alias: ['quote', 'jobs'], grupo: 'navegar', barra: true, es: 'la frase que me guía', en: 'the quote that guides me', correr: () => irDesdeConsola('frase') },
    { nombre: 'contacto', alias: ['contact'], grupo: 'navegar', barra: true, es: 'pantalla de contacto', en: 'contact screen', correr: () => irDesdeConsola('contacto') },

    /* ---- proyectos ---- */
    { nombre: 'proyectos', alias: ['projects'], grupo: 'proyectos', barra: true, es: 'lista de proyectos', en: 'project list', caja: true,
      correr: () => tabla(pagina.tarjetas().map((tarjeta, i) => [
        boton(`/proyecto ${i + 1}`, `${String(i + 1).padStart(2, '0')} ${textoDe('.proyecto__nombre', tarjeta)}`),
        sinHtml(textoDe('.proyecto__subtitulo', tarjeta)),
      ])) + `<br>${segunIdioma('Tocá uno, o recorré las carpetas:', 'Click one, or browse the folders:')} ${boton('cd ~/proyectos && ls', 'cd ~/proyectos')}` },
    { nombre: 'proyecto', alias: ['project', 'ver'], grupo: 'proyectos', barra: true, muestra: '/proyecto <n>', es: 'abrir la ficha: /proyecto 2 · /proyecto laika', en: 'open a project: /proyecto 2 · /proyecto laika', prellenar: true,
      argumentos: () => pagina.tarjetas().map((t) => t.dataset.proyecto),
      correr: ([pedido = '']) => abrirProyecto(pedido) },
    { nombre: 'laika', alias: ['go2'], grupo: 'proyectos', barra: true, es: 'LAIKA, el robot GO2', en: 'LAIKA, the GO2 robot', caja: true,
      correr: async ([opcion]) => {
        if (opcion === '--walk' || opcion === 'walk') { await correrPrograma(laikaCamina); return null; }
        return `LAIKA · Unitree GO2 · 2025–2026<br>edge (Raspberry Pi) → ${segunIdioma('servidor', 'server')} → ${segunIdioma('panel del operador', 'operator dashboard')}<br>${segunIdioma('guardia LiDAR · personas · térmica · exploración · misiones', 'LiDAR guard · people · thermal · exploration · missions')}<br><br>${boton('ssh laika', segunIdioma('→ conectarse (demo)', '→ connect (demo)'))}   ${boton('cd ~/proyectos/laika && ls', '→ ~/proyectos/laika')}   ${boton('/proyecto laika', segunIdioma('→ ficha completa', '→ full project'))}`;
      } },
    { nombre: 'ssh', alias: [], grupo: 'proyectos', muestra: 'ssh laika', comando: 'ssh laika', es: 'conectarse a LAIKA (demo en vivo)', en: 'connect to LAIKA (live demo)', argumentos: ['laika'],
      correr: async ([destino = '']) => {
        const host = destino.toLowerCase().replace(/^.*@/, '');
        if (['laika', 'go2', 'go2_01', 'robot'].includes(host)) { await correrPrograma(sshLaika); return null; }
        if (!host) return { error: segunIdioma(`ssh: ¿a dónde? Probá ${boton('ssh laika')}`, `ssh: where to? Try ${boton('ssh laika')}`) };
        return { error: `ssh: connect to host ${sinHtml(destino)} port 22: ${segunIdioma('acá sólo vive LAIKA →', 'only LAIKA lives here →')} ${boton('ssh laika')}` };
      } },
    { nombre: 'neurolinked', alias: ['neuro', 'eeg'], grupo: 'proyectos', muestra: 'neurolinked --demo', comando: 'neurolinked --demo', es: 'del cerebro a la luz (demo)', en: 'from brain to light (demo)', argumentos: ['--demo'],
      correr: async (argumentos) => {
        if (argumentos.some((a) => /demo/.test(a))) { await correrPrograma(neurolinkedDemo); return null; }
        return segunIdioma(
          `NeuroLinked · EEG + IA → domótica. Probá ${boton('neurolinked --demo')} o ${boton('cd ~/proyectos/neurolinked && ls', 'cd ~/proyectos/neurolinked')}`,
          `NeuroLinked · EEG + AI → smart home. Try ${boton('neurolinked --demo')} or ${boton('cd ~/proyectos/neurolinked && ls', 'cd ~/proyectos/neurolinked')}`);
      } },
    { nombre: 'gh', alias: [], grupo: 'proyectos', muestra: 'gh repo list', comando: 'gh repo list', es: 'mis repos, en vivo desde GitHub', en: 'my repos, live from GitHub', argumentos: ['repo list'],
      correr: async (argumentos) => {
        if (argumentos.join(' ').includes('repo') || argumentos.includes('repos')) { await correrPrograma(listarRepos); return null; }
        return abrirEnlace(canal('github') && canal('github').href, 'GitHub');
      } },

    /* ---- sobre mí ---- */
    { nombre: 'whoami', alias: ['quien', 'quiensoy', 'yo'], grupo: 'sobre-mi', barra: true, es: 'quién soy, en una línea', en: 'who I am, in one line', caja: true,
      correr: () => segunIdioma('Benyamin Sagranichne — Backend Developer &amp; Builder · CABA, Argentina · ORT Belgrano (2022–2026) · inglés C1', 'Benyamin Sagranichne — Backend Developer &amp; Builder · CABA, Argentina · ORT Belgrano (2022–2026) · English C1') },
    { nombre: 'neofetch', alias: ['fastfetch', 'screenfetch'], grupo: 'sobre-mi', es: 'mi “ficha técnica”', en: 'my “system info”',
      correr: () => {
        const logo = ['██████  ', '██   ██ ', '██████  ', '██   ██ ', '██████  '].join('\n');
        const dato = (clave, valor) => `${color('rojo', `<b>${clave.padEnd(10)}</b>`)}${valor}`;
        const info = [
          `${color('rojo', '<b>benyamin</b>')}@${color('rojo', '<b>portfolio</b>')}`,
          '──────────────────',
          dato('OS', segunIdioma('PortfolioOS (HTML + CSS + JS, sin frameworks)', 'PortfolioOS (HTML + CSS + JS, no frameworks)')),
          dato('Host', 'Buenos Aires, Argentina'),
          dato('Kernel', segunIdioma('mate 🧉 + café ☕', 'mate 🧉 + coffee ☕')),
          dato('Uptime', `${minutosAbierta()} min`),
          dato('Shell', 'zsh'),
          dato(segunIdioma('Rol', 'Role'), 'Backend developer &amp; builder'),
          dato('Stack', sinHtml(stack().join(' · '))),
          dato(segunIdioma('Proyectos', 'Projects'), `${pagina.tarjetas().length}  ${color('gris', '(ls ~/proyectos)')}`),
          dato('Robot', 'Unitree GO2 · LAIKA'),
          dato(segunIdioma('Idiomas', 'Languages'), segunIdioma('español · inglés C1', 'Spanish · English C1')),
          '',
          `<span class="consola__colores">${['#171716', '#E52421', '#10B981', '#F59E0B', '#8C8C89', '#F4F1EA', '#FFFFFF'].map((c) => `<i style="background:${c}"></i>`).join('')}</span>`,
        ].join('\n');
        return `<div class="consola__neofetch">${pre(color('rojo', logo))}${pre(info)}</div>`;
      } },
    { nombre: 'bio', alias: ['biografia'], grupo: 'sobre-mi', barra: true, es: 'mi biografía', en: 'my bio', caja: true,
      correr: () => sinHtml(textoDe('.sobre-mi__biografia .texto-cuerpo')) },
    { nombre: 'stack', alias: ['tecnologias', 'tech'], grupo: 'sobre-mi', barra: true, es: 'con qué trabajo', en: 'what I work with', caja: true,
      correr: () => stack().map(sinHtml).join('  ·  ') },
    { nombre: 'experiencia', alias: ['experience', 'trabajo'], grupo: 'sobre-mi', barra: true, es: 'experiencia', en: 'experience', caja: true,
      correr: () => tabla([
        ['2025', segunIdioma(`Scraping App · Los Ángeles, EE.UU. (freelance) ${boton('/proyecto scraping', '→ ficha')}`, `Scraping App · Los Angeles, USA (freelance) ${boton('/proyecto scraping', '→ details')}`)],
        ['2025–26', segunIdioma(`LAIKA · líder del proyecto en ORT ${boton('/proyecto laika', '→ ficha')}`, `LAIKA · project lead at ORT ${boton('/proyecto laika', '→ details')}`)],
        ['2023–25', segunIdioma('Guía · Museo Ana Frank (CABA)', 'Guide · Anne Frank Museum (Buenos Aires)')],
        ['2022–26', segunIdioma('ORT Belgrano · Bachiller en TIC', 'ORT Belgrano · ICT high school')],
      ]) },
    { nombre: 'hitos', alias: ['milestones'], grupo: 'sobre-mi', barra: true, es: 'hitos de liderazgo', en: 'leadership milestones', caja: true,
      correr: () => tabla(Array.from(document.querySelectorAll('.hito')).map((hito) => [
        sinHtml(textoDe('.hito__fecha', hito)), `${sinHtml(textoDe('.hito__titulo', hito))} <span class="c-gris">· ${sinHtml(textoDe('.hito__detalle', hito))}</span>`,
      ])) },
    { nombre: 'git', alias: [], grupo: 'sobre-mi', muestra: 'git log', comando: 'git log', es: 'mi carrera, en commits', en: 'my career, as commits', argumentos: ['log', 'log --oneline', 'status', 'blame', 'push'],
      correr: ([accion = 'log', ...resto]) => {
        const commits = DATOS.gitLog || [];
        switch (accion.toLowerCase()) {
          case 'log':
            if (resto.includes('--oneline')) return pre(commits.map((c) => `${color('ambar', c.hash)} ${sinHtml(segunIdioma(c.es, c.en))}`).join('\n'));
            return pre(commits.map((c, i) => `${color('ambar', `commit ${c.hash}${i === 0 ? ` ${color('verde', '(HEAD -&gt; main)')}` : ''}`)}\nAuthor: Benyamin Sagranichne\nDate:   ${c.fecha}\n\n    ${sinHtml(segunIdioma(c.es, c.en))}\n`).join('\n'));
          case 'status':
            return pre(segunIdioma(`En la rama main\nTu rama está al día con 'origin/main'.\n\nArchivos sin seguimiento:\n  ${color('rojo', 'tu-proximo-proyecto/')}`, `On branch main\nYour branch is up to date with 'origin/main'.\n\nUntracked files:\n  ${color('rojo', 'your-next-project/')}`)) + segunIdioma(`Para agregarlo: ${boton('/contacto')}`, `To add it: ${boton('/contacto')}`);
          case 'blame': return segunIdioma('Benyamin Sagranichne — todas las líneas (y los bugs también).', 'Benyamin Sagranichne — every line (and the bugs too).');
          case 'push': return pre('Everything up-to-date');
          case 'pull': return pre('Already up to date.');
          default: return { error: `git: '${sinHtml(accion)}' ${segunIdioma('no es un comando de git. Probá', 'is not a git command. Try')} ${boton('git log')}` };
        }
      } },

    /* ---- contacto ---- */
    { nombre: 'email', alias: ['mail', 'correo'], grupo: 'contacto', barra: true, es: 'copia mi email', en: 'copies my email',
      correr: () => {
        const direccion = (canal('email') ? canal('email').href : 'mailto:bensagra@gmail.com').replace(/^mailto:/, '');
        if (navigator.clipboard) navigator.clipboard.writeText(direccion).catch(() => {});
        return ok(segunIdioma(`email copiado: <a href="mailto:${direccion}">${direccion}</a>`, `email copied: <a href="mailto:${direccion}">${direccion}</a>`));
      } },
    { nombre: 'github', alias: [], grupo: 'contacto', barra: true, es: 'abre mi GitHub', en: 'opens my GitHub', correr: () => abrirEnlace(canal('github') && canal('github').href, 'GitHub') },
    { nombre: 'linkedin', alias: ['in'], grupo: 'contacto', barra: true, es: 'abre mi LinkedIn', en: 'opens my LinkedIn', correr: () => abrirEnlace(canal('linkedin') && canal('linkedin').href, 'LinkedIn') },
    { nombre: 'cv', alias: ['resume', 'curriculum'], grupo: 'contacto', barra: true, es: 'abre mi CV (PDF)', en: 'opens my CV (PDF)', correr: () => abrirEnlace(canal('cv') && canal('cv').href, 'CV') },
    { nombre: 'canales', alias: ['links'], grupo: 'contacto', barra: true, es: 'todos mis links', en: 'all my links', caja: true,
      correr: () => tabla(Array.from(document.querySelectorAll('.canal')).map((enlace) => [enlace.dataset.canal, `<a href="${enlace.href}" target="_blank" rel="noopener noreferrer">${sinHtml(enlace.textContent.trim())}</a>`])) },

    /* ---- para jugar ---- */
    { nombre: 'matrix', alias: [], grupo: 'jugar', es: 'entrar a la Matrix', en: 'enter the Matrix', correr: async () => { await correrPrograma(matrix); return null; } },
    { nombre: 'sl', alias: ['walk', 'pasear'], grupo: 'jugar', es: 'LAIKA sale a pasear', en: 'LAIKA goes for a walk', correr: async () => { await correrPrograma(laikaCamina); return null; } },
    { nombre: 'top', alias: ['htop'], grupo: 'jugar', es: 'qué está corriendo', en: 'what’s running', correr: async () => { await correrPrograma(top); return null; } },
    { nombre: 'hack', alias: ['hackear'], grupo: 'jugar', muestra: 'hack', es: 'hackear la NASA (?)', en: 'hack NASA (?)', correr: async ([objetivo]) => { await correrPrograma((control) => hackear(control, objetivo)); return null; } },
    { nombre: 'ping', alias: [], grupo: 'jugar', muestra: 'ping', es: '¿estoy?', en: 'am I there?', correr: async ([destino]) => { await correrPrograma((control) => hacerPing(control, destino)); return null; } },
    { nombre: 'cowsay', alias: ['laikasay', 'say'], grupo: 'jugar', muestra: 'cowsay <texto>', es: 'LAIKA dice lo que escribas', en: 'LAIKA says what you type', prellenar: true,
      correr: (palabras) => {
        const frase = palabras.join(' ') || segunIdioma('¡guau! escribí algo después de cowsay', 'woof! type something after cowsay');
        const lineas = [];
        frase.split(' ').forEach((palabra) => {
          if (!lineas.length || (lineas[lineas.length - 1] + ' ' + palabra).length > 34) lineas.push(palabra);
          else lineas[lineas.length - 1] += ` ${palabra}`;
        });
        const ancho = Math.max(...lineas.map((l) => l.length));
        const globo = [` ${'_'.repeat(ancho + 2)}`, ...lineas.map((l, i) => {
          const [abre, cierra] = lineas.length === 1 ? ['<', '>'] : i === 0 ? ['/', '\\'] : i === lineas.length - 1 ? ['\\', '/'] : ['|', '|'];
          return `${abre} ${l.padEnd(ancho)} ${cierra}`;
        }), ` ${'-'.repeat(ancho + 2)}`];
        return pre(`${sinHtml(globo.join('\n'))}\n${color('rojo', sinHtml(LAIKA_HABLA.join('\n')))}`);
      } },
    { nombre: 'fortune', alias: ['frase-random', 'suerte'], grupo: 'jugar', es: 'una frase al azar', en: 'a random line', correr: () => `${color('rojo', '❝')} ${sinHtml(traducir(elegir(DATOS.fortunas || [{ es: '…', en: '…' }])))}` },
    { nombre: 'cafe', alias: ['coffee', 'café'], grupo: 'jugar', es: 'un café', en: 'a coffee', correr: async () => { await correrPrograma((control) => preparar(control, 'cafe')); return null; } },
    { nombre: 'mate', alias: [], grupo: 'jugar', es: 'un mate', en: 'a mate', correr: async () => { await correrPrograma((control) => preparar(control, 'mate')); return null; } },

    /* ---- consola ---- */
    { nombre: 'help', alias: ['ayuda', '?', 'comandos', 'h'], grupo: 'consola', barra: true, es: 'esta ayuda', en: 'this help', caja: true, correr: () => ayuda() },
    { nombre: 'clear', alias: ['limpiar', 'cls'], grupo: 'consola', es: 'limpia la pantalla (Ctrl+L)', en: 'clears the screen (Ctrl+L)', correr: () => { pantalla.replaceChildren(); return null; } },
    { nombre: 'exit', alias: ['cerrar', 'salir', 'close', 'logout', 'quit'], grupo: 'consola', es: 'cierra la terminal flotante', en: 'closes the floating terminal',
      correr: () => {
        if (!flotando) return segunIdioma(`Estás en la pantalla de la terminal: para salir usá las flechas o ${boton('/inicio')}`, `You’re on the terminal screen: use the arrows or ${boton('/inicio')} to leave`);
        window.setTimeout(cerrarConsola, 150);
        return ok(segunIdioma('hasta luego', 'see you'));
      } },
    { nombre: 'idioma', alias: ['lang', 'language'], grupo: 'consola', barra: true, muestra: '/idioma en|es', es: 'cambia el idioma', en: 'switches language', argumentos: ['es', 'en'], prellenar: true,
      correr: ([idioma = '']) => {
        const pedido = idioma.toLowerCase();
        const elegido = ['en', 'english', 'ingles', 'inglés'].includes(pedido) ? 'en' : ['es', 'español', 'espanol', 'spanish'].includes(pedido) ? 'es' : (pagina.enIngles() ? 'es' : 'en');
        pagina.cambiarIdioma(elegido);
        return ok(elegido === 'en' ? 'language: English' : 'idioma: español');
      } },
    { nombre: 'history', alias: ['historial'], grupo: 'consola', es: 'lo que ya escribiste (!! repite)', en: 'what you typed (!! repeats)',
      correr: () => (escritos.length ? pre(escritos.map((c, i) => `${String(i + 1).padStart(4)}  ${boton(c)}`).join('\n')) : segunIdioma('todavía no escribiste nada', 'nothing yet')) },
    { nombre: 'man', alias: ['manual'], grupo: 'consola', muestra: 'man <comando>', es: 'cómo se usa un comando', en: 'how a command works', prellenar: true,
      argumentos: () => COMANDOS.filter((c) => c.grupo !== 'oculto').map((c) => c.nombre),
      correr: ([nombre = '']) => {
        const comando = buscarComando(nombre.replace(/^\//, '').toLowerCase());
        if (!comando) return { error: segunIdioma(`man: no hay manual para “${sinHtml(nombre)}”. Probá ${boton('man ls')}`, `man: no manual entry for “${sinHtml(nombre)}”. Try ${boton('man ls')}`) };
        return pre([
          `${color('rojo', '<b>NOMBRE / NAME</b>')}\n    ${sinHtml(comando.nombre)} — ${sinHtml(segunIdioma(comando.es, comando.en))}`,
          `${color('rojo', '<b>USO / USAGE</b>')}\n    ${sinHtml(comando.muestra || (comando.barra ? `/${comando.nombre}` : comando.nombre))}`,
          comando.alias.length ? `${color('rojo', '<b>ALIAS</b>')}\n    ${sinHtml(comando.alias.join(', '))}` : '',
        ].filter(Boolean).join('\n\n'));
      } },

    /* ---- escondidos (no aparecen en /help) ---- */
    { nombre: 'echo', alias: ['print'], grupo: 'oculto', es: 'repite lo que escribas', en: 'repeats what you type',
      correr: (palabras) => sinHtml(palabras.join(' ').replace(/\$USER/g, 'visitante').replace(/\$HOME/g, '/home/benyamin').replace(/\$SHELL/g, '/bin/zsh')) },
    { nombre: 'date', alias: ['fecha'], grupo: 'oculto', es: 'fecha y hora en Buenos Aires', en: 'date and time in Buenos Aires',
      correr: () => sinHtml(`${new Date().toLocaleString(pagina.enIngles() ? 'en-US' : 'es-AR', { dateStyle: 'full', timeStyle: 'medium', timeZone: 'America/Argentina/Buenos_Aires' })} (Buenos Aires)`) },
    { nombre: 'uptime', alias: [], grupo: 'oculto', es: 'hace cuánto estás acá', en: 'how long you’ve been here',
      correr: () => sinHtml(segunIdioma(`arriba hace ${minutosAbierta()} min · 1 visitante (vos) · LAIKA: online desde 2025`, `up ${minutosAbierta()} min · 1 visitor (you) · LAIKA: online since 2025`)) },
    { nombre: 'uname', alias: [], grupo: 'oculto', es: 'el sistema', en: 'the system',
      correr: ([opcion]) => (opcion === '-a' ? sinHtml(segunIdioma('PortfolioOS 7.0 portfolio.benyamin hecho-a-mano #1 Buenos Aires zsh', 'PortfolioOS 7.0 portfolio.benyamin handmade #1 Buenos Aires zsh')) : 'PortfolioOS') },
    { nombre: 'hostname', alias: [], grupo: 'oculto', es: 'nombre de la máquina', en: 'machine name', correr: () => 'portfolio.benyamin' },
    { nombre: 'which', alias: ['type'], grupo: 'oculto', es: 'dónde está un comando', en: 'where a command lives',
      correr: ([nombre = '']) => (buscarComando(nombre.toLowerCase()) ? sinHtml(`/usr/local/bin/${nombre}`) : { error: `${sinHtml(nombre)} not found` }) },
    { nombre: 'npm', alias: ['pnpm', 'yarn', 'bun'], grupo: 'oculto', es: 'paquetes', en: 'packages',
      correr: async ([accion = '', paquete]) => {
        if (['install', 'i', 'add'].includes(accion)) { await correrPrograma((control) => instalar(control, paquete)); return null; }
        if (accion === 'run' && paquete === 'dev') return segunIdioma('Ya está corriendo: lo estás mirando 😉', 'Already running: you’re looking at it 😉');
        if (accion === 'test') return ok(segunIdioma(`${pagina.tarjetas().length} proyectos pasan los tests`, `${pagina.tarjetas().length} projects pass the tests`));
        return segunIdioma(`Probá ${boton('npm install motivacion')} o ${boton('npm run dev')}`, `Try ${boton('npm install motivation')} or ${boton('npm run dev')}`);
      } },
    { nombre: 'sudo', alias: ['su', 'doas'], grupo: 'oculto', es: 'superpoderes', en: 'superpowers',
      correr: () => pre(`[sudo] ${segunIdioma('contraseña para', 'password for')} visitante: ********\n`) + color('rojo', segunIdioma('visitante no está en el archivo sudoers. Este incidente será reportado… a nadie 😏', 'visitante is not in the sudoers file. This incident will be reported… to no one 😏')) },
    { nombre: 'rm', alias: ['rmdir'], grupo: 'oculto', es: 'borrar', en: 'delete',
      correr: (argumentos) => {
        const todo = argumentos.some((a) => /^-\w*r/.test(a)) && argumentos.some((a) => ['/', '/*', '*', '~', '.'].includes(a));
        if (todo) { temblar(); return `${color('rojo', `<b>${segunIdioma('¡¿QUÉ HACÉS?!', 'WHAT ARE YOU DOING?!')}</b>`)}<br>${segunIdioma('jaja, no 🙃 LAIKA cuida este portfolio.', 'haha, no 🙃 LAIKA guards this portfolio.')}`; }
        return { error: `rm: ${segunIdioma('permiso denegado: este portfolio es de sólo lectura', 'permission denied: this portfolio is read-only')}` };
      } },
    { nombre: 'mkdir', alias: ['touch', 'mv', 'cp', 'chmod', 'nano-crear'], grupo: 'oculto', es: 'crear archivos', en: 'create files',
      correr: () => ({ error: segunIdioma(`permiso denegado: sistema de sólo lectura. ¿Querés crear algo juntos? ${boton('/contacto')}`, `permission denied: read-only system. Want to build something together? ${boton('/contacto')}`) }) },
    { nombre: 'vim', alias: ['vi', 'nvim', 'nano', 'emacs', 'code'], grupo: 'oculto', es: 'editor', en: 'editor',
      correr: () => segunIdioma('Abrir vim sin saber salir es un rito de iniciación. Por las dudas: <b>:q!</b> (de nada)', 'Opening vim without knowing how to quit is a rite of passage. Just in case: <b>:q!</b> (you’re welcome)') },
    { nombre: 'hola', alias: ['hello', 'hi', 'buenas', 'hey'], grupo: 'oculto', es: 'saludo', en: 'greeting',
      correr: () => segunIdioma(`¡Hola! 👋 Soy la terminal de Benyamin. Probá ${boton('ls')} o ${boton('/help')}`, `Hi! 👋 I’m Benyamin’s terminal. Try ${boton('ls')} or ${boton('/help')}`) },
    { nombre: 'gracias', alias: ['thanks', 'thx'], grupo: 'oculto', es: 'de nada', en: 'you’re welcome', correr: () => segunIdioma('¡De nada! 😊', 'You’re welcome! 😊') },
    { nombre: '42', alias: [], grupo: 'oculto', es: 'la respuesta', en: 'the answer', correr: () => segunIdioma('La respuesta. Ahora falta la pregunta.', 'The answer. Now we need the question.') },
    { nombre: 'si', alias: ['sí', 'yes'], grupo: 'oculto', es: 'sí', en: 'yes',
      correr: () => { navegarYCerrar(() => { pagina.irA('contacto'); window.setTimeout(pagina.resaltarCanales, 700); }); return ok(segunIdioma('¡genial! te llevo a contacto', 'great! taking you to contact')); } },
    { nombre: 'no', alias: [], grupo: 'oculto', es: 'no', en: 'no', correr: () => segunIdioma(`El “No” se escapa… acá también 😏 Probá ${boton('/si')}`, `The “No” runs away… here too 😏 Try ${boton('/si')}`) },
  ];

  const GRUPOS = [
    ['archivos', 'ARCHIVOS', 'FILES'],
    ['proyectos', 'PROYECTOS', 'PROJECTS'],
    ['navegar', 'NAVEGAR LA PÁGINA', 'NAVIGATE THE PAGE'],
    ['sobre-mi', 'SOBRE MÍ', 'ABOUT ME'],
    ['contacto', 'CONTACTO', 'CONTACT'],
    ['jugar', 'PARA JUGAR', 'FOR FUN'],
    ['consola', 'CONSOLA', 'TERMINAL'],
  ];

  const buscarComando = (nombre) => COMANDOS.find((c) => c.nombre === nombre || c.alias.includes(nombre));
  const comoSeMuestra = (comando) => (comando.barra ? `/${comando.nombre}` : comando.nombre);
  const comoSeEscribe = (comando) => comando.comando || (comando.prellenar ? `${comoSeMuestra(comando)} ` : comoSeMuestra(comando));

  function ayuda() {
    const bloques = GRUPOS.map(([grupo, es, en]) => {
      const filas = COMANDOS.filter((c) => c.grupo === grupo)
        .map((c) => `<dt>${boton(comoSeEscribe(c), c.muestra || comoSeMuestra(c))}</dt><dd>${sinHtml(segunIdioma(c.es, c.en))}</dd>`).join('');
      return `<div><p class="consola__grupo">${segunIdioma(es, en)}</p><dl class="consola__tabla">${filas}</dl></div>`;
    }).join('');
    const consejo = segunIdioma(
      `Empezá con ${boton('ls')} y ${boton('cd proyectos', 'cd proyectos')}. Hay comandos escondidos 👀`,
      `Start with ${boton('ls')} and ${boton('cd proyectos', 'cd proyectos')}. There are hidden commands 👀`);
    const atajos = segunIdioma(
      'Tab completa · ↑ ↓ historial · Ctrl+C corta · Ctrl+L limpia · Esc cierra · ⌘K / Ctrl+K o / abren la terminal',
      'Tab completes · ↑ ↓ history · Ctrl+C stops · Ctrl+L clears · Esc closes · ⌘K / Ctrl+K or / open the terminal');
    return `<div class="consola__ayuda-grupos">${bloques}</div><p class="consola__consejo">${consejo}</p><p class="c-gris">${atajos}</p>`;
  }

  // Distancia entre palabras, para sugerir "¿quisiste decir…?"
  function distancia(a, b) {
    const filas = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j += 1) filas[0][j] = j;
    for (let i = 1; i <= a.length; i += 1) {
      for (let j = 1; j <= b.length; j += 1) {
        filas[i][j] = Math.min(filas[i - 1][j] + 1, filas[i][j - 1] + 1, filas[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return filas[a.length][b.length];
  }
  function noEncontrado(escrito) {
    const nombre = escrito.replace(/^\//, '').toLowerCase();
    const parecidos = COMANDOS.filter((c) => c.grupo !== 'oculto')
      .map((c) => ({ c, d: Math.min(distancia(nombre, c.nombre), ...c.alias.map((a) => distancia(nombre, a))) }))
      .filter(({ d }) => d <= 2).sort((x, y) => x.d - y.d).slice(0, 3)
      .map(({ c }) => boton(comoSeEscribe(c).trim(), comoSeMuestra(c)));
    const sugerencia = parecidos.length ? ` ${segunIdioma('¿Quisiste decir', 'Did you mean')} ${parecidos.join(' ')}?` : '';
    return `zsh: command not found: ${sinHtml(escrito)} · ${segunIdioma('probá', 'try')} ${boton('/help')}${sugerencia}`;
  }


  /* ------------------------------------------------------------------------
     7. EJECUTAR LO QUE SE ESCRIBE
     ------------------------------------------------------------------------ */
  const escritos = [];
  let posicionHistorial = 0;

  // Separa palabras respetando comillas: cowsay "hola mundo"
  const palabrasDe = (texto) => Array.from(texto.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g), (m) => m[1] ?? m[2] ?? m[3]);

  async function ejecutar(escrito) {
    if (proceso) return;
    let linea = escrito.trim();
    imprimirPrompt(escrito);
    if (!linea) return;
    if (linea === '!!') {
      linea = escritos[escritos.length - 1];
      if (!linea) { imprimir(segunIdioma('no hay comandos anteriores', 'no previous commands')); return; }
      imprimir(color('gris', sinHtml(linea)));
    }
    escritos.push(linea);
    posicionHistorial = escritos.length;
    for (const parte of linea.split(/\s*&&\s*/)) {
      const salioBien = await correrUno(parte);
      if (!salioBien) break;
    }
    bajarAlFinal();
  }

  async function correrUno(texto) {
    arbol = armarArbol();
    const [primera = '', ...argumentos] = palabrasDe(texto);
    if (!primera) return true;
    const comando = buscarComando(primera.replace(/^\//, '').toLowerCase());
    if (!comando) {
      const destino = resolver(primera);   // escribir el nombre de una carpeta entra (como en zsh)
      if (destino && destino.nodo.carpeta) return correrUno(`cd ${primera}`);
      imprimir(noEncontrado(primera));
      return false;
    }
    const resultado = await comando.correr(argumentos);
    if (resultado === undefined || resultado === null) return true;
    if (resultado === false) return false;
    if (typeof resultado === 'object' && resultado.error) { imprimir(resultado.error); return false; }
    imprimir(resultado, comando.caja ? 'caja' : 'simple');
    return true;
  }


  /* ------------------------------------------------------------------------
     8. ESCRIBIR: SUGERENCIAS, TAB E HISTORIAL
     ------------------------------------------------------------------------ */
  const DESTACADOS = ['help', 'ls', 'proyectos', 'ssh', 'neofetch', 'whoami', 'contacto'];

  function completarRuta(parcial, soloCarpetas) {
    const corte = parcial.lastIndexOf('/');
    const base = corte >= 0 ? parcial.slice(0, corte + 1) : '';
    const comienzo = parcial.slice(corte + 1).toLowerCase();
    const padre = resolver(base || '.');
    if (!padre || !padre.nodo.carpeta) return [];
    return entradasDe(padre.nodo, comienzo.startsWith('.'))
      .filter(([nombre, nodo]) => nombre.toLowerCase().startsWith(comienzo) && (!soloCarpetas || nodo.carpeta))
      .map(([nombre, nodo]) => ({ texto: `${base}${nombre}${nodo.carpeta ? '/' : ''}`, carpeta: Boolean(nodo.carpeta) }));
  }

  // Opciones para lo que se está escribiendo: { completar, etiqueta, detalle }
  function opcionesPara(valor) {
    if (!valor.trim()) return [];
    if (valor.trim() === '/') {
      return DESTACADOS.map(buscarComando).map((c) => ({ completar: comoSeEscribe(c), etiqueta: c.muestra || comoSeMuestra(c), detalle: segunIdioma(c.es, c.en) }));
    }
    const espacio = valor.search(/\s/);
    if (espacio < 0) {
      const buscado = valor.replace(/^\//, '').toLowerCase();
      return COMANDOS
        .filter((c) => c.grupo !== 'oculto' && (c.nombre.startsWith(buscado) || c.alias.some((a) => a.startsWith(buscado))))
        .slice(0, 8)
        .map((c) => ({ completar: comoSeEscribe(c), etiqueta: c.muestra || comoSeMuestra(c), detalle: segunIdioma(c.es, c.en) }));
    }
    const comando = buscarComando(valor.slice(0, espacio).replace(/^\//, '').toLowerCase());
    if (!comando) return [];
    const antes = valor.slice(0, valor.lastIndexOf(' ') + 1);
    const ultima = valor.slice(valor.lastIndexOf(' ') + 1);
    if (comando.rutas) {
      arbol = armarArbol();
      return completarRuta(ultima, comando.rutas === 'carpetas').slice(0, 10).map((ruta) => ({
        completar: `${antes}${ruta.texto}`, etiqueta: ruta.texto, detalle: '', sigue: ruta.carpeta,
      }));
    }
    if (comando.argumentos) {
      const lista = typeof comando.argumentos === 'function' ? comando.argumentos() : comando.argumentos;
      const despues = valor.slice(espacio + 1).toLowerCase();
      return lista.filter((a) => a.startsWith(despues) && a !== despues).slice(0, 8)
        .map((a) => ({ completar: `${valor.slice(0, espacio)} ${a}`, etiqueta: a, detalle: '' }));
    }
    return [];
  }

  function mostrarSugerencias() {
    const opciones = proceso ? [] : opcionesPara(campo.value).slice(0, 8);
    listaSugerencias.replaceChildren(...opciones.map((opcion) => {
      const item = document.createElement('li');
      const sigue = opcion.sigue || opcion.completar.endsWith(' ');
      item.innerHTML = `<button type="button" data-completar="${sinHtml(opcion.completar)}" data-sigue="${sigue}">${sinHtml(opcion.etiqueta)}${opcion.detalle ? `<small>${sinHtml(opcion.detalle)}</small>` : ''}</button>`;
      return item;
    }));
  }

  function poner(valor) {
    campo.value = valor;
    ajustarAncho();
    mostrarSugerencias();
    campo.focus({ preventScroll: true });
  }

  const prefijoComun = (textos) => textos.reduce((comun, texto) => {
    let i = 0;
    while (i < comun.length && i < texto.length && comun[i].toLowerCase() === texto[i].toLowerCase()) i += 1;
    return comun.slice(0, i);
  });

  function completarConTab() {
    const valor = campo.value;
    const opciones = opcionesPara(valor);
    if (!opciones.length) return;
    if (opciones.length === 1) { poner(opciones[0].completar); return; }
    const comun = prefijoComun(opciones.map((o) => o.completar));
    if (comun.length > valor.length) { poner(comun); return; }
    // Segundo Tab: mostrar las opciones, como zsh
    imprimirPrompt(valor);
    imprimir(pre(opciones.map((o) => sinHtml(o.etiqueta)).join('    ')));
  }

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const escrito = campo.value;
    campo.value = '';
    ajustarAncho();
    listaSugerencias.replaceChildren();
    ejecutar(escrito).then(mostrarSugerencias);
  });
  campo.addEventListener('input', () => { ajustarAncho(); mostrarSugerencias(); });
  campo.addEventListener('keydown', (evento) => {
    const tecla = evento.key.toLowerCase();
    if (evento.ctrlKey && tecla === 'l') { evento.preventDefault(); pantalla.replaceChildren(); return; }
    if (evento.ctrlKey && tecla === 'c' && campo.value && campo.selectionStart === campo.selectionEnd) {
      evento.preventDefault();
      imprimirPrompt(`${campo.value}^C`);
      poner('');
      return;
    }
    if (evento.ctrlKey && tecla === 'u') { evento.preventDefault(); poner(''); return; }
    if (evento.key === 'ArrowUp' && escritos.length) {
      evento.preventDefault();
      posicionHistorial = Math.max(0, posicionHistorial - 1);
      poner(escritos[posicionHistorial]);
    } else if (evento.key === 'ArrowDown' && escritos.length) {
      evento.preventDefault();
      posicionHistorial = Math.min(escritos.length, posicionHistorial + 1);
      poner(escritos[posicionHistorial] || '');
    } else if (evento.key === 'Tab') {
      evento.preventDefault();
      completarConTab();
    } else if (evento.key === 'Escape') {
      evento.preventDefault();
      evento.stopPropagation();   // que el Esc general no cierre también la terminal
      if (campo.value) poner(''); else cerrarConsola();
    }
  });

  // Todo lo que muestra la terminal se puede tocar
  ventana.addEventListener('click', (evento) => {
    const conComando = evento.target.closest('[data-comando]');
    const sugerencia = evento.target.closest('[data-completar]');
    if (conComando && !proceso) {
      const valor = conComando.dataset.comando;
      if (valor.endsWith(' ')) poner(valor);
      else { poner(''); ejecutar(valor).then(mostrarSugerencias); }
      return;
    }
    if (sugerencia) {
      const valor = sugerencia.dataset.completar;
      if (sugerencia.dataset.sigue === 'true') poner(valor);
      else { poner(''); ejecutar(valor).then(mostrarSugerencias); }
      return;
    }
    if (evento.target.closest('.consola') && !evento.target.closest('a, button') && !window.getSelection().toString() && !proceso) {
      campo.focus({ preventScroll: true });
    }
  });


  /* ------------------------------------------------------------------------
     9. ATAJOS DE TECLADO
     ⌘K / Ctrl+K abren o cierran · "/" abre con "/" escrito · "?" abre la ayuda
     Mientras corre un programa: Ctrl+C, q o Esc lo cortan.
     ------------------------------------------------------------------------ */
  const estaEscribiendo = (elemento) => elemento && (elemento.tagName === 'INPUT' || elemento.tagName === 'TEXTAREA' || elemento.isContentEditable);

  document.addEventListener('keydown', (evento) => {
    const tecla = evento.key.toLowerCase();
    if (proceso && (evento.key === 'Escape' || tecla === 'q' || (evento.ctrlKey && tecla === 'c'))) {
      evento.preventDefault();
      proceso.parar();
      return;
    }
    if ((evento.metaKey || evento.ctrlKey) && tecla === 'k') {
      evento.preventDefault();
      if (flotando) cerrarConsola(); else abrirConsola();
      return;
    }
    if (evento.defaultPrevented) return;
    if (evento.key === 'Escape' && flotando) { evento.preventDefault(); cerrarConsola(); return; }
    if (estaEscribiendo(document.activeElement) || document.querySelector('dialog[open]') || evento.altKey || evento.metaKey || evento.ctrlKey) return;
    if (evento.key === '/' || evento.key === '`') { evento.preventDefault(); abrirConsola(evento.key === '/' ? '/' : ''); return; }
    if (evento.key === '?') { evento.preventDefault(); abrirConsola(); window.setTimeout(() => ejecutar('/help'), 40); }
  });

  actualizarPrompt();
})();
