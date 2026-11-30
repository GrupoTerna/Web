#!/usr/bin/env node
/**
 * scripts/generar-paginas.js — escribe `Paginas.md` (raíz, el catálogo) y un `paginas/<página>/README.md`
 * por cada página `.html` de la raíz. PF591 A.1 (29-nov-2026) y PF598 punto 2 (30-nov-2026).
 * Uso: node scripts/generar-paginas.js [ruta/al/repo/Backend]
 *
 * Solo lee los .html de la raíz, `robots.txt`, `CHANGELOG.md` y `test/`. Por página saca: título,
 * descripción, tamaño, encabezados fijos (h1 y h2 del HTML, sin los que arma el JavaScript), scripts
 * propios (los que no carga casi todo el sitio), endpoints del backend (nombres entre comillas que
 * empiezan con `web` o `admin` seguidos de mayúscula), si `robots.txt` pide no indexarla, las pruebas de
 * `test/` que nombran la página y la fecha de su última entrada del CHANGELOG. Si recibe la ruta de
 * `Backend` (o existe `../Backend`), marca los nombres que no aparecen como `accion === '…'` en
 * `Base/src/38_Web_Endpoints.gs`: puede ser un endpoint roto o un falso positivo (por ejemplo, el id de
 * un elemento), así que se mira a mano.
 * Solo escribe `Paginas.md` y la carpeta `paginas/`; esta se vacía y se vuelve a crear en cada corrida,
 * así no quedan README de páginas que ya no existen.
 */
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const htmls = fs.readdirSync(RAIZ).filter((f) => f.endsWith('.html')).sort();
const backend = process.argv[2] || (fs.existsSync(path.join(RAIZ, '..', 'Backend')) ? path.join(RAIZ, '..', 'Backend') : null);

let acciones = null;
if (backend) {
  const ruta = path.join(backend, 'Base', 'src', '38_Web_Endpoints.gs');
  if (fs.existsSync(ruta)) acciones = new Set([...fs.readFileSync(ruta, 'utf8').matchAll(/accion === '([A-Za-z0-9_]+)'/g)].map((m) => m[1]));
}

const robots = fs.existsSync(path.join(RAIZ, 'robots.txt')) ? fs.readFileSync(path.join(RAIZ, 'robots.txt'), 'utf8') : '';
const noIndexadas = new Set([...robots.matchAll(/^Disallow:\s*\/([^\s]+\.html)\s*$/gm)].map((m) => m[1]));

const carpetaTest = path.join(RAIZ, 'test');
const pruebas = fs.existsSync(carpetaTest)
  ? fs.readdirSync(carpetaTest).filter((f) => f.endsWith('.test.js')).sort().map((f) => ({ f, t: fs.readFileSync(path.join(carpetaTest, f), 'utf8') }))
  : [];

const changelog = fs.existsSync(path.join(RAIZ, 'CHANGELOG.md')) ? fs.readFileSync(path.join(RAIZ, 'CHANGELOG.md'), 'utf8').split('\n') : [];
function ultimaEntrada(f) {
  let fecha = null;
  let cuantas = 0;
  let primera = null;
  for (const l of changelog) {
    if (l.startsWith('## ')) fecha = l.slice(3).trim();
    else if (l.startsWith('- **') && fecha && /^\d\d-\w+-\d{4}$/.test(fecha) && l.slice(0, 400).includes('`' + f + '`')) { cuantas++; if (!primera) primera = fecha; }
  }
  return { fecha: primera, cuantas };
}

// Apartados de la sección C de `Pendientes.md` (repo `Backend`), para decir si la página tiene el suyo.
let apartadosC = null;
if (backend && fs.existsSync(path.join(backend, 'Pendientes.md'))) {
  const t = fs.readFileSync(path.join(backend, 'Pendientes.md'), 'utf8');
  const ini = t.indexOf('\n## C.');
  const fin = t.indexOf('\n## D.');
  apartadosC = ini >= 0 && fin > ini ? t.slice(ini, fin).split('\n').filter((l) => l.startsWith('### ')).map((l) => l.slice(4)) : null;
}
function lineaPendientes(f) {
  if (!apartadosC) return '- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C («Solo falta probar en navegador o celular»).';
  const propio = apartadosC.find((h) => h.includes(f));
  return propio
    ? '- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «' + propio + '».'
    : '- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C; esta página no tiene apartado propio (se mira «Varias páginas u otros»).';
}

