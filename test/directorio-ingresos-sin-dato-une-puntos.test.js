'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadBrowserScriptsWithDom } = require('./load-browser-script');

// NUEVO (02-dic-2026, pedido de la usuaria): en las gráficas de Ingresos recientes (directorio.html),
// si un jugador no tiene registro en una fecha, la línea NO baja a cero ni dibuja puntos huecos:
// une el último punto conocido con el siguiente (tramo punteado) y solo se dibujan los puntos reales.
// Como en directorio-tope-grafica.test.js, se extraen del <script> inline REAL las funciones por nombre.
// LÍMITE: prueba el SVG generado, no cómo se ve en un navegador.

const html = fs.readFileSync(path.join(__dirname, '..', 'directorio.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const grande = scripts.find(t => t.includes('function lineChartSvg'));
assert.ok(grande, 'no se encontró lineChartSvg en un <script> inline de directorio.html');

function extraerFuncion(src, nombre){
  const ini = src.indexOf(`function ${nombre}(`);
  assert.ok(ini >= 0, `no se encontró function ${nombre}`);
  let i = src.indexOf('{', src.indexOf(')', ini));
  let nivel = 0;
  for (; i < src.length; i++){
    if (src[i] === '{') nivel++;
    else if (src[i] === '}'){ nivel--; if (nivel === 0) return src.slice(ini, i + 1); }
  }
  throw new Error(`llaves sin cerrar en ${nombre}`);
}
function extraerConstante(src, nombre){
  const m = src.match(new RegExp(`const ${nombre} = [^;]+;`));
  assert.ok(m, `no se encontró const ${nombre}`);
  return m[0];
}
const NOMBRES = ['semanaLabel', 'semanaOrden', 'numeroSemanaVieja', 'semanaLabelCorta', 'construirFechasEstimadasSemanasViejas',
  'fmtFechaCortaDDMM', 'fmtFechaLargaDDMMYYYY', 'textoTemporadaSemanaDiaIngreso', 'attrsTemporadaSemanaDiaIngreso', 'lineChartSvg'];
const CONSTANTES = ['PALETA_SERIES'];
const CODIGO = CONSTANTES.map(c => extraerConstante(grande, c)).join('\n') + '\n' +
  NOMBRES.map(n => extraerFuncion(grande, n)).join('\n') +
  '\nwindow.__t = { lineChartSvg };';

function cargar(){
  const window = loadBrowserScriptsWithDom(['assets/js/util.js', 'assets/js/features/timeline-svg.js'], '<div id="g"></div>');
  window.eval(CODIGO);
  return window;
}

const SEMANAS = ['07/09/2026', '14/09/2026', '21/09/2026', '28/09/2026', '05/10/2026'];
const miembro = (registros) => ({
  nombre: 'Chistris', tag: '#2GG8PJ8GC', clan: 'Terna',
  historialSemanal: Object.entries(registros).map(([i, v]) => ({ semana: SEMANAS[Number(i)], clan: 'Terna', ataques: v }))
});
function dibujar(m, opts){
  const w = cargar();
  const div = w.document.getElementById('g');
  div.innerHTML = w.__t.lineChartSvg([m], 'ataques', SEMANAS, opts || { unidad: 'ataques' });
  return div;
}

test('fechas sin dato entre dos registros: se unen con un solo tramo punteado, sin puntos huecos ni bajada a cero', () => {
  const div = dibujar(miembro({ 0: 12, 3: 8, 4: 10 }));
  assert.equal(div.querySelectorAll('.ing-serie-pt.serie-pt-vacio').length, 0);
  assert.equal(div.querySelectorAll('.ing-serie-pt').length, 3);
  const tramos = [...div.querySelectorAll('.ing-serie-line')];
  assert.equal(tramos.length, 2);
  assert.ok(tramos[0].classList.contains('ing-serie-line-dashed'), 'el tramo que salta fechas sin dato va punteado');
  assert.ok(!tramos[1].classList.contains('ing-serie-line-dashed'), 'el tramo entre fechas consecutivas va continuo');
  // el tramo punteado va del punto del 12 al punto del 8, no pasa por la línea del 0
  const pts = [...div.querySelectorAll('.ing-serie-pt')];
  const [x0, y0] = ['cx', 'cy'].map(a => Number(pts[0].getAttribute(a)));
  const [x1, y1] = ['cx', 'cy'].map(a => Number(pts[1].getAttribute(a)));
  const d = tramos[0].getAttribute('d');
  assert.equal(d, `M ${x0.toFixed(1)} ${y0.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)}`);
});

test('sin huecos: todo igual que antes (tramos continuos y un punto por registro)', () => {
  const div = dibujar(miembro({ 0: 4, 1: 8, 2: 12 }));
  assert.equal(div.querySelectorAll('.ing-serie-line-dashed').length, 0);
  assert.equal(div.querySelectorAll('.ing-serie-pt').length, 3);
});

test('la leyenda ya no habla de «punto solo con borde» y explica el tramo punteado', () => {
  assert.ok(!html.includes('Punto solo con borde'));
  assert.ok(html.includes('Tramo punteado = fechas sin dato'));
});
