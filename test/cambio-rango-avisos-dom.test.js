'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

// NUEVO (10-dic-2026, §PF731): los avisos del backend de Cambio de rango (`avisos`) se muestran en la tabla de propuestas, con o sin propuestas. LÍMITE: datos de prueba; no prueba Apps Script ni un celular.

const HTML = fs.readFileSync(path.join(__dirname, '..', 'admin.html'), 'utf8');
const i = HTML.indexOf('function _celdaUmbralCR(prom, umbral, cumple){');
const f = HTML.indexOf('/* Modal «Cambios de rango anteriores»', i + 1);
assert.ok(i >= 0 && f > i, 'marcadores no encontrados (¿se reorganizó admin.html?)');
const CODIGO = HTML.slice(i, f);

function montar(){
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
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

test('PF731: los avisos del backend salen en la tabla, con o sin propuestas, escapados', () => {
  const w = montar();
  w.eval(HTML.slice(HTML.indexOf('const RANGO_ORDEN_CR'), HTML.indexOf('/**\n * calcularYPintarPropuestasCR()')).replace(/\bconst /g, 'var ') + '; function ordenClanIndex(){ return 0; }');
  const avisos = ['No se evaluó a 2 jugador(es) del clan «<b>Terna</b>».', 'Otro aviso'];
  for (const props of [[BASE], []]) {
    const html = w.eval('_tablaPropuestasCR(' + JSON.stringify(props) + ', undefined, undefined, undefined, undefined, ' + JSON.stringify(avisos) + ')');
    assert.match(html, /Revisa esto/);
    assert.match(html, /Otro aviso/);
    assert.ok(!/<b>Terna<\/b>/.test(html), 'el texto del aviso va escapado');
    assert.match(html, /&lt;b&gt;Terna&lt;\/b&gt;/);
  }
});

test('PF731: sin avisos no sale ningún recuadro', () => {
  const w = montar();
  w.eval(HTML.slice(HTML.indexOf('const RANGO_ORDEN_CR'), HTML.indexOf('/**\n * calcularYPintarPropuestasCR()')).replace(/\bconst /g, 'var ') + '; function ordenClanIndex(){ return 0; }');
  for (const a of [undefined, [], null]) {
    const html = w.eval('_tablaPropuestasCR(' + JSON.stringify([BASE]) + ', undefined, undefined, undefined, undefined, ' + JSON.stringify(a) + ')');
    assert.ok(!/Revisa esto/.test(html), 'sin avisos no se muestra el recuadro');
  }
});

test('PF731: el mensaje de «Registrar en Sheets» cuenta las propuestas de otra corrida y muestra los avisos', () => {
  assert.match(HTML, /data\.saltadasOtraCorrida/);
  assert.match(HTML, /_avisosCR\(data\.avisos\)/);
});
