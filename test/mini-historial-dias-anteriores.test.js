'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadBrowserScriptsWithDom } = require('./load-browser-script');

// NUEVO (2-dic-2026, §PF612): «Ver más» pide al backend los días anteriores cuando se acaban los cargados.
// LÍMITE: prueba el DOM con jsdom y un apiGet simulado; no prueba el CSS ni el backend.

const cargar = () => loadBrowserScriptsWithDom(['assets/js/util.js', 'assets/js/features/mini-historial.js'], '<div id="cont"></div>');
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/* n días de guerra hacia atrás desde `desde` (un domingo). */
function dias(n, desde, temporada) {
  const out = [], d = new Date(desde);
  while (out.length < n) { const w = d.getDay(); if (w === 0 || w >= 4) out.push({ fecha: iso(d), ataques: 4, fame: 0, barcos: 0, temporada, semana: 1 }); d.setDate(d.getDate() - 1); }
  return out;
}
const NUEVOS = dias(40, new Date(2026, 9, 25), 36); // domingo 25/10/2026
const VIEJOS = dias(40, new Date(2026, 3, 26), 33); // domingo 26/04/2026
const BASE = { a: NUEVOS, desde: '2026-06-01', hayMas: true };
const ANTERIOR = { a: VIEJOS, desde: '2025-10-27', hayMas: false };
const espera = () => new Promise(r => setTimeout(r, 15));
function preparar(respuestas) {
  const w = cargar();
  w.eval('window._llamadas = []; window.apiGet = function(n, p){ window._llamadas.push(p); var r = window._resp.shift(); return r && r.__falla ? Promise.reject(new Error("red")) : Promise.resolve(r); };');
  w._resp = respuestas;
  const el = w.document.getElementById('cont');
  const pag = w.histPaginador('#ABC', BASE);
  w.histPintarEn(el, [], 28, { pag });
  const filas = () => el.querySelectorAll('.hist-tabla-dia tbody tr').length;
  const mas = () => el.querySelector('[data-hist-mas]');
  const antes = () => Array.from(w._llamadas, p => p.antes);
  return { w, el, pag, filas, mas, antes };
}

test('muestra lo cargado, y recién cuando se acaban las filas pide el bloque anterior con `antes`', async () => {
  const t = preparar([ANTERIOR]);
  assert.equal(t.filas(), 28);
  assert.match(t.el.querySelector('.hist-cargado').textContent, /solo lo cargado hasta ahora.*01\/06\/2026/);
  t.mas().click(); await espera();
  assert.deepEqual(t.antes(), [], 'quedaban 12 filas cargadas: no se pide nada');
  assert.equal(t.filas(), 40);
  assert.ok(t.mas(), 'sigue el botón porque el backend dice que hay más');
  t.mas().click(); await espera();
  assert.deepEqual(t.antes(), ['2026-06-01']);
  assert.equal(t.filas(), 68, '28 más de las que se veían');
  assert.match(t.el.querySelector('.hist-resumen').textContent, /80\s*días de guerra/);
  assert.match(t.el.querySelector('.hist-cargado').textContent, /Ya está cargado todo/);
  t.mas().click(); await espera();
  assert.equal(t.filas(), 80);
  assert.equal(t.mas(), null);
  assert.equal(t.antes().length, 1);
});

test('mientras carga el botón queda deshabilitado y un fallo permite reintentar sin perder filas', async () => {
  const t = preparar([{ __falla: true }, ANTERIOR]);
  t.mas().click(); await espera();
  t.mas().click();
  assert.equal(t.mas().disabled, true);
  assert.match(t.mas().textContent, /Cargando días anteriores/);
  await espera();
  assert.equal(t.filas(), 40);
  assert.match(t.el.querySelector('.hist-mas-error').textContent, /No se pudieron traer/);
  t.mas().click(); await espera();
  assert.equal(t.filas(), 68);
  assert.equal(t.el.querySelector('.hist-mas-error'), null);
});

test('las semanas de RoyaleAPI, más antiguas que lo cargado, no se muestran antes de pedir los días intermedios', async () => {
  const t = preparar([ANTERIOR]);
  const pag = t.w.histPaginador('#ABC', { a: NUEVOS, desde: '2026-06-01', hayMas: true, sa: [{ temporada: 22, semana: 1, fecha: '2025-01-05', ataques: 16 }] });
  t.w.histPintarEn(t.el, [], 28, { pag });
  t.mas().click(); await espera();
  assert.deepEqual(t.antes(), ['2026-06-01']);
  assert.equal(t.el.querySelectorAll('tr.hist-api-fila').length, 0, 'la semana vieja queda al final, después de los días traídos');
  t.mas().click(); await espera();
  assert.equal(t.el.querySelectorAll('tr.hist-api-fila').length, 1);
});

test('una semana partida entre dos bloques se reconvierte a valores diarios al juntarlos', async () => {
  const t = preparar([{ a: [{ fecha: '2026-05-28', ataques: 4, fame: 600, barcos: 0, temporada: 33, semana: 4 }], desde: '2025-11-24', hayMas: false }]);
  const pag = t.w.histPaginador('#ABC', { a: [{ fecha: '2026-05-29', ataques: 4, fame: 1500, barcos: 0, temporada: 33, semana: 4 }], desde: '2026-05-29', hayMas: true });
  t.w.histPintarEn(t.el, [], 28, { pag });
  t.mas().click(); await espera();
  const medallas = Array.from(t.el.querySelectorAll('.hist-tabla-dia tbody tr'), tr => tr.lastElementChild.textContent);
  assert.deepEqual(medallas, ['900', '600']);
});

test('sin días en el bloque actual ofrece «Ver más»; una respuesta sin hayMas (backend anterior) no cambia nada', async () => {
  const t = preparar([ANTERIOR]);
  t.w.histPintarEn(t.el, [], 28, { pag: t.w.histPaginador('#ABC', { a: [], desde: '2026-06-01', hayMas: true }) });
  assert.match(t.el.textContent, /Hay días anteriores/);
  t.mas().click(); await espera();
  assert.equal(t.filas(), 28);
  t.w.histPintarEn(t.el, [], 28, { pag: t.w.histPaginador('#ABC', { a: NUEVOS.slice(0, 5) }) });
  assert.equal(t.mas(), null);
  assert.equal(t.el.querySelector('.hist-cargado'), null);
});

test('si se abre la comparación mientras carga, la respuesta no la pisa', async () => {
  const t = preparar([ANTERIOR]);
  t.mas().click(); await espera();
  t.mas().click();
  t.el.innerHTML = '<p id="otra">comparación</p>';
  await espera();
  assert.ok(t.el.querySelector('#otra'));
  assert.equal(t.pag.crudos.length, 80, 'lo traído queda guardado');
});

test('modal: abre, pide anteriores y al volver de «Comparar» conserva lo cargado', async () => {
  const w = cargar();
  w.eval('window.apiGet = function(n, p){ if (n !== "webHistorialGuerraComparador") return Promise.resolve(null); return Promise.resolve(p.antes ? window._ant : window._base); };');
  w._base = BASE; w._ant = ANTERIOR;
  await w.histAbrir('#ABC', 'Uno'); await espera();
  const mas = () => w.document.querySelector('#histCuerpo [data-hist-mas]');
  mas().click(); await espera(); mas().click(); await espera();
  w.histPintar(w.histRegsA);
  assert.match(w.document.querySelector('#histCuerpo .hist-resumen').textContent, /80\s*días de guerra/);
});
