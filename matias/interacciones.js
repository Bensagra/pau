/* ==========================================================================
   PORTFOLIO DE MATÍAS OJMAN · interacciones

   1. Tamaño: cada pantalla (1920 × 1200 en el Figma) entra entera
   2. Navegación: flechas, números 1–6 y el círculo de cada pantalla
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
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    const siguiente = ['ArrowRight', 'ArrowDown', 'PageDown'].includes(evento.key) || (evento.key === ' ' && !evento.shiftKey);
    const anterior = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(evento.key) || (evento.key === ' ' && evento.shiftKey);
    if (siguiente) { evento.preventDefault(); irA(actual + 1); }
    else if (anterior) { evento.preventDefault(); irA(actual - 1); }
    else if (evento.key === 'Home') { evento.preventDefault(); irA(0); }
    else if (evento.key === 'End') { evento.preventDefault(); irA(pantallas.length - 1); }
    else if (/^[1-6]$/.test(evento.key)) { evento.preventDefault(); irA(Number(evento.key) - 1); }
  });
})();
