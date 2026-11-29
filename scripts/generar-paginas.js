#!/usr/bin/env node
/**
 * scripts/generar-paginas.js — escribe `Paginas.md` (raíz) con el catálogo de páginas.
 * PF591 A.1 (29-nov-2026). Uso: node scripts/generar-paginas.js [ruta/al/repo/Backend]
 *
 * Solo lee los .html de la raíz. Por página saca: título, descripción, scripts propios (los que no
 * carga casi todo el sitio) y endpoints del backend (nombres entre comillas que empiezan con `web` o
 * `admin` seguidos de mayúscula). Si recibe la ruta de `Backend` (o existe `../Backend`), marca los
 * nombres que no aparecen como `accion === '…'` en `Base/src/38_Web_Endpoints.gs`: puede ser un
 * endpoint roto o un falso positivo (por ejemplo, el id de un elemento), así que se mira a mano.
 * No escribe nada fuera de `Paginas.md`.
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

const datos = htmls.map((f) => {
  const t = fs.readFileSync(path.join(RAIZ, f), 'utf8');
  const unico = (re, g = 1) => [...new Set([...t.matchAll(re)].map((m) => m[g]))];
  return {
    f, kb: Math.round(Buffer.byteLength(t) / 1024),
    titulo: (t.match(/<title>([^<]*)<\/title>/) || [, ''])[1].trim(),
    desc: (t.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1].trim(),
    scripts: unico(/<script[^>]+src="([^"]+)"/g),
    endpoints: unico(/['"`]((?:web|admin)[A-Z][A-Za-z0-9]*)['"`]/g).filter((e) => !t.includes('id="' + e + '"')).sort(), // sin los id de elementos HTML
  };
});
const cuenta = {};
datos.forEach((d) => d.scripts.forEach((s) => { cuenta[s] = (cuenta[s] || 0) + 1; }));
const compartidos = Object.keys(cuenta).filter((s) => cuenta[s] >= 10 && !s.startsWith('http')).sort();
const hoy = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', day: 'numeric', month: 'short', year: 'numeric' })
  .format(new Date()).replace(/\./g, '').replace(/ de /g, '-').replace(/ /g, '-');
const cod = (x) => '`' + x + '`';

const L = ['# Páginas del sitio', '',
  '> **Generado, no se edita a mano.** Para regenerarlo: `node scripts/generar-paginas.js` (con el repo `Backend` clonado al lado, cruza también los endpoints). Última generación: ' + hoy + ' (Lima).', '',
  'Cada página es un `.html` de la raíz con su JavaScript dentro; no hay paso de compilación. El detalle de cómo funciona cada una está en [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`) y su historial en [`CHANGELOG.md`](CHANGELOG.md).', '',
  '**Scripts compartidos** (los cargan casi todas las páginas): ' + compartidos.map(cod).join(', ') + '.', '',
  '## Resumen', '', '| Página | Título | Tamaño | Endpoints | Scripts propios |', '|---|---|---|---|---|'];
for (const d of datos) {
  const propios = d.scripts.filter((s) => cuenta[s] < 10);
  L.push('| ' + cod(d.f) + ' | ' + d.titulo + ' | ' + d.kb + ' KB | ' + d.endpoints.length + ' | ' + propios.length + ' |');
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
console.log('Escribí Paginas.md con ' + datos.length + ' páginas' + (acciones ? '; ' + sospechosos + ' nombre(s) sin acción en el backend.' : '.'));
