'use strict';
// §PF610 (2-dic-2026, pedido de la usuaria): el promedio general de «Ingresos recientes» suma las semanas de RoyaleAPI (historialSemanal).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'assets/js/features/promedio-general-guerra.js'), 'utf8') + ';this.calc = promedioGeneralGuerraCalcular;', ctx);
const calc = ctx.calc;
const HOY = new Date(2026, 11, 2).getTime(); // 02/12/2026
const sem = (fecha, a, p, b) => ({ semana: fecha, ataques: a, puntaje: p, barcos: b });

test('ingreso nuevo sin días propios: cada semana de RoyaleAPI cuenta 4 días (16 ataques = 4 por día)', () => {
  const r = calc([], [sem('29/11/2026', 16, 3000, 4), sem('22/11/2026', 8, 1000, 0)], HOY);
  assert.equal(r.ataques.valor, 3); // (16 + 8) / 8
  assert.equal(r.ataques.n, 8);
  assert.equal(r.ataques.semanas, 2);
  assert.equal(r.puntaje.valor, 500); // 4000 / 8
  assert.equal(r.barcos.valor, 0.5); // 4 / 8
  assert.equal(r.ataques.desde, '19/11/2026'); // jueves de la semana más antigua
});

test('sin semanal el resultado es el de siempre y semanas = 0', () => {
  const r = calc([], undefined, HOY);
  assert.equal(r.ataques.valor, null);
  assert.equal(r.ataques.n, 0);
  assert.equal(r.ataques.semanas, 0);
});

test('una semana con días propios no se cuenta dos veces', () => {
  const dias = [
    { semana: '26/11/2026', periodIndex: 4, ataques: 4, puntaje: 800, barcos: 0 },
    { semana: '27/11/2026', periodIndex: 5, ataques: 8, puntaje: 1600, barcos: 0 }
  ];
  const sola = calc(dias, [], HOY);
  const con = calc(dias, [sem('29/11/2026', 16, 3200, 0)], HOY);
  assert.equal(con.ataques.valor, sola.ataques.valor);
  assert.equal(con.ataques.semanas, 0);
});

test('días propios y semanas de RoyaleAPI se pesan por días', () => {
  const dias = [
    { semana: '26/11/2026', periodIndex: 4, ataques: 4, puntaje: 800, barcos: 0 },
    { semana: '27/11/2026', periodIndex: 5, ataques: 8, puntaje: 1600, barcos: 0 }
  ];
  const r = calc(dias, [sem('22/11/2026', 12, 2400, 0)], HOY);
  assert.equal(r.ataques.n, 6); // 2 días + 1 semana
  assert.equal(r.ataques.valor, 3.33); // (4 + 4 + 12) / 6
  assert.equal(r.ataques.semanas, 1);
});

test('se descartan: semana sobre un tope, barcos mayores que ataques, semana en curso y fecha que no es domingo', () => {
  const r = calc([], [
    sem('22/11/2026', 20, 1000, 0), // ataques sobre 16
    sem('15/11/2026', 8, 5000, 0), // medallas sobre 3 600
    sem('08/11/2026', 4, 400, 6), // barcos > ataques
    sem('06/12/2026', 16, 3000, 0), // semana que aún no termina
    sem('04/11/2026', 16, 3000, 0), // miércoles
    sem('01/11/2026', 16, 3200, 4) // la única válida
  ], HOY);
  assert.equal(r.ataques.semanas, 1);
  assert.equal(r.ataques.valor, 4);
  assert.equal(r.puntaje.valor, 800);
});

test('ataques 0 con medallas > 0 es sin dato de ataques, pero las medallas sí cuentan; el lunes cierra el domingo', () => {
  const r = calc([], [sem('02/11/2026', 0, 2000, 0)], HOY);
  assert.equal(r.ataques.valor, null);
  assert.equal(r.puntaje.valor, 500);
  assert.equal(r.puntaje.desde, '29/10/2026');
});

test('una semana sin ataques ni medallas es un 0 real', () => {
  const r = calc([], [sem('01/11/2026', 0, 0, 0), sem('08/11/2026', 16, 0, 0)], HOY);
  assert.equal(r.ataques.valor, 2);
  assert.equal(r.puntaje.valor, 0);
});
