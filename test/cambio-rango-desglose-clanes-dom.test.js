'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

// NUEVO (8-dic-2026, §PF692): filas «↳ en …» de la tabla de propuestas de Cambio de rango (admin.html) para quien jugó en 2 o más clanes Terna en las
// semanas evaluadas. Se extrae del <script> inline REAL el tramo entre marcadores. LÍMITE: el desglose es un dato de prueba; no prueba Apps Script.

const HTML = fs.readFileSync(path.join(__dirname, '..', 'admin.html'), 'utf8');
const i = HTML.indexOf('function _celdaUmbralCR(prom, umbral, cumple){');
const f = HTML.indexOf('/* Modal «Cambios de rango anteriores»', i + 1);
assert.ok(i >= 0 && f > i, 'marcadores no encontrados (¿se reorganizó admin.html?)');
const CODIGO = HTML.slice(i, f);

function montar(){
  const dom = new JSDOM('<!doctype html><html><body><table><tbody id="cuerpo"></tbody></table></body></html>', { runScripts: 'outside-only' });
  dom.window.eval(`
    function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function enlaceJugador(n){ return '<a href="#">' + esc(n) + '</a>'; }
    function enlaceClan(n){ return '<a href="#">' + esc(n) + '</a>'; }
    function botonHistRangoCR(){ return ''; }
    ${CODIGO}
  `);
  return dom.window;
}

const BASE = { nombre: 'Ana', tag: '#ABC', clan: 'Terna 2', clanTag: '#B', rangoActual: 'Miembro', tipoPropuesta: 'Descenso', detalle: 'x' };
const DESGLOSE = [
  { clan: 'Terna 2', clanTag: '#B', ataquesProm: 12, fameProm: 2400, barcos: 2, texto: 'T39 S3 y T39 S4: 24 ataques, 4800 medallas, 2 barcos.' },
  { clan: 'Terna', clanTag: '#A', ataquesProm: 16, fameProm: 3200, barcos: 2, texto: 'T39 S1 y T39 S2: 32 ataques, 6400 medallas, 2 barcos.' }
];

test('PF692: con desgloseClanes de 2 clanes salen la fila del jugador y una fila «↳ en …» por clan, en el orden recibido', () => {
  const w = montar();
  w.document.getElementById('cuerpo').innerHTML = w.eval('_filaPropuestaCR(' + JSON.stringify(Object.assign({}, BASE, { desgloseClanes: DESGLOSE })) + ', 0)');
  const filas = w.document.querySelectorAll('#cuerpo tr');
  assert.equal(filas.length, 3);
  const sub = w.document.querySelectorAll('#cuerpo tr.fila-desglose-clan-cr');
  assert.equal(sub.length, 2);
  assert.match(sub[0].cells[1].textContent, /en Terna 2/);
  assert.match(sub[1].cells[1].textContent, /en Terna$/);
  assert.equal(sub[1].cells[6].textContent, '16');
  assert.equal(sub[1].cells[7].textContent, '3200');
  assert.match(sub[1].cells[9].textContent, /T39 S1/);
  assert.equal(sub[0].cells.length, filas[0].cells.length, 'las filas del desglose deben tener las mismas columnas');
});

test('PF692: sin desglose (o con un solo clan) sale solo la fila del jugador, como antes', () => {
  const w = montar();
  for (const p of [BASE, Object.assign({}, BASE, { desgloseClanes: [DESGLOSE[0]] })]) {
    w.document.getElementById('cuerpo').innerHTML = w.eval('_filaPropuestaCR(' + JSON.stringify(p) + ', 0)');
    assert.equal(w.document.querySelectorAll('#cuerpo tr').length, 1);
  }
});

test('PF692: la nota de las filas «↳ en …» solo aparece si alguna propuesta trae desglose', () => {
  const w = montar();
  w.eval(HTML.slice(HTML.indexOf("const RANGO_ORDEN_CR"), HTML.indexOf('/**\n * calcularYPintarPropuestasCR()')).replace(/\bconst /g, 'var ') + '; function ordenClanIndex(){ return 0; }');
  const sin = w.eval('_tablaPropuestasCR(' + JSON.stringify([BASE]) + ')');
  const con = w.eval('_tablaPropuestasCR(' + JSON.stringify([Object.assign({}, BASE, { desgloseClanes: DESGLOSE })]) + ')');
  assert.ok(!/filas «↳ en …»/.test(sin));
  assert.ok(/filas «↳ en …»/.test(con));
});
