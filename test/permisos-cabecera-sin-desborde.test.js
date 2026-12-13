'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// NUEVO (13-dic-2026, §PF749): en permisos.html, un nombre de administrador de 15 letras anchas con la etiqueta «Tú» ensanchaba la página a 340 px
// en una pantalla de 320 px. Causa: .cab-info es un ítem flex sin min-width:0 y el nombre no tenía dónde partirse.
// Cómo prueba: lee las reglas CSS del archivo. LÍMITE: no mide el diseño en un navegador (eso se hizo a mano en Chromium móvil emulado).
const html = fs.readFileSync(path.join(__dirname, '..', 'permisos.html'), 'utf8');

function regla(selector) {
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = html.match(new RegExp(`${esc}\\s*\\{([^}]*)\\}`));
  assert.ok(m, `no se encontró la regla ${selector}`);
  return m[1];
}

test('la cabecera del administrador puede encogerse dentro de su fila flex', () => {
  const r = regla('.admin-permiso-card .cab-info');
  assert.match(r, /min-width:\s*0/);
  assert.match(r, /max-width:\s*100%/);
});

test('el nombre del administrador puede partirse aunque no tenga espacios', () => {
  assert.match(regla('.admin-permiso-card .nombre-adm'), /overflow-wrap:\s*anywhere/);
});
