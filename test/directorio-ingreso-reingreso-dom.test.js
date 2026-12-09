'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// 9-dic-2026 (pedido de la usuaria): las tarjetas de «Ingresos recientes» avisan si el jugador ya estuvo antes en la
// Familia (filas de Guerra anteriores a su fecha de ingreso o salidas en Historial_I/S), como Kildrak y SegBer.
// Se extrae ingBadgeReingresoHtml del <script> inline REAL. LÍMITE: se prueba el HTML como texto, no un navegador.

const html = fs.readFileSync(path.join(__dirname, '..', 'directorio.html'), 'utf8');
const grande = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(t => t.includes('function ingBadgeReingresoHtml'));
assert.ok(grande, 'no se encontró ingBadgeReingresoHtml en directorio.html');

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

const badge = new Function(`
  const esc = s => String(s == null ? '' : s).replace(/</g, '&lt;');
  ${extraerFuncion(grande, 'ingBadgeReingresoHtml')}
  return ingBadgeReingresoHtml;
`)();

test('sin datos de reingreso no sale nada', () => {
  assert.equal(badge(undefined), '');
  assert.equal(badge({}), '');
  assert.equal(badge({ guerra: { dias: 0 }, historial: { salidas: 0, reingresos: 0 } }), '');
});

test('con filas de Guerra anteriores (caso SegBer) dice días, fechas y clan', () => {
  const h = badge({ guerra: { dias: 2, desde: '13/11/2026', hasta: '14/11/2026', clanes: ['Grupo乂Terna™'] } });
  assert.match(h, /🔁 Reingreso/);
  assert.match(h, /Ya estuvo en guerra antes de este ingreso: 2 días del 13\/11\/2026 al 14\/11\/2026 \(Grupo乂Terna™\)\./);
});

test('un solo día usa singular y «el»; las salidas de Historial_I/S se suman en otra línea', () => {
  const h = badge({ guerra: { dias: 1, desde: '13/11/2026', hasta: '13/11/2026', clanes: [] }, historial: { salidas: 1, ultimaSalida: '08/12/2026', reingresos: 0 } });
  assert.match(h, /1 día el 13\/11\/2026\./);
  assert.match(h, /Historial de ingresos y salidas: 1 salida, la última el 08\/12\/2026\./);
});

test('escapa los nombres de clan', () => {
  const h = badge({ guerra: { dias: 3, desde: '01/11/2026', hasta: '03/11/2026', clanes: ['<b>x'] } });
  assert.doesNotMatch(h, /<b>x/);
});

test('la tarjeta llama al aviso de reingreso antes del aviso de clan rival', () => {
  const i = grande.indexOf('${ingBadgeReingresoHtml(n.reingreso)}');
  assert.ok(i > 0 && i < grande.indexOf('${ingBadgeRivalHtml(n.esRivalTemporada'));
});
