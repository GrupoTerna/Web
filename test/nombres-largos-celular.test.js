'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// NUEVO (13-dic-2026, §PF750): nombres de 15 letras anchas en celular (admin.html y sorteo.html).
// Cómo prueba: lee las reglas CSS. LÍMITE: no mide el diseño en un navegador (eso se hizo en Chromium móvil emulado).
const leer = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const admin = leer('admin.html');
const sorteo = leer('sorteo.html');

test('admin: el nombre del clan y las filas de miembro pueden partirse', () => {
  assert.match(admin, /#cNombre\{min-width:0; overflow-wrap:anywhere;\}/);
  assert.match(admin, /\.miembro-row > div\{min-width:0; overflow-wrap:anywhere;\}/);
});

test('admin: la tarjeta de las sugerencias queda por encima de las siguientes', () => {
  assert.match(admin, /\.card:has\(#buscarSugerencias\)\{position:relative; z-index:5;\}/);
});

test('sorteo: el formulario del ganador y la fila de agregar no se salen en celular', () => {
  assert.match(sorteo, /\.winner-res-fields\{grid-template-columns:minmax\(0,1fr\);\}/);
  assert.match(sorteo, /\.import-row\{flex-wrap:wrap;\}/);
  assert.match(sorteo, /#winnerResTagResultados button span\{min-width:0; overflow-wrap:anywhere;\}/);
});
