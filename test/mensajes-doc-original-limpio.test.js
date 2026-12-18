'use strict';

// §PF771 (H-037): mensajes.html limpia el HTML del Doc original antes de ponerlo en la página. Se extrae la función REAL del <script> inline
// y se ejecuta en jsdom. LÍMITE: no hay navegador real ni el HTML verdadero que exporta Google.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync(path.join(__dirname, '..', 'mensajes.html'), 'utf8');
const ini = html.indexOf('function limpiarHtmlDocOriginal');
assert.ok(ini >= 0, 'no se encontró limpiarHtmlDocOriginal() en mensajes.html');
const fin = html.indexOf('\n}\n', ini) + 3;
const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only' });
dom.window.eval(html.slice(ini, fin));
const limpiar = (x) => dom.window.limpiarHtmlDocOriginal(x);

test('quita script, iframe, object, embed, form, svg y los atributos on…', () => {
  const r = limpiar('<p onclick="x()">a</p><script>x()</script><iframe src="https://e.com"></iframe><object data="x"></object><embed src="x"><form action="https://e.com"><input></form><svg onload="x()"></svg><img src="https://e.com/a.png" onerror="x()">');
  assert.ok(!/<script|<iframe|<object|<embed|<form|<svg|onclick|onerror|onload/i.test(r), r);
  assert.ok(r.includes('<p>a</p>') && r.includes('src="https://e.com/a.png"'), r);
});

test('quita enlaces javascript: y data: en <a>, también con espacios o mayúsculas', () => {
  const r = limpiar('<a href="javascript:x()">1</a><a href=" JaVa\tScRiPt:x()">2</a><a href="data:text/html;base64,AAAA">3</a><a href="vbscript:x">4</a>');
  assert.ok(!/href=/i.test(r), r);
});

test('conserva enlaces http, https, mailto, tel, ancla y relativos, estilos e imágenes data:image', () => {
  const r = limpiar('<style>.c1{color:red}</style><a href="https://a.com">1</a><a href="http://a.com">2</a><a href="mailto:a@b.com">3</a><a href="tel:+51999">4</a><a href="#nota">5</a><a href="pagina.html">6</a><span style="color:red">x</span><img src="data:image/png;base64,AAAA">');
  for (const t of ['href="https://a.com"', 'href="http://a.com"', 'href="mailto:a@b.com"', 'href="tel:+51999"', 'href="#nota"', 'href="pagina.html"', 'style="color:red"', '<style>.c1{color:red}</style>', 'src="data:image/png;base64,AAAA"']) assert.ok(r.includes(t), t + ' -> ' + r);
});

test('el texto del Doc no cambia y entrada vacía da cadena vacía', () => {
  assert.equal(limpiar('<h1>Título</h1><p>Hola <b>mundo</b></p>'), '<h1>Título</h1><p>Hola <b>mundo</b></p>');
  assert.equal(limpiar(''), '');
  assert.equal(limpiar(null), '');
});

test('mensajes.html pinta el Doc original solo después de limpiarlo', () => {
  assert.ok(html.includes('${limpiarHtmlDocOriginal(data.html)}'));
  assert.ok(!html.includes('${data.html}'));
});
