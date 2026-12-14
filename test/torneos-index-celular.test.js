'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// NUEVO (13-dic-2026, §PF753): ranking de victorias de torneos.html y posiciones de index.html en celular.
// Cómo prueba: lee las reglas CSS. LÍMITE: no mide el diseño (eso se hizo en Chromium móvil emulado con los JSON reales).
const leer = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('torneos: hasta 480 px las cifras del ranking de victorias pasan a una segunda línea bajo el nombre', () => {
  const t = leer('torneos.html');
  assert.match(t, /@media \(max-width:480px\)\{\s*\.rk-victorias-row\{flex-wrap:wrap; row-gap:4px;\}/);
  assert.match(t, /\.rk-victorias-stats\{flex:1 1 100%; text-align:left; padding-left:48px;\}/);
});

test('torneos: el nombre y el clan del ranking de victorias parten dentro de su columna', () => {
  assert.match(leer('torneos.html'), /\.rk-victorias-info\{overflow-wrap:anywhere;\}/);
});

test('index: la columna de posición de los rankings mide 26px para que quepa «10.»', () => {
  assert.match(leer('index.html'), /\.ranking-row \.rk-pos\{[^}]*width:26px;/);
});
