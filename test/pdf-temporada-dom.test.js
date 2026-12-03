'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

// NUEVO (30-nov-2026, §PF599 punto 2, pedido de la usuaria): PDF de la temporada con la tabla de todos los clanes.
// Se ejecuta el código REAL de assets/js/features/pdf-temporada.js (con util.js de verdad) dentro de jsdom.
// LÍMITE: no prueba la impresión del navegador (window.print se simula) ni cómo queda el PDF: eso se mira en Chromium (§PF599).

const raiz = path.join(__dirname, '..');
const util = fs.readFileSync(path.join(raiz, 'assets/js/util.js'), 'utf8');
const modulo = fs.readFileSync(path.join(raiz, 'assets/js/features/pdf-temporada.js'), 'utf8');

const abiertas = [];
test.after(() => abiertas.forEach(w => w.close())); // cierra los temporizadores de jsdom (el de respaldo de 60 s de imprimirPdfTemporada)

function cargar() {
  const dom = new JSDOM('<!doctype html><html><head><title>Guerra</title></head><body><main id="contenido">página</main><button id="btnPdfTerna" data-pdf-clan="Terna">PDF</button><button id="btnPdfTerna2" data-pdf-clan="Terna 2">PDF</button></body></html>',
    { runScripts: 'outside-only' });
  const w = dom.window;
  abiertas.push(w);
  w.__impresiones = 0;
  w.print = () => { w.__impresiones++; w.__tituloAlImprimir = w.document.title; w.__claseAlImprimir = w.document.body.className; w.__hayTabla = !!w.document.querySelector('#pdfTemporadaImpresion table'); };
  w.eval(util + '\n;\n' + modulo + '\nwindow.__m = { registrarPdfTemporada, htmlPdfTemporada, tituloPdfTemporada, imprimirPdfTemporada, botonPdfClanTemporada };');
  return w;
}

const m = (semanas, resumen, extra) => Object.assign({ semanas, total: resumen }, extra || {});
const jugadores = {
  'Terna': [
    { tag: '#AAA111', nombre: 'Ana', rango: 'Líder', activo: true,
      ataques: m([16, 12], 28), barcos: m([2, 1], 3), puntaje: { semanas: [1500.5, 1200], prom: 1350 } },
    { tag: '#BBB222', nombre: 'Beto <b>', rango: 'Miembro', activo: false,
      ataques: m([0, null], 0), barcos: m([0, null], 0), puntaje: { semanas: [0, null], prom: 0 } },
  ],
  'Terna 2': [
    // semana 2 con los 4 días opcionales y 0 ataques: gris, no rojo; semana 1 con 2 días opcionales y 12 ataques: verde (16 - 8 = 8)
    { tag: '#CCC333', nombre: 'Caro', rango: 'Colíder', activo: true,
      ataques: { semanas: [12, 0], total: 12, opc: [2, 4] }, barcos: m([null, 0], 0), puntaje: { semanas: [null, 0], prom: 0 } },
  ],
};
const opc = () => ({
  clanes: Object.keys(jugadores).map(nombre => ({ nombre, filas: jugadores[nombre] })),
  semanas: ['Sem 1', 'Sem 2'], temporada: '39', umbral: 16,
});
function tabla(w) {
  const d = new w.DOMParser().parseFromString('<body>' + w.__m.htmlPdfTemporada(opc()) + '</body>', 'text/html');
  return d;
}

test('las columnas fijas son N.º, Tag, Nombre, Rango y Clan, y siguen Ataques, Barcos y Medallas en ese orden', () => {
  const d = tabla(cargar());
  const fila1 = [...d.querySelectorAll('thead tr:first-child th')].map(t => t.textContent.trim());
  assert.deepEqual(fila1, ['N.º', 'Tag', 'Nombre', 'Rango', 'Clan', 'Ataques', 'Barcos', 'Medallas']);
  const fila2 = [...d.querySelectorAll('thead tr:nth-child(2) th')].map(t => t.textContent.trim());
  assert.deepEqual(fila2, ['Sem 1', 'Sem 2', 'Total', 'Sem 1', 'Sem 2', 'Total', 'Sem 1', 'Sem 2', 'Prom']);
});

test('la numeración es automática y continua entre clanes, y cada fila trae su tag, rango y clan', () => {
  const d = tabla(cargar());
  const filas = [...d.querySelectorAll('tbody tr')];
  assert.equal(filas.length, 3);
  assert.deepEqual(filas.map(f => f.querySelector('.pdf-t-n').textContent), ['1', '2', '3']);
  assert.deepEqual(filas.map(f => f.querySelector('.pdf-t-tag').textContent), ['#AAA111', '#BBB222', '#CCC333']);
  assert.deepEqual(filas.map(f => f.querySelector('.pdf-t-clan').textContent), ['Terna', 'Terna', 'Terna 2']);
  assert.equal(filas[0].children.length, 5 + 3 * 3);
});

