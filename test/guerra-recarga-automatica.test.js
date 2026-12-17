'use strict';

// §PF768: la recarga automática de guerra.html nunca debe dejar más de un temporizador vivo.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('guerra.html: al volver a la pestaña queda un solo temporizador, y ninguno al ocultarla', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'guerra.html'), 'utf8');
  const bloque = html.match(/let intervaloRefresh = setInterval[\s\S]*?\n}\);/);
  assert.ok(bloque, 'no se encontró el bloque de recarga');

  const vivos = new Set();
  let n = 0, alCambiar = null;
  const documento = { visibilityState: 'hidden', addEventListener: (_tipo, fn) => { alCambiar = fn; } };
  vm.runInNewContext(bloque[0], {
    document: documento,
    cargar: () => {},
    REFRESH_INTERVAL_MS: 60000,
    setInterval: () => { vivos.add(++n); return n; },
    clearInterval: (id) => { vivos.delete(id); }
  });

  documento.visibilityState = 'visible'; alCambiar(); // abierta en segundo plano: primer cambio es a visible
  assert.equal(vivos.size, 1);
  documento.visibilityState = 'hidden'; alCambiar();
  assert.equal(vivos.size, 0);
});
