'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

// NUEVO (30-nov-2026, §PF598, pedido de la usuaria): el mazo que se usó en cada batalla del battlelog, plegado bajo su fila en perfil.html.
// _mazoBatallaHtml() se extrae de perfil.html y se ejecuta con jsdom; _cartaMazoFallback() se simula porque arrastra medio perfil (nombres en español, niveles de la app).
// LÍMITE: no prueba el backend (_webMazoDeBatalla_, 37_Web_API.gs, probado aparte con las muestras reales) ni un navegador real.

const html = fs.readFileSync(path.join(__dirname, '..', 'perfil.html'), 'utf8');

function cargar() {
  const m = html.match(/function _mazoBatallaHtml\(mazo\)\{[\s\S]*?\n\}\n/);
  assert.ok(m, 'no se encontró _mazoBatallaHtml() en perfil.html');
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
  const util = fs.readFileSync(path.join(__dirname, '..', 'assets/js/util.js'), 'utf8');
  const falso = 'function _cartaMazoFallback(rc){ return { name: rc.name, nivel: rc.level, icon: (rc.iconUrls||{}).medium||"" }; }';
  dom.window.eval(util + '\n;\n' + falso + '\n' + m[0] + '\nwindow._mazoBatallaHtml = _mazoBatallaHtml;');
  return { f: dom.window._mazoBatallaHtml, doc: dom.window.document };
}

const carta = (id, name, level) => ({ id, name, level, maxLevel: 16, rarity: 'rare', elixirCost: 3, iconUrls: { medium: 'https://api-assets.clashroyale.com/cards/300/x' + id + '.png' } });
const ocho = () => [1, 2, 3, 4, 5, 6, 7, 8].map(i => carta(i, 'Carta' + i, 10 + i));

function pintar(mazo) {
  const { f, doc } = cargar();
  doc.body.innerHTML = f(mazo);
  return doc;
}

test('con 8 cartas dice «Mazo usado en esta batalla» y pinta las 8', () => {
  const doc = pintar({ cartas: ocho(), torres: [] });
  assert.equal(doc.querySelector('details.bt-mazo > summary').textContent.trim(), '🃏 Mazo usado en esta batalla');
  assert.equal(doc.querySelectorAll('.bt-carta').length, 8);
  assert.equal(doc.querySelector('.bt-carta').getAttribute('title'), 'Carta1 · Nivel 11');
  assert.equal(doc.querySelector('.bt-mazo-sep'), null);
});

test('la nota aclara que son las cartas de esa batalla y no los mazos del jugador', () => {
  const doc = pintar({ cartas: ocho(), torres: [] });
  assert.match(doc.querySelector('.bt-mazo-nota').textContent, /usó en esta batalla; no son sus mazos actuales ni todos los que tiene/);
});

test('con otra cantidad (duelo de 16 cartas) dice «Cartas usadas…(16)» y no las parte en mazos', () => {
  const cartas = Array.from({ length: 16 }, (_, i) => carta(i + 1, 'C' + (i + 1), 12));
  const doc = pintar({ cartas, torres: [] });
  assert.equal(doc.querySelector('summary').textContent.trim(), '🃏 Cartas usadas en esta batalla (16)');
  assert.equal(doc.querySelectorAll('.bt-mazo-cartas').length, 1);
  assert.equal(doc.querySelectorAll('.bt-carta').length, 16);
});

test('la tropa de torre va tras una línea separadora y la nota lo dice', () => {
  const doc = pintar({ cartas: ocho(), torres: [carta(99, 'Torre', 8)] });
  assert.equal(doc.querySelectorAll('.bt-carta').length, 9);
  assert.ok(doc.querySelector('.bt-mazo-sep'));
  assert.match(doc.querySelector('.bt-mazo-nota').textContent, /Tras la línea va la tropa de torre/);
});

test('sin cartas (o sin mazo) no pinta nada', () => {
  const { f } = cargar();
  for (const v of [null, undefined, {}, { cartas: [] }, { cartas: 'x' }]) assert.equal(f(v), '', JSON.stringify(v));
});

test('un ícono que no es URL válida se reemplaza por el nombre, sin <img> y sin inyectar HTML', () => {
  const mala = { id: 1, name: '<b>Mala</b>', level: 9, iconUrls: { medium: 'javascript:alert(1)' } };
  const doc = pintar({ cartas: [mala], torres: [] });
  assert.equal(doc.querySelector('img'), null);
  assert.equal(doc.querySelector('.bt-carta-sin-img').textContent, '<b>Mala</b>');
  assert.equal(doc.querySelector('.bt-carta-sin-img b'), null);
});

test('pintarBatallasRecientes() envuelve cada fila con su mazo', () => {
  assert.match(html, /var mazoHtml = _mazoBatallaHtml\(b\.mazoBatalla\);/);
  assert.match(html, /<div class="bt-item">[\s\S]*?\$\{mazoHtml\}[\s\S]*?<\/div>`;\n  \}\)\.join\(''\)\}<\/div>`;/);
});
