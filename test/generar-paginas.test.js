'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

// NUEVO (3-dic-2026, PF636): cuida scripts/generar-paginas.js, que escribe Paginas.md y un README por página con
// «Qué hay en la página, sección por sección». Genera en una carpeta temporal (GENERAR_PAGINAS_SALIDA), así no toca
// los archivos del repo ni exige que estén al día; solo comprueba que el generador corre y que lo que escribe tiene
// sentido. Antes de PF636 el generador leía los encabezados con una expresión regular y, en index.html, tomó como
// «h1» un bloque enorme de CSS y comentarios (los comentarios HTML mencionan «<h1>»); ahora lee el DOM real con jsdom.
//
// LÍMITE: no prueba que el detalle de cada sección sea completo (lo que dibuja el JavaScript sale de leer sus textos
// y puede quedar corto); prueba la forma del resultado y que no reaparezcan los fallos conocidos.

const raiz = path.join(__dirname, '..');
const salida = fs.mkdtempSync(path.join(os.tmpdir(), 'paginas-'));
const htmls = fs.readdirSync(raiz).filter((f) => f.endsWith('.html')).sort();
execFileSync(process.execPath, [path.join(raiz, 'scripts', 'generar-paginas.js')], {
  cwd: raiz,
  env: { ...process.env, GENERAR_PAGINAS_SALIDA: salida },
  stdio: 'pipe',
});
const readme = (f) => fs.readFileSync(path.join(salida, 'paginas', f.replace(/\.html$/, ''), 'README.md'), 'utf8');

test('escribe Paginas.md y un README por cada .html de la raíz', () => {
  assert.ok(htmls.length >= 13, 'se esperaban al menos 13 páginas');
  assert.ok(fs.existsSync(path.join(salida, 'Paginas.md')));
  for (const f of htmls) assert.ok(fs.existsSync(path.join(salida, 'paginas', f.replace(/\.html$/, ''), 'README.md')), 'falta el README de ' + f);
  const sobrantes = fs.readdirSync(path.join(salida, 'paginas')).filter((d) => !htmls.includes(d + '.html'));
  assert.deepEqual(sobrantes, [], 'hay README de páginas que no existen');
});

test('cada README trae el apartado «sección por sección» y ninguna línea desmesurada', () => {
  for (const f of htmls) {
    const t = readme(f);
    assert.ok(t.includes('## Qué hay en la página, sección por sección'), f + ': falta el apartado por sección');
    const larga = t.split('\n').find((l) => l.length > 1200);
    assert.equal(larga, undefined, f + ': hay una línea de más de 1200 caracteres (¿volvió a leerse un comentario o CSS como texto?): ' + (larga || '').slice(0, 80));
    assert.ok(!/undefined|\[object /.test(t), f + ': el README contiene «undefined» o «[object»');
  }
});

test('index.html no mete comentarios ni CSS en sus títulos (fallo previo a PF636)', () => {
  const t = readme('index.html');
  assert.ok(!t.includes('FIX ('), 'aparece texto de un comentario del HTML');
  assert.ok(!t.includes('@media'), 'aparece CSS');
  assert.ok(t.includes('El cuartel general de la Familia Terna'), 'falta el h1 real de index.html');
});

test('las páginas grandes salen partidas en varias secciones y nombran lo que contienen', () => {
  const secciones = (f) => (readme(f).match(/^### \d+\. /gm) || []).length;
  assert.ok(secciones('admin.html') >= 20, 'admin.html debería salir partido en muchas secciones');
  assert.ok(secciones('perfil.html') >= 15, 'perfil.html debería salir partido en muchas secciones');
  const guerra = readme('guerra.html');
  assert.ok(guerra.includes('Pendientes de Atacar'), 'guerra.html: falta la sección Pendientes de Atacar');
  assert.ok(guerra.includes('`webGuerraPendientes`'), 'guerra.html: falta el endpoint webGuerraPendientes');
  assert.ok(readme('permisos.html').includes('Accesos y actividad'), 'permisos.html: falta Accesos y actividad');
});

test('Paginas.md lista las secciones de cada página', () => {
  const t = fs.readFileSync(path.join(salida, 'Paginas.md'), 'utf8');
  const conSecciones = htmls.filter((f) => readme(f).includes('\n### 1. ')).length;
  assert.ok(conSecciones >= 10, 'se esperaban al menos 10 páginas con secciones');
  assert.equal((t.match(/^- \*\*Secciones \(\d+\):\*\*/gm) || []).length, conSecciones, 'cada página con secciones debe llevar su línea «Secciones» en Paginas.md');
});

test.after(() => fs.rmSync(salida, { recursive: true, force: true }));
