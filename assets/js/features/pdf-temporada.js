/* PDF de la temporada y de los valores diarios (el diario es del 3-dic-2026, §PF599 punto 10; mismo módulo, `modo:'diario'`). PDF de la temporada (30-nov-2026, §PF599 punto 2, pedido de la usuaria). Desde el 3-dic-2026 es UN PDF POR CLAN (§PF599 punto 8): cada tarjeta de clan de
 * «Valores semanales» trae su botón «📄 PDF» (botonPdfClanTemporada()) y la impresión lleva solo la tabla de ese clan, con la numeración desde 1.
 * Genera, en el navegador y sin pedir nada nuevo al backend, la tabla de UN clan con las columnas N.º, Tag, Nombre, Rango y Clan,
 * seguidas de las cuadrículas de Ataques, Barcos y Medallas, una columna por semana ya jugada de la temporada elegida en «Valores semanales»
 * (lo que no se jugó no sale como 0: la celda queda vacía) y el resumen de cada una (Total o Prom). Los datos son los mismos que pinta guerra.html.
 * Cómo se hace el PDF: con la impresión del navegador («Guardar como PDF»), no con una librería. Motivos: la CSP de guerra.html solo deja cargar
 * scripts propios y los nombres de los jugadores traen emojis y símbolos que una fuente estándar de PDF no dibuja.
 * Los datos que recibe son los de guerra.html (controlTemporada, semanasTemporada); usa esc() y fmtNum() de util.js. */

const PDF_TEMPORADA_ID = 'pdfTemporadaImpresion';
const PDF_TEMPORADA_PAGINA_ID = 'pdfTemporadaPagina';
const PDF_TEMPORADA_UMBRAL = 16;
let _pdfTemporadaDatos = null;
let _pdfDiariosDatos = null; // 3-dic-2026 (§PF599 punto 10): lo mismo para «Valores diarios» (modo 'diario': columnas J, V, S, D y Total)
let _pdfTemporadaLimpiar = null;

/** Los datos que usan los botones; guerra.html los registra cada vez que pinta «Valores semanales». `opc`: { clanes:[{ nombre, filas }], semanas:[etiquetas], temporada, anio, mes, umbral } (`anio` y `mes` 0 a 11 son los de la temporada, de los selectores del backend). */
function registrarPdfTemporada(opc, modo){
  const datos = opc && Array.isArray(opc.clanes) && Array.isArray(opc.semanas) && opc.semanas.length ? opc : null;
  if (modo === 'diario') _pdfDiariosDatos = datos ? Object.assign({}, datos, { modo:'diario' }) : null; // en modo diario `semanas` son las columnas de los días ['J','V','S','D'] y `etiqueta` la semana elegida
  else _pdfTemporadaDatos = datos;
}
const PDF_ESTADOS = { activos:'Activos', inactivos:'Inactivos' };
function _pdfFilasDeEstado(filas, estado){
  const todas = Array.isArray(filas) ? filas : [];
  if (estado === 'activos') return todas.filter(f => f.activo !== false);
  if (estado === 'inactivos') return todas.filter(f => f.activo === false);
  return todas;
}
/** Botones «📄 PDF activos» y «📄 PDF inactivos» de la tarjeta de un clan (van dentro de `.ai-acciones`, junto a Copiar y CSV). Con `filas`, el botón de un grupo vacío sale deshabilitado.
 * El nombre del clan es la clave de `controlTemporada`, que el backend entrega por nombre. */
function botonPdfClanTemporada(clanNombre, filas, modo){
  return Object.keys(PDF_ESTADOS).map(est => {
    const hay = filas === undefined || _pdfFilasDeEstado(filas, est).length > 0;
    const nom = PDF_ESTADOS[est].toLowerCase();
    return `<button type="button" class="btn-grid-export" data-pdf-clan="${esc(clanNombre)}" data-pdf-estado="${est}"${modo === 'diario' ? ' data-pdf-modo="diario"' : ''}${hay ? '' : ' disabled'} title="${hay ? `Abre la impresión del navegador con la tabla de los jugadores ${nom} de este clan (Ataques, Barcos y Medallas de las semanas jugadas); elige «Guardar como PDF»` : `Este clan no tiene jugadores ${nom} en la temporada`}">📄 PDF ${nom}</button>`;
  }).join('');
}

