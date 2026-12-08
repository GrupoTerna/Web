'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

// NUEVO (8-dic-2026, §PF696): lista de quienes ya cambiaron de rango en la corrida (admin.html). LÍMITE: datos de prueba; no prueba Apps Script ni un celular.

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
test('PF696: quien ya cambió de rango en la corrida se lista debajo, con o sin propuestas', () => {
  const w = montar();
  w.eval(HTML.slice(HTML.indexOf("const RANGO_ORDEN_CR"), HTML.indexOf('/**\n * calcularYPintarPropuestasCR()')).replace(/\bconst /g, 'var ') + '; function ordenClanIndex(){ return 0; }');
  const cambios = [{ nombre: '<b>Ana</b>', tag: '#AAA', clan: 'Terna', cambios: '07/12/2026 Ascenso (Miembro → Veterano)' }];
  for (const props of [[BASE], []]) {
    const html = w.eval('_tablaPropuestasCR(' + JSON.stringify(props) + ', undefined, ' + JSON.stringify(cambios) + ')');
    assert.ok(/Ya cambiaron de rango en esta corrida \(1\)/.test(html), html);
    assert.ok(/07\/12\/2026 Ascenso/.test(html));
    assert.ok(!/<b>Ana/.test(html), 'el nombre va escapado');
  }
  assert.ok(!/Ya cambiaron/.test(w.eval('_tablaPropuestasCR(' + JSON.stringify([BASE]) + ')')), 'sin cambios no sale la lista');
});
