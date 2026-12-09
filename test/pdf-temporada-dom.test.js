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
  semanas: ['Sem 1', 'Sem 2'], temporada: '39', anio: 2026, mes: 11, umbral: 16,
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
  const filas = [...d.querySelectorAll('tbody tr:not(.pdf-t-fila-resumen)')]; // §PF724: la última fila de la tabla es el resumen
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
  // §PF724: con un solo clan la columna Clan no sale (su nombre ya está en el título)
  const filasImpresas = () => [...w.document.querySelectorAll('#pdfTemporadaImpresion tbody tr:not(.pdf-t-fila-resumen)')]
    .map(f => [f.querySelector('.pdf-t-n').textContent, f.querySelector('.pdf-t-tag').textContent]);
  w.__m.imprimirPdfTemporada('Terna');
  assert.deepEqual(filasImpresas(), [['1', '#AAA111'], ['2', '#BBB222']]);
  w.dispatchEvent(new w.Event('afterprint'));
  w.__m.imprimirPdfTemporada('Terna 2');
  assert.deepEqual(filasImpresas(), [['1', '#CCC333']]);
  w.dispatchEvent(new w.Event('afterprint'));
});

test('con un solo clan el título del archivo y el encabezado llevan el nombre del clan', () => {
  const w = cargar();
  const uno = Object.assign(opc(), { clanes: [opc().clanes[1]] });
  assert.match(w.__m.tituloPdfTemporada(uno), /^Guerra - Terna 2 - Temporada 39 - Sem 1 a Sem 2 - \d{4}-\d{2}-\d{2}$/);
  const d = new w.DOMParser().parseFromString('<body>' + w.__m.htmlPdfTemporada(uno) + '</body>', 'text/html');
  assert.match(d.querySelector('h1').textContent, /^Control de guerra - Terna 2$/);
  assert.match(d.querySelector('.pdf-t-temp').textContent, /^Temporada 39 \(2026 - dic\) · Semanas 1-2$/);
  assert.match(d.querySelector('.pdf-t-nota').textContent, /1 jugador\(es\).*La celda vacía es una semana/);
  assert.doesNotMatch(d.querySelector('.pdf-t-banner').textContent, /generado el/i);
  const nota = d.querySelector('.pdf-t-nota');
  assert.ok(nota.querySelector('br') && /^La fila «Resumen»/.test(nota.querySelector('br').nextSibling.textContent), 'la nota de la fila Resumen va en su propia línea');
  const pie = d.querySelector('.pdf-t-wrap > table.pdf-t + p.pdf-t-pie');
  assert.ok(pie, 'el pie va después de la tabla');
  assert.match(pie.textContent, /^Generado el \d{2}\/\d{2}\/\d{4} \(hora de Lima\)\.$/);
  // orden de las 4 filas: título, temporada, leyenda, nota
  assert.deepEqual([...d.querySelector('.pdf-t-banner').children].map(e => e.tagName + '.' + (e.className || '').split(' ').pop()), ['H1.', 'P.pdf-t-temp', 'P.pdf-t-leyendas', 'P.pdf-t-nota']);
});

