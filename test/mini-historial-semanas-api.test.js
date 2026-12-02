'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadBrowserScriptsWithDom } = require('./load-browser-script');

// NUEVO (2-dic-2026, pedido de la usuaria, §PF611): el modal 📈 muestra, además de los días del backup, las semanas anteriores que solo existen en
// RoyaleAPI como total semanal. Cada una cuenta como 4 días de guerra y lleva la insignia «RoyaleAPI · semana», para no confundirla con una fila diaria.
// Caso real: MichoCriss tiene 19 días diarios (temporada 34) y 43 semanas más solo en RoyaleAPI.
// LÍMITE: prueba el armado del DOM con jsdom; no prueba el CSS ni el backend (_semanasRoyaleApiDeJugadorSeguro_ corre solo en Apps Script).

const cargar = () => loadBrowserScriptsWithDom(['assets/js/util.js', 'assets/js/features/mini-historial.js'], '<div id="cont"></div>');

const dia = (fecha, ataques, fame = 0, barcos = 0, temporada = 34, semana = 5) => ({ fecha, ataques, fame, barcos, temporada, semana });
// Semana 5 de la T34 con detalle diario (jueves a domingo) y dos semanas viejas solo de RoyaleAPI (una completa y una a medias).
const DIARIOS = [dia('2026-07-02', 4, 600), dia('2026-07-03', 4, 1400), dia('2026-07-04', 2, 1800), dia('2026-07-05', 0, 1800)];
const SA = [
  { temporada: 22, semana: 3, fecha: '2026-03-15', clan: 'Grupo乂Terna™', ataques: 16, fame: 2800, barcos: 2 },
  { temporada: 23, semana: 1, fecha: '2026-03-29', clan: 'Mini Ternas', ataques: 9, fame: 1500, barcos: 0 },
];

test('histSemanasApi() descarta lo inválido y marca cada semana con fuenteApi', () => {
  const w = cargar();
  const lista = w.histSemanasApi([...SA, null, { temporada: 0, semana: 1, fecha: '2026-01-01' }, { temporada: 5, semana: 2 }, { temporada: 5, semana: 2, fecha: '2026-02-01', ataques: 'x' }]);
  assert.equal(lista.length, 3, 'la nula, la sin temporada y la sin fecha se descartan');
  assert.ok(lista.every(r => r.fuenteApi === true));
  assert.equal(lista[2].ataques, 0, 'un ataque no numérico queda en 0');
  assert.deepEqual(Array.from(w.histSemanasApi(undefined)), []);
});

test('histStats() cuenta 4 días de guerra por semana de RoyaleAPI y sus 4 días con 0 solo si la semana entera fue 0', () => {
  const w = cargar();
  const diarios = w.histSoloGuerra(DIARIOS);
  const st = w.histStats(w.histConSemanasApi(diarios, SA));
  assert.equal(st.n, 4 + 2 * 4, 'cuatro días diarios + dos semanas de 4 días');
  assert.equal(st.semApi, 2);
  assert.equal(st.diasApi, 8);
  assert.equal(st.atq, 4 + 4 + 2 + 0 + 16 + 9);
  assert.equal(st.ceros, 1, 'solo el domingo diario con 0: ninguna semana de RoyaleAPI fue 0');
  const conCero = w.histStats(w.histSemanasApi([{ temporada: 9, semana: 1, fecha: '2026-01-04', ataques: 0, fame: 0, barcos: 0 }]));
  assert.equal(conCero.ceros, 4, 'una semana entera sin ataques son 4 días con 0');
});

test('el color de una semana de RoyaleAPI se juzga sobre 16 ataques (verde con 16, amarillo con menos, rojo con 0)', () => {
  const w = cargar();
  const [llena, media] = w.histSemanasApi(SA);
  assert.equal(w.histClaseColorAtaques(llena), 'hist-a4');
  assert.equal(w.histClaseColorAtaques(media), 'hist-a13', '9 de 16 no es verde aunque supere los 4 de un día');
  assert.equal(w.histClaseColorAtaques(w.histSemanasApi([{ temporada: 9, semana: 1, fecha: '2026-01-04', ataques: 0 }])[0]), 'hist-cero');
});

