'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// NUEVO (8-dic-2026, §PF703): el bloque «Inactivos» de guerra.html (webAportesInactivos) pintaba en rojo el 0 de un día opcional o justificado, porque no pasaba `f.opc` a celdasMegacategoria().
// El backend manda `opc` y `just` en cada fila; esta prueba cuida que la página los siga pasando. Valores diarios también debe pasar `f.just`.
// LÍMITE: lee el código fuente de la página (no la ejecuta); el comportamiento de celdasMegacategoria() con `opc` y `just` lo cubre guerra-columna-hoy-dom.test.js.

const html = fs.readFileSync(path.join(__dirname, '..', 'guerra.html'), 'utf8');

test('el bloque Inactivos pasa f.opc y f.just a las celdas de Ataques', () => {
  const ini = html.indexOf('const bloqueHtml = (filas) =>');
  assert.ok(ini > 0, 'no se encontró bloqueHtml de Inactivos');
  const bloque = html.slice(ini, html.indexOf('</tbody>', ini));
  assert.match(bloque, /celdasMegacategoria\(\{j:f\.j, v:f\.v, s:f\.s, d:f\.d, total:f\.total\}, 'ai-grp-atq', true, undefined, f\.opc, undefined, false, f\.just\)/);
});

test('Valores diarios pasa f.opc y f.just a las celdas de Ataques', () => {
  assert.match(html, /'ai-grp-atq', true, 'atq', f\.opc, colHoyDia && colHoyDia\.key, !!\(data\.ctx && data\.ctx\.esDiaGuerra\), f\.just\)/);
});