function _pdfNumONull(x){ return (x === null || x === undefined) ? null : (Number(x) || 0); }
function _pdfDiasOpc(m, i){
  const arr = Array.isArray(m && m.opc) ? m.opc : [];
  const o = arr[i];
  const c = Array.isArray(o) ? o.length : (Number(o) || 0);
  return Math.max(0, Math.min(4, c));
}
const PDF_COLOR_SEMANA = { a:'pdf-t-azul', m:'pdf-t-parc', r:'pdf-t-cero' };
// §PF727: las columnas de temporada (Total y Prom) llevan el mismo color del backend, pero en la letra y no en la celda, para distinguirlas de las semanales.
const PDF_LETRA_TEMPORADA = { a:'pdf-t-letra-azul', m:'pdf-t-letra-parc', r:'pdf-t-letra-cero' };
const PDF_CLASE_RANGO = { 'Líder':'pdf-t-lider', 'Colíder':'pdf-t-colider', 'Veterano':'pdf-t-veterano', 'Miembro':'pdf-t-miembro' };
/** Celda de una semana. Ataques (conColor) usa los mismos criterios que la pantalla: verde desde el umbral (que baja 4 por cada día opcional), amarillo parcial,
 * rojo el 0 y gris el 0 de una semana con los 4 días opcionales (el clan ya había cruzado la meta: no hacía falta atacar). `null` = no estuvo: vacía. */
