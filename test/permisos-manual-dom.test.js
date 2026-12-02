'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// NUEVO (2-dic-2026, pedido de la usuaria: un botón para ver y/o descargar el manual en PDF de cada colíder en permisos.html; §PF607).
// Cubre el bloque «Manual en PDF por administrador» de permisos.html (extraído entre marcadores): manualCambiosSinGuardar(), manualBytes(), manualNombreArchivo() y pedirManual().
// LÍMITE: el backend (webPermisosManual, 37_Web_API.gs) no corre aquí; la respuesta es un objeto con la forma de _webPermisosManual(), escrito a mano.

const RAIZ = path.join(__dirname, '..');
const HTML = fs.readFileSync(path.join(RAIZ, 'permisos.html'), 'utf8');

function extraerBloque(){
  const ini = HTML.indexOf('// ---- Manual en PDF por administrador');
  const fin = HTML.indexOf('// ---- fin Manual en PDF ----', ini);
  assert.ok(ini >= 0 && fin > ini, 'marcadores del bloque del manual no encontrados (¿se reorganizó permisos.html?)');
  return HTML.slice(ini, fin);
}

// Tarjeta falsa: casillas marcadas por selector, botones del manual y mensaje.
function armarTarjeta({ funciones = [], categorias = [], clanes = null } = {}){
  const msg = { textContent: '', className: 'permiso-msg-inline', classList: { add(c){ msg.className += ' ' + c; } } };
  const botones = ['ver', 'descargar'].map(m => ({ dataset: { manual: m }, textContent: m === 'ver' ? '👁 Ver manual' : '📄 Descargar PDF', disabled: false }));
  const chk = v => ({ value: v });
  const card = {
    querySelectorAll(sel){
      if(sel === '[data-manual]') return botones;
      if(sel === '.chk-funcion:checked') return funciones.map(chk);
      if(sel === '.chk-categoria:checked') return categorias.map(chk);
      if(sel === '.chk-clan:checked') return (clanes || []).map(chk);
      return [];
    },
    querySelector(sel){
      if(sel === '[data-rol="msg-manual"]') return msg;
      if(sel === '.chk-clan') return clanes === null ? null : chk('x');
      const m = sel.match(/^\[data-manual="(\w+)"\]$/);
      return m ? botones.find(b => b.dataset.manual === m[1]) : null;
    }
  };
  return { card, msg, botones };
}

function armarContexto({ respuesta, ventana = null, sinDescargaPrevia = true } = {}){
  const llamadas = { apiPost: [], descargas: [], urls: [], revocadas: [] };
  const contexto = {
    SESSION_KEY: 'terna_admin_token',
    localStorage: { getItem: () => 'TOKEN-DE-PRUEBA' },
    apiPost: async (accion, body) => { llamadas.apiPost.push({ accion, body }); return respuesta; },
    manejarRespuestaAuth: r => !!(r && r.sesionVencida),
    mostrarSinAcceso: () => { llamadas.sinAcceso = true; },
    mismosClanes: (a, b) => a.slice().sort().join('|') === String(b || '').split(',').map(x => x.trim()).filter(Boolean).sort().join('|'),
    window: { open: () => ventana },
    document: {
      body: { appendChild(){} },
      createElement: () => {
        const el = { click(){ llamadas.descargas.push({ href: el.href, nombre: el.download }); }, remove(){} };
        return el;
      }
    },
    URL: { createObjectURL: () => { llamadas.urls.push('blob:x'); return 'blob:x'; }, revokeObjectURL: u => llamadas.revocadas.push(u) },
    Blob: class { constructor(partes, op){ this.partes = partes; this.type = op.type; } },
    atob: s => Buffer.from(s, 'base64').toString('binary'),
    Uint8Array,
    setTimeout: (fn) => { llamadas.temporizador = fn; return 1; }
  };
  vm.createContext(contexto);
  vm.runInContext(extraerBloque() + '\nthis.pedirManual = pedirManual; this.manualBytes = manualBytes; this.manualNombreArchivo = manualNombreArchivo; this.manualCambiosSinGuardar = manualCambiosSinGuardar;', contexto);
  return { contexto, llamadas };
}

