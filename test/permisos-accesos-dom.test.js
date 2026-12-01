'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// NUEVO (30-nov-2026, pedido de la usuaria: saber qué miembros con usuario ingresan al sistema, si están en línea y su última conexión; §PF602).
// Cubre dos piezas del frontend: (1) la sección «Accesos y actividad» de permisos.html (pintarAccesos() y accesoRelativo(), extraídas entre marcadores) y
// (2) el latido de assets/js/core/auth.js (webAdminPing cada 3 min, solo con sesión y pestaña visible).
// LÍMITE: el backend (61_Registro_Accesos.gs) no corre aquí; los datos del panel son un objeto con la forma de webAccesosListar, escrita a mano.

const RAIZ = path.join(__dirname, '..');
const HTML = fs.readFileSync(path.join(RAIZ, 'permisos.html'), 'utf8');
const AUTH = fs.readFileSync(path.join(RAIZ, 'assets/js/core/auth.js'), 'utf8');

function extraerPanel(){
  const ini = HTML.indexOf("const ACCESOS_ESTADO_TXT");
  const fin = HTML.indexOf('async function cargarAccesos', ini);
  assert.ok(ini >= 0 && fin > ini, 'marcadores del panel de accesos no encontrados (¿se reorganizó permisos.html?)');
  return HTML.slice(ini, fin);
}

function armarPanel(){
  const elementos = { accesosResumen: { innerHTML: '' }, accesosLista: { innerHTML: '' } };
  const contexto = {
    document: { getElementById: id => elementos[id] },
    esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  };
  vm.createContext(contexto);
  vm.runInContext(extraerPanel() + '\nthis.pintarAccesos = pintarAccesos; this.accesoRelativo = accesoRelativo;', contexto);
  return { elementos, contexto };
}

const AHORA = Date.UTC(2026, 10, 30, 20, 0, 0);
const base = { ok: true, ahora: AHORA, ahoraTxt: '2026-11-30 15:00:00', resumen: { total: 4, enLinea: 1, nuncaIngresaron: 1 } };
function admin(extra){
  return Object.assign({ id: '#AAA', nombre: 'Prueba', celularFin: '123', esTu: false, estado: 'desconectado', ultimoIngreso: 0, ultimaActividad: 0,
    ultimoIngresoTxt: '', ultimaActividadTxt: '', ingresos: 0, fallos: 0, fallosSeguidos: 0, ultimoFalloTxt: '', historial: [] }, extra);
}

test('accesoRelativo(): instantes, minutos, horas y días', () => {
  const { contexto } = armarPanel();
  assert.equal(contexto.accesoRelativo(0, AHORA), '');
  assert.equal(contexto.accesoRelativo(AHORA - 20 * 1000, AHORA), 'hace instantes');
  assert.equal(contexto.accesoRelativo(AHORA - 7 * 60 * 1000, AHORA), 'hace 7 min');
  assert.equal(contexto.accesoRelativo(AHORA - 3 * 3600 * 1000, AHORA), 'hace 3 h');
  assert.equal(contexto.accesoRelativo(AHORA - 2 * 86400 * 1000, AHORA), 'hace 2 d');
});

