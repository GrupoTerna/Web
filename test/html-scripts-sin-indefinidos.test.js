'use strict';
// `npm run lint` solo revisa assets/: esta prueba revisa el JavaScript de cada página junto con los
// archivos propios que carga, para que un nombre mal escrito no llegue a publicarse.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const { Linter } = require('eslint');
const globals = require('globals');

const RAIZ = path.join(__dirname, '..');
// Nombres que una página no declara y que el código ya protege con `typeof`.
const PROTEGIDOS = { 'clan.html': ['filtroAtaquesActivos', 'filtroAtaquesTemporada'] };

function codigoDePagina(pagina) {
  const { document } = new JSDOM(fs.readFileSync(path.join(RAIZ, pagina), 'utf8')).window;
  const partes = [];
  for (const s of document.querySelectorAll('script')) {
    if (s.type && !/javascript/.test(s.type)) continue;
    const src = s.getAttribute('src');
    if (!src) partes.push(s.textContent);
    else if (!/^https?:/.test(src)) partes.push(fs.readFileSync(path.join(RAIZ, src.split('?')[0]), 'utf8'));
  }
  return partes.join('\n;\n');
}

function problemas(codigo, permitidos = []) {
  const extra = Object.fromEntries(permitidos.map(n => [n, 'readonly']));
  return new Linter().verify(codigo, {
    languageOptions: { sourceType: 'script', ecmaVersion: 'latest', globals: { ...globals.browser, ...extra } },
    rules: { 'no-undef': 'error', 'no-dupe-keys': 'error', 'no-unreachable': 'error', 'no-dupe-else-if': 'error', 'use-isnan': 'error' },
  }).map(m => m.message);
}

test('el análisis detecta un nombre que no existe', () => {
  assert.equal(problemas('function z(){ noExiste(); }').length, 1);
});

for (const pagina of fs.readdirSync(RAIZ).filter(f => f.endsWith('.html'))) {
  test(`${pagina}: sus scripts no usan nombres sin definir`, () => {
    assert.deepEqual(problemas(codigoDePagina(pagina), PROTEGIDOS[pagina]), []);
  });
}
