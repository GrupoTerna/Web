/* promedio-general-guerra.js — promedio general por día de Ataques, Medallas y Barcos de UN jugador, con la MISMA lógica de las
 * gráficas grandes de perfil.html (renderMetricaSemanal / renderMetricasSemanales). [→ Contexto_Base_Web.md §PF590]
 *
 * Lo usa directorio.html (cuadritos «Promedio general» de «Ingresos recientes»), que recibe de webIngresosRecientes el historial
 * diario de cada ingreso en `historialGuerra`: la lista { semana: 'dd/MM/yyyy', periodIndex, ataques, puntaje, barcos } con los
 * contadores ACUMULADOS de la semana de guerra en cada foto diaria, el mismo formato de `historialRanking` de webPerfil.
 *
 * Reglas (aclaración de la usuaria del 24-nov-2026, §PF574, y corrección del 27-nov-2026, §PF574 punto 9):
 *  - El valor de cada día sale de restar el acumulado anterior (el jueves arranca la semana; si el contador baja, se toma tal cual).
 *  - Un día cuyas medallas quedaron sin acreditar (0 medallas con ataques ese día) no cuenta: es «sin dato», no un 0 real.
 *  - Solo cuentan las semanas POSTERIORES a la última que tiene algún valor sobre un tope: ataques 4 al día o 16 a la semana,
 *    medallas 900 o 3 600, barcos 4 o 16, o barcos de un día por encima de los ataques de ese día. Se descarta la semana
 *    completa (jueves a domingo) y el corte es COMÚN a las tres métricas.
 *  - Promedio a 2 decimales sobre los días que cuentan. Sin ningún día que cuente: valor null.
 *
 * 2-dic-2026 (§PF610, pedido de la usuaria): el segundo parámetro opcional `semanal` suma las semanas de RoyaleAPI (historialSemanal) a los días propios; ver _pggSemanasRoyale().
 *
 * Es una copia de la lógica de perfil.html (que sigue teniendo la suya para dibujar); test/promedio-general-guerra-paridad.test.js
 * corre las dos con los mismos datos y exige el mismo resultado. Si cambia una, hay que cambiar la otra.
 * Sin DOM ni dependencias. Funciones de nivel superior con prefijo _pgg para no chocar con las de perfil.html.
 */

const PGG_METRICAS = [
  { campo: 'ataques', topeDia: 4, topeSemana: 16, vsAtaques: false },
  { campo: 'puntaje', topeDia: 900, topeSemana: 3600, vsAtaques: false },
  { campo: 'barcos', topeDia: 4, topeSemana: 16, vsAtaques: true } // barcos: el tope diario 4 solo vale para descartar; además nunca superan a los ataques del día
];

function _pggParseFecha(s){
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T]\d{1,2}:\d{2}(?::\d{2})?)?$/.exec(String(s || '').trim());
  if (!m) return NaN;
  const [, d, mo, y] = m;
  return new Date(Number(y), Number(mo) - 1, Number(d)).getTime();
}

function _pggFmtFecha(t){
  const d = new Date(t);
  return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
}

function _pggPeriodIndex(h){
  const v = h ? (h.periodIndex != null ? h.periodIndex : h.PeriodIndex) : null;
  const n = Number(v);
  return (v == null || v === '' || !isFinite(n)) ? null : n;
}

function _pggOrdenar(historial){
  return historial.slice().sort((a, b) => {
    const fa = _pggParseFecha(a.semana), fb = _pggParseFecha(b.semana);
    if (!isNaN(fa) && !isNaN(fb)) return fa - fb;
    if (isNaN(fa) && isNaN(fb)) return 0;
    return isNaN(fa) ? 1 : -1;
  });
}

/** Un registro por día de guerra (jueves a domingo; el lunes es el cierre del domingo), con el periodIndex mandando sobre la fecha. */
function _pggHistorialDias(historial){
  const CONTADORES = ['ataques', 'puntaje', 'barcos'];
  const diaAnterior = t => { const d = new Date(t); d.setDate(d.getDate() - 1); return d.getTime(); };
  const porDia = new Map(), sinFecha = [];
  _pggOrdenar(historial || []).forEach(h => {
    let t = _pggParseFecha(h.semana);
    if (isNaN(t)){ sinFecha.push(h); return; }
    let dia = new Date(t).getDay();
    const pi = _pggPeriodIndex(h);
    if (pi != null){
      const diaPI = (((pi % 7) + 7) % 7 + 1) % 7;
      if (dia !== diaPI && dia === (diaPI + 1) % 7) t = diaAnterior(t);
      dia = diaPI;
    }
    if (dia === 1){
      const dom = diaAnterior(t);
      const prev = porDia.get(dom);
      if (prev){
        const mezcla = Object.assign({}, prev);
        CONTADORES.forEach(c => {
          const a = Number(prev[c]), b = Number(h[c]);
          if (h[c] != null && isFinite(b) && (!isFinite(a) || b >= a)) mezcla[c] = h[c];
        });
        porDia.set(dom, mezcla);
      } else {
        const reiniciado = CONTADORES.some(c => h[c] != null) && !CONTADORES.some(c => Number(h[c]) > 0);
        if (!reiniciado) porDia.set(dom, Object.assign({}, h, { semana: _pggFmtFecha(dom) }));
      }
      return;
    }
    if (dia === 0 || dia >= 4) porDia.set(t, Object.assign({}, h, { semana: _pggFmtFecha(t) }));
  });
  return Array.from(porDia.keys()).sort((a, b) => a - b).map(k => porDia.get(k)).concat(sinFecha);
}

