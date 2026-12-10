'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// §PF732 (10-dic-2026): un jugador se ubica por Tag o por id, nunca por nombre; dos jugadores distintos pueden llamarse igual. En sorteo.html la ruleta
// descartaba, reactivaba y excluía participantes comparando nombres. Se extraen del archivo real las funciones y se ejecutan con dos «Juan» distintos.

const html = fs.readFileSync(path.join(__dirname, '..', 'sorteo.html'), 'utf8');

function cuerpo(inicio, fin) {
  const i = html.indexOf(inicio);
  assert.ok(i > 0, 'no se encontró ' + inicio);
  const j = html.indexOf(fin, i + inicio.length);
  assert.ok(j > i, 'no se encontró el final de ' + inicio);
  return html.slice(i, j);
}

const manuales = (participants, winners) =>
  new Function('participants', 'winners', cuerpo('  function participantesManualesParaGuardar(ganador){', '// guarda/actualiza la resolución de UN ganador') +
    '\nreturn participantesManualesParaGuardar;')(participants, winners || []);

test('un participante con Tag no se excluye por llamarse igual que un ganador de otro Tag', () => {
  const f = manuales([
    { name: 'Juan', weight: 1, manual: true, tag: '#BBB' },
    { name: 'Pedro', weight: 1, manual: true, tag: '#PPP' }
  ]);
  const lista = f({ pickedName: 'Juan', editedName: 'Juan', tag: '#AAA' });
  assert.deepEqual(lista.map(p => p.tag), ['#BBB', '#PPP']);
});

test('el participante con el mismo Tag del ganador sí se excluye, aunque haya editado el nombre', () => {
  const f = manuales([{ name: 'Juan', weight: 1, manual: true, tag: '#aaa' }]);
  assert.deepEqual(f({ pickedName: 'Juan', editedName: 'Juan Carlos', tag: '#AAA' }), []);
});

test('sin Tag el nombre sigue decidiendo (no hay otro dato para identificar al «de fuera»)', () => {
  const f = manuales([{ name: 'Juan', weight: 1, manual: true }, { name: 'Eli', weight: 1, manual: true }]);
  assert.deepEqual(f({ pickedName: 'juan', editedName: 'Juan', tag: null }).map(p => p.nombre), ['Eli']);
});

function quitarGanador(participants, winners, id) {
  const llamadas = [];
  const src = cuerpo('  function removeWinner(id){', '\n  }\n') + '\n  }\n'; // hasta el cierre de la función (sangría de 2 espacios)
  new Function('participants', 'winners', 'renderWinners', 'renderParticipants', 'renderWheel',
    src + '\nremoveWinner(' + JSON.stringify(id) + ');')(participants, winners, () => llamadas.push('w'), () => llamadas.push('p'), () => llamadas.push('r'));
  return llamadas;
}

test('quitar un ganador reactiva al participante por id, no al primero con el mismo nombre', () => {
  const participants = [
    { id: 'p1', name: 'Juan', tag: '#AAA', active: true },
    { id: 'p2', name: 'Juan', tag: '#BBB', active: false }
  ];
  const winners = [{ id: 'w1', pickedName: 'Juan', participantId: 'p2', discarded: true }];
  quitarGanador(participants, winners, 'w1');
  assert.equal(participants[0].active, true); // no se tocó
  assert.equal(participants[1].active, true); // el ganador descartado vuelve a la ruleta
});

test('un ganador sin id solo se reactiva por nombre si el nombre es único', () => {
  const dos = [{ id: 'p1', name: 'Juan', active: false }, { id: 'p2', name: 'Juan', active: false }];
  quitarGanador(dos, [{ id: 'w1', pickedName: 'Juan', discarded: true }], 'w1');
  assert.deepEqual(dos.map(p => p.active), [false, false]); // ambiguo: no se adivina

  const uno = [{ id: 'p1', name: 'Ana', active: false }];
  quitarGanador(uno, [{ id: 'w1', pickedName: 'Ana', discarded: true }], 'w1');
  assert.equal(uno[0].active, true);
});

test('la ruleta ya no busca al participante por nombre al descartar al ganador o un intento', () => {
  assert.doesNotMatch(html, /participants\.find\(function\(x\)\{ return x\.name === /);
  assert.match(html, /slice\.participant\.active = false;/);
  assert.match(html, /var trialP = slice\.participant;/);
  assert.match(html, /participantId: slice\.participant\.id,/);
});