test('el año y el mes de la temporada salen de lo que manda el backend; sin ellos no se inventan', () => {
  const w = cargar();
  const texto = (extra) => {
    const d = new w.DOMParser().parseFromString('<body>' + w.__m.htmlPdfTemporada(Object.assign(opc(), extra)) + '</body>', 'text/html');
    return d.querySelector('.pdf-t-temp').textContent;
  };
  assert.equal(texto({ anio: 2027, mes: 0 }), 'Temporada 39 (2027 - ene) · Semanas 1-2');
  assert.equal(texto({ anio: 2026, mes: 4 }), 'Temporada 39 (2026 - may) · Semanas 1-2');
  assert.equal(texto({ anio: undefined, mes: undefined }), 'Temporada 39 · Semanas 1-2');
  assert.equal(texto({ anio: 2026, mes: 12 }), 'Temporada 39 · Semanas 1-2'); // mes fuera de 0 a 11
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
  assert.match(w.document.querySelector('#pdfTemporadaImpresion h1').textContent, /^Control de guerra - Terna$/);
  assert.match(w.document.querySelector('#pdfTemporadaImpresion .pdf-t-temp').textContent, /Temporada 39 .*Semanas 1-2 · Miembros activos \(1\)$/);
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

// ---- Valores diarios (3-dic-2026, §PF599 punto 10): mismo módulo, modo 'diario' (columnas J, V, S, D y Total) ----
const dia = (j, v, s, d, total, extra) => Object.assign({ j, v, s, d, total }, extra || {});
const jugadoresDiarios = {
  'Terna': [
    { tag: '#AAA111', nombre: 'Ana', rango: 'Líder', activo: true,
      ataques: dia(4, 3, 0, null, 7, { opc: ['d'] }), puntaje: dia(1500, 1200, 0, null, 2700), barcos: dia(1, 0, 0, null, 1) },
    { tag: '#BBB222', nombre: 'Beto', rango: 'Miembro', activo: false,
      ataques: dia(0, 0, 0, 0, 0, { opc: ['d'] }), puntaje: dia(0, 0, 0, 0, 0), barcos: dia(0, 0, 0, 0, 0) },
    { tag: '#DDD444', nombre: 'Dani', rango: 'Veterano', activo: true,
      ataques: dia(2, 4, 4, 0, 10, { opc: ['d'] }), puntaje: dia(1, 2, 3, 0, 6), barcos: dia(0, 1, 1, 0, 2) },
  ],
  'Terna 2': [
    { tag: '#CCC333', nombre: 'Caro', rango: 'Colíder', activo: true,
      ataques: dia(4, 4, 4, 4, 16), puntaje: dia(1, 1, 1, 1, 4), barcos: dia(1, 1, 1, 1, 4) },
  ],
};
const opcDiario = () => ({
  clanes: Object.keys(jugadoresDiarios).map(nombre => ({ nombre, filas: jugadoresDiarios[nombre] })),
  semanas: ['J', 'V', 'S', 'D'], temporada: '39', anio: 2026, mes: 11, etiqueta: 'Semana 2',
});

test('diario: las columnas son J, V, S, D y Total en cada grupo, y las celdas siguen los colores del día', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opcDiario(), 'diario');
  assert.equal(w.__m.imprimirPdfTemporada('Terna', 'activos', 'diario'), true);
  const raiz = w.document.getElementById('pdfTemporadaImpresion');
  const fila2 = [...raiz.querySelectorAll('thead tr:nth-child(2) th')].map(t => t.textContent.trim());
  assert.deepEqual(fila2, ['J', 'V', 'S', 'D', 'Total', 'J', 'V', 'S', 'D', 'Total', 'J', 'V', 'S', 'D', 'Total']);
  const ana = raiz.querySelectorAll('tbody tr')[0];
  assert.deepEqual([...ana.children].slice(4, 9).map(td => td.className), ['pdf-t-full', 'pdf-t-parc', 'pdf-t-cero', '', 'pdf-t-res']); // 4, 3, 0, vacío (no estuvo), total
  const dani = raiz.querySelectorAll('tbody tr')[1];
  assert.equal(dani.children[7].className, 'pdf-t-opc'); // 0 en domingo opcional: gris (sin la columna Clan, que no sale con un solo clan: §PF724)
  assert.equal(ana.children[14].textContent, '1,500'); // Medallas (tercer grupo): sin color y con separador de miles
  assert.match(w.__tituloAlImprimir, /^Guerra - Terna - Activos - Temporada 39 - Valores diarios - Semana 2 - \d{4}-\d{2}-\d{2}$/);
  assert.match(raiz.querySelector('h1').textContent, /^Control de guerra - Terna$/);
  assert.match(raiz.querySelector('.pdf-t-temp').textContent, /^Temporada 39 \(2026 - dic\) · Valores diarios · Semana 2 · Miembros activos \(2\)$/);
  assert.match(raiz.querySelector('.pdf-t-nota').textContent, /^Días de guerra: J, V, S, D · /);
  w.dispatchEvent(new w.Event('afterprint'));
});