test('la tabla muestra la insignia, la letra J–D y el resumen dice cuántos días vienen de RoyaleAPI; las pastillas Completos/Incompletos las dejan fuera', () => {
  const w = cargar();
  const el = w.document.getElementById('cont');
  const regs = w.histConSemanasApi(w.histSoloGuerra(DIARIOS), SA);
  assert.equal(w.histPintarEn(el, regs, 28), true);
  const filasApi = el.querySelectorAll('tr.hist-api-fila');
  assert.equal(filasApi.length, 2);
  assert.equal(el.querySelectorAll('.hist-api').length, 2);
  assert.match(filasApi[0].textContent, /RoyaleAPI · semana/);
  assert.match(filasApi[0].querySelector('.hist-c-dia').textContent, /J–D/);
  assert.match(el.querySelector('.hist-resumen').textContent, /12\s*días de guerra/);
  assert.match(el.querySelector('.hist-api-resumen').textContent, /8 de esos días vienen de 2 semanas de RoyaleAPI/);
  assert.match(el.textContent, /RoyaleAPI · semana.*cada una cuenta como 4 días de guerra/s);
  // Pastillas: «Todos» cuenta filas; con «Incompletos» solo quedan filas diarias.
  assert.match(el.querySelector('[data-hist-filtro="todos"]').textContent, /Todos \(6\)/);
  el.querySelector('[data-hist-filtro="incompletos"]').click();
  assert.equal(el.querySelectorAll('tr.hist-api-fila').length, 0, 'con «Incompletos» no hay semanas de RoyaleAPI');
  el.querySelector('[data-hist-filtro="completos"]').click();
  assert.equal(el.querySelectorAll('tr.hist-api-fila').length, 0, 'con «Completos» tampoco: no se sabe qué día de la semana falló');
  assert.ok(el.querySelector('.hist-api-resumen'), 'el resumen sigue diciendo cuánto viene de RoyaleAPI');
});

test('sin semanas de RoyaleAPI todo queda igual: sin insignia, sin nota ni línea de resumen', () => {
  const w = cargar();
  const el = w.document.getElementById('cont');
  w.histPintarEn(el, w.histConSemanasApi(w.histSoloGuerra(DIARIOS), []), 28);
  assert.equal(el.querySelectorAll('.hist-api, .hist-api-fila, .hist-api-resumen').length, 0);
  assert.match(el.querySelector('.hist-resumen').textContent, /4\s*días de guerra/);
  assert.ok(!/RoyaleAPI · semana/.test(el.textContent));
});

test('abrir el modal pide el historial y pinta las semanas de `sa`; volver desde «Comparar» las conserva', async () => {
  const w = cargar();
  w.eval('window.apiGet = function(){ return Promise.resolve(window._resp); };');
  w._resp = { a: DIARIOS, sa: SA };
  await w.histAbrir('#ABC', 'Micho');
  await new Promise(r => setTimeout(r, 20));
  assert.equal(w.document.querySelectorAll('#histCuerpo tr.hist-api-fila').length, 2);
  // Repintado sin respuesta nueva (lo que hace el selector al volver a «— elegir jugador —»).
  w.histPintar(w.histRegsA);
  assert.equal(w.document.querySelectorAll('#histCuerpo tr.hist-api-fila').length, 2, 'las semanas del jugador abierto se conservan');
  // Una respuesta vieja del backend, sin `sa`, sigue funcionando.
  w._resp = { a: DIARIOS };
  await w.histAbrir('#DEF', 'Otro');
  await new Promise(r => setTimeout(r, 20));
  assert.equal(w.document.querySelectorAll('#histCuerpo tr.hist-api-fila').length, 0);
});