const PDF_B64 = Buffer.from('%PDF-1.4 prueba').toString('base64');
const OK = { ok: true, id: '#AAA', nombre: 'Ana', archivo: 'Manual de la web - Ana (#AAA).pdf', pdfBase64: PDF_B64, generado: '02/12/2026 15:30' };

test('manualBytes(): decodifica el PDF en base64 a bytes', () => {
  const { contexto } = armarContexto({ respuesta: OK });
  const b = contexto.manualBytes(PDF_B64);
  assert.equal(Buffer.from(b).toString('latin1'), '%PDF-1.4 prueba');
  assert.equal(contexto.manualBytes('').length, 0);
});

test('manualNombreArchivo(): quita caracteres inválidos y tiene valor por omisión', () => {
  const { contexto } = armarContexto({ respuesta: OK });
  assert.equal(contexto.manualNombreArchivo({ archivo: 'a/b:c*d?.pdf' }), 'a b c d .pdf');
  assert.equal(contexto.manualNombreArchivo({}), 'Manual de la web.pdf');
  assert.equal(contexto.manualNombreArchivo(null), 'Manual de la web.pdf');
});

test('manualCambiosSinGuardar(): detecta funciones, categorías y clanes distintos de lo guardado', () => {
  const { contexto } = armarContexto({ respuesta: OK });
  const a = { funciones: ['Vetar'], categorias: ['Guerra'], clanesAdmin: 'Grupo A, Grupo B' };
  assert.equal(contexto.manualCambiosSinGuardar(armarTarjeta({ funciones: ['Vetar'], categorias: ['Guerra'], clanes: ['Grupo B', 'Grupo A'] }).card, a), false);
  assert.equal(contexto.manualCambiosSinGuardar(armarTarjeta({ funciones: ['Vetar', 'Registrar miembro nuevo'], categorias: ['Guerra'], clanes: ['Grupo A', 'Grupo B'] }).card, a), true);
  assert.equal(contexto.manualCambiosSinGuardar(armarTarjeta({ funciones: ['Vetar'], categorias: [], clanes: ['Grupo A', 'Grupo B'] }).card, a), true);
  assert.equal(contexto.manualCambiosSinGuardar(armarTarjeta({ funciones: ['Vetar'], categorias: ['Guerra'], clanes: ['Grupo A'] }).card, a), true);
  // Sin casillas de clan (sección no pintada) no cuenta como cambio.
  assert.equal(contexto.manualCambiosSinGuardar(armarTarjeta({ funciones: ['Vetar'], categorias: ['Guerra'], clanes: null }).card, a), false);
});

test('pedirManual(descargar): pide webPermisosManual con el id, baja el PDF y restaura los botones', async () => {
  const { contexto, llamadas } = armarContexto({ respuesta: OK });
  const { card, msg, botones } = armarTarjeta({ funciones: ['Vetar'], categorias: [], clanes: null });
  await contexto.pedirManual({ id: '#AAA', funciones: ['Vetar'], categorias: [], clanesAdmin: '' }, 'descargar', card);
  assert.equal(llamadas.apiPost.length, 1);
  assert.equal(llamadas.apiPost[0].accion, 'webPermisosManual');
  assert.deepEqual(JSON.parse(JSON.stringify(llamadas.apiPost[0].body)), { sessionToken: 'TOKEN-DE-PRUEBA', datos: { id: '#AAA' } });
  assert.equal(llamadas.descargas.length, 1);
  assert.equal(llamadas.descargas[0].nombre, 'Manual de la web - Ana (#AAA).pdf');
  assert.match(msg.textContent, /Manual descargado\. Generado el 02\/12\/2026 15:30\./);
  assert.ok(msg.className.includes('ok'));
  assert.ok(!msg.textContent.includes('sin guardar'));
  assert.ok(botones.every(b => !b.disabled), 'los botones deben quedar habilitados');
  assert.deepEqual(botones.map(b => b.textContent), ['👁 Ver manual', '📄 Descargar PDF']);
  llamadas.temporizador();
  assert.deepEqual(llamadas.revocadas, ['blob:x']);
});