test('diario: un PDF de activos y otro de inactivos por clan, y los datos del diario no pisan a los del semanal', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opc());
  w.__m.registrarPdfTemporada(opcDiario(), 'diario');
  const tags = () => [...w.document.querySelectorAll('#pdfTemporadaImpresion .pdf-t-tag')].map(t => t.textContent);
  w.__m.imprimirPdfTemporada('Terna', 'inactivos', 'diario');
  assert.deepEqual(tags(), ['#BBB222']);
  w.dispatchEvent(new w.Event('afterprint'));
  w.__m.imprimirPdfTemporada('Terna', 'activos', 'diario');
  assert.deepEqual(tags(), ['#AAA111', '#DDD444']);
  w.dispatchEvent(new w.Event('afterprint'));
  w.__m.imprimirPdfTemporada('Terna', 'activos'); // sin modo: el semanal
  assert.deepEqual(tags(), ['#AAA111']);
  assert.match(w.document.querySelector('#pdfTemporadaImpresion .pdf-t-temp').textContent, /Semanas 1-2/);
  w.dispatchEvent(new w.Event('afterprint'));
});

test('diario: sin datos o con un grupo vacío no imprime, y el botón lleva data-pdf-modo', () => {
  const w = cargar();
  assert.equal(w.__m.imprimirPdfTemporada('Terna', 'activos', 'diario'), false);
  w.__m.registrarPdfTemporada(opcDiario(), 'diario');
  assert.equal(w.__m.imprimirPdfTemporada('Terna 2', 'inactivos', 'diario'), false);
  w.__m.registrarPdfTemporada(null, 'diario');
  assert.equal(w.__m.imprimirPdfTemporada('Terna', 'activos', 'diario'), false);
  const d = new w.DOMParser().parseFromString('<body>' + w.__m.botonPdfClanTemporada('Terna', jugadoresDiarios['Terna'], 'diario') + '</body>', 'text/html');
  assert.deepEqual([...d.querySelectorAll('button')].map(b => b.dataset.pdfModo), ['diario', 'diario']);
  assert.equal(w.__impresiones, 0);
});

test('diario: el clic en el botón de Valores diarios imprime el diario', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opc());
  w.__m.registrarPdfTemporada(opcDiario(), 'diario');
  const b = w.document.createElement('button');
  b.dataset.pdfClan = 'Terna 2'; b.dataset.pdfEstado = 'activos'; b.dataset.pdfModo = 'diario';
  w.document.body.appendChild(b);
  b.click();
  assert.match(w.document.querySelector('#pdfTemporadaImpresion .pdf-t-temp').textContent, /Valores diarios/);
  w.dispatchEvent(new w.Event('afterprint'));
});

// 8-dic-2026 (§PF716, pedido de la usuaria): el color del rango rellena de N.º a Clan; la columna Clan va centrada; la tabla se ajusta al contenido y el resplandor fijo del sitio no se imprime.
test('el color del rango cubre las cinco primeras celdas de cada fila (cuatro si la columna Clan está oculta)', () => {
  const w = cargar();
  const fila5 = tabla(w).querySelector('tbody tr'); // varios clanes: sale la columna Clan
  const celdas5 = [...fila5.children].slice(0, 5);
  assert.equal(celdas5.length, 5);
  celdas5.forEach(c => assert.ok(c.classList.contains('pdf-t-lider'), c.className));
  assert.equal(fila5.children[5].classList.contains('pdf-t-lider'), false);
  w.__m.registrarPdfTemporada(opc());
  w.__m.imprimirPdfTemporada('Terna', 'activos'); // un clan: sin la columna Clan
  const fila4 = w.document.querySelector('#pdfTemporadaImpresion tbody tr');
  const celdas4 = [...fila4.children].slice(0, 4);
  celdas4.forEach(c => assert.ok(c.classList.contains('pdf-t-lider'), c.className));
  assert.equal(fila4.children[4].classList.contains('pdf-t-lider'), false);
  w.dispatchEvent(new w.Event('afterprint'));
});

