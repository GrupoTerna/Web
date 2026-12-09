'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// CORREGIDO (28-nov-2026, §PF590; antes §PF566): los tres cuadritos de promedio de las tarjetas de «Ingresos recientes» NO son el
// promedio de la semana en curso. Son el PROMEDIO GENERAL POR DÍA de todos los registros diarios de Guerra del jugador
// (historialGuerra, que manda webIngresosRecientes), con la lógica de las gráficas grandes de perfil.html: solo las semanas posteriores
// al corte por topes y sin los días sin dato. Solo las minigráficas de perfil.html usan el promedio de la semana.
// Se extraen nuevoCardHtml() e ingresoStatHtml() del <script> inline REAL, con el módulo real assets/js/features/promedio-general-guerra.js
// y el resto de ayudantes simulados. La paridad con perfil.html está en promedio-general-guerra-paridad.test.js.
// LÍMITE: texto de la tarjeta; no mide el dibujo ni prueba el backend.

const html = fs.readFileSync(path.join(__dirname, '..', 'directorio.html'), 'utf8');
const modulo = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'features', 'promedio-general-guerra.js'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const grande = scripts.find(t => t.includes('function nuevoCardHtml'));
assert.ok(grande, 'no se encontró nuevoCardHtml en directorio.html');

function extraerFuncion(src, nombre){
  const ini = src.indexOf(`function ${nombre}(`);
  assert.ok(ini >= 0, `no se encontró function ${nombre}`);
  let i = src.indexOf('{', src.indexOf(')', ini));
  let nivel = 0;
  for (; i < src.length; i++){
    if (src[i] === '{') nivel++;
    else if (src[i] === '}'){ nivel--; if (nivel === 0) return src.slice(ini, i + 1); }
  }
  throw new Error(`llaves sin cerrar en ${nombre}`);
}

function crear(congelada, conModulo = true){
  const codigo = `
    let ingresosOcultarAdmins = false, ingresosOcultarConWsp = false, ingresosOcultarSinPendientes = false, ingresosFiltros = { barcos: false, sinBarcos: false, inactivo: false, alerta: false };
    const ingresosClanesOcultos = new Set(), claveClanMiembro = () => 'clan';
    const sinPendientesIngreso = () => false;
    const ocultoPorFiltrosIngreso = () => false;
    const tieneWspIngreso = () => false, botonHistJugador = () => '';
    let ingresosGuerraCongelada = ${congelada ? 'true' : 'false'};
    const esc = v => String(v == null ? '' : v);
    const fmtNum = v => String(v);
    const urlValida = () => false;
    const enlaceJugador = n => esc(n);
    const ICONO_ROYALEAPI = '', ICONO_CWSTATS = '';
    const fmtFechaVigenciaCorta = v => esc(v);
    const claveIngreso = n => (n && n.tag) || '';
    const primeraLetraFiltro = () => 'A';
    const ingresoIncluido = () => true;
    const esCuentaAdminIngreso = () => false;
    const ingBadgeRivalHtml = () => '', ingBadgeReingresoHtml = () => '';
    ${conModulo ? modulo : ''}
    ${extraerFuncion(grande, 'ingresoStatHtml')}
    ${extraerFuncion(grande, 'fechaIngresoTexto')}
    ${extraerFuncion(grande, 'desgloseDiasHtml')}
    ${extraerFuncion(grande, 'nuevoCardHtml')}
    return nuevoCardHtml;`;
  return new Function(codigo)();
}

const DIAS = ['Jueves', 'Viernes', 'Sábado', 'Domingo'];
// 01/10/2026 es jueves. Contadores ACUMULADOS de cada semana, como los manda el backend (historialRanking / historialGuerra).
const reg = (fecha, periodIndex, ataques, puntaje, barcos) => ({ semana: fecha, periodIndex, ataques, puntaje, barcos });
// Semana 1 (01-04/10): ataques por día 4, 4, 2, 3; medallas 800, 900, 900, 900; barcos 2, 3, 2, 3.
const SEM1 = [reg('01/10/2026', 3, 4, 800, 2), reg('02/10/2026', 4, 8, 1700, 5), reg('03/10/2026', 5, 10, 2600, 7), reg('04/10/2026', 6, 13, 3500, 10)];
// Semana 2 (08-11/10): 4 ataques, 900 medallas y 4 barcos cada día.
const SEM2 = [reg('08/10/2026', 10, 4, 900, 4), reg('09/10/2026', 11, 8, 1800, 8), reg('10/10/2026', 12, 12, 2700, 12), reg('11/10/2026', 13, 16, 3600, 16)];
const ingreso = (historialGuerra, extra) => Object.assign({
  tag: '#A1', nombre: 'Ana', clan: 'Terna', fechaIngreso: '16/10/2026',
  guerraSemana: { ataques: 12, puntaje: 3400, barcos: 5 },
  // la semana en curso trae otros valores: NO deben influir en el promedio
  guerraSemanaDias: { dias: DIAS, ataques: [0, 0, 0, 0], puntaje: [0, 0, 0, 0], barcos: [0, 0, 0, 0] },
  historialGuerra
}, extra || {});
// Valor y título de un cuadrito del bloque «Promedio general por día».
// Desde su título hasta el siguiente subtítulo («Semana actual»), porque el bloque va ANTES de la semana (29-nov-2026).
const bloque = h => { const i = h.indexOf('Promedio general por día'); if (i < 0) return ''; const f = h.indexOf('nc-subtitulo', i); return f < 0 ? h.slice(i) : h.slice(i, f); };
const cuadrito = (h, etiqueta) => {
  const m = bloque(h).match(new RegExp(`<div class="nc-stat"(?: title="([^"]*)")?><b>([^<]*)</b><span>${etiqueta}</span></div>`));
  return m ? { titulo: m[1] || '', valor: m[2] } : null;
};