/** Valor de cada día = acumulado de la foto menos el de la anterior; el jueves (inicio de semana) o un contador que baja se toma tal cual. */
function _pggValoresDiarios(datosOrdenados, campo){
  let anterior = null;
  return datosOrdenados.map(h => {
    const actual = Number(h[campo]);
    const tReg = _pggParseFecha(h.semana);
    const esInicioSemana = !isNaN(tReg) && new Date(tReg).getDay() === 4;
    const diario = (!esInicioSemana && anterior != null && isFinite(anterior) && isFinite(actual) && actual >= anterior)
      ? actual - anterior
      : actual;
    anterior = actual;
    return Object.assign({}, h, { [campo]: diario });
  });
}

/** Domingo (en ms) de la semana de la fecha t. */
function _pggDomingoDe(t){
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  return d.getTime();
}

/** Días diarios de UNA métrica y las semanas (domingo, en ms) que tienen algún valor sobre un tope. */
function _pggPuntosYExcesos(historial, metrica){
  const campo = metrica.campo;
  const datos = _pggHistorialDias((historial || []).filter(h => h && h[campo] != null));
  if (!datos.length) return { puntos: [], excesos: [] };
  const ordenados = _pggOrdenar(datos);
  const diarios = _pggValoresDiarios(ordenados, campo);
  const ataquesDiarios = (campo === 'puntaje' || campo === 'barcos') ? _pggValoresDiarios(ordenados, 'ataques') : null;
  const puntos = diarios.map((h, i) => {
    const medallasSinAcreditar = campo === 'puntaje' && !!ataquesDiarios && Number(h[campo]) === 0 && Number(ataquesDiarios[i].ataques) > 0;
    const ataquesDelDia = (campo === 'barcos' && ordenados[i].ataques != null && ataquesDiarios && isFinite(Number(ataquesDiarios[i].ataques))) ? Number(ataquesDiarios[i].ataques) : null;
    return { semana: String(h.semana), valor: Number(h[campo]), real: !medallasSinAcreditar, excede: ataquesDelDia != null && Number(h[campo]) > ataquesDelDia };
  });
  const excesos = [];
  puntos.forEach(p => {
    if (!p.real) return;
    const t = _pggParseFecha(p.semana);
    if (isNaN(t)) return;
    if ((metrica.topeDia > 0 && Number(p.valor) > metrica.topeDia) || p.excede) excesos.push(_pggDomingoDe(t));
  });
  ordenados.forEach(h => {
    const t = _pggParseFecha(h.semana), v = Number(h[campo]);
    if (!isNaN(t) && metrica.topeSemana > 0 && isFinite(v) && v > metrica.topeSemana) excesos.push(_pggDomingoDe(t));
  });
  return { puntos, excesos };
}

/** Topes semanales de una semana de RoyaleAPI (los mismos de las gráficas: 16 ataques, 3 600 medallas, 16 barcos). */
const PGG_TOPES_SEMANA = { ataques: 16, puntaje: 3600, barcos: 16 };
const PGG_DIAS_SEMANA_GUERRA = 4; // jueves a domingo

/**
 * _pggSemanasRoyale(semanal, historial, hoyMs) → semanas de RoyaleAPI que SÍ cuentan para el promedio, cada una { domingo, totales: { ataques, puntaje, barcos } }
 * con null en la métrica sin dato. [→ Contexto_Base_Web.md §PF610]
 *  - Solo filas con fecha de domingo (o lunes = cierre del domingo) y de una semana ya terminada: una semana en curso trae totales parciales.
 *  - Una semana con algún día propio en `historial` (cualquier métrica) no entra: ya la cubren los días, y así nunca se cuenta dos veces.
 *  - Se descarta la semana completa si un total supera su tope semanal o si los barcos superan a los ataques (mismo criterio de perfil.html, pero sin corte hacia atrás:
 *    en un ingreso nuevo esas semanas son casi todo lo que hay). Ataques 0 con medallas > 0 es «sin dato» de ataques (temporadas 64 a 68 de RoyaleAPI), no un 0 real.
 */