test('el CSS de impresión: Clan centrado, ancho al contenido y sin el resplandor fijo del sitio', () => {
  const css = fs.readFileSync(path.join(raiz, 'assets/styles.css'), 'utf8');
  assert.match(css, /#pdfTemporadaImpresion \.pdf-t td\.pdf-t-clan\{text-align:center;\}/);
  assert.match(css, /#pdfTemporadaImpresion \.pdf-t\{border-collapse:collapse;width:auto;/);
  assert.match(css, /body\.imprimiendo-pdf-temporada::before,body\.imprimiendo-pdf-temporada::after\{display:none !important;/);
});

// 9-dic-2026 (§PF717, pedido de la usuaria): encabezado con banner, bloque centrado en la hoja y celdas centradas en vertical.
test('el encabezado va en un banner dentro de un bloque centrado y las celdas se centran en vertical', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opc());
  w.__m.imprimirPdfTemporada('Terna', 'activos');
  const raiz = w.document.querySelector('#pdfTemporadaImpresion');
  assert.ok(raiz.querySelector('.pdf-t-wrap > .pdf-t-banner > h1'));
  assert.ok(raiz.querySelector('.pdf-t-wrap > table.pdf-t'));
  const css = fs.readFileSync(path.join(__dirname, '..', 'assets/styles.css'), 'utf8');
  assert.match(css, /#pdfTemporadaImpresion \.pdf-t-wrap\{display:table;margin:0 auto;\}/);
  assert.match(css, /text-align:center;vertical-align:middle;white-space:nowrap;/);
  w.dispatchEvent(new w.Event('afterprint'));
});

// 9-dic-2026 (§PF718, corregido): la pastilla con el nombre del color pasa a ser un punto; las descripciones se conservan visibles y el nombre del color queda dentro del punto para los lectores de pantalla.
test('la leyenda lleva un punto por color con su descripción visible, y el semanal agrupa Ataques, Medallas y Barcos', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opcDiario(), 'diario');
  w.__m.imprimirPdfTemporada('Terna', 'activos', 'diario');
  let ley = w.document.querySelector('#pdfTemporadaImpresion .pdf-t-leyendas');
  assert.deepEqual([...ley.querySelectorAll('.pdf-t-leyenda')].map(x => x.textContent), ['verde', 'amarillo', 'rojo', 'gris']);
  assert.match(ley.textContent, /día completo \(4 ataques\).*ataques parciales.*no atacó.*el clan ya había cruzado la meta y atacar era opcional/);
  assert.deepEqual([...ley.querySelectorAll('.pdf-t-lgrupo b')].map(x => x.textContent), ['Ataques:']);
  w.dispatchEvent(new w.Event('afterprint'));
  const o = opc();
  o.clanes.forEach(c => c.filas.forEach(f => { f.ataques.col = f.ataques.semanas.map(() => 'a'); }));
  w.__m.registrarPdfTemporada(o);
  w.__m.imprimirPdfTemporada('Terna', 'activos');
  ley = w.document.querySelector('#pdfTemporadaImpresion .pdf-t-leyendas');
  assert.deepEqual([...ley.querySelectorAll('.pdf-t-lgrupo b')].map(x => x.textContent), ['Ataques:', 'Medallas:', 'Barcos:']);
  assert.equal(ley.querySelectorAll('.pdf-t-leyenda').length, 9);
  assert.match(ley.textContent, /completos.*parciales.*no atacó.*opcionales.*ascenso.*mantiene.*bajo el mínimo.*en el límite.*excedido/);
  w.dispatchEvent(new w.Event('afterprint'));
});

// §PF724 (9-dic-2026, pedido de la usuaria): columnas de Barcos y de Clan que se ocultan, y fila de resumen.
const sinBarcos = () => {
  const o = opc();
  o.clanes = o.clanes.map(c => ({ nombre: c.nombre, filas: c.filas.map(f => Object.assign({}, f, { barcos: m([0, 0], 0) })) }));
  return o;
};
function html(w, o) { return new w.DOMParser().parseFromString('<body>' + w.__m.htmlPdfTemporada(o) + '</body>', 'text/html'); }

