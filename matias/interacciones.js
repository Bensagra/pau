/* ==========================================================================
   PORTFOLIO DE MATÍAS OJMAN · interacciones

   1. Tamaño: cada pantalla (1920 × 1200 en el Figma) entra entera
   2. Navegación: flechas, números 1–6 y el círculo de cada pantalla
   3. Entrada de cada pantalla (las piezas entran una detrás de otra)
   4. Foto en grande al tocar una polaroid
   5. Etiquetas de valores → su carta en "Lo que me mueve"
   6. Mi camino: cada número levanta su nota
   7. Confeti al tocar la carita
   ========================================================================== */
(() => {
  'use strict';

  const ANCHO_FIGMA = 1920;
  const ALTO_FIGMA = 1200;
  const raiz = document.documentElement;
  const pantallas = Array.from(document.querySelectorAll('.diapositiva'));
  const esCelular = window.matchMedia('(max-width: 900px), (max-aspect-ratio: 4/5)');
  const pocoMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');


  /* ------------------------------------------------------------------------
     1. TAMAÑO
     ------------------------------------------------------------------------ */
  function ajustarTamano() {
    const escala = esCelular.matches ? 1 : Math.min(window.innerWidth / ANCHO_FIGMA, window.innerHeight / ALTO_FIGMA);
    raiz.style.setProperty('--escala', escala.toFixed(5));
  }
  ajustarTamano();
  window.addEventListener('resize', ajustarTamano, { passive: true });


  /* ------------------------------------------------------------------------
     2. NAVEGACIÓN
     ------------------------------------------------------------------------ */
  let actual = 0;
  const colorDelNavegador = document.querySelector('meta[name="theme-color"]');
  const COLORES = { beige: '#E5D7C9', blanco: '#FFFFFF', verde: '#027025', negro: '#1E1E1E', granate: '#700228' };

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      actual = pantallas.indexOf(entrada.target);
      if (colorDelNavegador) colorDelNavegador.setAttribute('content', COLORES[entrada.target.dataset.fondo] || COLORES.beige);
    });
  }, { rootMargin: '-48% 0px -48% 0px' });
  pantallas.forEach((pantalla) => observador.observe(pantalla));

  const irA = (indice) => {
    const destino = pantallas[Math.max(0, Math.min(pantallas.length - 1, indice))];
    destino.scrollIntoView({ behavior: pocoMovimiento.matches ? 'instant' : 'smooth', block: 'start' });
    history.replaceState(null, '', `#${destino.id}`);
  };

  // El círculo con el número lleva a la pantalla siguiente
  document.querySelectorAll('.numero').forEach((numero) => {
    numero.addEventListener('click', (evento) => {
      evento.preventDefault();
      irA(pantallas.findIndex((p) => `#${p.id}` === numero.getAttribute('href')));
    });
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.altKey || evento.metaKey || evento.ctrlKey || esCelular.matches) return;
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName) || document.querySelector('dialog[open]')) return;
    const siguiente = ['ArrowRight', 'ArrowDown', 'PageDown'].includes(evento.key) || (evento.key === ' ' && !evento.shiftKey);
    const anterior = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(evento.key) || (evento.key === ' ' && evento.shiftKey);
    if (siguiente) { evento.preventDefault(); irA(actual + 1); }
    else if (anterior) { evento.preventDefault(); irA(actual - 1); }
    else if (evento.key === 'Home') { evento.preventDefault(); irA(0); }
    else if (evento.key === 'End') { evento.preventDefault(); irA(pantallas.length - 1); }
    else if (/^[1-6]$/.test(evento.key)) { evento.preventDefault(); irA(Number(evento.key) - 1); }
  });


  /* ------------------------------------------------------------------------
     3. ENTRADA DE CADA PANTALLA
     Cuando una pantalla aparece, sus piezas entran una detrás de otra:
     las fotos caen, las tarjetas suben, las etiquetas se despliegan.
     Al terminar, todo queda exactamente como en el Figma.
     ------------------------------------------------------------------------ */
  const TIPO_DE_ENTRADA = [
    ['.polaroid', 'caer'],
    ['.etiqueta', 'desplegar'],
    ['.paso__numero, .dibujo, .numero', 'saltar'],
    ['.cinta', 'pegar'],
    ['.decoracion-escritorio', 'dibujar'],
  ];

  pantallas.forEach((pantalla) => {
    const piezas = pantalla.querySelectorAll('.lienzo > :not(ul, ol), .lienzo > ul > li, .lienzo > ol > li > *');
    piezas.forEach((pieza, orden) => {
      const tipo = TIPO_DE_ENTRADA.find(([selector]) => pieza.matches(selector));
      pieza.classList.add('entra');
      pieza.dataset.entrada = tipo ? tipo[1] : 'subir';
      pieza.style.setProperty('--orden', String(Math.min(orden, 18)));
    });
  });

  const observadorDeEntrada = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      entrada.target.classList.add('en-pantalla');
      observadorDeEntrada.unobserve(entrada.target);   // entra una sola vez
    });
  }, { threshold: esCelular.matches ? 0.08 : 0.3 });
  pantallas.forEach((pantalla) => observadorDeEntrada.observe(pantalla));


  /* ------------------------------------------------------------------------
     4. FOTO EN GRANDE (tocando cualquier polaroid)
     ------------------------------------------------------------------------ */
  const visor = document.createElement('dialog');
  visor.className = 'visor';
  visor.innerHTML = '<img alt=""><button type="button" class="visor__cerrar" aria-label="Cerrar">esc ×</button>';
  document.body.append(visor);
  const fotoDelVisor = visor.querySelector('img');

  document.querySelectorAll('.polaroid').forEach((polaroid) => {
    const foto = polaroid.querySelector('img');
    polaroid.tabIndex = 0;
    polaroid.setAttribute('role', 'button');
    polaroid.setAttribute('aria-label', `Ver en grande: ${foto.alt}`);
    const abrir = () => {
      fotoDelVisor.src = foto.currentSrc || foto.src;
      fotoDelVisor.alt = foto.alt;
      visor.showModal();
    };
    polaroid.addEventListener('click', abrir);
    polaroid.addEventListener('keydown', (evento) => {
      if (evento.key === 'Enter' || evento.key === ' ') { evento.preventDefault(); abrir(); }
    });
  });
  visor.addEventListener('click', () => visor.close());   // tocar en cualquier lado cierra


  /* ------------------------------------------------------------------------
     5. ETIQUETAS DE VALORES → su carta en "Lo que me mueve"
     ------------------------------------------------------------------------ */
  const VALORES = ['respeto', 'confianza', 'diversion', 'empatia', 'comunidad'];
  const indiceMeMueve = pantallas.findIndex((p) => p.id === 'me-mueve');

  function mostrarValor(valor) {
    const carta = document.querySelector(`.carta--${valor}`);
    if (!carta) return;
    irA(indiceMeMueve);
    if (esCelular.matches) carta.scrollIntoView({ behavior: pocoMovimiento.matches ? 'instant' : 'smooth', inline: 'center', block: 'nearest' });
    carta.classList.remove('destacada');
    window.setTimeout(() => carta.classList.add('destacada'), 650);
    window.setTimeout(() => carta.classList.remove('destacada'), 2600);
  }

  document.querySelectorAll('.etiqueta').forEach((etiqueta) => {
    const valor = VALORES.find((v) => etiqueta.classList.contains(`etiqueta--${v}`));
    if (!valor || etiqueta.closest('#me-mueve')) return;
    etiqueta.tabIndex = 0;
    etiqueta.setAttribute('role', 'link');
    etiqueta.setAttribute('aria-label', `Qué significa ${etiqueta.textContent.trim()} para mí`);
    etiqueta.addEventListener('click', () => mostrarValor(valor));
    etiqueta.addEventListener('keydown', (evento) => { if (evento.key === 'Enter') mostrarValor(valor); });
  });


  /* ------------------------------------------------------------------------
     6. MI CAMINO: cada número levanta su nota
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.camino__lista > li').forEach((paso) => {
    const numero = paso.querySelector('.paso__numero');
    const nota = paso.querySelector('.nota');
    if (!numero || !nota) return;
    const marcar = (activo) => nota.classList.toggle('levantada', activo);
    numero.addEventListener('pointerenter', () => marcar(true));
    numero.addEventListener('pointerleave', () => marcar(false));
    numero.addEventListener('click', () => {
      marcar(true);
      window.setTimeout(() => marcar(false), 1400);
    });
  });


  /* ------------------------------------------------------------------------
     7. CONFETI (tocando cualquier carita 🙂)
     "haciendo un poco más feliz al mundo"
     ------------------------------------------------------------------------ */
  const COLORES_CONFETI = ['#039632', '#027025', '#1E1E1E', '#700228', '#B50442', '#E5D7C9', '#FFFFFF'];

  function tirarConfeti(desde) {
    if (pocoMovimiento.matches) return;
    const caja = desde.getBoundingClientRect();
    const x0 = caja.left + caja.width / 2;
    const y0 = caja.top + caja.height / 2;
    for (let i = 0; i < 46; i += 1) {
      const papel = document.createElement('span');
      papel.className = 'confeti';
      papel.style.left = `${x0}px`;
      papel.style.top = `${y0}px`;
      papel.style.background = COLORES_CONFETI[i % COLORES_CONFETI.length];
      document.body.append(papel);
      const angulo = Math.random() * Math.PI * 2;
      const fuerza = 90 + Math.random() * 220;
      const dx = Math.cos(angulo) * fuerza;
      const dy = Math.sin(angulo) * fuerza - 120;
      papel.animate([
        { transform: 'translate(-50%, -50%) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${Math.random() * 540}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 260}px)) rotate(${Math.random() * 900}deg)`, opacity: 0 },
      ], { duration: 1300 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => papel.remove();
    }
  }

  document.querySelectorAll('.tarjeta__sonrisa').forEach((sonrisa) => {
    sonrisa.removeAttribute('aria-hidden');
    sonrisa.setAttribute('role', 'button');
    sonrisa.setAttribute('aria-label', 'Tirar confeti');
    sonrisa.setAttribute('tabindex', '0');
    sonrisa.addEventListener('click', () => tirarConfeti(sonrisa));
    sonrisa.addEventListener('keydown', (evento) => { if (evento.key === 'Enter') tirarConfeti(sonrisa); });
  });
})();
