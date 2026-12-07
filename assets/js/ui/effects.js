/* effects.js — nav activa, ajuste de tamaño de texto a una línea, y scroll-reveal. Extraído de common.js. */



/** Marca activo el link de navegación de la página actual (por data-page). */
function marcarNavActiva(){
  const actual = document.body.dataset.page;
  document.querySelectorAll('.nav .links a[data-page]').forEach(a => {
    if(a.dataset.page === actual) a.classList.add('active');
  });
  const toggle = document.getElementById('navToggle');
  const links  = document.querySelector('.nav .links');
  if(toggle && links){
    // MEJORA (18-sep-2026, accesibilidad — propuesta y pedida por el
    // usuario): antes solo se alternaba la clase CSS 'open'; un lector de
    // pantalla no tenía forma de saber si el menú estaba desplegado.
    // Ahora también se refleja aria-expanded y el aria-label cambia entre
    // "Abrir menú"/"Cerrar menú" según el estado real.
    toggle.addEventListener('click', () => {
      const abierto = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', abierto ? 'true' : 'false');
      toggle.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    });
    // MEJORA (11-oct-2026, accesibilidad — P-1, decidido por Claude por encargo
    // de la usuaria): Escape cierra el menú móvil abierto y devuelve el foco al
    // botón ☰, para que quien usa teclado o lector de pantalla no quede dentro
    // de un panel que no puede cerrar sin el mouse. [→ Contexto_Base_Web.md §PF018]
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !links.classList.contains('open')) return;
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú');
      toggle.focus();
    });
  }
}


/* =========================================================================
 * fitOneLine — textos que el diseño exige "una sola línea" (PDF de diseño,
 * 28-ago-2026, pedido repetido en varias secciones: hero, subtítulos de
 * "Nuestros Clanes", "Ingresos recientes", "Clanes", etc). En vez de dejar
 * que el texto se parta en 2 líneas en pantallas angostas o columnas flex
 * estrechas, se reduce el font-size del elemento (sin recortar texto, sin
 * "...", sin partir palabras) hasta que entra en una sola línea dentro de
 * su ancho disponible. Se aplica a cualquier <p> dentro de .sec-head y a
 * cualquier elemento marcado con el atributo data-fit-line.
 * ========================================================================= */
function fitOneLine(el){
  if (!el) return;
  if (!el.dataset.baseFontSize){
    el.dataset.baseFontSize = parseFloat(getComputedStyle(el).fontSize) || 16;
  }
  const base = parseFloat(el.dataset.baseFontSize);
  el.style.whiteSpace = 'nowrap';
  let size = base;
  el.style.fontSize = size + 'px';
  let guard = 0;
  while (el.scrollWidth > el.clientWidth + 1 && size > 9 && guard < 60){
    size -= 0.5;
    el.style.fontSize = size + 'px';
    guard++;
  }
  /* FIX (01-sep-2026, pedido usuario — "el texto del inicio está
   * incompleto en la versión móvil" / "el texto 'cada clan' está muy
   * pegada a la derecha, el margen es desproporcionado"): si ni siquiera
   * al tamaño mínimo (9px) el texto entra en una sola línea (frases
   * largas en pantallas angostas), forzar nowrap solo logra recortarlo o
   * desbordarlo de forma asimétrica — nunca lo muestra completo ni
   * legible. En ese caso se abandona el modo "una sola línea" para ESE
   * elemento y se vuelve al comportamiento normal de párrafo (puede
   * ocupar 2+ líneas, tamaño de fuente original). Los textos cortos que
   * sí caben en una línea (eyebrows, subtítulos breves) no se ven
   * afectados por este cambio.
   */
  if (el.scrollWidth > el.clientWidth + 1){
    el.style.whiteSpace = 'normal';
    el.style.fontSize = base + 'px';
  }
}

function fitOneLineAll(){
  document.querySelectorAll('.sec-head p, [data-fit-line]').forEach(fitOneLine);
}

