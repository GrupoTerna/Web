// §PF622: la tarjeta de permisos avisa cuando las cuentas de un administrador tienen funciones distintas en la hoja.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'permisos.html'), 'utf8');

test('pintarCardAdmin muestra el aviso solo si a.permisosDistintos', () => {
  const i = html.indexOf('${a.permisosDistintos ?');
  assert.ok(i > 0, 'falta la condición del aviso');
  const bloque = html.slice(i, html.indexOf(": ''}", i) + 5);
  assert.ok(bloque.includes('no tienen las mismas funciones'));
  assert.ok(bloque.includes('role="status"'));
});