test('lo que no se jugó (null) queda vacío y no se imprime como 0', () => {
  const d = tabla(cargar());
  const beto = d.querySelectorAll('tbody tr')[1];
  const celdas = [...beto.children].slice(5).map(td => td.textContent);
  // Ataques: Sem 1 = 0, Sem 2 = vacía, Total 0; Barcos y Medallas igual
  assert.deepEqual(celdas, ['0', '', '0', '0', '', '0', '0', '', '0']);
});

test('los ataques llevan color: verde, amarillo, rojo y gris para el 0 de una semana con los 4 días opcionales', () => {
  const d = tabla(cargar());
  const filas = d.querySelectorAll('tbody tr');
  assert.equal(filas[0].children[5].className, 'pdf-t-full');   // 16 de 16
  assert.equal(filas[0].children[6].className, 'pdf-t-parc');   // 12 de 16
  assert.equal(filas[1].children[5].className, 'pdf-t-cero');   // 0 y días obligatorios: rojo
  assert.equal(filas[2].children[5].className, 'pdf-t-full');   // 12 con 2 días opcionales: umbral 8
  assert.equal(filas[2].children[6].className, 'pdf-t-opc');    // 0 con 4 días opcionales: gris, no rojo
  assert.equal(filas[2].children[6].textContent, '0');
});

test('Barcos y Medallas no llevan color y se formatean con separador de miles', () => {
  const d = tabla(cargar());
  const ana = d.querySelectorAll('tbody tr')[0];
  assert.equal(ana.children[8].className, '');       // Barcos Sem 1
  assert.equal(ana.children[8].textContent, '2');
  assert.equal(ana.children[11].className, '');      // Medallas Sem 1
  assert.equal(ana.children[11].textContent, '1,500.5');
});

test('el nombre se escapa (no entra HTML) y el inactivo lo dice', () => {
  const d = tabla(cargar());
  const beto = d.querySelectorAll('tbody tr')[1].querySelector('.pdf-t-nom');
  assert.equal(beto.querySelector('b'), null);
  assert.match(beto.textContent, /Beto <b>/);
  assert.match(beto.textContent, /\(inactivo\)/);
});

test('el título dice la temporada, el rango de semanas y la fecha, sin caracteres no válidos en un nombre de archivo', () => {
  const w = cargar();
  const t = w.__m.tituloPdfTemporada(opc());
  assert.match(t, /^Guerra - Temporada 39 - Sem 1 a Sem 2 - \d{4}-\d{2}-\d{2}$/);
  assert.doesNotMatch(t, /[\\/:*?"<>|]/);
});

test('sin datos (o sin semanas) no imprime', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(null);
  assert.equal(w.__m.imprimirPdfTemporada('Terna'), false);
  w.__m.registrarPdfTemporada({ clanes: [], semanas: [] });
  assert.equal(w.__m.imprimirPdfTemporada('Terna'), false);
  assert.equal(w.__impresiones, 0);
});

test('un clan que no está en los datos (o sin nombre) no imprime', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opc());
  assert.equal(w.__m.imprimirPdfTemporada('No existe'), false);
  assert.equal(w.__m.imprimirPdfTemporada(), false);
  assert.equal(w.__impresiones, 0);
});

test('al imprimir arma la tabla, marca el cuerpo y cambia el título; al terminar deja la página como estaba', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opc());
  assert.equal(w.__m.imprimirPdfTemporada('Terna'), true);
  assert.equal(w.__impresiones, 1);
  assert.equal(w.__hayTabla, true);
  assert.equal(w.__claseAlImprimir, 'imprimiendo-pdf-temporada');
  assert.match(w.__tituloAlImprimir, /^Guerra - Terna - Temporada 39/);
  assert.ok(w.document.getElementById('pdfTemporadaPagina').textContent.includes('A4 landscape'));
  w.dispatchEvent(new w.Event('afterprint'));
  assert.equal(w.document.getElementById('pdfTemporadaImpresion'), null);
  assert.equal(w.document.getElementById('pdfTemporadaPagina'), null);
  assert.equal(w.document.body.className, '');
  assert.equal(w.document.title, 'Guerra');
});

test('imprimir dos veces seguidas no deja dos tablas', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opc());
  w.__m.imprimirPdfTemporada('Terna');
  w.__m.imprimirPdfTemporada('Terna 2');
  assert.equal(w.document.querySelectorAll('#pdfTemporadaImpresion').length, 1);
  assert.equal(w.__impresiones, 2);
  w.dispatchEvent(new w.Event('afterprint'));
  assert.equal(w.document.querySelectorAll('#pdfTemporadaImpresion').length, 0);
});

test('el clic en el botón de un clan dispara la impresión solo de ese clan', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opc());
  w.document.getElementById('btnPdfTerna2').click();
  assert.equal(w.__impresiones, 1);
  const tags = [...w.document.querySelectorAll('#pdfTemporadaImpresion .pdf-t-tag')].map(t => t.textContent);
  assert.deepEqual(tags, ['#CCC333']);
  w.dispatchEvent(new w.Event('afterprint'));
});