test('Barcos se oculta si en todos los jugadores visibles es cero (o vacío), con su grupo de la leyenda', () => {
  const w = cargar();
  const d = html(w, sinBarcos());
  const fila1 = [...d.querySelectorAll('thead tr:first-child th')].map(t => t.textContent.trim());
  assert.deepEqual(fila1, ['N.º', 'Tag', 'Nombre', 'Rango', 'Clan', 'Ataques', 'Medallas']);
  assert.equal(d.querySelector('tbody tr').children.length, 5 + 3 + 3);
  assert.ok(!d.querySelector('.pdf-t-leyendas').textContent.includes('Barcos'));
  assert.ok(!d.querySelector('.pdf-t-nota').textContent.includes('Barcos'));
});

test('Barcos se muestra apenas un jugador visible tiene algo distinto de cero', () => {
  const w = cargar();
  const o = sinBarcos();
  o.clanes[0].filas[0] = Object.assign({}, o.clanes[0].filas[0], { barcos: m([0, 1], 1) });
  const fila1 = [...html(w, o).querySelectorAll('thead tr:first-child th')].map(t => t.textContent.trim());
  assert.ok(fila1.includes('Barcos'));
  // lo que decide es lo visible: con solo el jugador sin barcos, se oculta
  o.clanes = [{ nombre: 'Terna', filas: [o.clanes[0].filas[1]] }];
  assert.ok(![...html(w, o).querySelectorAll('thead tr:first-child th')].some(t => t.textContent.trim() === 'Barcos'));
});

test('la columna Clan se oculta si todos los visibles son de un mismo clan y se muestra con varios', () => {
  const w = cargar();
  const uno = opc();
  uno.clanes = [uno.clanes[0]];
  const d = html(w, uno);
  assert.ok(![...d.querySelectorAll('thead tr:first-child th')].some(t => t.textContent.trim() === 'Clan'));
  assert.equal(d.querySelector('.pdf-t-clan'), null);
  assert.equal(d.querySelector('tbody tr').children.length, 4 + 9);
  assert.match(d.querySelector('h1').textContent, /Terna$/); // el nombre sigue en el título
  const varios = html(w, opc());
  assert.ok([...varios.querySelectorAll('thead tr:first-child th')].some(t => t.textContent.trim() === 'Clan'));
  assert.equal(varios.querySelectorAll('.pdf-t-clan').length, 3);
});

test('la fila de resumen suma Ataques y Barcos y promedia las Medallas por jugador (lo vacío no cuenta)', () => {
  const w = cargar();
  const d = html(w, opc());
  const filas = d.querySelectorAll('tbody tr');
  const r = filas[filas.length - 1];
  assert.ok(r.classList.contains('pdf-t-fila-resumen'));
  assert.equal(d.querySelector('tfoot'), null); // un tfoot se repetiría en cada página impresa
  const et = r.children[0];
  assert.equal(et.textContent, 'Resumen');
  assert.equal(et.getAttribute('colspan'), '5');
  assert.deepEqual([...r.children].slice(1).map(td => td.textContent),
    ['28', '12', '40', '2', '1', '3', '750', '600', '450']);
  assert.match(d.querySelector('.pdf-t-nota').textContent, /Resumen/);
});

test('la fila de resumen abarca solo las columnas visibles y no sale sin jugadores', () => {
  const w = cargar();
  const uno = sinBarcos();
  uno.clanes = [uno.clanes[0]];
  const r = [...html(w, uno).querySelectorAll('tr.pdf-t-fila-resumen')];
  assert.equal(r.length, 1);
  assert.equal(r[0].children[0].getAttribute('colspan'), '4'); // sin Clan
  assert.equal(r[0].children.length, 1 + 3 + 3); // sin Barcos
  const vacio = opc();
  vacio.clanes = [{ nombre: 'Terna', filas: [] }];
  assert.equal(html(w, vacio).querySelector('tr.pdf-t-fila-resumen'), null);
});

test('diario: el resumen suma cada día, también en Medallas', () => {
  const w = cargar();
  const od = Object.assign(opcDiario(), { modo: 'diario' }); // lo que registrarPdfTemporada(…, 'diario') agrega
  const r = [...html(w, od).querySelectorAll('tr.pdf-t-fila-resumen')][0];
  const v = [...r.children].slice(1).map(td => td.textContent);
  assert.equal(v[0], '10'); // Ataques, J: 4 + 0 + 2 + 4
  assert.equal(v[4], '33'); // Ataques, Total: 7 + 0 + 10 + 16
  assert.equal(v.length, 15);
  assert.match(w.__m.htmlPdfTemporada(od), /suma cada columna/);
});

