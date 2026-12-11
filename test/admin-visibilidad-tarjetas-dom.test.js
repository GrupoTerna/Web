'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

// PF715 (8-dic-2026, pedido de la usuaria): a un admin solo se le muestra lo que tiene autorizado. Se usan el HTML y el código REALES de admin.html:
// «Jugadores vigilados» solo con «Vetar», «Editar autor de ascenso» solo con «Corregir autor» y «Faltas y permisos» solo con «Permisos y justificaciones».
// LÍMITE: DOM simulado; no prueba el backend real (que vuelve a validar cada permiso) ni el aspecto en un navegador.

const HTML = fs.readFileSync(path.join(__dirname, '..', 'admin.html'), 'utf8');
const trozo = (ini, fin, nombre) => {
  const i = HTML.indexOf(ini);
  const f = HTML.indexOf(fin, i + 1);
  assert.ok(i >= 0 && f > i, `marcadores de ${nombre} no encontrados (¿se reorganizó admin.html?)`);
  return HTML.slice(i, f);
};
const CODIGO = trozo('function adminPuedeRegistrar(){', '/**\n * aplicarVisibilidadPanelPermisos()', 'adminPuedeRegistrar()/aplicarVisibilidadPorFunciones()');

const CONTROLES = ['cardVigilados', 'ascEditRotulo', 'ascEditDetalle', 'cardFaltas', 'cardCelulares'];

function montar(funciones) {
  const dom = new JSDOM(HTML, { runScripts: 'outside-only', url: 'https://terna.example/' });
  const w = dom.window;
  w.localStorage.setItem('adm', JSON.stringify({ funciones }));
  w.eval(`var SESSION_ADMIN_KEY = 'adm'; ${CODIGO}`);
  return w;
}
const visible = (w, id) => w.document.getElementById(id).style.display !== 'none';

test('antes de aplicar los permisos, ninguno de los controles protegidos se ve', () => {
  const w = montar('');
  for (const id of CONTROLES) assert.equal(visible(w, id), false, `${id} debe nacer oculto`);
});

test('aplicarVisibilidadPorFunciones(): cada tarjeta sale solo con su función', () => {
  const casos = [
    ['', { cardVigilados: false, ascEditRotulo: false, ascEditDetalle: false, cardFaltas: false, cardCelulares: false }],
    ['(ninguna)', { cardVigilados: false, ascEditRotulo: false, ascEditDetalle: false, cardFaltas: false, cardCelulares: false }],
    ['Actualizar roster, Registrar miembro nuevo', { cardVigilados: false, ascEditRotulo: false, ascEditDetalle: false, cardFaltas: false, cardCelulares: false }],
    ['Vetar', { cardVigilados: true, ascEditRotulo: false, ascEditDetalle: false, cardFaltas: false, cardCelulares: false }],
    ['Corregir autor', { cardVigilados: false, ascEditRotulo: true, ascEditDetalle: true, cardFaltas: false, cardCelulares: false }],
    ['Permisos y justificaciones', { cardVigilados: false, ascEditRotulo: false, ascEditDetalle: false, cardFaltas: true, cardCelulares: true }],
    ['Vetar, Corregir autor, Permisos y justificaciones', { cardVigilados: true, ascEditRotulo: true, ascEditDetalle: true, cardFaltas: true, cardCelulares: true }]
  ];
  for (const [funciones, esperado] of casos) {
    const w = montar(funciones);
    w.eval('aplicarVisibilidadPorFunciones()');
    for (const id of CONTROLES) assert.equal(visible(w, id), esperado[id], `${id} con «${funciones}»`);
  }
});

test('sin sesión guardada, aplicarVisibilidadPorFunciones() deja todo oculto', () => {
  const w = montar('Vetar');
  w.localStorage.removeItem('adm');
  w.eval('aplicarVisibilidadPorFunciones()');
  for (const id of CONTROLES) assert.equal(visible(w, id), false, `${id} sin sesión`);
});