function _pggSemanasRoyale(semanal, historial, hoyMs){
  const lista = Array.isArray(semanal) ? semanal : [];
  if (!lista.length) return [];
  const cubiertas = new Set();
  (Array.isArray(historial) ? historial : []).forEach(h => {
    const t = h ? _pggParseFecha(h.semana) : NaN;
    if (!isNaN(t)) cubiertas.add(_pggDomingoDe(t));
  });
  const hoy = new Date(hoyMs != null ? hoyMs : Date.now());
  hoy.setHours(0, 0, 0, 0);
  const vistas = new Set(), out = [];
  lista.forEach(h => {
    const t = h ? _pggParseFecha(h.semana) : NaN;
    if (isNaN(t)) return;
    const dia = new Date(t).getDay();
    if (dia !== 0 && dia !== 1) return;
    const domingo = _pggDomingoDe(dia === 1 ? t - 86400000 : t);
    if (domingo >= hoy.getTime() || cubiertas.has(domingo) || vistas.has(domingo)) return;
    const num = v => (v == null || v === '' || !isFinite(Number(v))) ? null : Number(v);
    let a = num(h.ataques), p = num(h.puntaje), b = num(h.barcos);
    if (a == null && p == null && b == null) return;
    if (a === 0 && p != null && p > 0) a = null;
    if ((a != null && a > PGG_TOPES_SEMANA.ataques) || (p != null && p > PGG_TOPES_SEMANA.puntaje) || (b != null && b > PGG_TOPES_SEMANA.barcos)) return;
    if (a != null && b != null && b > a) return;
    vistas.add(domingo);
    out.push({ domingo, totales: { ataques: a, puntaje: p, barcos: b } });
  });
  return out.sort((x, y) => x.domingo - y.domingo);
}

/**
 * promedioGeneralGuerraCalcular(historial, semanal, hoyMs) → { ataques, puntaje, barcos }, cada uno { valor, n, desde, semanas }.
 * valor: promedio por día a 2 decimales, o null si nada cuenta; n: días contados (cada semana de RoyaleAPI cuenta 4: total de la semana ÷ 4 por día);
 * desde: fecha (dd/MM/yyyy) del primer día contado; semanas: cuántas de esas semanas vienen de RoyaleAPI (0 si no se pasa `semanal`).
 * historial: lista de { semana, periodIndex, ataques, puntaje, barcos } (acumulados de la semana); undefined o vacío no cuenta días propios.
 * semanal (opcional): historialSemanal del ingreso ({ semana, ataques, puntaje, barcos } = total de la semana); ver _pggSemanasRoyale().
 * Sin `semanal` el resultado es el de siempre (lo que exige la prueba de paridad con perfil.html).
 */
function promedioGeneralGuerraCalcular(historial, semanal, hoyMs){
  const lista = Array.isArray(historial) ? historial : [];
  const calculos = PGG_METRICAS.map(m => ({ m, r: _pggPuntosYExcesos(lista, m) }));
  let corte = null;
  calculos.forEach(c => c.r.excesos.forEach(k => { if (corte == null || k > corte) corte = k; }));
  const semanas = _pggSemanasRoyale(semanal, lista, hoyMs);
  const res = {};
  calculos.forEach(c => {
    const validos = c.r.puntos.filter(p => {
      if (!p.real) return false;
      const t = _pggParseFecha(p.semana);
      return !isNaN(t) && (corte == null || _pggDomingoDe(t) > corte);
    });
    const sem = semanas.filter(w => w.totales[c.m.campo] != null);
    const dias = validos.length + sem.length * PGG_DIAS_SEMANA_GUERRA;
    const suma = validos.reduce((a, p) => a + (Number(p.valor) || 0), 0) + sem.reduce((a, w) => a + w.totales[c.m.campo], 0);
    let desdeMs = null;
    if (validos.length) desdeMs = _pggParseFecha(validos[0].semana);
    if (sem.length){
      const jueves = sem[0].domingo - 3 * 86400000;
      if (desdeMs == null || isNaN(desdeMs) || jueves < desdeMs) desdeMs = jueves;
    }
    res[c.m.campo] = {
      valor: dias ? Math.round(suma / dias * 100) / 100 : null,
      n: dias,
      desde: dias ? (sem.length && desdeMs != null ? _pggFmtFecha(desdeMs) : (validos.length ? String(validos[0].semana) : '')) : '',
      semanas: sem.length
    };
  });
  return res;
}
