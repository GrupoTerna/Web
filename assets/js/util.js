/* util.js — helpers genéricos de formato/texto/orden compartidos por todas las páginas. Extraído de common.js. */



function esc(s){
  return String(s ?? '').replace(/[&<>"']/g, m => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[m]));
}


/**
 * fmtNum(n)
 * Formatea un número con coma para separar miles y punto para separar
 * decimales (ej. 14000 -> "14,000"), como pide el PDF de diseño
 * (28-ago-2026: "Todos los números deben llevar comas para separar miles
 * y puntos para separar decimales"). Se usa en TODO el sitio en vez de
 * toLocaleString('es-PE') (que hace lo contrario) o de mostrar el número
 * crudo. También sirve de definición real de fmtNum(), que guerra.html y
 * admin.html ya llamaban pero que no existía en ningún archivo — sin esta
 * función esas dos páginas rompían al renderizar (ReferenceError).
 */
/* MEJORA (21-oct-2026, rendimiento de guerra.html -- [→ Contexto_Base_Web.md §PF018]):
 * num.toLocaleString('en-US') crea un formateador nuevo en CADA llamada. guerra.html llama a
 * fmtNum() miles de veces al pintar las tablas (392 ms de tiempo propio con la CPU a 4× en
 * Lighthouse con 4 clanes × 50 jugadores). Se crea UNO y se reutiliza: da exactamente el mismo
 * texto (lo comprueba test/util.test.js) y, si el navegador no tiene Intl.NumberFormat, se
 * mantiene el camino de antes. */
const _FORMATO_NUM_EN_US = (typeof Intl !== 'undefined' && Intl.NumberFormat) ? new Intl.NumberFormat('en-US') : null;
function fmtNum(n){
  const num = Number(n);
  if (!isFinite(num)) return '0';
  return _FORMATO_NUM_EN_US ? _FORMATO_NUM_EN_US.format(num) : num.toLocaleString('en-US');
}


/**
 * ordenClanIndex(nombre)
 * Devuelve la posición fija (0-3) de un clan dentro del orden oficial de
 * la Familia: Principal, Terna 2, Terna 3, Mini Ternas — el mismo orden
 * que ya usan CLAN_BADGES / CLAN_ROL_FAMILIA / CLAN_LABELS_CORTOS más
 * abajo. Se usa para reordenar cualquier lista de clanes que llegue del
 * backend en un orden distinto (ej. alfabético) antes de dibujarla: el
 * orden de los CLANES nunca debe ser alfabético (pedido repetido del PDF
 * de diseño — "el clan 2 sigue apareciendo primero, mientras que el clan
 * principal está apareciendo tercero").
 */
function ordenClanIndex(nombre){
  const n = String(nombre || '').toLowerCase();
  if (/mini/.test(n)) return 3;
  if (n.includes('3')) return 2;
  if (n.includes('2')) return 1;
  return 0; // clan principal (sin número / sin "mini")
}


/** Ordena in-place (y devuelve) un arreglo de clanes según ordenClanIndex. */
function ordenarClanes(clanes){
  return (clanes || []).slice().sort((a, b) => ordenClanIndex(a.nombre) - ordenClanIndex(b.nombre));
}


/**
 * debounce(fn, espera)
 * FIX (16-sep-2026 v8, pedido usuario — rendimiento): antes vivía solo
 * dentro de directorio.html, usada por el buscador del popover de filtro
 * de columna (.rt-filtro-buscar) para no reconstruir el checklist en cada
 * tecla. Se sube aquí (18-sep-2026) para poder reusarla desde cualquier
 * página sin duplicarla — cualquier otro input que la necesite puede
 * llamarla igual.
 */
function debounce(fn, espera){
  let temporizador;
  return function(...args){
    clearTimeout(temporizador);
    temporizador = setTimeout(() => fn.apply(this, args), espera);
  };
}

/**
 * graficaLienzo(anchoEscritorio, altoEscritorio)
 * 20-nov-2026 (pedido de la usuaria: «las gráficas de la versión móvil deben ser más altas ... no deben estar tan achatadas ... se procura que las gráficas tengan un estilo estándar en toda la web»).
 * Las gráficas de línea se dibujan en un lienzo SVG (viewBox) que se escala al ancho de la tarjeta. Con el lienzo de escritorio (640 o 960 de ancho) y 360 px de pantalla, la escala era de 0,36 a 0,5: la gráfica quedaba con un cuarto de la altura de su leyenda y las letras en 5 a 7 px.
 * En pantallas de hasta 600 px el lienzo pasa a 480 x 420 (casi cuadrado, escala de 0,7 a 0,75): la misma gráfica sale más alta y con letras legibles. Es el MISMO lienzo para todas las gráficas de línea (Directorio, Ingresos recientes, perfil y clan), así que se ven iguales.
 * Devuelve { ancho, alto, movil }; el llamador multiplica el ancho por el zoom y, si movil es true, pone el aspect-ratio en línea (el CSS de escritorio fija otro). Sin matchMedia (pruebas con jsdom) devuelve las medidas de escritorio.
 */
const GRAFICA_LIENZO_MOVIL = { ancho: 480, alto: 420 };
function graficaLienzo(anchoEscritorio, altoEscritorio){
  const movil = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(max-width:600px)').matches;
  return movil
    ? { ancho: GRAFICA_LIENZO_MOVIL.ancho, alto: GRAFICA_LIENZO_MOVIL.alto, movil: true }
    : { ancho: anchoEscritorio, alto: altoEscritorio, movil: false };
}


/**
 * urlValida(u)
 * Filtro defensivo: algunos links de RoyaleAPI/CWStats que manda el
 * backend todavía traen el placeholder sin reemplazar (ej.
 * "https://royaleapi.com/clan/LINK" — bug reportado en el PDF de diseño,
 * el dato real vive en la hoja de cálculo del backend y no se puede
 * corregir desde aquí). Mientras no se corrija en el origen, es mejor no
 * mostrar el botón que mostrar un link roto.
 */
function urlValida(u){
  if (!u) return false;
  const s = String(u).trim();
  if (!/^https?:\/\//i.test(s)) return false;
  if (/\/LINK\/?$/i.test(s)) return false;
  return true;
}


/** Normaliza un tag de Clash Royale para mostrar/mandar: mayúsculas, con '#'. */
function normalizarTag(t){
  let v = String(t||'').trim().toUpperCase().replace(/^#/, '');
  return v ? '#' + v : '';
}


/**
 * enlaceJugador(nombre, tag, opts)
 * Nombre de jugador clickeable hacia su perfil (perfil.html?tag=...) —
 * mismo patrón que ya usaba renderRankingRow() de index.html, ahora
 * centralizado para reutilizarlo en CUALQUIER tabla/gráfica/tarjeta del
 * sitio que muestre un nombre de jugador (pedido usuario 07-sep-2026:
 * "donde se presente el nombre de algún jugador, debe ser clickeable y
 * llevar a su perfil"). Si no hay tag válido, se devuelve el nombre
 * escapado tal cual (sin <a>) — no se puede armar un link a un perfil sin
 * tag, y es preferible texto plano a un link roto.
 * opts.clase: clase(s) CSS adicionales para el <a> (además de
 *   "jugador-link", que ya trae subrayado on-hover — ver styles.css).
 * opts.mismaVentana: si true, navega en la misma pestaña en vez de abrir
 *   una nueva (por defecto abre nueva pestaña, igual que el resto del sitio).
 */
function enlaceJugador(nombre, tag, opts){
  opts = opts || {};
  const nombreEsc = esc(nombre || '—');
  if (!tag) return nombreEsc;
  const clase = 'jugador-link' + (opts.clase ? ' ' + opts.clase : '');
  const target = opts.mismaVentana ? '' : ' target="_blank" rel="noopener"';
  // Q-2 (12-oct-2026, §PF050): si abre pestaña nueva, se avisa solo al lector de pantalla; va DESPUÉS del nombre
  // (guerra.html lee el firstChild del <a> para el nombre).
  const aviso = opts.mismaVentana ? '' : '<span class="sr-only"> (se abre en una pestaña nueva)</span>';
  return `<a class="${clase}" href="perfil.html?tag=${encodeURIComponent(tag)}"${target}>${nombreEsc}${aviso}</a>`;
}


/**
 * enlaceClan(nombre, opts)
 * Nombre de clan clickeable hacia su dashboard (clan.html?clan=...) —
 * mismo patrón que enlaceJugador() de arriba, ahora para clanes (pedido
 * usuario 21-sep-2026: "haz que toda mención al nombre de uno de nuestros
 * clanes lleve a otro link así como al seleccionar un jugador y se abra
 * un dashboard de ese clan"). Si no hay nombre, se devuelve '—' escapado
 * (sin <a>) — mismo criterio defensivo que enlaceJugador() sin tag.
 * opts.clase: clase(s) CSS adicionales para el <a> (además de
 *   "clan-link", que ya trae subrayado on-hover — ver styles.css).
 * opts.mismaVentana: si true, navega en la misma pestaña en vez de abrir
 *   una nueva (por defecto abre nueva pestaña, igual que enlaceJugador()).
 * opts.tag: Tag del clan (clanTag del objeto que se pinta). Clanes por Tag,
 *   tanda 6d (6-nov-2026, §PF415): si viene, se agrega &tag= al enlace y
 *   clan.html identifica el clan por ese Tag; el nombre de ?clan= queda solo
 *   de respaldo. Sin Tag el enlace es el de siempre (solo ?clan=).
 */
function enlaceClan(nombre, opts){
  opts = opts || {};
  const nombreEsc = esc(nombre || '—');
  if (!nombre) return nombreEsc;
  const clase = 'clan-link' + (opts.clase ? ' ' + opts.clase : '');
  const target = opts.mismaVentana ? '' : ' target="_blank" rel="noopener"';
  const aviso = opts.mismaVentana ? '' : '<span class="sr-only"> (se abre en una pestaña nueva)</span>'; // Q-2 (§PF050)
  const tagClan = String(opts.tag === undefined || opts.tag === null ? '' : opts.tag).trim();
  const paramTag = tagClan ? '&tag=' + encodeURIComponent(tagClan) : '';
  return `<a class="${clase}" href="clan.html?clan=${encodeURIComponent(nombre)}${paramTag}"${target}>${nombreEsc}${aviso}</a>`;
}


/**
 * fmtTiempoRelativo(fecha)
 * Texto tipo "actualizado hace X" a partir de una Date (o null). Mismo
 * estilo de texto que ya usaba guerra.html (actualizarAgoText(), inline
 * en esa página) para su indicador de refresco automático, pero
 * generalizado con horas/días — guerra.html nunca necesitaba pasar de
 * minutos porque se auto-refresca cada 60s; un respaldo de localStorage
 * (ver apiGetUltimaActualizacion() en api.js, FIX B4/B-10) puede ser
 * bastante más viejo si el visitante estuvo sin conexión un buen rato.
 * @param {Date|null} fecha
 * @returns {string} p.ej. "actualizado hace 3 min", "sin datos guardados"
 */
function fmtTiempoRelativo(fecha){
  if (!fecha) return 'sin datos guardados';
  const segs = Math.floor((Date.now() - fecha.getTime()) / 1000);
  if (segs < 5) return 'actualizado ahora mismo';
  if (segs < 60) return `actualizado hace ${segs}s`;
  const mins = Math.floor(segs / 60);
  if (mins < 60) return `actualizado hace ${mins} min`;
  const horas = Math.floor(mins / 60);
  if (horas < 24) return `actualizado hace ${horas} h`;
  const dias = Math.floor(horas / 24);
  return `actualizado hace ${dias} d`;
}


/**
 * fmtHaceCorto(fecha) / fmtFechaHoraLima(fecha)
 * NUEVO (09-oct-2026, pedido del usuario: mostrar TRES momentos distintos). Es la forma corta que usa todo el sitio,
 * incluida guerra.html: «hace 5 s», «hace 12 min», «hace 3 h 20 min». fmtFechaHoraLima() da fecha y hora absolutas en zona
 * Lima para los tooltips. Ambas devuelven '—' si no reciben una fecha válida.
 */
// Por forma y no con `instanceof Date`: una Date creada en otro contexto (iframe, pruebas con vm) no pasa ese chequeo.
function _esFechaValida(f){ return !!f && typeof f.getTime === 'function' && !isNaN(f.getTime()); }
function fmtHaceCorto(fecha){
  if (!_esFechaValida(fecha)) return '—';
  const s = Math.max(0, Math.floor((Date.now() - fecha.getTime()) / 1000));
  if (s < 60) return 'hace ' + s + ' s';
  const m = Math.floor(s / 60);
  if (m < 60) return 'hace ' + m + ' min';
  const h = Math.floor(m / 60), rm = m % 60;
  if (h < 24) return 'hace ' + h + ' h' + (rm ? ' ' + rm + ' min' : '');
  return 'hace ' + Math.floor(h / 24) + ' d';
}
function fmtFechaHoraLima(fecha){
  if (!_esFechaValida(fecha)) return '—';
  try{
    return fecha.toLocaleString('es-PE', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit', timeZone:'America/Lima' });
  }catch(e){ return fecha.toLocaleString(); }
}

/**
 * tsApiDeDatos(datos)
 * NUEVO (09-oct-2026): momento en que el bot consultó la API de Supercell, si el dato lo trae. Hoy el único campo
 * que se sabe que existe es `tiempos.api.ultimaConsultaTs` (milisegundos), el que ya lee guerra.html. Se acepta
 * tanto en el objeto de una sección como en la raíz de un JSON. Si no está (o no es válido) devuelve null: NO se
 * inventa ni se reemplaza por otra fecha. Los demás JSON (home, roster, torneos...) no se sabe si lo traen: eso
 * depende del bot (backend), que aún no se revisó.
 * @param {*} datos
 * @returns {Date|null}
 */
function tsApiDeDatos(datos){
  const ts = datos && datos.tiempos && datos.tiempos.api ? Number(datos.tiempos.api.ultimaConsultaTs) : NaN;
  return (ts > 0) ? new Date(ts) : null;
}

/**
 * fmtTresTiempos({ consulta, publicado, api, respaldo, esViejo })
 * NUEVO (09-oct-2026, pedido del usuario): una línea con los momentos que el visitante necesita distinguir, y un
 * tooltip con las horas exactas (Lima). Cada parte se omite si no existe:
 *   consulta  -> cuándo ESTA página obtuvo la respuesta (siempre hay).
 *   publicado -> cuándo se publicó el JSON estático (`_publicadoEn`); solo si el dato salió de un JSON.
 *   api       -> cuándo el bot consultó a Supercell (ver tsApiDeDatos()); solo si el dato lo trae.
 *   respaldo  -> cuándo se guardó el respaldo local, si se mostró ese (el servidor no respondió).
 *   esViejo   -> true si se muestra un dato guardado porque el servidor no respondió: suma el aviso.
 * @returns {{texto: string, titulo: string}}
 */
function fmtTresTiempos(t){
  t = t || {};
  const partes = [], det = [];
  if (t.consulta){ partes.push('Consulta: ' + fmtHaceCorto(t.consulta)); det.push('Esta página consultó: ' + fmtFechaHoraLima(t.consulta)); }
  if (t.publicado){ partes.push('JSON publicado: ' + fmtHaceCorto(t.publicado)); det.push('Archivo JSON publicado: ' + fmtFechaHoraLima(t.publicado)); }
  if (t.respaldo){ partes.push('Respaldo guardado: ' + fmtHaceCorto(t.respaldo)); det.push('Respaldo local guardado: ' + fmtFechaHoraLima(t.respaldo)); }
  if (t.api){ partes.push('API Supercell: ' + fmtHaceCorto(t.api)); det.push('Última consulta del bot a la API de Supercell: ' + fmtFechaHoraLima(t.api)); }
  if (t.esViejo){ partes.push('⚠ Datos guardados: el servidor no responde'); det.push('Se muestra el último dato guardado porque el servidor no respondió; puede estar atrasado.'); }
  return { texto: partes.join(' · '), titulo: det.join(' | ') };
}


/**
 * horaConsultaApiGet(accion)
 * NUEVO (09-oct-2026, Fase 4, pedido del usuario): hora REAL en que se obtuvo un dato que salió de apiGet() (Apps Script). apiGet() guarda un
 * respaldo local con la hora de cada respuesta buena; si devolvió ese respaldo sin avisar porque el servidor no respondió, la hora real es la
 * vieja y no «ahora». Con una respuesta fresca (o del caché de 5 min) esa hora es ahora o de hace unos minutos. Sin respaldo, sin api.js o con
 * una fecha inválida devuelve la hora actual. Solo vale para llamadas SIN sesión de admin (con sesión no hay respaldo con esa clave: ahí la
 * página pasa `consulta` ya resuelta). No dispara ninguna petición.
 * @param {string} accion Ej. 'webRoster'.
 * @returns {Date}
 */
function horaConsultaApiGet(accion){
  try{
    const d = (typeof apiGetUltimaActualizacion === 'function') ? apiGetUltimaActualizacion(accion, null) : null;
    if (_esFechaValida(d)) return d;
  }catch(e){ /* sin respaldo legible: se usa la hora actual */ }
  return new Date();
}

/**
 * fmtTresTiemposDeResultado(r)
 * NUEVO (09-oct-2026, Fase 3): atajo de fmtTresTiempos() para las funciones que devuelven { origen, desde, api } (directorio.html,
 * comunidad.html, torneos.html). `origen`: 'estatico' (JSON vigente), 'apps-script', 'respaldo-local' o 'estatico-viejo'; `desde`: fecha de
 * publicación del JSON (estatico / estatico-viejo) o de guardado del respaldo (respaldo-local); `api`: ver tsApiDeDatos().
 * CAMBIO (09-oct-2026, Fase 4): la hora de «Consulta» ya no es siempre «ahora». Si el resultado trae `consulta` (Date) se usa esa; si el origen
 * es 'apps-script' y trae `accion`, es la hora real del último guardado de esa acción (ver horaConsultaApiGet()); en los demás casos (archivo
 * descargado ahora, respaldo local que ya se muestra aparte) es ahora. Con 'respaldo-local' y 'estatico-viejo' suma el aviso.
 * CAMBIO (14-oct-2026): con 'respaldo-local' la fecha del respaldo es `desde` o, si no viene, `guardadoDesde` (así lo devuelven obtenerHome() de
 * index.html y clanObtenerInfo() de clan.html, que dejan `desde` solo para el JSON publicado); las dos páginas pasan a usar este atajo en vez de armar los tres momentos a mano.
 */
function fmtTresTiemposDeResultado(r){
  r = r || {};
  const archivo = r.origen === 'estatico' || r.origen === 'estatico-viejo';
  let consulta = _esFechaValida(r.consulta) ? r.consulta : null;
  if (!consulta) consulta = (r.origen === 'apps-script' && r.accion) ? horaConsultaApiGet(r.accion) : new Date();
  return fmtTresTiempos({
    consulta,
    publicado: archivo ? r.desde : null,
    respaldo: r.origen === 'respaldo-local' ? (r.desde || r.guardadoDesde || null) : null,
    api: r.api,
    esViejo: r.origen === 'estatico-viejo' || r.origen === 'respaldo-local'
  });
}


/**
 * marcarDatosGuardados(el, desde, estiloExtra)
 * NUEVO (09-oct-2026, Fase 5, pedido del usuario): aviso común «⚠ Datos guardados» para cuando una sección muestra el último dato guardado
 * (respaldo local o JSON vencido) porque el servidor no respondió. Pone (o quita) un <div class="text-faint js-aviso-guardado"> justo
 * DESPUÉS de `el`; si ya había uno de una llamada anterior lo reemplaza, y con `desde` nulo solo lo quita. Mismo texto que el aviso de la
 * tarjeta de guerra de clan.html. Llamar después de pintar la sección (si se repinta `el` con innerHTML el aviso, que es hermano, no se pierde).
 * @param {Element|null} el Elemento tras el que va el aviso.
 * @param {Date|null} desde Fecha del dato guardado, o null/inválida para quitar el aviso.
 * @param {string} [estiloExtra] CSS extra (ej. márgenes laterales).
 * @returns {Element|null} el aviso puesto, o null.
 */
function marcarDatosGuardados(el, desde, estiloExtra){
  if (!el || !el.parentNode) return null;
  const previo = el.nextElementSibling;
  if (previo && previo.classList && previo.classList.contains('js-aviso-guardado')) previo.remove();
  if (!_esFechaValida(desde)) return null;
  const aviso = el.ownerDocument.createElement('div');
  aviso.className = 'text-faint js-aviso-guardado';
  aviso.setAttribute('role', 'status');
  aviso.style.cssText = 'text-align:center; margin-top:12px; font-size:13px;' + (estiloExtra || '');
  aviso.textContent = '⚠ Datos guardados: el servidor no responde (' + fmtTiempoRelativo(desde) + ').';
  el.insertAdjacentElement('afterend', aviso);
  return aviso;
}


/**
 * fmtFechaVigenciaCorta(v)
 * Fecha corta CON hora en zona Lima (ej. "05/09/2026, 4:46 a. m."). Antes
 * había dos copias idénticas: fmtFechaVigenciaCorta() en index.html y
 * fmtFechaCortaVigencia() en directorio.html. Si el valor no es una fecha
 * parseable se muestra tal cual, en vez de perder información.
 */
function fmtFechaVigenciaCorta(v){
  if (!v) return '—';
  const d = v instanceof Date ? v : new Date(v);
  if (isNaN(d.getTime())) return String(v);
  const fecha = d.toLocaleDateString('es-PE', { day:'2-digit', month:'2-digit', year:'numeric', timeZone:'America/Lima' });
  const hora  = d.toLocaleTimeString('es-PE', { hour:'numeric', minute:'2-digit', hour12:true, timeZone:'America/Lima' });
  return `${fecha}, ${hora}`;
}

/* 22-oct-2026 (pedido de la usuaria: «debe mostrar valores diarios, no acumulados»; mini historial de guerra.html y comparador de directorio.html): el backend manda `fame` y `barcos` ACUMULADOS de la semana
   (jue→dom; solo `ataques` es del día). Aquí se pasan a valor del día restando el último registro anterior de la MISMA semana (el jueves no resta nada). Si la resta
   da negativa (cambio de clan o corrección) se deja el valor tal cual. Los registros ya convertidos llevan `diario:true`, así que una segunda pasada no los vuelve a restar. */
function guerraAValoresDiarios(regs){
  if (regs.some(r => r && r.diario === true)) return regs;
  const claveSemana = iso => {
    const [y, m, d] = String(iso).split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() - ((dt.getDay() + 3) % 7)); // jue=0, vie=1, sáb=2, dom=3 → jueves de esa semana
    return `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`;
  };
  const previo = {}; // semana → {fame, barcos} acumulados del último registro visto
  return regs.slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))).map(r => {
    const sem = claveSemana(r.fecha), p = previo[sem] || { fame: 0, barcos: 0 };
    const fameAcum = r.fame || 0, barcosAcum = r.barcos || 0;
    const dif = (acum, ant) => (acum - ant >= 0 ? acum - ant : acum);
    previo[sem] = { fame: fameAcum, barcos: barcosAcum };
    return Object.assign({}, r, { fame: dif(fameAcum, p.fame), barcos: dif(barcosAcum, p.barcos), diario: true });
  });
}


/**
 * repintarSinSaltos(el, fn) / protegerRepintado(el) -- 11-dic-2026 (pedido de la usuaria, §PF677): evita que la página salte cuando una tabla o lista se vuelve a dibujar entera.
 * Causa: al reemplazar el contenido de un contenedor (innerHTML) desaparece el elemento que el navegador usaba como ancla del scroll y, mientras se rellena, el contenedor puede quedar
 * corto o vacío; quien estaba mirando esa zona ve que la página se va hacia arriba. Qué hace: fija la altura que tenía el contenedor (min-height) mientras `fn` lo repinta, devuelve el scroll
 * a donde estaba si el repintado lo movió, y suelta la altura dos cuadros después (si lo deja vacío, la mantiene hasta el siguiente repintado con contenido, o 10 s). Si `el` es un <tbody> o una fila, fija la altura del contenedor de la tabla. Nunca lanza: si algo falla, ejecuta
 * `fn` sin más. `protegerRepintado(el)` hace lo mismo con cada asignación a `el.innerHTML` (para contenedores que la página repinta desde muchos sitios).
 * LÍMITE: no cambia el resultado visible; solo conserva altura y scroll durante el repintado. Si el contenido nuevo es más alto, la página crece hacia abajo como siempre.
 */
function repintarSinSaltos(el, fn){
  if (typeof fn !== 'function') return;
  let pin = null, y;
  try{
    pin = (el && el.closest && el.closest('table')) ? (el.closest('table').parentElement || el) : el;
    if (!pin || typeof window === 'undefined' || !pin.getBoundingClientRect) { fn(); return; }
    y = window.scrollY;
    if (pin.__minAntesRepintado === undefined) pin.__minAntesRepintado = pin.style.minHeight; // altura propia de la página, que se devuelve al soltar
    const h = pin.getBoundingClientRect().height;
    if (h > 0) pin.style.minHeight = Math.ceil(h) + 'px';
  }catch(_e){ fn(); return; }
  try{
    fn();
  }finally{
    try{
      if (Math.abs(window.scrollY - y) > 1) window.scrollTo(window.scrollX, y);
      const soltar = () => {
        if (pin.__minAntesRepintado === undefined) return;
        pin.style.minHeight = pin.__minAntesRepintado;
        delete pin.__minAntesRepintado;
        if (pin.__soltarRepintado) { clearTimeout(pin.__soltarRepintado); delete pin.__soltarRepintado; }
      };
      // Si el repintado dejó el contenedor vacío (se limpia y se vuelve a llenar cuando llega la respuesta), la altura se mantiene hasta el siguiente repintado con contenido; por seguridad se suelta a los 10 s.
      // Un aviso corto de «Cargando…» (sin tabla) cuenta como vacío: si se soltara la altura ahí, la página se acortaría mientras llega la respuesta.
      const texto = String(pin.textContent || '').trim();
      const vacio = (!pin.querySelector('*') && !texto) || (!pin.querySelector('table') && texto.length < 80 && /^(⏳\s*)?(Cargando|Armando)/i.test(texto));
      if (vacio){
        if (pin.__soltarRepintado) clearTimeout(pin.__soltarRepintado);
        pin.__soltarRepintado = setTimeout(soltar, 10000);
      }else if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => requestAnimationFrame(soltar));
      else soltar();
    }catch(_e){ /* sin ventana (pruebas): se deja como estaba */ }
  }
}