test('pintarAccesos(): ordena En línea, Reciente, Desconectado y Nunca; muestra resumen, fallos e historial', () => {
  const { elementos, contexto } = armarPanel();
  const data = Object.assign({}, base, { admins: [
    admin({ id: '#N', nombre: 'Nunca', estado: 'nunca' }),
    admin({ id: '#D', nombre: 'Desc', estado: 'desconectado', ultimoIngreso: AHORA - 86400000, ultimaActividad: AHORA - 86400000, ultimoIngresoTxt: '2026-11-29 15:00:00', ultimaActividadTxt: '2026-11-29 15:00:00', ingresos: 3, fallos: 2, fallosSeguidos: 2, ultimoFalloTxt: '2026-11-29 14:59:00', historial: ['2026-11-29 15:00:00', '2026-11-28 10:00:00'] }),
    admin({ id: '#L', nombre: 'Linea', estado: 'en_linea', esTu: true, ultimoIngreso: AHORA - 600000, ultimaActividad: AHORA - 60000, ultimoIngresoTxt: '2026-11-30 14:50:00', ultimaActividadTxt: '2026-11-30 14:59:00', ingresos: 9 }),
    admin({ id: '#R', nombre: 'Reciente', estado: 'reciente', ultimoIngreso: AHORA - 1500000, ultimaActividad: AHORA - 1200000, ultimoIngresoTxt: '2026-11-30 14:35:00', ultimaActividadTxt: '2026-11-30 14:40:00', ingresos: 1 })
  ] });
  contexto.pintarAccesos(data);
  const html = elementos.accesosLista.innerHTML;
  const orden = ['>Linea<', '>Reciente<', '>Desc<', '>Nunca<'].map(s => html.indexOf(s));
  assert.ok(orden.every(i => i >= 0), 'faltan filas');
  assert.deepEqual(orden.slice().sort((a, b) => a - b), orden, 'el orden debe ser En línea, Reciente, Desconectado, Nunca');
  assert.match(html, /estado-acceso en_linea">En línea</);
  assert.match(html, /estado-acceso nunca">Nunca ingresó</);
  assert.match(html, /hace 1 min/);
  assert.match(html, /2 seguidos/);
  assert.match(html, /Ver 2/);
  assert.match(html, /class="tag-tu">Tú</);
  assert.match(elementos.accesosResumen.innerHTML, /En línea ahora: <b>1<\/b>/);
  assert.match(elementos.accesosResumen.innerHTML, /Nunca ingresaron: <b>1<\/b>/);
  assert.ok(!/<script/i.test(html));
});

test('pintarAccesos(): escapa el HTML de los nombres', () => {
  const { elementos, contexto } = armarPanel();
  contexto.pintarAccesos(Object.assign({}, base, { admins: [admin({ nombre: '<img src=x onerror=1>' })] }));
  assert.ok(!elementos.accesosLista.innerHTML.includes('<img'));
  assert.match(elementos.accesosLista.innerHTML, /&lt;img/);
});

test('pintarAccesos(): sin administradores muestra el aviso', () => {
  const { elementos, contexto } = armarPanel();
  contexto.pintarAccesos(Object.assign({}, base, { admins: [] }));
  assert.match(elementos.accesosLista.innerHTML, /No hay administradores registrados/);
});

function armarLatido({ token, visible = true, respuesta }){
  const llamadas = [];
  const oyentes = {};
  let intervalo = null;
  const contexto = {
    localStorage: { getItem: k => (k === 'terna_admin_token' ? token : null), removeItem() {} },
    document: { visibilityState: visible ? 'visible' : 'hidden', addEventListener: (ev, fn) => { oyentes[ev] = fn; } },
    setInterval: (fn, ms) => { intervalo = { fn, ms, unref() {} }; return intervalo; },
    clearInterval: () => { contexto._limpiado = true; },
    apiGetAuth: (accion) => { llamadas.push(accion); return Promise.resolve(respuesta || { ok: true }); },
    sessionStorage: { removeItem() {} }
  };
  vm.createContext(contexto);
  vm.runInContext(AUTH, contexto);
  assert.equal(intervalo, null, 'auth.js no debe arrancar el latido al cargarse (cuelga las pruebas con jsdom)');
  vm.runInContext('iniciarLatidoAdmin();', contexto); // lo arranca common.js en DOMContentLoaded
  return { contexto, llamadas, oyentes, intervalo: () => intervalo };
}

test('latido: programa un intervalo de 3 min y envía webAdminPing con sesión y pestaña visible', async () => {
  const t = armarLatido({ token: 'abc' });
  assert.equal(t.intervalo().ms, 180000);
  t.intervalo().fn();
  assert.deepEqual(t.llamadas, ['webAdminPing']);
});

test('latido: no envía sin sesión ni con la pestaña oculta', () => {
  const sin = armarLatido({ token: null });
  sin.intervalo().fn();
  assert.deepEqual(sin.llamadas, []);
  const oculta = armarLatido({ token: 'abc', visible: false });
  oculta.intervalo().fn();
  assert.deepEqual(oculta.llamadas, []);
});

test('latido: al volver a ver la pestaña envía un latido de inmediato', () => {
  const t = armarLatido({ token: 'abc' });
  t.oyentes.visibilitychange();
  assert.deepEqual(t.llamadas, ['webAdminPing']);
});

test('latido: si la sesión venció se detiene', async () => {
  const t = armarLatido({ token: 'abc', respuesta: { ok: false, sesionVencida: true } });
  t.intervalo().fn();
  await new Promise(r => setImmediate(r));
  assert.equal(t.contexto._limpiado, true);
});
