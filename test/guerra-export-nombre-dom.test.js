// El CSV y «Copiar» de las cuadrículas de guerra no deben arrastrar el aviso para lector de pantalla (§PF639).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

test('datosExportGrid(): el nombre sale sin «se abre en una pestaña nueva»', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'assets/js/features/grid-guerra.js'), 'utf8');
  const trozo = src.slice(src.indexOf('function textoSinAvisos('), src.indexOf('const csvEscapar'));
  const { window } = new JSDOM('<table><thead><tr></tr><tr></tr></thead><tbody><tr data-rango="Líder"><td><span class="col-jugador-nombre"><a>Ana (A)<span class="sr-only"> (se abre en una pestaña nueva)</span></a></span></td></tr><tr><td><span class="col-jugador-nombre">Sin enlace</span></td></tr></tbody></table>', { runScripts: 'outside-only' });
  window.eval('var NOMBRES_GRUPO_GRID = {};' + trozo);
  const datos = window.datosExportGrid(window.document.querySelector('table'));
  assert.strictEqual(datos[1][0], 'Ana (A)');
  assert.strictEqual(datos[2][0], 'Sin enlace');
});
