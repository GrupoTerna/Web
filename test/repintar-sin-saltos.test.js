'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

// NUEVO (11-dic-2026, §PF677): repintarSinSaltos() y protegerRepintado() de util.js. LÍMITE: jsdom no calcula alturas (todo mide 0) ni mueve el scroll; se prueba la lógica
// (se ejecuta el repintado, se devuelve el scroll movido, se suelta la altura y el getter sigue igual), no el efecto visual en un navegador real.
const SRC = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'util.js'), 'utf8');

function entorno(html){
  const dom = new JSDOM('<!doctype html><body>' + (html || '') + '</body>', { runScripts: 'outside-only', pretendToBeVisual: true });
  dom.window.eval(SRC + '\nwindow.repintarSinSaltos = repintarSinSaltos; window.protegerRepintado = protegerRepintado;');
  return dom.window;
}

test('repintarSinSaltos ejecuta el repintado y suelta la altura fijada', async () => {
  const w = entorno('<div id="a"><p>viejo</p></div>');
  const a = w.document.getElementById('a');
  a.getBoundingClientRect = () => ({ height: 500, top: 0, bottom: 500 });
  let visto = '';
  w.repintarSinSaltos(a, () => { visto = a.style.minHeight; a.innerHTML = '<p>nuevo</p>'; });
  assert.equal(visto, '500px');
  assert.equal(a.innerHTML, '<p>nuevo</p>');
  await new Promise(r => w.requestAnimationFrame(() => w.requestAnimationFrame(() => setTimeout(r, 0))));
  assert.equal(a.style.minHeight, '');
});

test('repintarSinSaltos devuelve el scroll si el repintado lo movió', () => {
  const w = entorno('<div id="a"></div>');
  const a = w.document.getElementById('a');
  let y = 300;
  Object.defineProperty(w, 'scrollY', { get: () => y, configurable: true });
  const llamadas = [];
  w.scrollTo = (x, yy) => { llamadas.push(yy); y = yy; };
  w.repintarSinSaltos(a, () => { y = 0; });
  assert.deepEqual(llamadas, [300]);
});

test('repintarSinSaltos con un tbody fija la altura del contenedor de la tabla', () => {
  const w = entorno('<div id="c"><table><tbody id="t"><tr><td>x</td></tr></tbody></table></div>');
  const c = w.document.getElementById('c'), t = w.document.getElementById('t');
  c.getBoundingClientRect = () => ({ height: 240 });
  let visto = '';
  w.repintarSinSaltos(t, () => { visto = c.style.minHeight; });
  assert.equal(visto, '240px');
});

test('repintarSinSaltos ejecuta fn aunque el elemento no exista, y propaga su error', () => {
  const w = entorno('');
  let n = 0;
  w.repintarSinSaltos(null, () => { n++; });
  assert.equal(n, 1);
  assert.throws(() => w.repintarSinSaltos(null, () => { throw new Error('x'); }), /x/);
});

test('protegerRepintado conserva el getter y repinta con la protección', () => {
  const w = entorno('<div id="a">viejo</div>');
  const a = w.document.getElementById('a');
  a.getBoundingClientRect = () => ({ height: 80 });
  let visto = null;
  w.protegerRepintado(a);
  const orig = Object.getOwnPropertyDescriptor(w.Element.prototype, 'innerHTML');
  a.innerHTML = 'nuevo';
  assert.equal(a.innerHTML, 'nuevo');
  assert.equal(a.style.minHeight, '80px'); // todavía fijado hasta dos cuadros después
  assert.ok(orig && orig.set);
  w.protegerRepintado(a); // idempotente
  assert.equal(visto, null);
});

test('si el repintado deja el contenedor vacío, la altura se mantiene hasta el siguiente repintado con contenido', async () => {
  const w = entorno('<div id="a"><p>viejo</p></div>');
  const a = w.document.getElementById('a');
  a.getBoundingClientRect = () => ({ height: 400 });
  w.repintarSinSaltos(a, () => { a.innerHTML = ''; });
  await new Promise(r => w.requestAnimationFrame(() => w.requestAnimationFrame(() => setTimeout(r, 0))));
  assert.equal(a.style.minHeight, '400px'); // sigue fijada: la respuesta aún no llegó
  w.repintarSinSaltos(a, () => { a.innerHTML = '<p>nuevo</p>'; });
  await new Promise(r => w.requestAnimationFrame(() => w.requestAnimationFrame(() => setTimeout(r, 0))));
  assert.equal(a.style.minHeight, '');
});

test('un aviso de «Cargando…» no suelta la altura; una tabla sí', async () => {
  const w = entorno('<div id="a"><p>viejo</p></div>');
  const a = w.document.getElementById('a');
  a.getBoundingClientRect = () => ({ height: 400 });
  const cuadros = () => new Promise(r => w.requestAnimationFrame(() => w.requestAnimationFrame(() => setTimeout(r, 0))));
  w.repintarSinSaltos(a, () => { a.innerHTML = '<div class="empty">Cargando administradores…</div>'; });
  await cuadros();
  assert.equal(a.style.minHeight, '400px');
  w.repintarSinSaltos(a, () => { a.innerHTML = '<table><tr><td>Cargando</td></tr></table>'; });
  await cuadros();
  assert.equal(a.style.minHeight, '');
});
