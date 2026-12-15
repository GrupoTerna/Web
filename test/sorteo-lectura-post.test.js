// §PF651 parte 3 de 3 (4-dic-2026): las lecturas de admin de sorteo.html salen por POST ?accion=webLeer y el sessionToken ya no va en la URL.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'sorteo.html'), 'utf8');
const WEBAPP = 'https://script.google.com/macros/s/PRUEBA/exec';

function armar(fetchSimulado) {
  const i = html.indexOf('  var webLeerNoSoportado = false;');
  const j = html.indexOf("  var winners = [];", i);
  assert.ok(i > 0 && j > i, 'no se encontró leerAdminPorPost()');
  return new Function('fetch', 'WEBAPP_URL', html.slice(i, j) + '\nreturn { leer: leerAdminPorPost, estado: function(){ return webLeerNoSoportado; } };')(fetchSimulado, WEBAPP);
}
const resp = (texto) => ({ text: async () => texto, json: async () => JSON.parse(texto) });

test('sorteo.html ya no arma ninguna URL de lectura con sessionToken salvo el respaldo del helper', () => {
  const lineas = html.split('\n').filter((l) => /sessionToken=/.test(l));
  assert.equal(lineas.length, 1, 'solo debe quedar el respaldo: ' + lineas.join(' | '));
  assert.match(lineas[0], /url \+= '&sessionToken=' \+ encodeURIComponent\(token\)/);
});

test('las 5 lecturas de admin usan leerAdminPorPost con su acción', () => {
  assert.equal((html.match(/leerAdminPorPost\('webAdminBuscarMiembroSugerencias', \{ q: q \}, token\)/g) || []).length, 2);
  assert.match(html, /leerAdminPorPost\('webSorteoCalificados', paramsCalificados, token\)/);
  assert.match(html, /leerAdminPorPost\('webSorteoCalificados', \{ soloInfo: '1', idSorteo: id \}, token\)/);
  assert.match(html, /leerAdminPorPost\('webAdminVigenteListar', \{ categoria: 'Sorteo' \}, token\)/);
});

test('manda POST ?accion=webLeer con acción, params y token en el cuerpo, y sin token en la URL', async () => {
  const llamadas = [];
  const { leer } = armar(async (url, op) => { llamadas.push({ url, op }); return resp('{"ok":true,"resultados":[]}'); });
  const data = await leer('webSorteoCalificados', { soloInfo: '1', idSorteo: 'S1', accion: 'x', sessionToken: 'falso' }, 'TOK');
  assert.deepEqual(data, { ok: true, resultados: [] });
  assert.equal(llamadas.length, 1);
  assert.equal(llamadas[0].url, WEBAPP + '?accion=webLeer');
  assert.ok(!/TOK|sessionToken/.test(llamadas[0].url));
  assert.equal(llamadas[0].op.method, 'POST');
  assert.equal(llamadas[0].op.headers, undefined); // sin Content-Type: evita el preflight
  assert.deepEqual(JSON.parse(llamadas[0].op.body), { accion: 'webSorteoCalificados', params: { soloInfo: '1', idSorteo: 'S1' }, sessionToken: 'TOK' });
});

test('si el backend aún no tiene webLeer (respuesta no JSON) repite por GET una sola vez y recuerda el estado', async () => {
  const llamadas = [];
  const { leer, estado } = armar(async (url, op) => {
    llamadas.push({ url, op });
    return (op && op.method === 'POST') ? resp('OK') : resp('{"ok":true,"registros":[]}');
  });
  const d1 = await leer('webAdminVigenteListar', { categoria: 'Sorteo' }, 'T K');
  assert.deepEqual(d1, { ok: true, registros: [] });
  assert.equal(llamadas.length, 2);
  assert.equal(llamadas[1].url, WEBAPP + '?accion=webAdminVigenteListar&categoria=Sorteo&sessionToken=T%20K');
  assert.equal(estado(), true);
  await leer('webAdminVigenteListar', { categoria: 'Sorteo' }, 'T K');
  assert.equal(llamadas.length, 3, 'la segunda lectura va directo al GET, sin reintentar el POST');
});

test('§PF759 (H-012): una página HTML de error no activa el respaldo por GET ni pone el token en la URL', async () => {
  const llamadas = [];
  const { leer, estado } = armar(async (url, op) => { llamadas.push({ url, op }); return resp('<!DOCTYPE html><html>Error</html>'); });
  await assert.rejects(() => leer('webAdminVigenteListar', { categoria: 'Sorteo' }, 'TOK'), /Respuesta inesperada/);
  assert.equal(llamadas.length, 1);
  assert.ok(!llamadas.some((l) => /sessionToken=/.test(l.url)));
  assert.equal(estado(), false);
});

test('una caída de red no activa el respaldo: el error llega a quien llama', async () => {
  const llamadas = [];
  const { leer, estado } = armar(async (url, op) => { llamadas.push(op); throw new TypeError('Failed to fetch'); });
  await assert.rejects(() => leer('webAdminBuscarMiembroSugerencias', { q: 'ab' }, 'TOK'), /Failed to fetch/);
  assert.equal(llamadas.length, 1);
  assert.equal(estado(), false);
});
