'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

// PF700 (8-dic-2026, pedido de la usuaria): tarjeta interna «Faltas y permisos» de admin.html. Se extraen el HTML y el código REALES entre marcadores.
// LÍMITE: DOM y backend simulados; no prueba el backend real ni el aspecto en un navegador.

const HTML = fs.readFileSync(path.join(__dirname, '..', 'admin.html'), 'utf8');
const trozo = (ini, fin, nombre) => {
  const i = HTML.indexOf(ini);
  const f = HTML.indexOf(fin, i + 1);
  assert.ok(i >= 0 && f > i, `marcadores de ${nombre} no encontrados (¿se reorganizó admin.html?)`);
  return HTML.slice(i, f);
};
const TARJETA = trozo('<div class="card pf-cinta" id="cardFaltas"', '<!-- 5-nov-2026 (pedido de la usuaria): el grupo «Directorio»', 'HTML de la tarjeta');
const CODIGO = trozo('/* PF700 (8-dic-2026, pedido de la usuaria): tarjeta «Faltas y permisos».', '/* fin PF700', 'código de la tarjeta');

const falta = (tag, nombre, clanTag, semana, dia, ataques, decision) => ({ tag, nombre, clanTag, temporada: 40, semana, dia, fecha: '10/12/2026', ataques, decision: decision || 'Sin revisar', motivo: '', decididoPor: '' });
const DATOS = () => ({ ok: true, temporada: 40, temporadas: [40, 39],
  clanes: [{ tag: '#T1', nombre: 'Terna Uno' }, { tag: '#T2', nombre: 'Terna <b>Dos</b>' }],
  faltas: [
    falta('#A1', 'Ana', '#T1', 2, 'Viernes', 2),
    falta('#A1', 'Ana', '#T1', 1, 'Domingo', null, 'Incumplimiento'),
    falta('#B2', 'Beto <i>x</i>', '#T2', 1, 'Jueves', 0)
  ],
  miembros: [
    { tag: '#A1', nombre: 'Ana', clanTag: '#T1', sinCelular: false, motivo: '' },
    { tag: '#C3', nombre: 'Caro', clanTag: '#T2', sinCelular: true, motivo: 'Sin teléfono propio' },
    { tag: '#D4', nombre: 'Dora', clanTag: '#T1', sinCelular: false, motivo: '', tieneContacto: true }
  ] });

