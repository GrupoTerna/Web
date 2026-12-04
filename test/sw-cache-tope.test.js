'use strict';
/*
 * sw.js — recortarEntradasConQuery() (3-dic-2026, §PF650).
 * El caché guardaba cada perfil.html?tag=… sin tope. Se prueba con un caché simulado en memoria.
 * LÍMITE: caché simulado; no se probó en un navegador real.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function armar(urls){
  const entradas = urls.map(u => ({ url: u }));
  const cache = {
    keys: async () => entradas.slice(),
    delete: async (r) => { const i = entradas.indexOf(r); if (i >= 0) entradas.splice(i, 1); return i >= 0; }
  };
  const sandbox = { self: { addEventListener: () => {}, location: { origin: 'https://x.test' }, skipWaiting: () => {}, clients: { claim: () => {} } }, URL, Promise, caches: {}, fetch: () => {}, Request: function(){}, console };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8'), sandbox, { filename: 'sw.js' });
  return { cache, entradas, recortar: sandbox.recortarEntradasConQuery, tope: vm.runInContext('MAX_ENTRADAS_CON_QUERY', sandbox) };
}

test('recortarEntradasConQuery(): con más entradas con ?query que el tope borra las más antiguas', async () => {
  const urls = ['https://x.test/index.html', 'https://x.test/admin.html'];
  for (let i = 0; i < 60; i++) urls.push('https://x.test/perfil.html?tag=%23T' + i);
  const { cache, entradas, recortar, tope } = armar(urls);
  await recortar(cache);
  const conQuery = entradas.filter(e => e.url.includes('?'));
  assert.equal(conQuery.length, tope);
  assert.equal(conQuery[0].url, 'https://x.test/perfil.html?tag=%23T' + (60 - tope), 'se conservan las más nuevas');
});

test('recortarEntradasConQuery(): las páginas sin query nunca se borran', async () => {
  const urls = ['https://x.test/index.html', 'https://x.test/admin.html', 'https://x.test/assets/styles.css'];
  for (let i = 0; i < 100; i++) urls.push('https://x.test/perfil.html?tag=%23T' + i);
  const { cache, entradas, recortar } = armar(urls);
  await recortar(cache);
  assert.ok(entradas.some(e => e.url.endsWith('/index.html')));
  assert.ok(entradas.some(e => e.url.endsWith('/admin.html')));
  assert.ok(entradas.some(e => e.url.endsWith('/styles.css')));
});

test('recortarEntradasConQuery(): bajo el tope no borra nada', async () => {
  const { cache, entradas, recortar } = armar(['https://x.test/perfil.html?tag=%23A', 'https://x.test/clan.html?clan=B']);
  await recortar(cache);
  assert.equal(entradas.length, 2);
});