test('la hoja va vertical si no se muestra Barcos y horizontal si se muestra (§PF725)', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opc());
  w.__m.imprimirPdfTemporada('Terna', 'activos'); // Ana tiene barcos: horizontal
  assert.match(w.document.getElementById('pdfTemporadaPagina').textContent, /A4 landscape/);
  w.dispatchEvent(new w.Event('afterprint'));
  w.__m.registrarPdfTemporada(sinBarcos());
  w.__m.imprimirPdfTemporada('Terna', 'activos'); // sin barcos: vertical
  assert.match(w.document.getElementById('pdfTemporadaPagina').textContent, /A4 portrait/);
  w.dispatchEvent(new w.Event('afterprint'));
  w.__m.imprimirPdfTemporada('Terna', 'inactivos'); // Beto: todo cero, también vertical
  assert.match(w.document.getElementById('pdfTemporadaPagina').textContent, /A4 portrait/);
  w.dispatchEvent(new w.Event('afterprint'));
});

test('el contenedor lleva la orientación y el CSS centra el bloque en vertical con un alto mínimo por orientación (§PF726)', () => {
  const w = cargar();
  w.__m.registrarPdfTemporada(opc());
  w.__m.imprimirPdfTemporada('Terna', 'activos');
  assert.equal(w.document.getElementById('pdfTemporadaImpresion').dataset.orientacion, 'landscape');
  w.dispatchEvent(new w.Event('afterprint'));
  w.__m.registrarPdfTemporada(sinBarcos());
  w.__m.imprimirPdfTemporada('Terna', 'activos');
  assert.equal(w.document.getElementById('pdfTemporadaImpresion').dataset.orientacion, 'portrait');
  w.dispatchEvent(new w.Event('afterprint'));
  const css = fs.readFileSync(path.join(raiz, 'assets/styles.css'), 'utf8');
  assert.match(css, /body\.imprimiendo-pdf-temporada #pdfTemporadaImpresion\{display:flex;flex-direction:column;justify-content:center;/);
  assert.match(css, /#pdfTemporadaImpresion\[data-orientacion="portrait"\]\{min-height:280mm;\}/);
  assert.match(css, /#pdfTemporadaImpresion\[data-orientacion="landscape"\]\{min-height:193mm;\}/);
});

test('Total y Prom llevan el color del backend en la letra y las semanas en la celda (§PF727)', () => {
  const w = cargar();
  const o = opc();
  o.clanes = [{ nombre: 'Terna', filas: [{ tag: '#AAA111', nombre: 'Ana', rango: 'Líder', activo: true,
    ataques: { semanas: [16, 12], col: ['a', 'm'], total: 28, colTotal: 'a' },
    barcos: m([2, 1], 3, { colTotal: 'r' }),
    puntaje: { semanas: [1500, 1200], col: ['a', 'r'], prom: 1350, colTotal: 'm' } }] }];
  const d = html(w, o);
  const f = d.querySelector('tbody tr');
  const c = [...f.children].slice(4); // sin la columna Clan
  assert.deepEqual(c.slice(0, 3).map(td => td.className), ['pdf-t-azul', 'pdf-t-parc', 'pdf-t-res pdf-t-letra-azul']);
  assert.equal(c[5].className, 'pdf-t-res pdf-t-letra-cero');
  assert.deepEqual(c.slice(6, 9).map(td => td.className), ['pdf-t-azul', 'pdf-t-cero', 'pdf-t-res pdf-t-letra-parc']);
  assert.ok(![...f.querySelectorAll('td.pdf-t-res')].some(td => /pdf-t-(azul|parc|cero)(\s|$)/.test(td.className)), 'el fondo de las celdas de temporada no se colorea');
  assert.match(d.querySelector('.pdf-t-nota').textContent, /En Total y Prom el color va en la letra/);
  // sin colores del backend no hay clase ni aviso
  assert.doesNotMatch(html(w, opc()).querySelector('.pdf-t-nota').textContent, /va en la letra/);
});
