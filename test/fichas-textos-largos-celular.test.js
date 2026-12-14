'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// NUEVO (13-dic-2026, §PF751): textos largos en celular (admin.html y clan.html).
// Cómo prueba: lee las reglas CSS. LÍMITE: no mide el diseño en un navegador (eso se hizo en Chromium móvil emulado).
const leer = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const admin = leer('admin.html');

test('admin: la ficha del miembro, permisos y vigilados pueden partir textos largos', () => {
  assert.match(admin, /\.ju-cel-fila > span, \.vig-card, #mSub\{min-width:0; overflow-wrap:anywhere;\}/);
  assert.match(admin, /#miembroSec \.grid-2 > \.card\{min-width:0;\}/);
  assert.match(admin, /#mNombre\{overflow-wrap:anywhere;\}/);
});

test('clan: el encabezado del directorio pasa a dos líneas si no entra', () => {
  assert.match(leer('clan.html'), /\.roster-clan-header\{display:flex; flex-wrap:wrap;/);
});

test('clan: la descripción del clan sin espacios parte dentro de la tarjeta (§PF752)', () => {
  assert.match(leer('clan.html'), /#clanDescripcion\{overflow-wrap:anywhere;\}/);
});
