'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// NUEVO (13-dic-2026, §PF752): textos largos en celular en noticias.html.
// Cómo prueba: lee las reglas CSS. LÍMITE: no mide el diseño en un navegador (eso se hizo en Chromium móvil emulado).
const noticias = fs.readFileSync(path.join(__dirname, '..', 'noticias.html'), 'utf8');

test('noticias: los textos largos sin espacios parten dentro del panel', () => {
  assert.match(noticias, /\.nt-panel\{overflow-wrap:anywhere;\}/);
});

test('noticias: en celular las etiquetas de las barras parten en dos líneas en vez de cortarse', () => {
  assert.match(noticias, /@media \(max-width:480px\)\{ \.nt-bar-label\{white-space:normal; line-height:1\.2;\} \}/);
});
