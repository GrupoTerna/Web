'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadBrowserScriptsWithDom, loadBrowserScript } = require('./load-browser-script');

// NUEVO (28-nov-2026, §PF590): el módulo assets/js/features/promedio-general-guerra.js (cuadritos «Promedio general por día» de «Ingresos
// recientes» en directorio.html) es una COPIA de la lógica de promedio de perfil.html. Esta prueba corre las dos con los mismos
// historiales (aleatorios y con semilla fija, para que sea repetible) y exige el mismo valor, los mismos días contados y la misma fecha de
// inicio en Ataques, Medallas y Barcos. Si alguien cambia las reglas en una sola, esta prueba falla.
// LÍMITE: compara el cálculo, no el dibujo; el perfil se ejecuta con el renderMetricasSemanales() REAL extraído del <script> inline, con DOM simulado.

const html = fs.readFileSync(path.join(__dirname, '..', 'perfil.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const grande = scripts.find(t => t.includes('function perfilLineChartSvg'));
assert.ok(grande, 'no se encontró perfilLineChartSvg en perfil.html');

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
const NOMBRES = ['parseFechaDDMMYYYY', 'fmtFechaLargaDDMMYYYYPerfil', 'semanaLabelCortaPerfil', 'filtrarDiasGuerraPerfil', 'puntosSobreTope',
  'ordenarHistorialPorSemana', 'completarSemanasSinDato', '_periodIndexRegistro', '_historialDiasGuerra', '_valoresDiariosDesdeAcumulado',
  'textoTemporadaSemanaDiaPerfil', 'attrsTemporadaSemanaDiaPerfil', 'perfilLineChartSvg', 'leyendaPuntosGraficaHtml', 'filtrarUltimasTemporadasPerfil', 'barraVistaPerfilHtml', 'repintarGraficasPerfil', 'activarTooltipEjeXPerfil', 'pintarGraficaPerfil', 'etiquetaPuntoPerfil', 'htmlTooltipLineaPerfil', 'htmlTooltipPuntoPerfil', 'renderMetricaSemanal', 'renderMetricasSemanales'];
const CODIGO = NOMBRES.map(n => extraerFuncion(grande, n)).join('\n') +
  "\nconst TOPE_ATAQUES_DIA = 4; const TOPE_ATAQUES_SEMANA_PERFIL = 16; const TOPE_MEDALLAS_DIA = 900; const TOPE_MEDALLAS_SEMANA_PERFIL = 3600; const TOPE_BARCOS_SEMANA_PERFIL = 16; const PERFIL_VISTA = { ultimas6: true, zoom: 1 }; const PERFIL_ZOOMS = [1, 1.5, 2, 3, 4, 6]; const PERFIL_TEMPORADAS_VISTA = 6; const PERFIL_GRAFICAS_PINTADAS = new Map(); const COLOR_SERIE_PERFIL = '#a239ff'; const COLOR_SERIE_ACUMULADO_PERFIL = '#3ddc97'; const COLOR_SERIE_PROMEDIO_PERFIL = '#00d4ff'; let perfilGraficaCtx = { nombre: 'X', tag: '#X', clan: 'Terna' };" +
  '\nwindow.__t = { renderMetricasSemanales };';
const HTML_TRES = ['mAtaquesChart', 'mPuntajeChart', 'mBarcosChart'].map(id => `<section id="${id}Card"><div id="${id}"></div></section>`).join('');
const perfil = loadBrowserScriptsWithDom(['assets/js/util.js', 'assets/js/features/timeline-svg.js'], HTML_TRES);
perfil.eval(CODIGO);
const modulo = loadBrowserScript('assets/js/features/promedio-general-guerra.js');

// Lo que muestra perfil.html: valor (punto del promedio) y, de la nota del pie, días contados y fecha de inicio.
function promediosDelPerfil(historial){
  perfil.__t.renderMetricasSemanales({ historialRanking: historial });
  const out = {};
  for (const [id, campo] of [['mAtaquesChart', 'ataques'], ['mPuntajeChart', 'puntaje'], ['mBarcosChart', 'barcos']]) {
    const wrap = perfil.document.getElementById(id);
    const pts = [...wrap.querySelectorAll('.ing-serie-pt')].filter(c => c.dataset.serie === 'prom');
    const m = wrap.textContent.match(/Promedio general: .*? por día \((\d+) (?:día|días) con dato desde el (\d{2}\/\d{2}\/\d{4})\)/);
    out[campo] = pts.length && m ? { valor: Number(pts[0].dataset.valor), n: Number(m[1]), desde: m[2] } : { valor: null, n: 0, desde: '' };
  }
  return out;
}
function promediosDelModulo(historial){
  const r = modulo.promedioGeneralGuerraCalcular(historial);
  const out = {};
  for (const campo of ['ataques', 'puntaje', 'barcos']) out[campo] = { valor: r[campo].valor, n: r[campo].n, desde: r[campo].desde };
  return out;
}

// Generador con semilla (mulberry32).
function prng(semilla){ let a = semilla >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const fmt = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();

// 01/10/2026 es jueves. Cada semana: jueves a domingo con contadores ACUMULADOS (se reinician el jueves), a veces con el cierre del lunes.
function historialAleatorio(rnd){
  const semanas = 1 + Math.floor(rnd() * 8);
  const h = [];
  if (rnd() < 0.25) h.push({ semana: '27/09/2026', periodIndex: rnd() < 0.5 ? 2 : undefined, ataques: 8 + Math.floor(rnd() * 9), puntaje: 1500 + Math.floor(rnd() * 3000), barcos: 2 + Math.floor(rnd() * 8) }); // época vieja: un acumulado semanal «diario»
  for (let w = 0; w < semanas; w++) {
    let at = 0, pu = 0, ba = 0;
    for (let k = 0; k < 4; k++) {
      if (rnd() < 0.12) continue; // día sin registro
      const dAt = rnd() < 0.08 ? 5 + Math.floor(rnd() * 3) : Math.floor(rnd() * 5); // a veces un exceso sobre 4
      const BORDE = [899, 900, 901, 925, 950, 1000]; // justo en el borde del tope diario de 900
      const dPu = rnd() < 0.12 ? BORDE[Math.floor(rnd() * BORDE.length)] : Math.floor(rnd() * 5) * 225;
      let dBa = Math.min(dAt, Math.floor(rnd() * 5));
      if (rnd() < 0.07) dBa = dAt + 1 + Math.floor(rnd() * 2); // barcos de más
      at += dAt; ba += dBa;
      pu += (dAt > 0 && rnd() < 0.1) ? 0 : dPu; // medallas sin acreditar
      const fecha = new Date(2026, 9, 1 + 7 * w + k);
      const reg = { semana: fmt(fecha), ataques: at, puntaje: pu, barcos: ba };
      if (rnd() < 0.7) reg.periodIndex = 30 + 7 * w + 3 + k - 3; // mismo desfase siempre; el valor exacto solo fija el día
      h.push(reg);
      if (k === 3 && rnd() < 0.4) h.push(Object.assign({}, reg, { semana: fmt(new Date(2026, 9, 1 + 7 * w + 4)), periodIndex: reg.periodIndex != null ? reg.periodIndex + 1 : undefined })); // cierre del lunes
    }
  }
  return h;
}

test('paridad: el módulo y perfil.html dan el mismo promedio general en 400 historiales aleatorios', () => {
  const rnd = prng(20261128);
  let conPromedio = 0, sinPromedio = 0;
  for (let i = 0; i < 400; i++) {
    const hist = historialAleatorio(rnd);
    const esperado = promediosDelPerfil(JSON.parse(JSON.stringify(hist)));
    const obtenido = promediosDelModulo(JSON.parse(JSON.stringify(hist)));
    assert.deepEqual(obtenido, esperado, `caso ${i}: ${JSON.stringify(hist)}`);
    if (esperado.ataques.n > 0) conPromedio++; else sinPromedio++;
  }
  // que la muestra de verdad ejercite las dos salidas (con y sin promedio)
  assert.ok(conPromedio >= 60 && sinPromedio >= 20, `muestra poco variada: con ${conPromedio}, sin ${sinPromedio}`);
});

test('paridad: casos de referencia de §PF574 (dos semanas limpias, época vieja, exceso solo en barcos)', () => {
  const r = (semana, periodIndex, ataques, puntaje, barcos) => ({ semana, periodIndex, ataques, puntaje, barcos });
  const SEM1 = [r('01/10/2026', 3, 4, 800, 2), r('02/10/2026', 4, 8, 1700, 5), r('03/10/2026', 5, 10, 2600, 7), r('04/10/2026', 6, 13, 3500, 10)];
  const SEM2 = [r('08/10/2026', 10, 4, 900, 4), r('09/10/2026', 11, 8, 1800, 8), r('10/10/2026', 12, 12, 2700, 12), r('11/10/2026', 13, 16, 3600, 16)];
  const casos = [SEM1.concat(SEM2), [r('27/09/2026', 2, 14, 3000, 6)].concat(SEM1, SEM2), [r('27/09/2026', 2, 14, 3000, 6)], [], SEM1.slice(0, 1)];
  for (const c of casos) assert.deepEqual(promediosDelModulo(c), promediosDelPerfil(c.map(x => Object.assign({}, x))));
  assert.equal(promediosDelModulo(SEM1.concat(SEM2)).ataques.valor, 3.63);
});