function montar(respuesta = DATOS()){
  const dom = new JSDOM(`<!doctype html><html><body>${TARJETA}</body></html>`, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://terna.example/' });
  const w = dom.window;
  w.__respuesta = respuesta; w.__llamadas = []; w.__posts = []; w.__respuestaPost = { ok: true, cambiadas: 1 };
  w.localStorage.setItem('terna_admin_info', JSON.stringify({ nombre: 'Admin1' }));
  w.eval(`
    function esc(s){ return String(s === undefined || s === null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function manejarRespuestaAuth(){ return false; }
    var SESSION_KEY = 'terna_admin_token', SESSION_ADMIN_KEY = 'terna_admin_info';
    window.confirm = () => true;
    async function conBotonOcupado(b, fn){ return fn(); }
    async function apiGetAuth(accion, params){ window.__llamadas.push([accion, params]); return window.__respuesta; }
    async function apiPost(accion, cuerpo){ window.__posts.push({ accion, cuerpo }); return window.__respuestaPost; }
    ${CODIGO}
  `);
  return w;
}
const id = (w, x) => w.document.getElementById(x);
const esperar = () => new Promise(r => setTimeout(r, 0));
const cargar = async w => { id(w, 'btnCargarFaltas').click(); await esperar(); };
const cargarCel = async w => { id(w, 'btnCargarCelulares').click(); await esperar(); }; // §PF737: «No pedir celular» se carga aparte

test('carga, agrupa por clan y miembro, y escapa lo que viene del backend', async () => {
  const w = montar();
  await cargar(w);
  assert.deepEqual(JSON.parse(JSON.stringify(w.__llamadas)), [['webAdminFaltas', {}]]);
  const titulos = [...w.document.querySelectorAll('#juLista h3')].map(h => h.textContent);
  assert.deepEqual(titulos, ['Terna Uno', 'Terna <b>Dos</b>']);
  assert.equal(w.document.querySelectorAll('#juLista b i').length, 0, 'el nombre no se interpreta como HTML');
  const ana = w.document.querySelector('details.ju-miembro');
  assert.match(ana.querySelector('summary').textContent, /2 faltas/);
  const cabs = [...ana.querySelectorAll('.ju-falta-cab b')].map(b => b.textContent);
  assert.deepEqual(cabs, ['Semana 1 · Domingo', 'Semana 2 · Viernes'], 'ordenadas por semana y día');
  assert.match(ana.textContent, /sin registro/);
  assert.deepEqual([...id(w, 'juTemporada').options].map(o => o.value), ['40', '39']);
});

test('filtros por clan y por decisión', async () => {
  const w = montar();
  await cargar(w);
  w.document.querySelector('[data-ju-clan="#T2"]').click();
  assert.equal(w.document.querySelectorAll('.ju-falta').length, 1);
  w.document.querySelector('[data-ju-clan=""]').click();
  id(w, 'juEstado').value = 'Incumplimiento';
  id(w, 'juEstado').dispatchEvent(new w.Event('change'));
  assert.equal(w.document.querySelectorAll('.ju-falta').length, 1);
});

test('justificar no exige motivo y manda la falta de ese día', async () => {
  const w = montar();
  await cargar(w);
  const boton = () => w.document.querySelector('.ju-falta [data-ju-decidir="Justificado"][data-ju-idx="0"]');
  w.scrollBy = () => {};
  boton().click();
  await esperar();
  assert.equal(w.__posts.length, 1, 'sin motivo también se envía');
  assert.equal(w.__posts[0].cuerpo.datos.motivo, '');
  w.__posts.length = 0;
  w.document.querySelector('[data-ju-decidir="Sin revisar"][data-ju-idx="0"]').click();
  await esperar();
  w.__posts.length = 0;
  w.document.querySelector('[data-ju-motivo="0"]').value = 'Fuerza mayor';
  boton().click();
  await esperar();
  assert.equal(w.__posts.length, 1);
  assert.equal(w.__posts[0].accion, 'webAdminFaltasDecidir');
  assert.deepEqual(JSON.parse(JSON.stringify(w.__posts[0].cuerpo.datos)), { items: [{ tag: '#A1', temporada: 40, semana: 2, dia: 'Viernes' }], decision: 'Justificado', motivo: 'Fuerza mayor' });
  const f = w.document.querySelector('[data-ju-falta="0"]');
  assert.match(f.textContent, /Justificado/);
  assert.match(f.textContent, /Fuerza mayor · Admin1/);
});

test('incumplimiento no exige motivo; cambiar de temporada vuelve a pedir', async () => {
  const w = montar();
  await cargar(w);
  w.document.querySelector('[data-ju-decidir="Incumplimiento"][data-ju-idx="2"]').click();
  await esperar();
  assert.equal(w.__posts[0].cuerpo.datos.decision, 'Incumplimiento');
  id(w, 'juTemporada').value = '39';
  id(w, 'juTemporada').dispatchEvent(new w.Event('change'));
  await esperar();
  assert.deepEqual(JSON.parse(JSON.stringify(w.__llamadas[1])), ['webAdminFaltas', { temporada: '39' }]);
});

test('no pedir celular: lista, agrega sin exigir motivo y quita', async () => {
  const w = montar();
  await cargarCel(w);
  assert.match(id(w, 'juCelLista').textContent, /Caro.*Sin teléfono propio/);
  id(w, 'btnJuCelAgregar').click();
  await esperar();
  assert.equal(w.__posts.length, 0, 'sin elegir a nadie no se envía');
  assert.match(id(w, 'juCelMsg').textContent, /Elige un miembro/);
  id(w, 'juCelBuscar').value = '#A1';
  id(w, 'btnJuCelAgregar').click();
  await esperar();
  assert.equal(w.__posts.length, 1, 'sin motivo también se envía (§PF733)');
  assert.deepEqual(JSON.parse(JSON.stringify(w.__posts[0].cuerpo.datos)), { tag: '#A1', sinCelular: true, motivo: '' });
  assert.match(id(w, 'juCelLista').textContent, /Ana/);
  w.document.querySelector('[data-ju-cel-quitar="#C3"]').click();
  await esperar();
  assert.deepEqual(JSON.parse(JSON.stringify(w.__posts[1].cuerpo.datos)), { tag: '#C3', sinCelular: false, motivo: '' });
  assert.doesNotMatch(id(w, 'juCelLista').textContent, /Caro/);
});

test('PF735: el desplegable solo ofrece a quien no tiene celular ni usuario, por clan y por nombre', async () => {
  const datos = DATOS();
  datos.miembros.push(
    { tag: '#Z9', nombre: 'zoe', clanTag: '#T1', sinCelular: false, motivo: '' },
    { tag: '#B5', nombre: 'Bruno', clanTag: '#T1', sinCelular: false, motivo: '' },
    { tag: '#E6', nombre: 'Elsa', clanTag: '#T2', sinCelular: false, motivo: '' },
    { tag: '#A2', nombre: 'Ana', clanTag: '#T2', sinCelular: false, motivo: '' },
    { tag: '#F7', nombre: 'Fito', clanTag: '#T2', sinCelular: true, motivo: '' }
  );
  const w = montar(datos);
  await cargarCel(w);
  const grupos = Array.from(id(w, 'juCelBuscar').querySelectorAll('optgroup')).map(g => g.label + ': ' + Array.from(g.querySelectorAll('option')).map(o => o.value).join(','));
  assert.deepEqual(grupos, ['Terna Uno: #A1,#B5,#Z9', 'Terna <b>Dos</b>: #A2,#E6'], 'Dora (con contacto) y quienes ya tienen el permiso no salen');
  const lista = Array.from(id(w, 'juCelLista').children).map(x => x.className === 'ju-cel-clan' ? '[' + x.textContent + ']' : x.querySelector('b').textContent);
  assert.deepEqual(lista, ['[Terna <b>Dos</b>]', 'Caro', 'Fito'], 'la lista de permisos también va por clan y nombre');
});

test('PF707: ordena por decisión y nombre, y el miembro no se mueve mientras le quede una sin revisar', async () => {
  const datos = DATOS();
  datos.faltas = [
    falta('#J', 'Aldo', '#T1', 1, 'Jueves', 0, 'Justificado'),
    falta('#I', 'Bruno', '#T1', 1, 'Jueves', 0, 'Incumplimiento'),
    falta('#Z', 'Zoe', '#T1', 1, 'Jueves', 0),
    falta('#C', 'Carla', '#T1', 1, 'Jueves', 0),
    falta('#C', 'Carla', '#T1', 2, 'Jueves', 0)
  ];
  const w = montar(datos);
  await cargar(w);
  const orden = () => [...w.document.querySelectorAll('.ju-miembro .ju-nombre')].map(x => x.textContent);
  const abiertos = () => [...w.document.querySelectorAll('.ju-miembro[open] .ju-nombre')].map(x => x.textContent);
  const marcar = async i => { w.document.querySelector(`[data-ju-decidir="Incumplimiento"][data-ju-idx="${i}"]`).click(); await esperar(); };
  w.scrollBy = () => {};
  assert.deepEqual(orden(), ['Carla', 'Zoe', 'Bruno', 'Aldo']);
  w.document.querySelectorAll('.ju-miembro').forEach(x => { x.open = true; });
  w.document.querySelector('[data-ju-motivo="2"]').value = 'a medias';
  await marcar(3);
  assert.deepEqual(orden(), ['Carla', 'Zoe', 'Bruno', 'Aldo'], 'le queda una sin revisar');
  assert.equal(abiertos().length, 4, 'no se cierra ninguno');
  assert.equal(w.document.querySelector('[data-ju-motivo="2"]').value, 'a medias');
  id(w, 'juEstado').value = 'Incumplimiento';
  id(w, 'juEstado').dispatchEvent(new w.Event('change'));
  assert.deepEqual(orden(), ['Carla', 'Bruno'], 'con filtro, cuenta todas sus faltas');
  id(w, 'juEstado').value = '';
  id(w, 'juEstado').dispatchEvent(new w.Event('change'));
  await marcar(4);
  assert.deepEqual(orden(), ['Zoe', 'Bruno', 'Carla', 'Aldo']);
});

test('PF737: «No pedir celular» carga aparte de las faltas, con soloPermisos, y las faltas no se piden', async () => {
  const w = montar();
  assert.equal(id(w, 'juCelCuerpo').style.display, 'none', 'nace oculto hasta cargar');
  await cargarCel(w);
  assert.deepEqual(JSON.parse(JSON.stringify(w.__llamadas)), [['webAdminFaltas', { soloPermisos: '1' }]]);
  assert.notEqual(id(w, 'juCelCuerpo').style.display, 'none');
  assert.equal(id(w, 'juCuerpo').style.display, 'none', 'las faltas siguen sin cargarse');
  assert.equal(w.document.querySelectorAll('#juLista .ju-miembro').length, 0);
  assert.equal(id(w, 'cardFaltas').contains(id(w, 'juCelLista')), false, 'la lista de permisos ya no está dentro de la tarjeta de faltas');
  assert.equal(id(w, 'cardCelulares').contains(id(w, 'juCelLista')), true);
});

test('PF737: con un backend que aún no manda tieneContacto no se ofrece a nadie (antes salían todos) y se avisa', async () => {
  const datos = DATOS();
  datos.miembros.forEach(m => { delete m.tieneContacto; });
  const w = montar(datos);
  await cargarCel(w);
  assert.equal(id(w, 'juCelBuscar').querySelectorAll('option[value]:not([value=""])').length, 0);
  assert.match(id(w, 'juCelBuscar').textContent, /Falta actualizar el servidor/);
  assert.equal(id(w, 'juCelBuscar').disabled, true);
  assert.equal(id(w, 'btnJuCelAgregar').disabled, true);
  assert.match(id(w, 'juCelLista').textContent, /Caro/, 'la lista de quienes ya tienen el permiso sí se ve');
});
