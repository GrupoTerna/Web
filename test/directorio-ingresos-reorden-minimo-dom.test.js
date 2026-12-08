'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadBrowserScriptsWithDom } = require('./load-browser-script');

// NUEVO (7-dic-2026, pedido de la usuaria, §PF680): al desmarcar a un miembro de «Ingresos recientes» la página saltaba a la primera fila de tarjetas, porque reordenarTarjetasIngresos()
// sacaba y volvía a meter TODAS las tarjetas (grid.append(...)). Medido en Chromium móvil emulado con 36 tarjetas: scrollY 7567 → 2365. Ahora solo se mueven las tarjetas que cambian de sitio.
// LÍMITE: DOM simulado; el scroll real se midió en Chromium emulado (ver §PF680). Aquí se fija lo que lo causaba: cuántos nodos se sacan del grid.
// Se extraen del <script> inline REAL las funciones por nombre (si se renombran, falla a propósito).
// LÍMITE: DOM simulado, no un navegador; no prueba el aspecto ni el salto visual de la tarjeta.

const html = fs.readFileSync(path.join(__dirname, '..', 'directorio.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const grande = scripts.find(t => t.includes('function construirFiltroIngresos'));
assert.ok(grande, 'no se encontró construirFiltroIngresos en directorio.html');

function extraerFuncion(src, nombre){
  const ini = src.indexOf(`function ${nombre}(`);
  assert.ok(ini >= 0, `no se encontró function ${nombre}`);
  let i = src.indexOf('{', src.indexOf(')', ini));
  let nivel = 0;
  for (; i < src.length; i++){
    if (src[i] === '{') nivel++;
    else if (src[i] === '}'){ nivel--; if (nivel === 0) return src.slice(ini, i + 1); }
  }
  throw new Error(`llaves sin cerrar en ${nombre}`);
}
const NOMBRES = ['tagClanNormalizado', 'claveClanMiembro', 'claveIngreso', 'esCuentaAdminIngreso', 'tieneWspIngreso', 'diaActualIngresos', 'diaActualIngresosCache', 'sinPendientesIngreso', 'conBarcosSemanaIngreso', 'conInactividadIngreso', 'conAlertaClanIngreso', 'ocultoPorFiltrosIngreso', 'claveFiltroIngreso', 'pillsSoloMuestraIngresosHtml', 'ingresoOculto', 'ingresoIncluido', 'textoContadorIngresos', 'agruparPorClanEnOrden',
  'actualizarPillsIngresos', 'xpIngresoNumero', 'compararTarjetasIngresos', 'reordenarTarjetasIngresos', 'aplicarFiltroIngresos', 'construirFiltroIngresos'];
const CODIGO = `
let ingresosTodosCache = [], ingresosSeleccionados = null, ingresosGrupos = [], ingresosGraficasVisibles = false, ingresosUltimosFiltrados = [], ingresosOcultarAdmins = false, ingresosOcultarConWsp = false, ingresosOcultarSinPendientes = false, ingresosFiltros = { barcos: false, sinBarcos: false, inactivo: false, alerta: false }, ingresosClanesOcultos = new Set();
const INGRESOS_ATAQUES_DIA_MAX = 4;
let _diaActualIngresosRef = null, _diaActualIngresosIdx = -1;
function pintarGraficasIngresos(){}
${NOMBRES.map(n => extraerFuncion(grande, n)).join('\n')}
window.__t = {
  construirFiltroIngresos, aplicarFiltroIngresos,
  cargar(lista){ ingresosTodosCache = lista; construirFiltroIngresos(lista); },
  quitar(tag){ ingresosSeleccionados.delete(tag); aplicarFiltroIngresos(); },
  poner(tag){ ingresosSeleccionados.add(tag); aplicarFiltroIngresos(); }
};`;

const GENTE = Array.from({ length: 12 }, (_, i) => ({ tag: '#G' + String(i).padStart(2, '0'), nombre: 'Jugador ' + String(i).padStart(2, '0'), clan: 'Terna', nivelXp: 100 - i }));

function montar(lista = GENTE){
  const w = loadBrowserScriptsWithDom(['assets/js/util.js'], '<div id="ingClanPills"></div><span id="nuevosCount"></span><div id="nuevoGrid"></div>');
  w.eval(CODIGO);
  const grid = w.document.getElementById('nuevoGrid');
  grid.innerHTML = lista.map((n, i) => `<div class="js-nuevo-card" data-idx="${i}" data-tag="${n.tag}"><input type="checkbox" class="js-ingreso-check" data-tag="${n.tag}" checked></div>`).join('');
  w.__t.cargar(lista);
  w.__t.aplicarFiltroIngresos();
  return w;
}
const orden = w => [...w.document.querySelectorAll('#nuevoGrid .js-nuevo-card')].map(c => c.dataset.tag);
/** Cuenta las tarjetas que salen del grid (y se vuelven a insertar) mientras corre `accion`. */
function tarjetasMovidas(w, accion){
  const grid = w.document.getElementById('nuevoGrid');
  const movidas = [];
  const mo = new w.MutationObserver(ms => ms.forEach(m => m.removedNodes.forEach(n => { if (n.dataset) movidas.push(n.dataset.tag); })));
  mo.observe(grid, { childList: true });
  accion();
  mo.takeRecords().forEach(m => m.removedNodes.forEach(n => { if (n.dataset) movidas.push(n.dataset.tag); }));
  mo.disconnect();
  return movidas;
}

test('al desmarcar una tarjeta solo se mueve esa; las demás no salen del grid (así la página no salta)', () => {
  const w = montar();
  const movidas = tarjetasMovidas(w, () => w.__t.quitar('#G03'));
  assert.deepEqual(movidas, ['#G03']);
  assert.deepEqual(orden(w), ['#G00', '#G01', '#G02', '#G04', '#G05', '#G06', '#G07', '#G08', '#G09', '#G10', '#G11', '#G03']);
});

test('desmarcar la primera y volver a marcarla mueve una sola tarjeta cada vez y deja el orden de origen', () => {
  const w = montar();
  assert.deepEqual(tarjetasMovidas(w, () => w.__t.quitar('#G00')), ['#G00']);
  assert.deepEqual(tarjetasMovidas(w, () => w.__t.poner('#G00')), ['#G00']);
  assert.deepEqual(orden(w), GENTE.map(n => n.tag));
});

test('desmarcar la última no mueve nada (ya está al final)', () => {
  const w = montar();
  assert.deepEqual(tarjetasMovidas(w, () => w.__t.quitar('#G11')), []);
  assert.equal(orden(w).length, 12);
});

test('con varias apagadas el orden sigue siendo el de siempre y cada paso mueve solo lo necesario', () => {
  const w = montar();
  w.__t.quitar('#G02'); w.__t.quitar('#G05'); w.__t.quitar('#G08');
  assert.deepEqual(orden(w), ['#G00', '#G01', '#G03', '#G04', '#G06', '#G07', '#G09', '#G10', '#G11', '#G02', '#G05', '#G08']);
  const movidas = tarjetasMovidas(w, () => w.__t.poner('#G05'));
  assert.deepEqual(movidas, ['#G05']);
  assert.deepEqual(orden(w), ['#G00', '#G01', '#G03', '#G04', '#G05', '#G06', '#G07', '#G09', '#G10', '#G11', '#G02', '#G08']);
});

test('conserva el foco del casillero al moverse', () => {
  const w = montar();
  const check = w.document.querySelector('.js-nuevo-card[data-tag="#G04"] .js-ingreso-check');
  check.focus();
  check.checked = false;
  w.__t.quitar('#G04');
  assert.equal(w.document.activeElement, check);
});
