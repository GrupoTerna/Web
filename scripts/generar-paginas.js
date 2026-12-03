#!/usr/bin/env node
/**
 * scripts/generar-paginas.js — escribe `Paginas.md` (raíz, el catálogo) y un `paginas/<página>/README.md`
 * por cada página `.html` de la raíz. PF591 A.1 (29-nov-2026), PF598 punto 2 (30-nov-2026) y PF626 (3-dic-2026).
 * Uso: node scripts/generar-paginas.js [ruta/al/repo/Backend]
 * Necesita `npm ci` (usa `jsdom` para leer el HTML y `espree`, que viene con `eslint`, para leer el JavaScript).
 * Con la variable de entorno GENERAR_PAGINAS_SALIDA=<carpeta> escribe ahí en vez de en la raíz (lo usa la prueba).
 *
 * Solo lee los .html de la raíz, los scripts propios de cada página, `robots.txt`, `CHANGELOG.md` y `test/`.
 * Por página saca: título, descripción, tamaño, **qué hay en cada sección** (PF626: título, etiqueta, texto de
 * apoyo, botones, filtros, campos, listas, ventanas emergentes, y lo que dibuja el JavaScript: columnas de tabla,
 * títulos, botones y los endpoints que pide cada grupo de funciones), scripts propios (los que no carga casi todo
 * el sitio), endpoints del backend (nombres entre comillas que empiezan con `web` o `admin` seguidos de
 * mayúscula), si `robots.txt` pide no indexarla, las pruebas de
 * `test/` que nombran la página y la fecha de su última entrada del CHANGELOG. Si recibe la ruta de
 * `Backend` (o existe `../Backend`), marca los nombres que no aparecen como `accion === '…'` en
 * `Base/src/38_Web_Endpoints.gs`: puede ser un endpoint roto o un falso positivo (por ejemplo, el id de
 * un elemento), así que se mira a mano.
 * Solo escribe `Paginas.md` y la carpeta `paginas/`; esta se vacía y se vuelve a crear en cada corrida,
 * así no quedan README de páginas que ya no existen.
 */
const fs = require('fs');
const path = require('path');
let JSDOM;
let espree;
try {
  ({ JSDOM } = require('jsdom'));
  espree = require('espree');
} catch (e) {
  console.error('Faltan las dependencias: corre `npm ci` en la raíz de Web (jsdom y espree vienen con las herramientas de CI).');
  process.exit(1);
}

const RAIZ = path.resolve(__dirname, '..');
const SALIDA = process.env.GENERAR_PAGINAS_SALIDA ? path.resolve(process.env.GENERAR_PAGINAS_SALIDA) : RAIZ;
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