/* =========================================================================
 * Scroll-reveal (17-sep-2026, pedido usuario — "que la web sea más
 * interactiva"): fade + slide-up genérico para cualquier elemento con el
 * atributo data-reveal, disparado por IntersectionObserver la primera vez
 * que entra en pantalla. No hace falta JS por página: solo agregar
 * data-reveal="" al elemento en el HTML (ver index.html para el primer
 * uso). data-reveal-stagger en un contenedor padre escalona la entrada de
 * sus hijos directos con data-reveal (80ms de diferencia entre cada uno).
 *
 * Fallback sin JS / sin IntersectionObserver: el contenido se queda
 * visible de entrada. La clase .js-reveal en <html> es la que activa el
 * estado oculto en CSS (ver assets/styles.css) — si este script no corre,
 * esa clase nunca se agrega y nada se oculta.
 *
 * Soporta contenido inyectado después de cargar la página (tarjetas de
 * clan, rankings, etc. que llegan por fetch vía apiGet()): un
 * MutationObserver sobre <body> detecta nodos nuevos con data-reveal y los
 * empieza a observar también, no hace falta re-lanzar nada manualmente
 * desde cada página.
 *
 * Respeta prefers-reduced-motion automáticamente: cae dentro del reset
 * global `*:not([data-essential-motion])` de styles.css que ya fuerza
 * transition-duration:0.001ms, así que para quien tenga activado "reducir
 * movimiento" el contenido aparece de golpe, sin animación perceptible.
 * ========================================================================= */
(function initScrollReveal(){
  if (!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js-reveal');

  /* §PF676 (6-dic-2026): antes bastaba `threshold: 0.15`, es decir, ver el 15 % de la ALTURA del elemento. Una sección más alta que la pantalla dividida entre 0,15 (en un celular de ~800 px, unos 5 300 px) nunca llegaba a ese 15 %: se quedaba en opacity:0 para siempre y se veía como un espacio vacío. Le pasó a «Ingresos recientes» de directorio.html cuando creció la lista de tarjetas en una sola columna. Ahora se revela cuando se ve el 15 % o, si no, cuando lo visible ocupa al menos el 30 % de la altura de la pantalla; los umbrales finos hacen que el navegador avise también en elementos muy altos. */
  const UMBRAL_REVELADO = 0.15;
  const FRACCION_PANTALLA_REVELADO = 0.3;
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (!entrada.isIntersecting) return;
      const altoPantalla = entrada.rootBounds ? entrada.rootBounds.height : window.innerHeight;
      const visible = entrada.intersectionRatio >= UMBRAL_REVELADO ||
        entrada.intersectionRect.height >= altoPantalla * FRACCION_PANTALLA_REVELADO;
      if (visible){
        entrada.target.classList.add('is-revealed');
        io.unobserve(entrada.target);
      }
    });
  }, { threshold: [0, 0.0025, 0.005, 0.01, 0.02, 0.03, 0.05, 0.075, 0.1, UMBRAL_REVELADO], rootMargin: '0px 0px -40px 0px' });

  function escalonar(el){
    const grupo = el.closest('[data-reveal-stagger]');
    if (!grupo) return;
    const hermanos = Array.from(grupo.querySelectorAll(':scope > [data-reveal]'));
    const i = hermanos.indexOf(el);
    // Tope de 6 pasos: en listas largas generadas dinámicamente (filas de
    // torneos, roster, etc.) evita que el último elemento tarde varios
    // segundos en aparecer.
    if (i > -1) el.style.transitionDelay = (Math.min(i, 6) * 80) + 'ms';
  }

  function observar(el){
    if (el.dataset.revealObservado) return;
    el.dataset.revealObservado = '1';
    escalonar(el);
    io.observe(el);
  }

  function escanear(raiz){
    if (raiz.nodeType !== 1) return;
    if (raiz.matches('[data-reveal]')) observar(raiz);
    raiz.querySelectorAll('[data-reveal]').forEach(observar);
  }

  document.querySelectorAll('[data-reveal]').forEach(observar);

  const mo = new MutationObserver((mutaciones) => {
    mutaciones.forEach(m => m.addedNodes.forEach(escanear));
  });
  mo.observe(document.body, { childList: true, subtree: true });
})();