function _pdfCeldaSemana(m, i, conColor, umbral){
  const sem = m && Array.isArray(m.semanas) ? m.semanas : [];
  const n = _pdfNumONull(sem[i]);
  if (n === null) return '<td></td>';
  const cols = Array.isArray(m && m.col) ? m.col : null; // §PF714: colores del backend
  const claseCol = cols ? PDF_COLOR_SEMANA[cols[i]] : undefined;
  if (!conColor) return `<td${claseCol ? ` class="${claseCol}"` : ''}>${esc(fmtNum(n))}</td>`;
  const opc = _pdfDiasOpc(m, i);
  let clase = 'pdf-t-parc';
  if (n === 0 && opc === 4) clase = 'pdf-t-opc';
  else if (claseCol) clase = claseCol;
  else if (!cols && n >= umbral - 4 * opc) clase = 'pdf-t-full';
  else if (n === 0) clase = 'pdf-t-cero';
  return `<td class="${clase}">${n}</td>`;
}
/** Celda de un día (Valores diarios). Ataques (conColor): verde con los 4 ataques del día, amarillo de 1 a 3, rojo el 0 y gris el día opcional con menos de 4 ataques (`m.opc` trae las letras de los días en que el clan ya había cruzado la meta o un administrador justificó al jugador; §PF703). `null` = no estuvo: vacía. */
function _pdfCeldaDia(m, clave, conColor){
  const n = _pdfNumONull(m && m[clave]);
  if (n === null) return '<td></td>';
  if (!conColor) return `<td>${esc(fmtNum(n))}</td>`;
  const opc = Array.isArray(m && m.opc) ? m.opc : [];
  let clase = 'pdf-t-cero';
  if (n < 4 && opc.includes(clave)) clase = 'pdf-t-opc';
  else if (n >= 4) clase = 'pdf-t-full';
  else if (n > 0) clase = 'pdf-t-parc';
  return `<td class="${clase}">${n}</td>`;
}
function _pdfCeldaResumen(m){
  const x = _pdfNumONull(m && (m.resumen ?? m.total ?? m.prom));
  const claseCol = m && PDF_LETRA_TEMPORADA[m.colTotal];
  return `<td class="pdf-t-res${claseCol ? ' ' + claseCol : ''}">${x === null ? '' : esc(fmtNum(x))}</td>`;
}
/** «2026 - dic» a partir del año y el mes (0 a 11) de la temporada que manda el backend (`opc.anio`, `opc.mes`: el mes de su primer lunes, el mismo con que Supercell nombra la temporada, §PF722); vacío si no vienen. */
const PDF_MESES_ABREV = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
function _pdfMesAnio(anio, mes){
  const a = Number(anio), m = Number(mes);
  return Number.isInteger(a) && a > 2000 && Number.isInteger(m) && m >= 0 && m <= 11 ? a + ' - ' + PDF_MESES_ABREV[m] : '';
}
/** «Semanas 1-5» (o «Semana 3», «Semanas 1, 2, 4») a partir de las etiquetas «Sem 1»…; si alguna no tiene ese formato, las deja tal cual. */
function _pdfRangoSemanas(semanas){
  const nums = semanas.map(s => { const m = /^Sem\s*(\d+)$/i.exec(String(s).trim()); return m ? Number(m[1]) : null; });
  if (!nums.length || nums.some(x => x === null)) return 'Semanas jugadas: ' + semanas.join(', ');
  if (nums.length === 1) return 'Semana ' + nums[0];
  const seguidas = nums.every((x, i) => i === 0 || x === nums[i - 1] + 1);
  return 'Semanas ' + (seguidas ? nums[0] + '-' + nums[nums.length - 1] : nums.join(', '));
}
function _pdfFecha(sep){
  try{ return new Date().toLocaleDateString(sep ? 'sv-SE' : 'es-PE', { timeZone:'America/Lima', ...(sep ? {} : { day:'2-digit', month:'2-digit', year:'numeric' }) }); }
  catch(e){ return ''; }
}
/** Título del documento; el navegador lo propone como nombre del archivo PDF. */
function tituloPdfTemporada(opc){
  const sem = opc.semanas;
  const rango = opc.modo === 'diario' ? 'Valores diarios' + (opc.etiqueta ? ' - ' + opc.etiqueta : '') : (sem.length > 1 ? `${sem[0]} a ${sem[sem.length - 1]}` : sem[0]);
  const clan = opc.clanes && opc.clanes.length === 1 && opc.clanes[0].nombre ? opc.clanes[0].nombre + ' - ' : '';
  const est = PDF_ESTADOS[opc.estado] ? PDF_ESTADOS[opc.estado] + ' - ' : '';
  return `Guerra - ${clan}${est}${opc.temporada ? 'Temporada ' + opc.temporada + ' - ' : ''}${rango} - ${_pdfFecha(true)}`.replace(/[\\/:*?"<>|]/g, '-');
}

/** Valor de una celda de semana (o de día, en el diario) o de la última columna de un grupo; `null` si el jugador no estuvo. */
function _pdfValorCelda(m, i, semanas, diario){
  return diario ? _pdfNumONull(m && m[String(semanas[i]).toLowerCase()]) : _pdfNumONull(m && Array.isArray(m.semanas) ? m.semanas[i] : null);
}
function _pdfValorResumen(m){ return _pdfNumONull(m && (m.resumen ?? m.total ?? m.prom)); }
/** §PF724: Barcos no se muestra si en todos los jugadores visibles es cero (o vacío). Debe haber al menos un jugador visible. */
function _pdfBarcosTodoCero(opc){
  const diario = opc.modo === 'diario';
  const filas = opc.clanes.reduce((a, c) => a.concat(c.filas || []), []);
  return filas.length > 0 && filas.every(f => !opc.semanas.some((s, i) => _pdfValorCelda(f.barcos, i, opc.semanas, diario)) && !_pdfValorResumen(f.barcos));
}
/** §PF725: sin las columnas de Barcos la tabla es angosta y la hoja va vertical; con Barcos, horizontal. */
function _pdfOrientacion(opc){ return _pdfBarcosTodoCero(opc) ? 'portrait' : 'landscape'; }

/** Arma el HTML del PDF (la tabla de los clanes que trae `opc.clanes`; el botón de cada tarjeta le pasa uno solo). Es pura: no toca el documento. */
function htmlPdfTemporada(opc){
  const semanas = opc.semanas;
  const diario = opc.modo === 'diario';
  const umbral = Number.isFinite(opc.umbral) ? opc.umbral : PDF_TEMPORADA_UMBRAL;
  const nCols = semanas.length + 1;
  // 9-dic-2026 (§PF724, pedido de la usuaria): se ocultan las columnas de Barcos si en todos los jugadores visibles son cero (o vacías), y la columna Clan si todos los visibles son de un mismo clan (su nombre ya está en el título).
  const filasVisibles = opc.clanes.reduce((a, c) => a.concat(c.filas || []), []);
  const valorCelda = (m, i) => _pdfValorCelda(m, i, semanas, diario);
  const valorResumen = _pdfValorResumen;
  const barcosTodoCero = _pdfBarcosTodoCero(opc);
  const nombreUnico = opc.clanes.length === 1 && opc.clanes[0].nombre ? esc(opc.clanes[0].nombre) : '';
  const ocultarClan = !!nombreUnico && opc.clanes.filter(c => (c.filas || []).length).length === 1;
  const nId = ocultarClan ? 4 : 5; // columnas de identificación: N.º, Tag, Nombre, Rango y (si se muestra) Clan
  // `agg`: cómo se junta cada grupo en la fila de resumen; es el mismo criterio de su última columna (Total: suma; Prom: promedio por jugador).
  const grupos = [
    { clave:'ataques', nombre:'Ataques', color:true, clase:'pdf-g-atq', agg:'sum' },
    { clave:'barcos', nombre:'Barcos', color:false, clase:'pdf-g-brc', agg:'sum' },
    { clave:'puntaje', nombre:'Medallas', color:false, clase:'pdf-g-pje', agg: diario ? 'sum' : 'prom' },
  ].filter(g => !(g.clave === 'barcos' && barcosTodoCero));
  const resumenDe = { ataques:'Total', barcos:'Total', puntaje: diario ? 'Total' : 'Prom' };
  const encabezado1 = `<tr><th rowspan="2">N.º</th><th rowspan="2">Tag</th><th rowspan="2">Nombre</th><th rowspan="2">Rango</th>${ocultarClan ? '' : '<th rowspan="2">Clan</th>'}`
    + grupos.map(g => `<th class="${g.clase}" colspan="${nCols}">${g.nombre}</th>`).join('') + '</tr>';
  const encabezado2 = '<tr>' + grupos.map(g => semanas.map(s => `<th class="${g.clase}">${esc(s)}</th>`).join('') + `<th class="${g.clase}">${resumenDe[g.clave]}</th>`).join('') + '</tr>';
  let n = 0;
  const filas = [];
  opc.clanes.forEach(c => {
    (c.filas || []).forEach(f => {
      n++;
      const nombre = esc(f.nombre || f.tag || '—') + (f.activo === false ? ' <span class="pdf-t-inact">(inactivo)</span>' : '');
      const celdas = grupos.map(g => semanas.map((s, i) => diario ? _pdfCeldaDia(f[g.clave], String(s).toLowerCase(), g.color) : _pdfCeldaSemana(f[g.clave], i, g.color, umbral)).join('') + _pdfCeldaResumen(f[g.clave])).join('');
      const cr = PDF_CLASE_RANGO[f.rango] || ''; // 8-dic-2026: el color del rango rellena de N.º a Clan, no solo la celda Rango
      filas.push(`<tr><td class="pdf-t-n ${cr}">${n}</td><td class="pdf-t-tag ${cr}">${esc(f.tag || '')}</td><td class="pdf-t-nom ${cr}">${nombre}</td><td class="${cr}">${esc(f.rango || '—')}</td>${ocultarClan ? '' : `<td class="pdf-t-clan ${cr}">${esc(c.nombre)}</td>`}${celdas}</tr>`);
    });
  });
  // Fila de resumen (§PF724): al final de la tabla, una columna por columna: suma en Ataques y Barcos (y en Medallas del diario) y promedio por jugador en las Medallas semanales. Va en el `tbody` y no en un `tfoot` porque el navegador repetiría el `tfoot` en cada página impresa.
  const juntar = (vals, agg) => {
    const v = vals.filter(x => x !== null);
    if (!v.length) return '';
    const suma = v.reduce((a, b) => a + b, 0);
    return esc(fmtNum(agg === 'prom' ? Math.round(suma / v.length) : suma));
  };
  if (filasVisibles.length) {
    filas.push(`<tr class="pdf-t-fila-resumen"><td class="pdf-t-resumen-et" colspan="${nId}">Resumen</td>`
      + grupos.map(g => semanas.map((s, i) => `<td>${juntar(filasVisibles.map(f => valorCelda(f[g.clave], i)), g.agg)}</td>`).join('') + `<td>${juntar(filasVisibles.map(f => valorResumen(f[g.clave])), g.agg)}</td>`).join('') + '</tr>');
  }
    // 9-dic-2026 (§PF718, corregido): cada pastilla con el nombre del color pasa a ser un punto de ese color; las descripciones («Cumplió», «ataques parciales»…) se conservan visibles. La palabra del color va dentro del punto, a 1 pt y del mismo color, para los lectores de pantalla.
  const pto = (cls, color, txt) => `<span class="pdf-t-item"><span class="pdf-t-leyenda ${cls}">${color}</span>${txt}</span>`;
  const grupoLey = (nom, items) => `<span class="pdf-t-lgrupo"><b>${nom}:</b>${items.join('')}</span>`;
  const leyendaSemanal = !diario && opc.clanes.some(c => (c.filas || []).some(f => f.ataques && Array.isArray(f.ataques.col)));
  const leyenda = `<p class="pdf-t-sub pdf-t-leyendas">` + (diario
    ? grupoLey('Ataques', [pto('pdf-t-full', 'verde', 'día completo (4 ataques)'), pto('pdf-t-parc', 'amarillo', 'ataques parciales'), pto('pdf-t-cero', 'rojo', 'no atacó'), pto('pdf-t-opc', 'gris', 'el clan ya había cruzado la meta y atacar era opcional')])
    : leyendaSemanal
      ? grupoLey('Ataques', [pto('pdf-t-azul', 'azul', 'completos'), pto('pdf-t-parc', 'amarillo', 'parciales'), pto('pdf-t-cero', 'rojo', 'no atacó'), pto('pdf-t-opc', 'gris', 'opcionales')])
        + grupoLey('Medallas', [pto('pdf-t-azul', 'azul', 'ascenso'), pto('pdf-t-parc', 'amarillo', 'mantiene'), pto('pdf-t-cero', 'rojo', 'bajo el mínimo')])
        + (barcosTodoCero ? '' : grupoLey('Barcos', [pto('pdf-t-azul', 'azul', 'en el límite'), pto('pdf-t-cero', 'rojo', 'excedido')]))
      : grupoLey('Ataques', [pto('pdf-t-full', 'verde', 'semana completa'), pto('pdf-t-parc', 'amarillo', 'ataques parciales'), pto('pdf-t-cero', 'rojo', 'no atacó'), pto('pdf-t-opc', 'gris', 'el clan ya había cruzado la meta y atacar era opcional')])) + '</p>';
  // 9-dic-2026 (§PF722, pedido de la usuaria): el encabezado se ordena en 4 filas, de lo general a lo detallado: 1) «Control de guerra - <clan>», 2) temporada con año y mes y las semanas (o «Valores diarios» y la semana elegida) y el estado, 3) la leyenda de colores, 4) la nota de la celda vacía con el total de jugadores y la fecha.
  const mesAnio = _pdfMesAnio(opc.anio, opc.mes);
  const temporadaTxt = opc.temporada ? 'Temporada ' + esc(opc.temporada) + (mesAnio ? ' (' + esc(mesAnio) + ')' : '') : esc(mesAnio);
  const periodoTxt = diario ? 'Valores diarios' + (opc.etiqueta ? ' · ' + esc(opc.etiqueta) : '') : esc(_pdfRangoSemanas(semanas));
  // 9-dic-2026 (pedido de la usuaria): el estado dice «Miembros activos (45)» o «Miembros inactivos (3)», con el número de jugadores de la tabla.
  const estadoTxt = PDF_ESTADOS[opc.estado] ? 'Miembros ' + PDF_ESTADOS[opc.estado].toLowerCase() + ' (' + n + ')' : '';
  const filaTemporada = [temporadaTxt, periodoTxt, estadoTxt].filter(Boolean).join(' · ');
  const notaVacia = diario ? 'La celda vacía es un día en que el jugador no estuvo en el clan o que aún no se juega.' : 'La celda vacía es una semana en que el jugador no estuvo en el clan o que aún no se juega.';
  const hayLetraTemporada = filasVisibles.some(f => grupos.some(g => f[g.clave] && PDF_LETRA_TEMPORADA[f[g.clave].colTotal]));
  const notaLetra = hayLetraTemporada ? 'En Total y Prom el color va en la letra, no en la celda.' : '';
  const notaResumen = notaLetra + (notaLetra && filasVisibles.length ? ' ' : '') + (filasVisibles.length ? (diario ? 'La fila «Resumen» suma cada columna.' : 'La fila «Resumen» suma cada columna de Ataques' + (barcosTodoCero ? '' : ' y Barcos') + ' y promedia las Medallas por jugador.') : '');
  const cabecera = `<h1>Control de guerra${nombreUnico ? ' - ' + nombreUnico : ''}</h1>`
    + `<p class="pdf-t-sub pdf-t-temp">${filaTemporada}</p>`
    + leyenda
    // 9-dic-2026 (pedido de la usuaria): la nota de la fila «Resumen» va en su propia línea, y la fecha de generación sale del encabezado y pasa al pie, después de la tabla (ver abajo).
    // El total de jugadores solo se repite aquí si el estado no lo dice ya («Miembros activos (n)»).
    + `<p class="pdf-t-sub pdf-t-nota">${diario ? 'Días de guerra: ' + esc(semanas.join(', ')) + ' · ' : ''}${estadoTxt ? '' : n + ' jugador(es) · '}${notaVacia}${notaResumen ? '<br>' + notaResumen : ''}</p>`;
  const cabeceraFinal = cabecera;
  // Pie: va después de la tabla, dentro del mismo bloque, así que solo aparece al final del documento (en la última hoja, o en la única).
  const pie = `<p class="pdf-t-pie">Generado el ${esc(_pdfFecha(false))} (hora de Lima).</p>`;
  // 9-dic-2026: banner oscuro con el título en dorado y todo el bloque centrado en la hoja (§PF717); `.pdf-t-wrap` toma el ancho de la tabla y el banner se ajusta a él.
  return `<div class="pdf-t-wrap"><div class="pdf-t-banner">${cabeceraFinal}</div><table class="pdf-t"><thead>${encabezado1}${encabezado2}</thead><tbody>${filas.join('')}</tbody></table>${pie}</div>`;
}

/** Abre la impresión del navegador con solo la tabla del PDF de UN clan visible; al terminar deja la página como estaba.
 * `clanNombre`: la clave del clan en `controlTemporada`. Sin ese clan en los datos no imprime (devuelve false). */
function imprimirPdfTemporada(clanNombre, estado, modo){
  const datos = modo === 'diario' ? _pdfDiariosDatos : _pdfTemporadaDatos;
  if (!datos) return false;
  const clan = datos.clanes.find(c => c.nombre === clanNombre); // clan-por-nombre-ok: la clave de controlTemporada es el nombre (dato del backend sin Tag en esa estructura)
  if (!clan) return false;
  const est = PDF_ESTADOS[estado] ? estado : undefined; // `estado`: 'activos' | 'inactivos'; sin él, todos los jugadores del clan
  const filas = _pdfFilasDeEstado(clan.filas, est);
  if (est && !filas.length) return false;
  if (typeof _pdfTemporadaLimpiar === 'function') _pdfTemporadaLimpiar();
  const opc = Object.assign({}, datos, { clanes: [{ nombre: clan.nombre, filas }], estado: est });
  const cont = document.createElement('div');
  cont.id = PDF_TEMPORADA_ID;
  cont.className = 'pdf-temporada-print';
  cont.dataset.orientacion = _pdfOrientacion(opc); // §PF726: el CSS centra el bloque en vertical según el alto útil de la hoja
  cont.innerHTML = htmlPdfTemporada(opc);
  const pagina = document.createElement('style');
  pagina.id = PDF_TEMPORADA_PAGINA_ID;
  pagina.textContent = '@page{size:A4 ' + _pdfOrientacion(opc) + ';margin:8mm}'; // §PF725: vertical si no se muestra Barcos
  const tituloOriginal = document.title;
  document.body.appendChild(cont);
  document.head.appendChild(pagina);
  document.body.classList.add('imprimiendo-pdf-temporada');
  document.title = tituloPdfTemporada(opc);
  let limpiado = false;
  const limpiar = () => {
    if (limpiado) return;
    limpiado = true;
    window.removeEventListener('afterprint', limpiar);
    cont.remove();
    pagina.remove();
    document.body.classList.remove('imprimiendo-pdf-temporada');
    document.title = tituloOriginal;
    if (_pdfTemporadaLimpiar === limpiar) _pdfTemporadaLimpiar = null;
  };
  _pdfTemporadaLimpiar = limpiar;
  window.addEventListener('afterprint', limpiar);
  try{ window.print(); }
  catch(e){ limpiar(); return false; }
  setTimeout(limpiar, 60000); // por si el navegador no avisa que terminó la impresión (algunos móviles)
  return true;
}

document.addEventListener('click', e => {
  const b = e.target && e.target.closest && e.target.closest('[data-pdf-clan]');
  if (b) imprimirPdfTemporada(b.dataset.pdfClan, b.dataset.pdfEstado, b.dataset.pdfModo);
});