test('pedirManual(ver): abre el PDF en la pestaña que se abrió antes de esperar al servidor', async () => {
  const escrito = [];
  const ventana = { closed: false, document: { write: t => escrito.push(t) }, location: {}, close(){ this.closed = true; } };
  const { contexto, llamadas } = armarContexto({ respuesta: OK, ventana });
  const { card, msg } = armarTarjeta({ funciones: [], categorias: [], clanes: null });
  await contexto.pedirManual({ id: '#AAA', funciones: [], categorias: [], clanesAdmin: '' }, 'ver', card);
  assert.match(escrito[0], /Preparando el manual/);
  assert.equal(ventana.location.href, 'blob:x');
  assert.equal(llamadas.descargas.length, 0, 'si la pestaña se abrió no debe bajar también el archivo');
  assert.match(msg.textContent, /abierto en otra pestaña/);
});

test('pedirManual(ver): si el navegador bloquea la pestaña, baja el archivo y lo dice', async () => {
  const { contexto, llamadas } = armarContexto({ respuesta: OK, ventana: null });
  const { card, msg } = armarTarjeta({ funciones: [], categorias: [], clanes: null });
  await contexto.pedirManual({ id: '#AAA', funciones: [], categorias: [], clanesAdmin: '' }, 'ver', card);
  assert.equal(llamadas.descargas.length, 1);
  assert.match(msg.textContent, /descargado \(el navegador no dejó abrir la pestaña\)/);
});

test('pedirManual(): avisa si la tarjeta tiene cambios sin guardar', async () => {
  const { contexto } = armarContexto({ respuesta: OK });
  const { card, msg } = armarTarjeta({ funciones: ['Vetar', 'Registrar miembro nuevo'], categorias: [], clanes: null });
  await contexto.pedirManual({ id: '#AAA', funciones: ['Vetar'], categorias: [], clanesAdmin: '' }, 'descargar', card);
  assert.match(msg.textContent, /cambios sin guardar/);
});

test('pedirManual(): un error del servidor se muestra, cierra la pestaña y no baja nada', async () => {
  const ventana = { closed: false, document: { write(){} }, location: {}, close(){ this.closed = true; } };
  const { contexto, llamadas } = armarContexto({ respuesta: { ok: false, error: 'Ya se está generando el manual de este administrador. Espera un minuto y vuelve a intentar.' }, ventana });
  const { card, msg, botones } = armarTarjeta({ funciones: [], categorias: [], clanes: null });
  await contexto.pedirManual({ id: '#AAA', funciones: [], categorias: [], clanesAdmin: '' }, 'ver', card);
  assert.match(msg.textContent, /Ya se está generando/);
  assert.ok(msg.className.includes('error'));
  assert.equal(ventana.closed, true);
  assert.equal(llamadas.descargas.length, 0);
  assert.ok(botones.every(b => !b.disabled));
});

test('pedirManual(): sin acceso al panel llama a mostrarSinAcceso()', async () => {
  const { contexto, llamadas } = armarContexto({ respuesta: { ok: false, error: 'No tienes acceso a este panel.' } });
  const { card } = armarTarjeta({ funciones: [], categorias: [], clanes: null });
  await contexto.pedirManual({ id: '#AAA', funciones: [], categorias: [], clanesAdmin: '' }, 'descargar', card);
  assert.equal(llamadas.sinAcceso, true);
});

test('permisos.html: cada tarjeta pinta los dos botones del manual junto a la cabecera', () => {
  assert.match(HTML, /data-manual="ver"[^>]*>👁 Ver manual</);
  assert.match(HTML, /data-manual="descargar"[^>]*>📄 Descargar PDF</);
  assert.match(HTML, /card\.querySelectorAll\('\[data-manual\]'\)\.forEach/, 'activarCardAdmin() debe enganchar los botones');
});

test('pedirManual() muestra la versión y avisa cuando es el mismo archivo (§PF613)', async () => {
  const version = 'Versión del manual: web v354 · edición 1a2b3c4d';
  const { contexto } = armarContexto({ respuesta: { ...OK, version, reutilizado: true } });
  const { card, msg } = armarTarjeta({ funciones: [], categorias: [], clanes: null });
  await contexto.pedirManual({ id: '#AAA', funciones: [], categorias: [], clanesAdmin: '' }, 'descargar', card);
  assert.match(msg.textContent, /web v354 · edición 1a2b3c4d\. Sin cambios desde entonces: es el mismo archivo\./);
});
