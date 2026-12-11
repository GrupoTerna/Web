'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// NUEVO (11-dic-2026, §PF677): #nuevoGrid arranca con «Cargando ingresos recientes…» y altura reservada (.ing-cargando), para que la página no crezca de golpe al llegar webIngresosRecientes.
// LÍMITE: se lee el HTML como texto; no prueba el CSS ni el salto en un navegador real.
const HTML = fs.readFileSync(path.join(__dirname, '..', 'directorio.html'), 'utf8');

test('#nuevoGrid arranca con el aviso de carga', () => {
  assert.match(HTML, /id="nuevoGrid"[^>]*><div class="empty ing-cargando"[^>]*>Cargando ingresos recientes/);
});

test('el aviso de carga reserva altura', () => {
  assert.match(HTML, /\.nuevo-grid \.ing-cargando\{min-height:\s*\d+vh;\}/);
});

test('las salidas de cargarIngresosRecientes reemplazan el contenido del grid (no queda el aviso)', () => {
  assert.match(HTML, /nuevoGrid\.innerHTML = ingresosTodosCache\.map\(nuevoCardHtml\)/);
  assert.match(HTML, /nuevoGrid\.innerHTML = `<div class="empty">No se pudo cargar los ingresos recientes/);
  assert.match(HTML, /nuevoGrid\.innerHTML = '<div class="empty">No hay ingresos recientes\.<\/div>'/);
});
