'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadBrowserScriptsWithDom } = require('./load-browser-script');

// NUEVO (7-dic-2026, §PF677): al hacer zoom en la gráfica «Barcos» de directorio.html la vista pasaba a «Medallas». El zoom repinta TODAS las gráficas montadas;
// si alguna cambia de altura, lo que se mira se corre. vistaGraficaRepintarTodas(ancla) deja la gráfica pulsada donde estaba en pantalla.
// LÍMITE: jsdom no hace layout; getBoundingClientRect y window.scrollBy se simulan. La prueba en un navegador móvil emulado está anotada en el contexto, §PF677.

const UTIL = ['assets/js/util.js', 'assets/js/features/timeline-svg.js', 'assets/js/features/vista-grafica.js'];

function montar(){
  const w = loadBrowserScriptsWithDom(UTIL, '<div id="a"></div><div id="b"></div>');
  const a = w.document.getElementById('a'), b = w.document.getElementById('b');
  let relleno = 0;                       // alto que gana la gráfica «a» (la de arriba) tras el repintado
  let topB = 500;                        // lugar de «b» en pantalla
  const llamadas = [];
  a.getBoundingClientRect = () => ({ top: 0, height: 100 + relleno });
  b.getBoundingClientRect = () => ({ top: topB + relleno, height: 100 });
  w.scrollBy = o => { llamadas.push(o); };
  const dib = () => ({ html: '<svg viewBox="0 0 10 10"></svg>', total: 3 });
  w.vistaGraficaMontar(a, dib, () => { relleno = 600; });   // al repintarse «a» crece 600 px
  w.vistaGraficaMontar(b, dib);
  return { w, a, b, llamadas, hastaAqui: () => { relleno = 0; llamadas.length = 0; } };
}

test('si una gráfica de arriba crece al repintar, la pulsada se devuelve a su lugar (scroll inmediato)', () => {
  const { w, b, llamadas, hastaAqui } = montar();
  hastaAqui();
  w.vistaGraficaRepintarTodas(b);
  assert.equal(llamadas.length, 1);
  assert.equal(llamadas[0].top, 600);
  assert.equal(llamadas[0].behavior, 'instant');
});

test('sin cambio de lugar no se toca el scroll; y sin ancla tampoco', () => {
  const { w, b, llamadas, hastaAqui } = montar();
  hastaAqui();
  w.vistaGraficaMontar(w.document.getElementById('a'), () => ({ html: '<svg viewBox="0 0 10 10"></svg>', total: 3 })); // «a» ya no crece
  llamadas.length = 0;
  w.vistaGraficaRepintarTodas(b);
  assert.equal(llamadas.length, 0);
  w.vistaGraficaRepintarTodas();
  assert.equal(llamadas.length, 0);
});