test('un PDF por clan: cada impresión lleva solo las filas de su clan, con la numeración desde 1', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opc());
  const filasImpresas = () => [...w.document.querySelectorAll('#pdfTemporadaImpresion tbody tr')]
    .map(f => [f.querySelector('.pdf-t-n').textContent, f.querySelector('.pdf-t-tag').textContent, f.querySelector('.pdf-t-clan').textContent]);
  w.__m.imprimirPdfTemporada('Terna');
  assert.deepEqual(filasImpresas(), [['1', '#AAA111', 'Terna'], ['2', '#BBB222', 'Terna']]);
  w.dispatchEvent(new w.Event('afterprint'));
  w.__m.imprimirPdfTemporada('Terna 2');
  assert.deepEqual(filasImpresas(), [['1', '#CCC333', 'Terna 2']]);
  w.dispatchEvent(new w.Event('afterprint'));
});

test('con un solo clan el título del archivo y el encabezado llevan el nombre del clan', () => {
  const w = cargar();
  const uno = Object.assign(opc(), { clanes: [opc().clanes[1]] });
  assert.match(w.__m.tituloPdfTemporada(uno), /^Guerra - Terna 2 - Temporada 39 - Sem 1 a Sem 2 - \d{4}-\d{2}-\d{2}$/);
  const d = new w.DOMParser().parseFromString('<body>' + w.__m.htmlPdfTemporada(uno) + '</body>', 'text/html');
  assert.match(d.querySelector('h1').textContent, /^Guerra · Terna 2 · Valores semanales · Temporada 39$/);
  assert.match(d.querySelector('.pdf-t-sub').textContent, /1 jugador\(es\)/);
});

test('botonPdfClanTemporada escapa el nombre del clan y lo deja en data-pdf-clan', () => {
  const w = cargar();
  const d = new w.DOMParser().parseFromString('<body>' + w.__m.botonPdfClanTemporada('Clan "A" <b>') + '</body>', 'text/html');
  const b = d.querySelector('button[data-pdf-clan]');
  assert.equal(b.dataset.pdfClan, 'Clan "A" <b>');
  assert.equal(d.querySelector('b'), null);
});

test('un PDF de activos y otro de inactivos por clan: cada uno lleva solo su grupo, con título y encabezado que lo dicen', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opc());
  const tags = () => [...w.document.querySelectorAll('#pdfTemporadaImpresion .pdf-t-tag')].map(t => t.textContent);
  assert.equal(w.__m.imprimirPdfTemporada('Terna', 'activos'), true);
  assert.deepEqual(tags(), ['#AAA111']);
  assert.match(w.__tituloAlImprimir, /^Guerra - Terna - Activos - Temporada 39/);
  assert.match(w.document.querySelector('#pdfTemporadaImpresion h1').textContent, /^Guerra · Terna · Activos · Valores semanales/);
  w.dispatchEvent(new w.Event('afterprint'));
  assert.equal(w.__m.imprimirPdfTemporada('Terna', 'inactivos'), true);
  assert.deepEqual(tags(), ['#BBB222']);
  assert.equal(w.document.querySelector('#pdfTemporadaImpresion .pdf-t-n').textContent, '1');
  assert.match(w.__tituloAlImprimir, /^Guerra - Terna - Inactivos - /);
  w.dispatchEvent(new w.Event('afterprint'));
});

test('un grupo vacío no imprime (Terna 2 no tiene inactivos)', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opc());
  const antes = w.__impresiones;
  assert.equal(w.__m.imprimirPdfTemporada('Terna 2', 'inactivos'), false);
  assert.equal(w.__impresiones, antes);
});

test('botonPdfClanTemporada da dos botones y deshabilita el del grupo vacío', () => {
  const w = cargar();
  const d = new w.DOMParser().parseFromString('<body>' + w.__m.botonPdfClanTemporada('Terna 2', jugadores['Terna 2']) + '</body>', 'text/html');
  const bs = [...d.querySelectorAll('button')];
  assert.deepEqual(bs.map(b => b.dataset.pdfEstado), ['activos', 'inactivos']);
  assert.deepEqual(bs.map(b => b.disabled), [false, true]);
  assert.match(bs[0].textContent, /PDF activos/);
});

test('el clic en «PDF inactivos» imprime solo los inactivos de ese clan', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opc());
  const b = w.document.createElement('button');
  b.dataset.pdfClan = 'Terna'; b.dataset.pdfEstado = 'inactivos';
  w.document.body.appendChild(b);
  b.click();
  assert.deepEqual([...w.document.querySelectorAll('#pdfTemporadaImpresion .pdf-t-tag')].map(t => t.textContent), ['#BBB222']);
  w.dispatchEvent(new w.Event('afterprint'));
});