const cod = (x) => '`' + x + '`';
// ---- Análisis del HTML (jsdom) y del JavaScript (espree) para describir cada sección (PF626) ----
const lim = (s) => (s || '').replace(/\s+/g, ' ').trim();
const corto = (s, n = 140) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);
const unicos = (a) => [...new Set(a.filter(Boolean))];
const tieneLetras = (x) => /[A-Za-zÁÉÍÓÚáéíóúÑñ]{2,}/.test(x.replace(/…/g, ' '));
const q = (x) => '«' + x + '»';
const lista = (a, n, f = q) => { const u = unicos(a); return u.slice(0, n).map(f).join(', ') + (u.length > n ? ' y ' + (u.length - n) + ' más' : ''); };
// texto de un elemento con un espacio entre sus hijos (evita «Linktreelinktr.ee/…»)
function textoEsp(el) { const c = el.cloneNode(true); c.querySelectorAll('*').forEach((n) => n.after(' ')); return lim(c.textContent); }
function etiquetaDe(el, doc) {
  const aria = el.getAttribute('aria-label');
  if (aria) return lim(aria);
  if (el.id) { const l = doc.querySelector('label[for="' + el.id + '"]'); if (l) return lim(l.textContent); }
  const padre = el.closest('label');
  if (padre) return lim(padre.textContent);
  return lim(el.getAttribute('title') || el.getAttribute('placeholder') || '');
}
function recorrer(nodo, fn) {
  if (!nodo || typeof nodo.type !== 'string') return;
  fn(nodo);
  for (const k of Object.keys(nodo)) {
    if (k === 'type' || k === 'loc' || k === 'range') continue;
    const v = nodo[k];
    if (Array.isArray(v)) v.forEach((x) => recorrer(x, fn));
    else if (v && typeof v.type === 'string') recorrer(v, fn);
  }
}
function textosDeHtml(doc, html) {
  const t = doc.createElement('template');
  t.innerHTML = html;
  const g = (s) => unicos([...t.content.querySelectorAll(s)].map((e) => lim(e.textContent)).filter((x) => x && x.length < 90 && tieneLetras(x)));
  return {
    th: g('th'), titulos: g('h1,h2,h3,h4,.eyebrow,legend,summary'), botones: g('button,a.btn'), etiquetas: g('label'),
    ph: unicos([...t.content.querySelectorAll('[placeholder]')].map((e) => lim(e.getAttribute('placeholder'))).filter(tieneLetras)),
  };
}
// Funciones de primer nivel de los scripts dados: qué ids de la página nombran, a qué otras funciones llaman,
// qué textos de HTML arman (columnas, títulos, botones, campos) y qué endpoints nombran.
function analizarJS(doc, ids, fuentes) {
  const funcs = new Map();
  const nombresTop = new Set();
  const asts = [];
  for (const src of fuentes) {
    let ast;
    try { ast = espree.parse(src, { ecmaVersion: 'latest', sourceType: 'script' }); } catch (e) { continue; }
    asts.push(ast);
    ast.body.forEach((n) => { if (n.type === 'FunctionDeclaration' && n.id) nombresTop.add(n.id.name); });
  }
  for (const ast of asts) {
    for (const n of ast.body) {
      if (n.type !== 'FunctionDeclaration' || !n.id) continue;
      const nombre = n.id.name;
      const f = funcs.get(nombre) || { ids: new Set(), llama: new Set(), th: [], titulos: [], botones: [], etiquetas: [], ph: [], endpoints: new Set() };
      recorrer(n, (x) => {
        let valores = [];
        if (x.type === 'Literal' && typeof x.value === 'string') valores = [x.value];
        else if (x.type === 'TemplateLiteral') valores = [x.quasis.map((p) => p.value.cooked).join('…')];
        for (const v of valores) {
          if (ids.has(v)) f.ids.add(v);
          for (const m of v.matchAll(/#([A-Za-z][\w-]*)/g)) if (ids.has(m[1])) f.ids.add(m[1]);
          if (/^(web|admin)[A-Z][A-Za-z0-9]*$/.test(v)) f.endpoints.add(v);
          if (v.includes('<')) {
            const t = textosDeHtml(doc, v);
            f.th.push(...t.th); f.titulos.push(...t.titulos); f.botones.push(...t.botones); f.etiquetas.push(...t.etiquetas); f.ph.push(...t.ph);
          }
        }
        if (x.type === 'CallExpression' && x.callee.type === 'Identifier' && nombresTop.has(x.callee.name) && x.callee.name !== nombre) f.llama.add(x.callee.name);
      });
      funcs.set(nombre, f);
    }
  }
  return funcs;
}
// Bloques de la página: cada <section> de <main>, y lo que no está en una <section> (cabecera, zonas de estado).
function bloquesDe(doc) {
  const main = doc.querySelector('main') || doc.body;
  const out = [];
  const saltar = /^(SCRIPT|STYLE|LINK|META|TEMPLATE|NOSCRIPT|FOOTER|NAV|HEADER)$/;
  const esDialogo = (e) => e.matches('dialog,[role="dialog"],[aria-modal="true"]');
  (function visitar(el) {
    for (const h of el.children) {
      if (saltar.test(h.tagName) || esDialogo(h)) continue;
      if (h.tagName === 'SECTION') { out.push(h); continue; }
      if (h.querySelector('section') && !h.querySelector(':scope > h1, :scope > h2, :scope > .eyebrow')) { visitar(h); continue; }
      out.push(h);
    }
  })(main);
  return out;
}
const SEL_DIALOGO = 'dialog,[role="dialog"],[aria-modal="true"]';
// Títulos que parten un bloque grande: h2 a h4, el rótulo `.eyebrow` y el `summary` de cada <details>.
const SEL_TITULO = 'h2,h3,h4,.eyebrow,summary';
// Un bloque con 4 o más títulos (SEL_TITULO) se parte en uno por título (más un «resto» con lo que quedó fuera), para que
// un panel grande como el de admin.html no salga como un solo montón. Cada parte es una copia del trozo de HTML.
function partirPorTitulos(b, doc) {
  const hs = [...b.querySelectorAll(SEL_TITULO)].filter((h) => !h.closest(SEL_DIALOGO));
  if (hs.length < 4) return [b];
  const tieneTitulo = (e) => e.matches(SEL_TITULO) || !!e.querySelector(SEL_TITULO);
  const grupos = [];
  hs.forEach((h, n) => {
    let r = h;
    while (r.parentElement && r.parentElement !== b && r.parentElement.querySelectorAll(SEL_TITULO).length === 1) r = r.parentElement;
    const miembros = [r];
    for (let sib = r.nextElementSibling; sib && !tieneTitulo(sib) && !/^(SCRIPT|STYLE)$/.test(sib.tagName); sib = sib.nextElementSibling) miembros.push(sib);
    if (miembros.some((m) => m.hasAttribute('data-reg'))) return;
    miembros.forEach((m) => m.setAttribute('data-reg', String(n)));
    grupos.push(miembros);
  });
  const resto = b.cloneNode(true);
  resto.querySelectorAll('[data-reg]').forEach((n) => n.remove());
  resto.setAttribute('data-resto', '1');
  const partes = [];
  if (lim(resto.textContent) || resto.querySelector('button,input,select,textarea,[id]')) partes.push(resto);
  grupos.forEach((miembros) => {
    const d = doc.createElement('div');
    if (miembros[0].id) d.id = miembros[0].id;
    miembros.forEach((m) => d.appendChild(m.cloneNode(true)));
    partes.push(d);
  });
  b.querySelectorAll('[data-reg]').forEach((n) => n.removeAttribute('data-reg'));
  return partes;
}
function descripcionEstatica(el, doc) {
  const c = el.cloneNode(true);
  c.querySelectorAll(SEL_DIALOGO + ',script,style,svg').forEach((n) => n.remove());
  const limpio = (h) => { const k = h.cloneNode(true); k.querySelectorAll('button,a,svg,img').forEach((n) => n.remove()); return textoEsp(k).replace(/[\s—–:\-|·]+$/, '').replace(/^[\s—–:\-|·]+/, ''); };
  const hs = [...c.querySelectorAll('h1,h2,h3,h4,.eyebrow,summary')];
  const orden = (h) => (/^H[12]$/.test(h.tagName) ? 0 : h.classList.contains('eyebrow') ? 2 : 1);
  const enc = hs.map((h, i) => ({ t: limpio(h), o: orden(h), i })).filter((x) => x.t).sort((a, b) => a.o - b.o || a.i - b.i).map((x) => x.t);
  const etiqueta = hs.filter((h) => h.classList.contains('eyebrow')).map(limpio).filter(Boolean)[0] || '';
  const apoyo = unicos([...c.querySelectorAll('p,.text-dim,.sec-sub,small')].map(textoEsp).filter((t) => t.length > 12));
  const items = unicos([...c.querySelectorAll('li')].map(textoEsp).filter((t) => t.length > 3));
  const botones = unicos([...c.querySelectorAll('button,[role="button"],a.btn')].map((b) => textoEsp(b) || lim(b.getAttribute('aria-label')) || lim(b.getAttribute('title'))));
  const selects = [...c.querySelectorAll('select')].map((s) => ({ nombre: etiquetaDe(s, doc) || s.id, opciones: [...s.options].map((o) => lim(o.textContent)).filter(Boolean) }));
  const campos = [...c.querySelectorAll('input:not([type=hidden]),textarea')].map((i) => (etiquetaDe(i, doc) || i.id || i.type) + (i.tagName === 'INPUT' && i.type && !['text', 'search'].includes(i.type) ? ' (' + i.type + ')' : ''));
  const th = unicos([...c.querySelectorAll('th')].map(textoEsp));
  const enlaces = unicos([...c.querySelectorAll('a[href]:not(.btn)')].map((a) => textoEsp(a) || lim(a.getAttribute('aria-label')))).filter((t) => t && !enc.includes(t) && t !== etiqueta);
  const ids = unicos([el.id, ...[...el.querySelectorAll('[id]')].map((e) => e.id)]);
  const vacios = unicos([...el.querySelectorAll('[id]')].filter((e) => !e.children.length && (!lim(e.textContent) || /cargando|conectando|…$|\.\.\.$/i.test(lim(e.textContent))) && !/^(INPUT|SELECT|TEXTAREA|BUTTON|IMG|CANVAS)$/.test(e.tagName)).map((e) => e.id));
  const oculto = /display\s*:\s*none/.test(el.getAttribute('style') || '') || el.hasAttribute('hidden');
  return { etiqueta, enc, apoyo, items, botones, selects, campos, th, enlaces, ids, vacios, oculto };
}
// Devuelve { titulos, general: [líneas], secciones: [líneas] } de la página `doc`; `fuentes` = scripts inline + propios.
function describirSecciones(doc, fuentes) {
  const ids = new Set([...doc.querySelectorAll('[id]')].map((e) => e.id));
  const funcs = analizarJS(doc, ids, fuentes);
  const bl = bloquesDe(doc).flatMap((el) => partirPorTitulos(el, doc)).map((el) => ({ el, d: descripcionEstatica(el, doc) }))
    .filter((b) => b.d.enc.length || b.d.apoyo.length || b.d.items.length || b.d.botones.length || b.d.selects.length || b.d.campos.length || b.d.vacios.length || b.d.th.length);
  const dl = [...doc.querySelectorAll(SEL_DIALOGO)].filter((e) => !e.parentElement.closest(SEL_DIALOGO)).map((el) => ({ el, d: descripcionEstatica(el, doc) }));
  const todos = [...bl, ...dl];
  const idsDe = todos.map((b) => new Set(b.d.ids));
  const toca = (fn) => todos.map((b, i) => (fn.ids.size && [...fn.ids].some((x) => idsDe[i].has(x)) ? i : -1)).filter((i) => i >= 0);
  const L = [];
  const titulos = [];
  const atribuidos = new Set();
  todos.forEach((b, i) => {
    const esDlg = i >= bl.length;
    const sinTitulo = b.el.hasAttribute('data-resto')
      ? 'Resto de ' + (b.el.id ? '#' + b.el.id : 'este bloque') + ' (lo que queda fuera de los apartados siguientes)'
      : b.el.id ? 'Bloque #' + b.el.id + ' (su título lo arma el JavaScript)' : 'Bloque sin título fijo';
    const titulo = corto(b.d.enc[0] || b.d.etiqueta || sinTitulo, 90);
    titulos.push((esDlg ? 'ventana: ' : '') + titulo);
    L.push('### ' + (i + 1) + '. ' + (esDlg ? 'Ventana emergente: ' : '') + titulo + (b.el.id ? ' (`#' + b.el.id + '`)' : ''), '');
    if (b.d.oculto) L.push('- Oculta al cargar: el JavaScript la muestra cuando corresponde.');
    if (b.d.etiqueta && b.d.etiqueta !== titulo) L.push('- Etiqueta sobre el título: ' + q(b.d.etiqueta) + '.');
    const otros = b.d.enc.slice(1).filter((t) => t !== b.d.etiqueta);
    if (otros.length) L.push('- Apartados con título fijo: ' + lista(otros, 10) + '.');
    if (b.d.apoyo.length) L.push('- Texto de apoyo: ' + lista(b.d.apoyo.map((t) => corto(t.replace(/[«»]/g, '"'), 160)), 3) + '.');
    if (b.d.items.length) L.push('- Puntos que enumera: ' + lista(b.d.items.map((t) => corto(t.replace(/[«»]/g, '"'), 90)), 8) + '.');
    if (b.d.botones.length) L.push('- Botones: ' + lista(b.d.botones, 12) + '.');
    b.d.selects.forEach((s) => L.push('- Filtro ' + q(s.nombre) + (s.opciones.length ? ': ' + lista(s.opciones, 8) : ' (lo llena el JavaScript)') + '.'));
    if (b.d.campos.length) L.push('- Campos: ' + lista(b.d.campos, 10) + '.');
    if (b.d.th.length) L.push('- Tabla fija con columnas: ' + b.d.th.join(' · ') + '.');
    if (b.d.enlaces.length) L.push('- Enlaces: ' + lista(b.d.enlaces, 10) + '.');
    if (b.d.vacios.length) L.push('- Zonas que llena el JavaScript al cargar: ' + b.d.vacios.slice(0, 14).map(cod).join(', ') + (b.d.vacios.length > 14 ? ' y ' + (b.d.vacios.length - 14) + ' más' : '') + '.');
    const directas = [...funcs.entries()].filter(([, v]) => { const t = toca(v); return t.includes(i) && t.length <= 3; });
    const set = new Map(directas);
    const cola = directas.map(([k]) => [k, 0]);
    while (cola.length) {
      const [k, p] = cola.shift();
      if (p >= 3) continue;
      for (const c of funcs.get(k).llama) { const fc = funcs.get(c); if (fc && !set.has(c) && !fc.ids.size) { set.set(c, fc); cola.push([c, p + 1]); } }
    }
    const nombres = [...set.keys()];
    const de = (campo) => unicos(nombres.flatMap((k) => [...set.get(k)[campo]]));
    const ep = de('endpoints');
    directas.forEach(([, v]) => v.endpoints.forEach((e) => atribuidos.add(e)));
    if (nombres.length) L.push('- Lo arma o actualiza el JavaScript: ' + nombres.slice(0, 6).map((k) => cod(k + '()')).join(', ') + (nombres.length > 6 ? ' y ' + (nombres.length - 6) + ' más' : '') + '.');
    if (de('th').length) L.push('  - Columnas de las tablas que dibuja: ' + lista(de('th'), 24) + '.');
    if (de('titulos').length) L.push('  - Títulos que dibuja: ' + lista(de('titulos'), 10) + '.');
    if (de('botones').length) L.push('  - Botones que dibuja: ' + lista(de('botones'), 12) + '.');
    const campos = unicos([...de('ph'), ...de('etiquetas')]);
    if (campos.length) L.push('  - Campos que dibuja: ' + lista(campos, 8) + '.');
    if (ep.length) L.push('- Datos que pide al backend: ' + ep.map(cod).join(', ') + '.');
    L.push('');
  });
  const generales = unicos([...funcs.values()].flatMap((v) => [...v.endpoints])).filter((e) => !atribuidos.has(e));
  const multi = [...funcs.entries()].filter(([, v]) => toca(v).length > 3).map(([k]) => k);
  const G = [];
  if (generales.length) G.push('- Datos que pide la página y reparte entre varias secciones: ' + generales.map(cod).join(', ') + '.');
  if (multi.length) G.push('- Funciones que arman varias secciones a la vez: ' + multi.map((k) => cod(k + '()')).join(', ') + '.');
  return { titulos, general: G, secciones: L };
}

const docs = new Map(htmls.map((f) => {
  const t = fs.readFileSync(path.join(RAIZ, f), 'utf8');
  return [f, { t, doc: new JSDOM(t).window.document }];
}));
const srcDe = (doc) => unicos([...doc.querySelectorAll('script[src]')].map((x) => x.getAttribute('src')));
const cuenta = {};
htmls.forEach((f) => srcDe(docs.get(f).doc).forEach((x) => { cuenta[x] = (cuenta[x] || 0) + 1; }));
const compartidos = Object.keys(cuenta).filter((x) => cuenta[x] >= 10 && !x.startsWith('http')).sort();

const datos = htmls.map((f) => {
  const { t, doc } = docs.get(f);
  const scripts = srcDe(doc);
  const inline = [...doc.querySelectorAll('script:not([src])')].filter((x) => !/json|importmap/i.test(x.type || '')).map((x) => x.textContent);
  const propiosLocales = scripts.filter((x) => cuenta[x] < 10 && !x.startsWith('http') && fs.existsSync(path.join(RAIZ, x))).map((x) => fs.readFileSync(path.join(RAIZ, x), 'utf8'));
  const unico = (re, g = 1) => [...new Set([...t.matchAll(re)].map((m) => m[g]))];
  return {
    f, stem: f.replace(/\.html$/, ''), kb: Math.round(Buffer.byteLength(t) / 1024),
    titulo: (t.match(/<title>([^<]*)<\/title>/) || [, ''])[1].trim(),
    desc: (t.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1].trim(),
    scripts,
    endpoints: unico(/['"`]((?:web|admin)[A-Z][A-Za-z0-9]*)['"`]/g).filter((e) => !t.includes('id="' + e + '"')).sort(), // sin los id de elementos HTML
    secciones: describirSecciones(doc, [...inline, ...propiosLocales]),
    endpointsScripts: unicos([...analizarJS(doc, new Set(), propiosLocales).values()].flatMap((v) => [...v.endpoints])).filter((e) => !t.includes("'" + e + "'") && !t.includes('"' + e + '"') && !t.includes('`' + e + '`')).sort(),
    noIndexada: noIndexadas.has(f),
    pruebas: pruebas.filter((p) => p.t.includes("'" + f + "'") || p.t.includes('"' + f + '"') || p.t.includes('/' + f) || p.f.startsWith(f.replace(/\.html$/, '') + '-')).map((p) => p.f),
    cambios: ultimaEntrada(f),
  };
});
const hoy = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', day: 'numeric', month: 'short', year: 'numeric' })
  .format(new Date()).replace(/\./g, '').replace(/ de /g, '-').replace(/ /g, '-');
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
  if (d.secciones.titulos.length) L.push('- **Secciones (' + d.secciones.titulos.length + '):** ' + d.secciones.titulos.join(' · ') + '. El detalle de cada una está en su README.');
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
fs.writeFileSync(path.join(SALIDA, 'Paginas.md'), L.join('\n').replace(/\n+$/, '\n'));

// ---- Un README por página (paginas/<página>/README.md) ----
const DIR = path.join(SALIDA, 'paginas');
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
  R.push('## Qué hay en la página, sección por sección', '',
    'Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.', '');
  if (d.secciones.titulos.length) {
    R.push(...d.secciones.general);
    if (d.secciones.general.length) R.push('');
    R.push(...d.secciones.secciones);
  } else R.push('La página no tiene bloques con contenido en el HTML: lo arma todo el JavaScript al cargar los datos.', '');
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
  if (d.endpointsScripts.length) {
    R.push('', 'Los scripts propios de la página piden además (no aparecen en el HTML): ' + d.endpointsScripts.map((e) => cod(e) + (acciones && !acciones.has(e) ? ' — **sin `accion === \'…\'` en el backend**' : '')).join(', ') + '.');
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
