// §PF817: las llamadas de sorteo.html al backend se abortan si no hay respuesta.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'sorteo.html'), 'utf8');

test('fetchConTope aborta una llamada colgada', async () => {
  const i = html.indexOf('  var TOPE_FETCH_MS = 90000;');
  const j = html.indexOf('  function leerAdminPorPost', i);
  const codigo = html.slice(i, j).replace('90000', '20') + '\nreturn fetchConTope;';
  const colgado = (url, op) => new Promise((_, rej) => {
    op.signal.addEventListener('abort', () => rej(Object.assign(new Error('x'), { name: 'AbortError' })));
  });
  const fetchConTope = new Function('fetch', codigo)(colgado);
  await assert.rejects(fetchConTope('u', {}, (r) => r.json()), { name: 'AbortError' });
});

test('sorteo.html no llama a fetch fuera de fetchConTope', () => {
  assert.equal((html.match(/\bfetch\(/g) || []).length, 1);
});
