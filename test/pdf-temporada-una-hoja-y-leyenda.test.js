'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// NUEVO (13-dic-2026, §PF752): el PDF de la temporada y del diario en vertical cabe en una hoja A4 (48 a 50 miembros) y la leyenda del diario no se sale del banner.
// Cómo prueba: lee las reglas CSS. LÍMITE: no pagina; el conteo de hojas (1 con 48 y con 50 filas) se midió con el PDF de Chromium emulado.
const css = fs.readFileSync(path.join(__dirname, '..', 'assets', 'styles.css'), 'utf8');

test('PDF vertical: el relleno vertical de las celdas es de 1.5pt para que 50 filas quepan en una hoja', () => {
  assert.match(css, /#pdfTemporadaImpresion\[data-orientacion="portrait"\] \.pdf-t th,#pdfTemporadaImpresion\[data-orientacion="portrait"\] \.pdf-t td\{padding-top:1\.5pt;padding-bottom:1\.5pt;\}/);
});

test('PDF horizontal: conserva el relleno de 2pt (el cambio es solo del vertical)', () => {
  assert.match(css, /#pdfTemporadaImpresion \.pdf-t th,#pdfTemporadaImpresion \.pdf-t td\{border:\.5pt solid #999;padding:2pt 4pt;/);
});

test('PDF: la leyenda de un solo grupo (el diario) parte en líneas; la de dos grupos (el semanal) sigue en una línea', () => {
  assert.match(css, /\.pdf-t-lgrupo:only-child\{flex-wrap:wrap;white-space:normal;\}/);
  assert.match(css, /\.pdf-t-lgrupo\{display:inline-flex;align-items:center;flex-wrap:nowrap;white-space:nowrap;/);
  assert.match(css, /\.pdf-t-leyendas\{display:flex;justify-content:center;align-items:center;flex-wrap:nowrap;/);
});
