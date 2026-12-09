// §PF714: Valores semanales y su PDF pintan con los códigos de color del backend.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const sb = { document: { addEventListener(){} }, window: { addEventListener(){} }, esc: String, fmtNum: String };
vm.createContext(sb);
const leer = f => fs.readFileSync(path.join(__dirname, '..', 'assets/js/features', f), 'utf8');
vm.runInContext(leer('pdf-temporada.js'), sb);
const grid = leer('grid-guerra.js');
const trozo = (ini, fin) => grid.slice(grid.indexOf(ini), grid.indexOf(fin));
vm.runInContext(trozo('const UMBRAL_VERDE_SEMANAL', '/* NUEVO (23-oct-2026, tanda 6'), sb);
vm.runInContext(trozo('function claseCeldaSemana', '/* NUEVO (23-nov-2026'), sb);
vm.runInContext(trozo('/* §PF714', '/* celdasMegacategoria('), sb);
vm.runInContext(trozo('function celdasSemanas', '/* widget genérico'), sb);

test('pantalla: medallas y barcos toman el color del backend', () => {
  const h = sb.celdasSemanas({ semanas: [2600, 2100, 100], col: ['a', 'm', 'r'] }, 'g', false);
  assert.match(h, /ai-cell-azul[^>]*>2600/);
  assert.match(h, /ai-cell-part[^>]*>2100/);
  assert.match(h, /ai-cell-rojo[^>]*>100/);
});
test('pantalla y PDF: ataques sin azul no salen en verde', () => {
  const m = { semanas: [16, 12], col: ['a', ''], opc: [0, 1] };
  const h = sb.celdasSemanas(m, 'g', true);
  assert.match(h, /ai-cell-azul[^>]*>16/);
  assert.match(h, /ai-cell-part[^>]*>12/);
  assert.strictEqual(sb._pdfCeldaSemana(m, 0, true, 16), '<td class="pdf-t-azul">16</td>');
  assert.strictEqual(sb._pdfCeldaSemana(m, 1, true, 16), '<td class="pdf-t-parc">12</td>');
});
test('sin dato de color se pinta como antes', () => {
  assert.strictEqual(sb._pdfCeldaSemana({ semanas: [16] }, 0, true, 16), '<td class="pdf-t-full">16</td>');
  assert.match(sb.celdasSemanas({ semanas: [16] }, 'g', true), /ai-cell-full[^>]*>16/);
});
