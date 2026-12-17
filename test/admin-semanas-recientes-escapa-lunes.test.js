'use strict';

// §PF769 (H-036): la lista de semanas recientes de admin.html escapa lunesIso al ponerlo en el atributo data-lunes-iso.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('admin.html: data-lunes-iso de las semanas recientes pasa por esc()', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'admin.html'), 'utf8');
  assert.ok(html.includes('data-lunes-iso="${esc(s.lunesIso)}"'), 'lunesIso debe escaparse en el atributo');
  assert.ok(!html.includes('data-lunes-iso="${s.lunesIso}"'), 'no debe quedar lunesIso sin escapar');
});
