/* ==========================================================================
   PORTFOLIO DE BENYAMIN SAGRANICHNE · interacciones de la página
   (la terminal vive aparte, en consola.js)

   1. Ayudas generales
   2. Tamaño: escala el diseño a la ventana
   3. Navegación entre pantallas (con historial del navegador)
   4. Carrusel de proyectos
   5. Ficha de proyecto y foto ampliada
   6. Idioma ES / EN
   7. Brillo que sigue al cursor
   8. Teclado
   9. Contacto: "Sí" y el "No" que se escapa
   10. Lo que la terminal puede usar (window.portfolio)
   ========================================================================== */
(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. AYUDAS GENERALES
     ------------------------------------------------------------------------ */
  const ANCHO_FIGMA = 1920;
  const ALTO_FIGMA = 1200;

  const raiz = document.documentElement;
  const cuerpo = document.body;
  const secciones = Array.from(document.querySelectorAll('.seccion'));
  const pocoMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const esCelular = window.matchMedia('(max-width: 900px), (max-aspect-ratio: 4/5)');

  const memoria = {
    leer(clave) { try { return window.localStorage.getItem(clave); } catch { return null; } },
    guardar(clave, valor) { try { window.localStorage.setItem(clave, valor); } catch { /* sin memoria */ } },
  };
  const definir = (variable, valor) => raiz.style.setProperty(variable, String(valor));
  const enIngles = () => raiz.lang === 'en';
  const segunIdioma = (es, en) => (enIngles() ? en : es);
  const texto = (selector, base = document) => {
    const elemento = base.querySelector(selector);
    return elemento ? elemento.textContent.trim().replace(/\s+/g, ' ') : '';
  };
  const hayVentanaAbierta = () => Boolean(document.querySelector('dialog[open]'));
  const consolaFlotando = () => raiz.classList.contains('consola-abierta');


  /* ------------------------------------------------------------------------
     2. TAMAÑO
     Cada pantalla mide 1920×1200 en el Figma: se escala para entrar entera.
     Las barras fijas se escalan un poco menos para que se lean bien.
     ------------------------------------------------------------------------ */
  function ajustarTamano() {
    const ancho = window.innerWidth;
    const alto = window.innerHeight;

    if (esCelular.matches) {
      definir('--escala', 1);
      definir('--escala-dock', Math.min(1, (ancho - 24) / 556).toFixed(4));
      return;
    }

    const escala = Math.min(ancho / ANCHO_FIGMA, alto / ALTO_FIGMA);
    const escalaBarras = Math.min(Math.max(escala, Math.min(0.9, ancho / 1500)), escala * 1.3);
    const sobranteX = (ancho - ANCHO_FIGMA * escala) / 2;
    const sobranteY = (alto - ALTO_FIGMA * escala) / 2;

    definir('--escala', escala.toFixed(5));
    definir('--escala-barras', escalaBarras.toFixed(5));
    definir('--barras-ancho', (ancho / escalaBarras).toFixed(2));
    definir('--barras-margen', ((sobranteX + 96 * escala) / escalaBarras).toFixed(2));
    definir('--barra-superior-y', (sobranteY + 48 * escala).toFixed(2));
    definir('--barra-inferior-y', (sobranteY + 1138.67 * escala - 80 * escalaBarras).toFixed(2));
  }
  ajustarTamano();
  window.addEventListener('resize', ajustarTamano, { passive: true });


  /* ------------------------------------------------------------------------
     3. NAVEGACIÓN ENTRE PANTALLAS
     La dirección de la página cambia (#proyectos, #contacto…), así se puede
     compartir un link a una pantalla y el botón "atrás" del navegador funciona.
     ------------------------------------------------------------------------ */
  let actual = 0;
  let cargando = true;   // al abrir la página no se toca la dirección hasta saltar a ella
  const contador = document.querySelector('[data-contador]');
  const total = document.querySelector('[data-total]');
  const botonesDock = Array.from(document.querySelectorAll('.dock [data-ir-a]'));
  const enlacesTexto = Array.from(document.querySelectorAll('.enlaces [data-ir-a]'));
  const colorDelNavegador = document.querySelector('meta[name="theme-color"]');
  const COLORES = { oscuro: '#171716', claro: '#F4F1EA', rojo: '#E52421' };
  if (total) total.textContent = String(secciones.length).padStart(2, '0');

  function irA(idSeccion, { guardarEnHistorial = true, instantaneo = false } = {}) {
    const seccion = document.getElementById(idSeccion);
    if (!seccion || !seccion.classList.contains('seccion')) return false;
    if (guardarEnHistorial && location.hash !== `#${idSeccion}`) history.pushState(null, '', `#${idSeccion}`);
    seccion.scrollIntoView({ behavior: instantaneo || pocoMovimiento.matches ? 'instant' : 'smooth', block: 'start' });
    return true;
  }
  const irAPosicion = (indice) => irA(secciones[Math.max(0, Math.min(secciones.length - 1, indice))].id);

  function marcarActiva(indice) {
    actual = indice;
    const seccion = secciones[indice];
    cuerpo.dataset.tema = seccion.dataset.tema;
    if (contador) contador.textContent = String(indice + 1).padStart(2, '0');
    [...botonesDock, ...enlacesTexto].forEach((enlace) => {
      enlace.setAttribute('aria-current', String(enlace.dataset.irA === seccion.id));
    });
    if (colorDelNavegador) colorDelNavegador.setAttribute('content', COLORES[seccion.dataset.tema] || COLORES.oscuro);
    if (!cargando && !location.hash.startsWith('#proyecto-') && location.hash !== `#${seccion.id}`) {
      history.replaceState(null, '', `#${seccion.id}`);
    }
  }

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) marcarActiva(secciones.indexOf(entrada.target));
    });
  }, { rootMargin: '-48% 0px -48% 0px', threshold: 0 });
  secciones.forEach((seccion) => observador.observe(seccion));
  marcarActiva(0);

  document.addEventListener('click', (evento) => {
    const enlace = evento.target.closest('[data-ir-a]');
    if (!enlace) return;
    evento.preventDefault();
    irA(enlace.dataset.irA);
  });

  // Botones atrás / adelante del navegador
  window.addEventListener('popstate', () => seguirDireccion(false));

  function seguirDireccion(instantaneo) {
    const destino = decodeURIComponent(location.hash.slice(1));
    if (destino.startsWith('proyecto-')) {
      irA('proyectos', { guardarEnHistorial: false, instantaneo });
      abrirFicha(destino.replace('proyecto-', ''), { guardarEnHistorial: false });
      return;
    }
    if (ficha.open) cerrarFicha({ actualizarDireccion: false });
    if (destino) irA(destino, { guardarEnHistorial: false, instantaneo });
  }


  /* ------------------------------------------------------------------------
     4. CARRUSEL DE PROYECTOS (en la compu se ven 3; en el celular se desliza)
     ------------------------------------------------------------------------ */
  const carrusel = document.querySelector('[data-proyectos-carrusel]');
  const flechaAnterior = document.querySelector('[data-proyectos-anterior]');
  const flechaSiguiente = document.querySelector('[data-proyectos-siguiente]');
  const tarjetas = Array.from(document.querySelectorAll('.proyecto'));

  const anchoTarjeta = () => (carrusel.querySelector('li') ? carrusel.querySelector('li').offsetWidth + 40 : 589.33);
  function actualizarFlechas() {
    if (!carrusel) return;
    const maximo = carrusel.scrollWidth - carrusel.clientWidth;
    flechaAnterior.disabled = carrusel.scrollLeft <= 2;
    flechaSiguiente.disabled = carrusel.scrollLeft >= maximo - 2;
  }
  function mostrarTarjeta(indice) {
    if (!carrusel || esCelular.matches) return;
    const visibles = Math.round(carrusel.clientWidth / anchoTarjeta());
    const primera = carrusel.scrollLeft / anchoTarjeta();
    if (indice < primera || indice >= primera + visibles) {
      carrusel.scrollTo({ left: Math.max(0, indice - visibles + 1) * anchoTarjeta() });
    }
  }
  if (carrusel) {
    flechaAnterior.addEventListener('click', () => carrusel.scrollBy({ left: -anchoTarjeta() }));
    flechaSiguiente.addEventListener('click', () => carrusel.scrollBy({ left: anchoTarjeta() }));
    carrusel.addEventListener('scroll', actualizarFlechas, { passive: true });
    window.addEventListener('resize', actualizarFlechas, { passive: true });
    actualizarFlechas();
  }


  /* ------------------------------------------------------------------------
     5. FICHA DE PROYECTO (se abre al tocar una tarjeta) Y FOTO AMPLIADA
     El contenido sale de cada tarjeta: textos, tecnologías, botones y
     las fotos que haya dentro de su .ficha__fotos.
     ------------------------------------------------------------------------ */
  const ficha = document.querySelector('[data-ficha]');
  const panelFicha = document.querySelector('[data-ficha-panel]');
  const fotoGrande = document.querySelector('[data-foto-grande]');
  const imagenGrande = document.createElement('img');   // se crea acá para no dejar una <img> vacía en el HTML
  if (fotoGrande) fotoGrande.prepend(imagenGrande);
  let fichaActual = -1;

  const indiceDeProyecto = (pedido) => {
    const buscado = String(pedido).trim().toLowerCase();
    if (/^\d+$/.test(buscado)) return Number(buscado) - 1;
    return tarjetas.findIndex((tarjeta) => {
      const nombre = texto('.proyecto__nombre', tarjeta).toLowerCase();
      return tarjeta.dataset.proyecto === buscado || nombre === buscado || nombre.startsWith(buscado) || tarjeta.dataset.proyecto.startsWith(buscado);
    });
  };

  function rellenarFicha(indice) {
    const tarjeta = tarjetas[indice];
    const copiar = (selector) => Array.from(tarjeta.querySelectorAll(selector)).map((nodo) => nodo.cloneNode(true));

    panelFicha.className = 'ficha__panel';
    ['proyecto--rojo', 'proyecto--oscuro', 'proyecto--crema', 'proyecto--destacado'].forEach((clase) => {
      if (tarjeta.classList.contains(clase)) panelFicha.classList.add(clase);
    });
    ficha.querySelector('[data-ficha-etiqueta]').innerHTML = tarjeta.querySelector('.proyecto__etiqueta').innerHTML;
    ficha.querySelector('[data-ficha-nombre]').textContent = texto('.proyecto__nombre', tarjeta);
    ficha.querySelector('[data-ficha-subtitulo]').textContent = texto('.proyecto__subtitulo', tarjeta);
    ficha.querySelector('[data-ficha-contenido]').replaceChildren(...copiar('.proyecto__ficha > :not(.ficha__fotos)'));
    ficha.querySelector('[data-ficha-tecnologias]').replaceChildren(...copiar('.proyecto__tecnologias > li'));
    ficha.querySelector('[data-ficha-botones]').replaceChildren(...copiar('.proyecto__botones > *'));

    const fotos = Array.from(tarjeta.querySelectorAll('.ficha__fotos img'));
    const lugarFotos = ficha.querySelector('[data-ficha-fotos]');
    if (fotos.length) {
      lugarFotos.replaceChildren(...fotos.map((foto) => {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'ficha__foto';
        // cada foto se ve con su forma (vertical u horizontal), sin recortarla
        if (foto.getAttribute('width') && foto.getAttribute('height')) boton.style.aspectRatio = `${foto.getAttribute('width')} / ${foto.getAttribute('height')}`;
        boton.setAttribute('aria-label', segunIdioma(`Ampliar: ${foto.alt}`, `Enlarge: ${foto.alt}`));
        boton.append(foto.cloneNode(true));
        boton.addEventListener('click', () => ampliarFoto(foto.currentSrc || foto.src, foto.alt));
        return boton;
      }));
    } else {
      lugarFotos.replaceChildren();
    }
    // Si el proyecto todavía no tiene fotos, la sección "Fotos" no se muestra
    ficha.querySelector('.ficha__galeria').hidden = fotos.length === 0;
    ficha.querySelector('[data-ficha-posicion]').textContent = `${indice + 1} / ${tarjetas.length}`;
    fichaActual = indice;
  }

  function abrirFicha(pedido, { guardarEnHistorial = true } = {}) {
    const indice = typeof pedido === 'number' ? pedido : indiceDeProyecto(pedido);
    if (indice < 0 || indice >= tarjetas.length) return false;
    rellenarFicha(indice);
    mostrarTarjeta(indice);
    if (!ficha.open) ficha.showModal();
    panelFicha.scrollTop = 0;
    const direccion = `#proyecto-${tarjetas[indice].dataset.proyecto}`;
    if (location.hash !== direccion) {
      if (guardarEnHistorial) history.pushState(null, '', direccion);
      else history.replaceState(null, '', direccion);
    }
    return true;
  }

  function cerrarFicha({ actualizarDireccion = true } = {}) {
    if (ficha.open) ficha.close();
    if (actualizarDireccion && location.hash.startsWith('#proyecto-')) history.replaceState(null, '', '#proyectos');
  }
  const moverFicha = (paso) => abrirFicha((fichaActual + paso + tarjetas.length) % tarjetas.length, { guardarEnHistorial: false });

  function ampliarFoto(direccion, descripcion = '') {
    imagenGrande.src = direccion;
    imagenGrande.alt = descripcion;
    if (!fotoGrande.open) fotoGrande.showModal();
  }

  // Fotos sueltas de la página que se ven en grande al tocarlas
  document.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-ampliar]');
    const foto = boton && boton.querySelector('img');
    if (foto) ampliarFoto(foto.currentSrc || foto.src, foto.alt);
  });

  // Abrir: tocando la tarjeta, "[ ver más ]" o cualquier [data-abrir-proyecto]
  document.addEventListener('click', (evento) => {
    const disparador = evento.target.closest('[data-abrir-proyecto]');
    if (disparador) {
      evento.preventDefault();
      if (!disparador.closest('.proyecto')) irA('proyectos', { guardarEnHistorial: false });
      abrirFicha(disparador.dataset.abrirProyecto);
      return;
    }
    const tarjeta = evento.target.closest('.proyecto');
    if (tarjeta && !evento.target.closest('a, button')) abrirFicha(tarjetas.indexOf(tarjeta));
  });

  if (ficha) {
    ficha.querySelector('[data-cerrar-ficha]').addEventListener('click', () => cerrarFicha());
    ficha.querySelector('[data-ficha-anterior]').addEventListener('click', () => moverFicha(-1));
    ficha.querySelector('[data-ficha-siguiente]').addEventListener('click', () => moverFicha(1));
    ficha.addEventListener('click', (evento) => { if (evento.target === ficha) cerrarFicha(); });   // tocar afuera
    ficha.addEventListener('close', () => {
      if (location.hash.startsWith('#proyecto-')) history.replaceState(null, '', '#proyectos');
    });
    ficha.addEventListener('keydown', (evento) => {
      if (evento.key === 'ArrowRight') { evento.preventDefault(); moverFicha(1); }
      if (evento.key === 'ArrowLeft') { evento.preventDefault(); moverFicha(-1); }
    });
  }
  if (fotoGrande) {
    fotoGrande.querySelector('[data-cerrar-foto]').addEventListener('click', () => fotoGrande.close());
    fotoGrande.addEventListener('click', (evento) => { if (evento.target === fotoGrande) fotoGrande.close(); });
  }


  /* ------------------------------------------------------------------------
     6. IDIOMA ES / EN
     Cada texto traducible tiene su versión en inglés en data-en="…"
     ------------------------------------------------------------------------ */
  const textosEnEspanol = new Map();
  document.querySelectorAll('[data-en]').forEach((elemento) => textosEnEspanol.set(elemento, elemento.innerHTML));
  const etiquetasEnEspanol = new Map();
  document.querySelectorAll('[data-en-aria]').forEach((elemento) => etiquetasEnEspanol.set(elemento, elemento.getAttribute('aria-label')));
  const altEnEspanol = new Map();
  document.querySelectorAll('[data-en-alt]').forEach((imagen) => altEnEspanol.set(imagen, imagen.alt));
  const tituloEnEspanol = document.title;

  function cambiarIdioma(idioma) {
    const ingles = idioma === 'en';
    raiz.lang = ingles ? 'en' : 'es';
    textosEnEspanol.forEach((espanol, elemento) => { elemento.innerHTML = ingles ? elemento.dataset.en : espanol; });
    etiquetasEnEspanol.forEach((espanol, elemento) => { elemento.setAttribute('aria-label', ingles ? elemento.dataset.enAria : espanol); });
    altEnEspanol.forEach((espanol, imagen) => { imagen.alt = ingles ? imagen.dataset.enAlt : espanol; });
    document.querySelectorAll('[data-idioma]').forEach((boton) => boton.setAttribute('aria-pressed', String(boton.dataset.idioma === raiz.lang)));
    document.title = ingles ? 'Benyamin Sagranichne — Software Developer & Builder' : tituloEnEspanol;
    if (ficha && ficha.open) rellenarFicha(fichaActual);
    memoria.guardar('idioma', raiz.lang);
  }
  document.querySelectorAll('[data-idioma]').forEach((boton) => boton.addEventListener('click', () => cambiarIdioma(boton.dataset.idioma)));
  if (memoria.leer('idioma') === 'en') cambiarIdioma('en');


  /* ------------------------------------------------------------------------
     7. BRILLO ROJO QUE SIGUE AL CURSOR (pantalla de inicio)
     ------------------------------------------------------------------------ */
  const brillo = document.querySelector('[data-brillo]');
  const inicio = document.getElementById('inicio');
  if (brillo && inicio && window.matchMedia('(pointer: fine)').matches) {
    const centro = { x: 746.67 + 560, y: 560 };
    let destino = { ...centro };
    const posicion = { ...centro };
    let animando = 0;
    const mover = () => {
      posicion.x += (destino.x - posicion.x) * 0.12;
      posicion.y += (destino.y - posicion.y) * 0.12;
      brillo.style.transform = `translate(${(posicion.x - centro.x).toFixed(1)}px, ${(posicion.y - centro.y).toFixed(1)}px)`;
      const falta = Math.abs(destino.x - posicion.x) > 0.5 || Math.abs(destino.y - posicion.y) > 0.5;
      animando = falta ? requestAnimationFrame(mover) : 0;
    };
    const empezar = () => { if (!animando) animando = requestAnimationFrame(mover); };
    inicio.addEventListener('pointermove', (evento) => {
      if (pocoMovimiento.matches || esCelular.matches) return;
      const lienzo = inicio.querySelector('.lienzo').getBoundingClientRect();
      const escala = lienzo.width / ANCHO_FIGMA;
      destino = { x: (evento.clientX - lienzo.left) / escala, y: (evento.clientY - lienzo.top) / escala };
      empezar();
    });
    inicio.addEventListener('pointerleave', () => { destino = { ...centro }; empezar(); });
  }


  /* ------------------------------------------------------------------------
     8. TECLADO
     ← → ↑ ↓  cambian de pantalla · 1–7 saltan directo · Esc cierra la ficha
     (los atajos de la terminal están en consola.js)
     ------------------------------------------------------------------------ */
  const estaEscribiendo = (elemento) => elemento && (elemento.tagName === 'INPUT' || elemento.tagName === 'TEXTAREA' || elemento.isContentEditable);

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      if (fotoGrande && fotoGrande.open) { evento.preventDefault(); fotoGrande.close(); return; }
      if (ficha && ficha.open) { evento.preventDefault(); cerrarFicha(); return; }
    }
    if (consolaFlotando() || estaEscribiendo(document.activeElement) || hayVentanaAbierta()) return;
    if (evento.altKey || evento.metaKey || evento.ctrlKey || esCelular.matches) return;

    const siguiente = ['ArrowRight', 'ArrowDown', 'PageDown'].includes(evento.key) || (evento.key === ' ' && !evento.shiftKey);
    const anterior = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(evento.key) || (evento.key === ' ' && evento.shiftKey);
    if (siguiente) { evento.preventDefault(); irAPosicion(actual + 1); }
    else if (anterior) { evento.preventDefault(); irAPosicion(actual - 1); }
    else if (evento.key === 'Home') { evento.preventDefault(); irAPosicion(0); }
    else if (evento.key === 'End') { evento.preventDefault(); irAPosicion(secciones.length - 1); }
    else if (/^[1-9]$/.test(evento.key) && Number(evento.key) <= secciones.length) { evento.preventDefault(); irAPosicion(Number(evento.key) - 1); }
  });


  /* ------------------------------------------------------------------------
     9. CONTACTO
     "Sí" resalta los canales · "No" se escapa del mouse
     ------------------------------------------------------------------------ */
  const canales = document.querySelector('[data-canales]');
  function resaltarCanales() {
    if (!canales) return;
    canales.classList.remove('resaltada');
    void canales.offsetWidth;
    canales.classList.add('resaltada');
    window.setTimeout(() => canales.classList.remove('resaltada'), 2200);
  }
  const botonSi = document.querySelector('[data-boton-si]');
  if (botonSi) {
    botonSi.addEventListener('click', () => {
      resaltarCanales();
      const primerCanal = canales && canales.querySelector('a');
      if (primerCanal) primerCanal.focus({ preventScroll: true });
    });
  }

  const botonNo = document.querySelector('[data-boton-no]');
  if (botonNo) {
    const ANCHO_NO = 206.67;
    const ALTO_NO = 77.33;
    const LUGAR_ORIGINAL = { x: 980, y: 522.67 };
    const zona = { x0: 300, x1: 1620 - ANCHO_NO, y0: 150, y1: 640 - ALTO_NO };
    const zonaDelSi = { x0: 702.67, y0: 498.67, x1: 957.33, y1: 624 };
    let escapes = 0;

    const aCoordenadasFigma = (x, y) => {
      const lienzo = botonNo.closest('.lienzo').getBoundingClientRect();
      const escala = lienzo.width / ANCHO_FIGMA;
      return { x: (x - lienzo.left) / escala, y: (y - lienzo.top) / escala };
    };

    function escaparse(desde) {
      const giro = `rotate(${(Math.random() * 10 - 5).toFixed(1)}deg)`;
      if (esCelular.matches) {
        const dx = (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 22);
        const dy = (Math.random() * 2 - 1) * 22;
        botonNo.style.transform = `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) ${giro}`;
        return;
      }
      let mejor = null;
      for (let intento = 0; intento < 24; intento++) {
        const x = zona.x0 + Math.random() * (zona.x1 - zona.x0);
        const y = zona.y0 + Math.random() * (zona.y1 - zona.y0);
        const tapaElSi = x < zonaDelSi.x1 && x + ANCHO_NO > zonaDelSi.x0 && y < zonaDelSi.y1 && y + ALTO_NO > zonaDelSi.y0;
        if (tapaElSi) continue;
        const distancia = desde ? Math.hypot(x + ANCHO_NO / 2 - desde.x, y + ALTO_NO / 2 - desde.y) : 999;
        if (!mejor || distancia > mejor.distancia) mejor = { x, y, distancia };
        if (distancia > 360) break;
      }
      if (!mejor) return;
      escapes += 1;
      botonNo.style.left = `${mejor.x.toFixed(1)}px`;
      botonNo.style.top = `${mejor.y.toFixed(1)}px`;
      botonNo.style.transform = giro;
      if (escapes === 5) {
        const nota = document.querySelector('.contacto__nota');
        if (nota) nota.textContent = segunIdioma('* Ok, ya entendiste la idea 😉', '* Ok, you get the idea 😉');
      }
    }

    botonNo.addEventListener('pointerenter', (evento) => {
      if (evento.pointerType === 'mouse') escaparse(aCoordenadasFigma(evento.clientX, evento.clientY));
    });
    botonNo.addEventListener('pointerdown', (evento) => { evento.preventDefault(); escaparse(aCoordenadasFigma(evento.clientX, evento.clientY)); });
    botonNo.addEventListener('click', (evento) => { evento.preventDefault(); if (evento.detail === 0) escaparse(null); });

    new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) {
        botonNo.style.left = `${LUGAR_ORIGINAL.x}px`;
        botonNo.style.top = `${LUGAR_ORIGINAL.y}px`;
        botonNo.style.transform = '';
      }
    }).observe(document.getElementById('contacto'));
  }


  /* ------------------------------------------------------------------------
     10. LO QUE LA TERMINAL PUEDE USAR
     consola.js maneja la página sólo a través de estas funciones.
     ------------------------------------------------------------------------ */
  window.portfolio = {
    irA,
    seccionActual: () => secciones[actual].id,
    secciones: () => secciones.map((seccion) => seccion.id),
    tarjetas: () => tarjetas,
    indiceDeProyecto,
    abrirFicha,
    cerrarFicha,
    fichaAbierta: () => Boolean(ficha && ficha.open),
    ampliarFoto,
    cerrarFoto: () => { if (fotoGrande && fotoGrande.open) fotoGrande.close(); },
    cambiarIdioma,
    enIngles,
    segunIdioma,
    resaltarCanales,
    esCelular: () => esCelular.matches,
  };

  /* Al cargar: si la dirección trae una pantalla o un proyecto, ir ahí */
  if (location.hash) seguirDireccion(true);
  window.setTimeout(() => { cargando = false; }, 400);
})();