function protegerRepintado(el){
  try{
    if (!el || el.__repintadoProtegido) return el;
    const d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    if (!d || !d.set || !d.get) return el;
    Object.defineProperty(el, 'innerHTML', {
      configurable: true,
      get(){ return d.get.call(this); },
      set(v){ repintarSinSaltos(this, () => d.set.call(this, v)); }
    });
    el.__repintadoProtegido = true;
  }catch(_e){ /* el elemento queda sin proteger */ }
  return el;
}

/* §PF677 (11-dic-2026): contenedores que las páginas repintan enteros al actualizar, cambiar de filtro, semana o clan. Se protegen al cargar la página; los que no existan en ella se ignoran. */
(function(){
  if (typeof document === 'undefined') return;
  const ids = ['clanGrid', 'pendWrap', 'controlActivosWrap', 'controlTemporadaWrap', 'nuevoGrid', 'ingresosChartsWrap', 'rosterWrap', 'torneosWrap', 'ganadoresWrap', 'ganadoresResultadosWrap', 'permisosLista',
    'participacionHoyWrap', 'dashGuerraWrap', 'pronosticoWrap', 'msjGuerraWrap', 'accesosLista', 'clanInfoWrap', 'clanGuerraWrap', 'clanCopasWrap', 'topSemanaWrap', 'salonWrap', 'rankingVictoriasWrap',
    'juLista', 'vigLista', 'ceLista', 'nmDirLista', 'ascEditLista', 'ganadoresLista', 'crPropuestasTablaWrap',
    'compWrap', 'compBarrasWrap', 'compGuerraChartWrap', 'noticiasDash', 'crVerificarResultado'];
  const proteger = () => ids.forEach(id => protegerRepintado(document.getElementById(id)));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', proteger);
  else proteger();
})();
