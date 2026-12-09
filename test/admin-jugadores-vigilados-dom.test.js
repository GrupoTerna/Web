'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

// PF711 (8-dic-2026, pedido de la usuaria): tarjeta «Jugadores vigilados» de admin.html. Se extraen el HTML y el código REALES entre marcadores.
// LÍMITE: DOM y backend simulados; no prueba el backend real ni el aspecto en un navegador.

const HTML = fs.readFileSync(path.join(__dirname, '..', 'admin.html'), 'utf8');
const trozo = (ini, fin, nombre) => {
  const i = HTML.indexOf(ini);
  const f = HTML.indexOf(fin, i + 1);
  assert.ok(i >= 0 && f > i, `marcadores de ${nombre} no encontrados (¿se reorganizó admin.html?)`);
  return HTML.slice(i, f);
};
const TARJETA = trozo('<div class="card pf-cinta" id="cardVigilados"', '<!-- PF700 (8-dic-2026', 'HTML de la tarjeta');
const CODIGO = trozo('/* 8-dic-2026 (pedido de la usuaria, §PF711): tarjeta «Jugadores vigilados».', '/* fin PF711', 'código de la tarjeta');

const vig = (extra) => Object.assign({ tag: '#UQ2RJYLVQ', nombre: '<b>V3Speed</b>', motivo: 'Entra y sale', alta: '08/12/2026 19:40', autor: 'Admin1', avisar: true, vetar: true, razon: 'Conducta inapropiada', estado: 'Vigilando', clan: 'Terna <i>Uno</i>', clanTag: '#GCRG8L00', rol: 'Colíder', revision: '08/12/2026 20:00', aviso: '', nota: '' }, extra || {});
const DATOS = (puede, lista) => ({ ok: true, puedeAdministrar: puede, vigilados: lista || [vig()], eventos: [{ fecha: '08/12/2026 20:00', tag: '#UQ2RJYLVQ', nombre: 'V3Speed', evento: 'Cambio de rol', detalle: 'Miembro → Colíder' }], avisosPendientes: 0 });

function montar(respuesta) {
  const dom = new JSDOM(`<!doctype html><html><body>${TARJETA}</body></html>`, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://terna.example/' });
  const w = dom.window;
  w.__respuesta = respuesta; w.__posts = []; w.__respuestaPost = { ok: true };
  w.eval(`
    function esc(s){ return String(s === undefined || s === null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function manejarRespuestaAuth(){ return false; }
    function normalizarTag(t){ const x = String(t || '').trim().toUpperCase().replace(/^#/, ''); return x ? '#' + x : ''; }
    function _ceTagUrl(tag){ return encodeURIComponent(String(tag || '').replace(/^#/, '').toUpperCase()); }
    var SESSION_KEY = 'terna_admin_token';
    window.confirm = () => true;
    async function conBotonOcupado(b, fn){ return fn(); }
    async function apiGetAuth(){ return window.__respuesta; }
    async function apiPost(accion, cuerpo){ window.__posts.push({ accion, cuerpo }); return window.__respuestaPost; }
    ${CODIGO}
  `);
  return w;
}
const id = (w, x) => w.document.getElementById(x);
const esperar = () => new Promise(r => setTimeout(r, 0));
const cargar = async w => { id(w, 'btnCargarVigilados').click(); await esperar(); };

test('lista a los vigilados, escapa lo que viene del backend y muestra los controles solo a quien puede administrar', async () => {
  const w = montar(DATOS(true));
  await cargar(w);
  assert.ok(!id(w, 'vigLista').innerHTML.includes('<b>V3Speed</b>'));
  assert.ok(id(w, 'vigLista').textContent.includes('<b>V3Speed</b>'));
  assert.equal(id(w, 'vigAgregarBox').style.display, '');
  assert.ok(id(w, 'vigLista').querySelector('[data-vig-accion="opciones"]'));
  assert.ok(id(w, 'vigEventos').textContent.includes('Cambio de rol'));
  const w2 = montar(DATOS(false));
  await cargar(w2);
  assert.equal(id(w2, 'vigAgregarBox').style.display, 'none');
  assert.equal(id(w2, 'vigLista').querySelector('[data-vig-accion="opciones"]'), null);
});

test('un aviso pendiente se ve y «Marcar como visto» manda la acción visto aunque no pueda administrar', async () => {
  const w = montar(DATOS(false, [vig({ aviso: '08/12/2026 20:00' })]));
  await cargar(w);
  assert.ok(id(w, 'vigLista').textContent.includes('Entró a un clan Terna'));
  id(w, 'vigLista').querySelector('[data-vig-accion="visto"]').click();
  await esperar();
  assert.deepEqual(JSON.parse(JSON.stringify(w.__posts[0].cuerpo.datos)), { tag: '#UQ2RJYLVQ', accion: 'visto' });
  assert.equal(w.__posts[0].accion, 'webAdminVigiladoActualizar');
});

test('agregar valida Tag y motivo y manda las opciones elegidas', async () => {
  const w = montar(DATOS(true, []));
  await cargar(w);
  id(w, 'btnVigAgregar').click(); await esperar();
  assert.equal(w.__posts.length, 0);
  id(w, 'vigTag').value = 'uq2rjylvq'; id(w, 'vigMotivo').value = 'Entra y sale';
  id(w, 'vigVetar').checked = true;
  id(w, 'btnVigAgregar').click(); await esperar();
  assert.equal(w.__posts[0].accion, 'webAdminVigiladoAgregar');
  assert.deepEqual(JSON.parse(JSON.stringify(w.__posts[0].cuerpo.datos)), { tag: '#UQ2RJYLVQ', motivo: 'Entra y sale', avisar: true, vetar: true, razon: 'Conducta inapropiada' });
});

test('guardar opciones y dejar de vigilar mandan la acción y los valores de esa fila', async () => {
  const w = montar(DATOS(true));
  await cargar(w);
  const caja = id(w, 'vigLista');
  caja.querySelector('[data-vig-campo="vetar"]').checked = false;
  caja.querySelector('[data-vig-accion="opciones"]').click(); await esperar();
  assert.deepEqual(JSON.parse(JSON.stringify(w.__posts[0].cuerpo.datos)), { tag: '#UQ2RJYLVQ', accion: 'opciones', avisar: true, vetar: false, razon: 'Conducta inapropiada' });
  id(w, 'vigLista').querySelector('[data-vig-accion="retirar"]').click(); await esperar();
  assert.equal(w.__posts[1].cuerpo.datos.accion, 'retirar');
});