const limpiar = (s) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

const datos = htmls.map((f) => {
  const t = fs.readFileSync(path.join(RAIZ, f), 'utf8');
  const sinCodigo = t.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '');
  const unico = (re, g = 1) => [...new Set([...t.matchAll(re)].map((m) => m[g]))];
  return {
    f, stem: f.replace(/\.html$/, ''), kb: Math.round(Buffer.byteLength(t) / 1024),
    titulo: (t.match(/<title>([^<]*)<\/title>/) || [, ''])[1].trim(),
    desc: (t.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1].trim(),
    scripts: unico(/<script[^>]+src="([^"]+)"/g),
    endpoints: unico(/['"`]((?:web|admin)[A-Z][A-Za-z0-9]*)['"`]/g).filter((e) => !t.includes('id="' + e + '"')).sort(), // sin los id de elementos HTML
    encabezados: [...new Set([...sinCodigo.matchAll(/<h([12])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => 'h' + m[1] + ': ' + limpiar(m[2])).filter((x) => x.length > 6))],
    noIndexada: noIndexadas.has(f),
    pruebas: pruebas.filter((p) => p.t.includes("'" + f + "'") || p.t.includes('"' + f + '"') || p.t.includes('/' + f) || p.f.startsWith(f.replace(/\.html$/, '') + '-')).map((p) => p.f),
    cambios: ultimaEntrada(f),
  };
});
const cuenta = {};
datos.forEach((d) => d.scripts.forEach((s) => { cuenta[s] = (cuenta[s] || 0) + 1; }));
const compartidos = Object.keys(cuenta).filter((s) => cuenta[s] >= 10 && !s.startsWith('http')).sort();
const hoy = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', day: 'numeric', month: 'short', year: 'numeric' })
  .format(new Date()).replace(/\./g, '').replace(/ de /g, '-').replace(/ /g, '-');
const cod = (x) => '`' + x + '`';
const CONTEXTO = 'https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md';

// ---- Catálogo (Paginas.md) ----
const L = ['# Páginas del sitio', '',
  '> **Generado, no se edita a mano.** Para regenerarlo: `node scripts/generar-paginas.js` (con el repo `Backend` clonado al lado, cruza también los endpoints). Última generación: ' + hoy + ' (Lima).', '',
  'Cada página es un `.html` de la raíz con su JavaScript dentro; no hay paso de compilación. El detalle de cómo funciona cada una está en [`Contexto_Base_Web.md`](' + CONTEXTO + ') (repo `Backend`) y su historial en [`CHANGELOG.md`](CHANGELOG.md). **Cada página tiene además su propio README en `paginas/<página>/README.md`** (enlazado en la tabla).', '',
  '**Scripts compartidos** (los cargan casi todas las páginas): ' + compartidos.map(cod).join(', ') + '.', '',
  '## Resumen', '', '| Página | Título | Tamaño | Endpoints | Scripts propios | README |', '|---|---|---|---|---|---|'];
for (const d of datos) {
  const propios = d.scripts.filter((s) => cuenta[s] < 10);
  L.push('| ' + cod(d.f) + ' | ' + d.titulo + ' | ' + d.kb + ' KB | ' + d.endpoints.length + ' | ' + propios.length + ' | [`paginas/' + d.stem + '/`](paginas/' + d.stem + '/README.md) |');
}
L.push('', '## Una sección por página', '');
let sospechosos = 0;
for (const d of datos) {
  const propios = d.scripts.filter((s) => cuenta[s] < 10);
  L.push('### ' + cod(d.f), '', '- **Título:** ' + d.titulo + '.');
  if (d.desc) L.push('- **Descripción (meta):** ' + d.desc);
  L.push('- **Scripts propios:** ' + (propios.length ? propios.map(cod).join(', ') : 'ninguno (solo los compartidos)') + '.');
  if (!d.endpoints.length) L.push('- **Endpoints del backend:** ninguno en el HTML.');
  else {
    const sin = acciones ? d.endpoints.filter((e) => !acciones.has(e)) : [];
    sospechosos += sin.length;
    L.push('- **Endpoints del backend** (' + d.endpoints.length + '): ' + d.endpoints.map(cod).join(', ') + '.');
    if (sin.length) L.push('- **Sin `accion === \'…\'` en el backend:** ' + sin.map(cod).join(', ') + ' (se revisa a mano: puede ser un id de elemento).');
  }
  L.push('');
}
if (!acciones) L.push('_No se cruzaron los endpoints con el backend: `Backend` no estaba disponible al generar._', '');
fs.writeFileSync(path.join(RAIZ, 'Paginas.md'), L.join('\n').replace(/\n+$/, '\n'));

// ---- Un README por página (paginas/<página>/README.md) ----
const DIR = path.join(RAIZ, 'paginas');
fs.rmSync(DIR, { recursive: true, force: true });
for (const d of datos) {
  const propios = d.scripts.filter((s) => cuenta[s] < 10);
  const sin = acciones ? d.endpoints.filter((e) => !acciones.has(e)) : [];
  const R = ['# ' + cod(d.f) + ' — ' + d.titulo.replace(/\s+—\s+Familia Terna$/, ''), '',
    '> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: ' + hoy + ' (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).', ''];
  if (d.desc) R.push(d.desc, '');
  R.push('| Dato | Valor |', '|---|---|',
    '| Archivo | [`' + d.f + '`](../../' + d.f + ') (' + d.kb + ' KB, con su JavaScript dentro) |',
    '| Título | ' + d.titulo + ' |',
    '| ¿La indexan los buscadores? | ' + (d.noIndexada ? 'No: `robots.txt` pide que no (`Disallow: /' + d.f + '`)' : 'Sí, no está excluida en `robots.txt`') + ' |',
    '| Endpoints del backend | ' + d.endpoints.length + ' |',
    '| Última entrada del CHANGELOG | ' + (d.cambios.fecha ? d.cambios.fecha + ' (' + d.cambios.cuantas + ' entradas con esta página)' : 'ninguna que la nombre en su primera línea') + ' |', '');
  R.push('## Encabezados fijos del HTML', '');
  if (d.encabezados.length) {
    R.push('Son los `h1` y `h2` escritos en el HTML; los que arma el JavaScript al cargar los datos no aparecen aquí.', '');
    d.encabezados.forEach((h) => R.push('- ' + h));
  } else R.push('Ninguno: la página arma sus encabezados con JavaScript al cargar los datos.');
  R.push('', '## Scripts', '',
    '- **Propios de la página:** ' + (propios.length ? propios.map(cod).join(', ') : 'ninguno (solo los compartidos)') + '.',
    '- **Compartidos** (los cargan casi todas las páginas): ' + compartidos.map(cod).join(', ') + '.', '');
  R.push('## Endpoints del backend', '');
  if (!d.endpoints.length) R.push('Ninguno en el HTML: esta página no llama al Web App de Apps Script con un nombre de acción propio (puede leer los JSON estáticos o los scripts compartidos).');
  else {
    R.push('Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):', '');
    d.endpoints.forEach((e) => R.push('- ' + cod(e) + (acciones && !acciones.has(e) ? ' — **sin `accion === \'…\'` en el backend** (se revisa a mano: puede ser un id de elemento)' : '')));
    if (!acciones) R.push('', '_No se cruzaron con el backend: `Backend` no estaba disponible al generar._');
    else if (sin.length === 0) R.push('', 'Todos tienen su `accion === \'…\'` en el backend.');
  }
  R.push('', '## Pruebas', '');
  if (d.pruebas.length) {
    R.push('Pruebas de `test/` que nombran esta página (se corren con `npm test`):', '');
    d.pruebas.forEach((p) => R.push('- [`test/' + p + '`](../../test/' + p + ')'));
  } else R.push('Ninguna prueba de `test/` nombra esta página.');
  R.push('', '## Dónde está el detalle', '',
    '- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](' + CONTEXTO + ') (repo `Backend`); busca `' + d.f + '`.',
    '- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).',
    lineaPendientes(d.f), '');
  fs.mkdirSync(path.join(DIR, d.stem), { recursive: true });
  fs.writeFileSync(path.join(DIR, d.stem, 'README.md'), R.join('\n').replace(/\n+$/, '\n'));
}
console.log('Escribí Paginas.md y ' + datos.length + ' README en paginas/' + (acciones ? '; ' + sospechosos + ' nombre(s) sin acción en el backend.' : '.'));
