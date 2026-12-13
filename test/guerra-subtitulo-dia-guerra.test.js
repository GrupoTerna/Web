'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// NUEVO (13-dic-2026, §PF748): el subtítulo de guerra.html («TEMPORADA … - DÍA …») usaba el reloj del navegador y, entre las 00:00 y las 05:00 de Lima
// (el día de guerra aún no cambia) o en otra zona horaria, decía «domingo» con «HOY» marcado en el sábado. En día de guerra ahora sale de ctx.diaLetra.
// Cómo prueba: toma del código real la línea `const diaNombre = …;` y la evalúa con distintos ctx. LÍMITE: no abre la página en un navegador.
const html = fs.readFileSync(path.join(__dirname, '..', 'guerra.html'), 'utf8');
const m = html.match(/^\s*const diaNombre = (.+);\s*$/m);

function diaNombre(ctx) {
  assert.ok(m, 'no se encontró la línea «const diaNombre = …;» en guerra.html');
  return new Function('ctx', `return ${m[1]};`)(ctx);
}

test('en día de guerra el nombre sale de diaLetra, sea cual sea el día del reloj', () => {
  assert.equal(diaNombre({ esDiaGuerra: true, diaLetra: 'J' }), 'JUEVES');
  assert.equal(diaNombre({ esDiaGuerra: true, diaLetra: 'V' }), 'VIERNES');
  assert.equal(diaNombre({ esDiaGuerra: true, diaLetra: 'S' }), 'SÁBADO');
  assert.equal(diaNombre({ esDiaGuerra: true, diaLetra: 'D' }), 'DOMINGO');
});

test('en entrenamiento, o sin letra conocida, se usa el día del calendario del navegador', () => {
  const hoy = new Date().toLocaleDateString('es-PE', { weekday: 'long' }).toUpperCase();
  assert.equal(diaNombre({ esDiaGuerra: false, diaLetra: 'S' }), hoy);
  assert.equal(diaNombre({ esDiaGuerra: true }), hoy);
  assert.equal(diaNombre({ esDiaGuerra: true, diaLetra: 'X' }), hoy);
  assert.equal(diaNombre({}), hoy);
});

test('el subtítulo sigue armándose con ese nombre y con la etiqueta de día de guerra o entrenamiento', () => {
  assert.match(html, /DÍA \$\{diaNombre\} /);
  assert.match(html, /\(DÍA DE GUERRA\)/);
  assert.match(html, /\(ENTRENAMIENTO\)/);
});