test('los tres cuadritos son el promedio general de todos los registros, no el de la semana en curso', () => {
  const h = crear(false)(ingreso(SEM1.concat(SEM2)));
  // ataques por día: 4,4,2,3,4,4,4,4 = 29 / 8; medallas: 800,900,900,900,900,900,900,900 = 7100 / 8; barcos: 2,3,2,3,4,4,4,4 = 26 / 8
  assert.equal(cuadrito(h, '⚔️ Ataques').valor, '3.63');
  assert.equal(cuadrito(h, '⭐ Medallas').valor, '887.5');
  assert.equal(cuadrito(h, '🚢 Barcos').valor, '3.25');
  assert.ok(!h.includes('Ataques promedio'), 'ya no hay cuadritos «… promedio» dentro de la semana actual');
});

test('el promedio va en su propio bloque «Promedio general por día», antes de la semana y de su desglose', () => {
  const h = crear(false)(ingreso(SEM1.concat(SEM2)));
  const iSemana = h.indexOf('Semana actual'), iDesglose = h.indexOf('nc-desglose'), iProm = h.indexOf('Promedio general por día');
  assert.ok(iProm >= 0 && iSemana > iProm && iDesglose > iSemana, 'orden: promedio general, semana, desglose');
  const semana = h.slice(iSemana, iDesglose);
  assert.equal((semana.match(/class="nc-stat /g) || []).length, 3, 'la cuadrícula de la semana tiene solo Ataques, Medallas y Barcos');
  assert.equal((bloque(h).match(/class="nc-stat"/g) || []).length, 3);
});

test('el título de cada cuadrito dice cuántos días cuenta y desde cuándo', () => {
  const h = crear(false)(ingreso(SEM1.concat(SEM2)));
  assert.equal(cuadrito(h, '⚔️ Ataques').titulo, '8 días con dato, desde el 01/10/2026');
  const uno = crear(false)(ingreso([reg('01/10/2026', 3, 4, 800, 2)]));
  assert.equal(cuadrito(uno, '⚔️ Ataques').titulo, '1 día con dato, desde el 01/10/2026');
});

test('los registros de antes del último exceso quedan fuera del promedio, en las tres métricas', () => {
  // un registro semanal de la época vieja (domingo 27/09 con 14 ataques «diarios», 3000 medallas, 6 barcos) pasa los topes
  const vieja = [reg('27/09/2026', 2, 14, 3000, 6)];
  const h = crear(false)(ingreso(vieja.concat(SEM1, SEM2)));
  assert.equal(cuadrito(h, '⚔️ Ataques').valor, '3.63', 'igual que sin la época vieja: la semana vieja y las anteriores no cuentan');
  assert.equal(cuadrito(h, '⭐ Medallas').valor, '887.5');
  // un exceso SOLO en barcos de la semana 1 (3 barcos con solo 2 ataques ese día) saca esa semana también de ataques y medallas: el corte es común
  const exceso = SEM1.map(r => Object.assign({}, r));
  exceso[2] = reg('03/10/2026', 5, 10, 2600, 8); // el barco del día pasa de 2 a 3 sobre los 2 ataques de ese día
  const h2 = crear(false)(ingreso(exceso.concat(SEM2)));
  assert.equal(cuadrito(h2, '⚔️ Ataques').valor, '4', 'solo cuenta la semana 2 (sin el corte común saldrían 3.63)');
  assert.equal(cuadrito(h2, '⭐ Medallas').valor, '900');
  assert.equal(cuadrito(h2, '🚢 Barcos').valor, '4');
});

test('sin historial, historial vacío o antiguo (sin historialGuerra): «—», nunca 0 ni NaN', () => {
  for (const hist of [undefined, null, [], 'x']) {
    const h = crear(false)(ingreso(hist));
    for (const et of ['⚔️ Ataques', '⭐ Medallas', '🚢 Barcos']) assert.deepEqual(cuadrito(h, et), { titulo: '', valor: '—' }, et);
    assert.ok(!h.includes('NaN'));
  }
  // sin el módulo cargado (por ejemplo, una copia vieja de la página) tampoco se rompe
  const sin = crear(false, false)(ingreso(SEM1));
  assert.equal(cuadrito(sin, '⚔️ Ataques').valor, '—');
});

test('si el exceso está en la última semana no queda ningún día: «—»', () => {
  const h = crear(false)(ingreso([reg('27/09/2026', 2, 14, 3000, 6)]));
  assert.equal(cuadrito(h, '⚔️ Ataques').valor, '—');
});

test('en guerra congelada el promedio general es el mismo (no depende de la semana mostrada)', () => {
  const h = crear(true)(ingreso(SEM1.concat(SEM2)));
  assert.ok(h.includes('Última guerra (hasta el domingo)'));
  assert.equal(cuadrito(h, '⚔️ Ataques').valor, '3.63');
});

test('la regla CSS de la etiqueta en dos líneas ya no existe y la de la semana sigue en una línea', () => {
  assert.ok(!/nc-stat-prom/.test(html), 'quedó algún resto de nc-stat-prom');
  const base = html.match(/\.nuevo-card \.nc-stat-semana span\{([^}]*)\}/);
  assert.match(base[1], /white-space:\s*nowrap/);
});
