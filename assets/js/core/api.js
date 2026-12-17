/* api.js — capa de acceso al Web App de Apps Script: caché, cola, reintentos, apiGet/apiPost/apiGetAuth. Extraído de common.js. */



/**
 * apiGet(accion, params, opts)
 * GET a una acción pública del portal (usa WEB_MEMBER_TOKEN).
 * FIX (30-ago-2026, pedido usuario — reducir llamadas redundantes al Web
 * App, que tiene cuota de ejecuciones): cachea la respuesta en
 * sessionStorage por API_GET_CACHE_TTL_MS (60s) por defecto, con clave
 * accion+params. Así, navegar entre páginas (o volver a la misma) dentro
 * de esa ventana no vuelve a pegarle al backend por datos que en la
 * práctica no cambian segundo a segundo (roster, info de clanes, torneos,
 * rankings, etc). Pasar opts.sinCache=true para lo que sí necesita forzar
 * datos frescos siempre — ej. el botón "Actualizar" de guerra.html, la
 * única página realmente "en vivo" del portal.
 *
 * FIX (B-11, 19-sep-2026): se agrega opts.ttlMs para poder pedir un TTL
 * distinto al de 60s por defecto, llamada por llamada, sin tocar el
 * comportamiento de las páginas que no lo pasen. Pensado para endpoints
 * semiestáticos (roster, clanes, torneos, perfil) que podrían tolerar un
 * caché más largo. Ya aplicado (5 min) en webClanInfo/webRoster
 * (directorio.html, index.html), webPerfil/webTorneosJugador (perfil.html)
 * y webTorneos/webHistorialTorneos (torneos.html).
 *
 * FIX (B4/B-10, 19-sep-2026): además del caché de sessionStorage (que se
 * pierde al cerrar la pestaña), cada respuesta exitosa que sí se cachea
 * (o sea, sin opts.sinCache — así webGuerraEnVivo de guerra.html queda
 * fuera, como pedía B-10) se respalda también en localStorage (ver
 * _backupLocalGuardar/_backupLocalLeer más abajo), sin TTL — es un
 * respaldo "por si la red falla", no un caché de frescura. Pasar
 * opts.staleIfError=true para que, si la petición a la red falla (sin
 * conexión, backend caído, etc.), en vez de lanzar el error se devuelva
 * ese respaldo (por viejo que sea) cuando exista; si no hay respaldo
 * guardado, el error se lanza igual que antes. Por defecto (sin pasar
 * staleIfError) el comportamiento no cambia (al 30-sep-2026 ya casi todas
 * las llamadas lo pasan: ver el último párrafo). apiGetUltimaActualizacion(accion, params)
 * expone la fecha de ese respaldo para que cada página pinte su propio
 * indicador ("Actualizado hace...", "Sin conexión, mostrando datos de
 * hace...") — (al 30-sep-2026 ya lo pintan varias páginas: ver el último
 * párrafo).
 *
 * CAMBIO (28-sep-2026, Fase 5b tanda A): opts.conSesion=true — si hay un admin
 * con sesión (localStorage 'terna_admin_token'), la petición lleva además su
 * sessionToken y sale sin caché ni respaldo (ver el comentario dentro de la
 * función). Hoy lo usan perfil.html (webPerfil) y directorio.html
 * (webCompararJugadores) para que el admin siga viendo el estado "Inactivo".
 *  Sin sesión, es igual que no pasarlo.
 *
 * CAMBIO (03-oct-2026, octava sesión, tanda 3, decisión del usuario: opción 2 de
 * "Sesión de admin vencida A4/A6"): si la petición salió con sessionToken (opts.conSesion
 * con admin logueado) y el backend responde sesionVencida:true (el token ya no es válido:
 * pasaron las 6 h, o se cerró la sesión en otro dispositivo), apiGet() borra
 * 'terna_admin_token' y 'terna_admin_info' del navegador, refresca el botón del nav
 * ("Mi panel" vuelve a "Acceder") y muestra un aviso breve (_mostrarAvisoSesionVencida)
 * pidiendo iniciar sesión en Admin. Se hace aquí, en un solo lugar, para las 4 páginas que
 * usan conSesion (perfil, directorio, torneos, guerra). Solo se borra la sesión si el token
 * guardado sigue siendo el que se mandó: si otra pestaña ya inició sesión de nuevo, no se
 * toca (ni se avisa). Los datos de esa misma respuesta son los de un visitante y se
 * devuelven tal cual. Un backend viejo que no manda el campo deja todo como estaba.
 *
 * ACTUALIZADO (30-sep-2026, solo comentario; el código no cambió). Estado real
 * de las llamadas, verificado contra el código de cada página:
 * - ttlMs 5 min + staleIfError: webClanInfo (index, directorio, guerra, clan),
 *   webRoster (directorio, clan), webAniversarios, webRankings y
 *   webEstadisticasCartas (index), webIngresosRecientes (directorio),
 *   webAscensosRecientes (comunidad), webPerfil, webTorneosJugador,
 *   webCofresJugador y webBattlelogJugador (perfil), webTorneos y
 *   webHistorialTorneos (torneos).
 * - ttlMs 2 min: webGuerraEnVivo en clan.html (con staleIfError; sin conSesion,
 *   así que cachea solo la versión pública), y en guerra.html webPronosticoGuerra
 *   (sin staleIfError) y webGuerraPuestosDia (con staleIfError); estas dos pasan a
 *   sinCache cuando el usuario pulsa Actualizar.
 * - Sin caché: webGuerraEnVivo en guerra.html (sinCache + conSesion).
 * - TTL por defecto (60 s), sin staleIfError: webGuerraLog (guerra).
 * - conSesion: perfil (webPerfil, webTorneosJugador, webCofresJugador,
 *   webBattlelogJugador), directorio (webCompararJugadores,
 *   webHistorialGuerraComparador, webIngresosRecientes), guerra (webGuerraEnVivo)
 *   y torneos (webTorneos, webHistorialTorneos). Con sesión de admin esas llamadas
 *   salen sin caché ni respaldo, así que el admin no tiene modo sin conexión en
 *   esas secciones.
 * - apiGetUltimaActualizacion(): la leen index, directorio, torneos, clan y
 *   perfil (en perfil, con sesión de admin el texto sale como "ahora mismo").
 */
const API_GET_CACHE_TTL_MS = 60000;

const LOCAL_BACKUP_PREFIX = 'terna_backup_';


/**
 * _backupLocalGuardar(cacheKey, data) / _backupLocalLeer(cacheKey)
 * Respaldo en localStorage para apiGet (ver FIX B4/B-10 arriba). Clave
 * distinta a la de sessionStorage (prefijo terna_backup_ vs terna_cache_)
 * para no mezclar ambos cachés. Sin TTL: la "frescura" para decidir si
 * usar este respaldo la define quien lee opts.staleIfError, no esta
 * función. try/catch en ambas — localStorage puede fallar por cuota
 * (5MB, cuidado con webRoster si llega a ser grande — ver nota original
 * de B-10) o estar inaccesible (modo privado de algunos navegadores); en
 * ningún caso debe romper la carga de la página.
 */
function _backupLocalGuardar(cacheKey, data){
  try{
    localStorage.setItem(LOCAL_BACKUP_PREFIX + cacheKey, JSON.stringify({ t: Date.now(), d: data }));
  }catch(e){ /* cuota llena o localStorage inaccesible: no debe romper la carga */ }
}

function _backupLocalLeer(cacheKey){
  try{
    return JSON.parse(localStorage.getItem(LOCAL_BACKUP_PREFIX + cacheKey) || 'null');
  }catch(e){ return null; }
}


/**
 * apiGetUltimaActualizacion(accion, params)
 * Fecha del último respaldo en localStorage guardado por apiGet() para
 * esa acción+params, o null si nunca se guardó ninguno. Pensado para que
 * una página pinte "Actualizado hace X" sin tener que duplicar la lógica
 * de armar la cacheKey. No dispara ninguna petición de red.
 * @returns {Date|null}
 */
function apiGetUltimaActualizacion(accion, params){
  const qs = new URLSearchParams({ accion, token: WEB_MEMBER_TOKEN, ...(params||{}) });
  const backup = _backupLocalLeer('terna_cache_' + qs.toString());
  return backup ? new Date(backup.t) : null;
}


/**
 * apiGetRespaldoUsado(accion, params)
 * NUEVO (09-oct-2026, Fase 5, pedido del usuario): si la ÚLTIMA llamada a apiGet(accion, params) devolvió el respaldo local porque el
 * servidor no respondió (opts.staleIfError), da la fecha en que se guardó ese respaldo; si devolvió una respuesta del servidor (o de su caché
 * de sesión), o nunca se llamó, da null. Sirve para que la página avise «⚠ Datos guardados» en vez de mostrar el dato viejo como si fuera nuevo.
 * Mismos `accion` y `params` que la llamada (sin sesión de admin: con sesión no hay respaldo). No dispara ninguna petición.
 * @returns {Date|null}
 */
function apiGetRespaldoUsado(accion, params){
  const qs = new URLSearchParams({ accion, token: WEB_MEMBER_TOKEN, ...(params || {}) });
  return _respaldoUsadoApiGet['terna_cache_' + qs.toString()] || null;
}


/**
 * _esErrorDeRed(err)
 * FIX (30-ago-2026, pedido de revisión): true si `err` es un fallo de RED
 * (no pudo llegar al servidor) y no un error de la aplicación (ej. sesión
 * vencida, dato inválido). El navegador reporta esto de formas distintas
 * según el motor: Chrome/Edge lanzan "TypeError: Failed to fetch", Firefox
 * "TypeError: NetworkError when attempting to fetch resource", y Safari
 * "TypeError: Load failed" — los tres casos son en el fondo lo mismo (no
 * hubo respuesta del servidor: caído, sin internet, CORS, etc.), así que
 * se detectan todos con el mismo criterio: TypeError + alguna de esas
 * frases conocidas en el mensaje.
 */
function _esErrorDeRed(err){
  if(!err || err.name !== 'TypeError') return false;
  const msg = String(err.message || '').toLowerCase();
  return msg.includes('failed to fetch') || msg.includes('networkerror') || msg.includes('load failed');
}


/**
 * _mensajeErrorRed()
 * Texto amigable para el visitante final en vez del mensaje técnico del
 * navegador ("Failed to fetch"). Mismo patrón de mensaje que ya usan los
 * distintos catch(err) del sitio (guerra.html, sorteo.html, admin.html,
 * etc.): "Error de conexión: ${err.message}" — aquí solo se reemplaza QUÉ
 * va dentro de err.message cuando el fallo es de red, sin tocar esos
 * catch ya existentes.
 */
function _mensajeErrorRed(){
  return 'No pudimos conectar con el servidor. Intenta de nuevo en un momento.';
}


/**
 * _MAX_PETICIONES_SIMULTANEAS / _encolarPeticion(tarea)
 * FIX (09-sep-2026, pedido usuario — Network tab: mostrarPanel() dispara
 * 6-7 peticiones en paralelo al abrir el panel (cargarMisCuentas,
 * cargarTorneosHoy, cargarGanadoresTorneo, cargarParticipacionHoyGuerra,
 * cargarNomMultisAdmins, etc.), y una búsqueda de miembro justo después se
 * suma a ese mismo tropel — todas contra la MISMA Web App de Apps Script.
 * Con tantas peticiones simultáneas, Apps Script las encola internamente;
 * la que queda esperando de más termina con su respuesta lista recién
 * cuando el mecanismo de entrega anónima de Google
 * (script.googleusercontent.com/macros/echo) ya se dio por vencido — de
 * ahí el 404 aunque la ejecución de fondo haya terminado "Completada" sin
 * error (ver registro de Ejecuciones). El reintento de _fetchYParsear()
 * (FIX anterior, mismo día) ayudaba al síntoma pero EMPEORABA la causa: al
 * reintentar sumaba otra petición más a esa misma cola ya saturada.
 *
 * Fix real: limitar a _MAX_PETICIONES_SIMULTANEAS cuántas peticiones a la
 * Web App viajan EN PARALELO desde el navegador — el resto espera en una
 * cola FIFO simple y sale apenas se libera un lugar. Así Apps Script nunca
 * recibe más de esa cantidad a la vez, y ninguna espera lo suficiente como
 * para que el mecanismo de entrega la dé por perdida. Se aplica en
 * _fetchYParsear() (ver más abajo), así que cubre apiGet()/apiPost()/
 * apiGetAuth() sin tocar cada llamada de cada página una por una.
 *
 * FIX (13-sep-2026, pedido usuario — seguía fallando de forma intermitente
 * con 2 simultáneas: primero Historial de guerra, después Mis cuentas, en
 * llamadas distintas de la misma tanda de mostrarPanel()): se baja a 1
 * (100% en serie) para sacar del todo la competencia entre peticiones —
 * mostrarPanel() sigue disparando las mismas 6-7 llamadas de una, pero
 * ahora le llegan a Apps Script una por una en vez de de a 2, que es lo
 * que el propio diagnóstico de más arriba identifica como la causa real
 * del 404 en la entrega. El panel tarda un poco más en terminar de cargar
 * todas sus secciones, pero deja de competir consigo mismo.
 *
 * REVISIÓN (pendiente #4 de B5.5, 19-sep-2026): con el dedup de
 * `_peticionesEnVuelo` ya en pie (ver más abajo), mostrarPanel() y casos
 * como torneos.html disparan menos peticiones DISTINTAS en paralelo que
 * antes — pero eso no cambia el diagnóstico de 13-sep de que Apps Script
 * pierde la entrega cuando compiten 2+ peticiones REALES a la vez contra
 * la misma Web App. Subir este número necesitaría volver a probar en
 * caliente contra el backend real (no disponible en este entorno), así
 * que se deja en 1 tal como estaba: es una decisión que requiere medir,
 * no un cambio de código que se pueda inferir del código fuente solo.
 */
const _MAX_PETICIONES_SIMULTANEAS = _leerLimiteSimultaneas();

/* D-13 (20-sep-2026): el valor por defecto SIGUE SIENDO 1 (ver diagnóstico de arriba); no cambia nada para
 * ningún visitante. Solo se agrega un interruptor de PRUEBA para poder medir contra el backend real sin
 * tocar código: en la consola del navegador, `localStorage.setItem('terna_max_simultaneas', '2')` y
 * recargar (`localStorage.removeItem('terna_max_simultaneas')` para volver a 1). Solo afecta a ese
 * navegador. Se acepta un entero de 1 a 4; cualquier otro valor, o si localStorage falla, usa 1. */
function _leerLimiteSimultaneas(){
  try{
    const n = parseInt(localStorage.getItem('terna_max_simultaneas'), 10);
    if (n >= 1 && n <= 4) return n;
  }catch(e){ /* localStorage inaccesible: valor por defecto */ }
  return 1;
}

let _peticionesActivas = 0;

const _colaPeticiones = [];


/* FIX (19-sep-2026, pedido usuario — los botones Jue–Dom de guerra.html se
 * quedaban en "Cargando…"): con _MAX_PETICIONES_SIMULTANEAS = 1, una
 * petición que el visitante acaba de pedir con un clic esperaba detrás de
 * TODO lo que ya estuviera en la cola (webGuerraEnVivo, que hoy es lenta,
 * más sus recargas automáticas y el resto de cargas de la página). Se agrega
 * el parámetro opcional `prioridad`: si es true, la tarea se coloca al
 * FRENTE de la cola (sigue sin saltarse la regla de 1 a la vez: no
 * interrumpe la que ya está en vuelo, solo pasa delante de las que esperan).
 * Sin `prioridad` el comportamiento es idéntico al anterior. */
function _encolarPeticion(tarea, prioridad){
  return new Promise(function(resolve, reject){
    function ejecutar(){
      _peticionesActivas++;
      tarea().then(resolve, reject).finally(function(){
        _peticionesActivas--;
        if (_colaPeticiones.length) _colaPeticiones.shift()();
      });
    }
    if (_peticionesActivas < _MAX_PETICIONES_SIMULTANEAS) ejecutar();
    else if (prioridad) _colaPeticiones.unshift(ejecutar);
    else _colaPeticiones.push(ejecutar);
  });
}


/**
 * _REINTENTO_ESPERA_MS / _MAX_INTENTOS_FETCH
 * FIX (13-sep-2026, pedido usuario — "echo?user_content_key=...&lib=...
 * 404" al pedir Historial de guerra): con MAX_INTENTOS=2 y espera fija de
 * 1200ms alcanzaba para respuestas chicas (webPerfil, etc.) pero no para
 * respuestas grandes como webHistorialGuerraJugador (muchas semanas de
 * registros) — la entrega de Apps Script (redirect a
 * script.googleusercontent.com/macros/echo) falla ahí con más frecuencia,
 * y con un solo reintento no siempre alcanzaba a acertar. Se sube a 5
 * intentos en total (antes 4) y la espera crece en cada uno (1.2s, 2.4s,
 * 3.6s, 4.8s) en vez de ser siempre la misma, para no encimar reintentos
 * innecesarios en el caso común (donde el primer reintento ya alcanza) ni
 * rendirse demasiado rápido en el caso grande. Combinado con bajar
 * _MAX_PETICIONES_SIMULTANEAS a 1 (ver arriba), que ataca la causa de
 * fondo en vez de solo compensarla con más reintentos.
 */
const _REINTENTO_ESPERA_MS = 1200;

const _MAX_INTENTOS_FETCH = 5;
/* FIX (3-dic-2026, auditoría de debilidades): las peticiones a Apps Script no tenían tiempo límite. Una conexión colgada dejaba el fetch() pendiente para siempre y, como la cola de peticiones (_encolarPeticion) es en serie, bloqueaba todas las demás llamadas de la página. Cada intento se aborta a los 90 s (las respuestas más lentas, como webGuerraEnVivo, tardan 15-35 s por intento). Es `let` solo para que la prueba pueda acortarlo. */
let _TIMEOUT_FETCH_MS = 90000;


/**
 * _fetchYParsear(url, fetchOpts)
 * FIX (09-sep-2026, pedido usuario — "Error de conexión: Unexpected token
 * '<', "<!DOCTYPE "... is not valid JSON" buscando un Tag sin registro en
 * el Directorio, ej. #R09228V): se revisó el registro de Ejecuciones de
 * Apps Script para esa búsqueda puntual — la ejecución termina
 * "Completada" en un par de segundos, sin ningún error. O sea, el backend
 * (_webPerfilJugadorSinRegistro()/_webAdminBuscarMiembro(), 34_Web_API.gs)
 * SÍ hace bien su trabajo; el corte pasa DESPUÉS, entregando la respuesta
 * — ver docblock de _encolarPeticion() arriba para la causa completa
 * (cola de peticiones simultáneas contra la misma Web App).
 *
 * Con _encolarPeticion() ya limitando la concurrencia real, este
 * reintento queda como red de seguridad extra ante algún caso residual:
 * si la respuesta no es JSON válido, se espera un momento y se repite la
 * MISMA petición una vez más (también encolada, nunca se salta la cola).
 * Solo reintenta ante error de PARSEO (HTML en vez de JSON); un error de
 * red real (fetch() que ni siquiera resuelve) sigue sin reintentarse aquí,
 * igual que antes.
 * @param {string} url
 * @param {RequestInit} [fetchOpts]
 * @returns {Promise<Object>} JSON ya parseado.
 */
async function _fetchYParsear(url, fetchOpts, prioridad, maxIntentos){
  return _encolarPeticion(function(){
    return _fetchYParsearInterno(url, fetchOpts, maxIntentos);
  }, !!prioridad);
}


/* CAMBIO (08-oct-2026): `maxIntentos` opcional (por defecto _MAX_INTENTOS_FETCH = 5). Las respuestas lentas y pesadas (webGuerraEnVivo, 15-35 s por intento) pasan 2: cada reintento lanza otra ejecución en Apps Script y 5 seguidos mantenían la cola ocupada ~3 min. */
async function _fetchYParsearInterno(url, fetchOpts, maxIntentos){
  const tope = maxIntentos >= 1 ? maxIntentos : _MAX_INTENTOS_FETCH;
  for (let intento = 1; intento <= tope; intento++){
    // Tiempo límite por intento (cubre también la lectura del cuerpo). Si quien llama ya pasó su propio `signal`, se respeta.
    const ctrl = (typeof AbortController !== 'undefined' && !(fetchOpts && fetchOpts.signal)) ? new AbortController() : null;
    const timer = ctrl ? setTimeout(function(){ ctrl.abort(); }, _TIMEOUT_FETCH_MS) : null;
    try{
      let res;
      try{
        res = await fetch(url, ctrl ? Object.assign({}, fetchOpts, { signal: ctrl.signal }) : fetchOpts);
      }catch(err){
        // FIX (B-15, 18-sep-2026): se adjunta `cause` al relanzar — antes se
        // perdía el error original (stack/mensaje real de fetch), quedaba
        // solo el mensaje genérico de _mensajeErrorRed(). Mismo mensaje al
        // usuario, mejor información para depurar.
        const vencio = !!(ctrl && ctrl.signal.aborted);
        throw new Error((vencio || _esErrorDeRed(err)) ? _mensajeErrorRed() : err.message, { cause: err });
      }
      // §PF759 (H-012): en un POST se guarda una copia para leer el inicio del cuerpo si no es JSON (solo POST: son respuestas pequeñas). _leerConSesionPorPost() lo usa para distinguir un backend viejo (responde «OK») de una página HTML de error.
      const copiaPost = (fetchOpts && fetchOpts.method === 'POST' && typeof res.clone === 'function') ? res.clone() : null;
      try{
        return await res.json();
      }catch(parseErr){
        if (copiaPost){ try{ parseErr.cuerpoInicio = String(await copiaPost.text()).slice(0, 200); }catch(_){ /* sin texto: no se activa el respaldo */ } }
        // Si venció el tiempo mientras se leía el cuerpo, no tiene sentido reintentar con la misma espera.
        if (ctrl && ctrl.signal.aborted) throw new Error(_mensajeErrorRed(), { cause: parseErr });
        if (intento >= tope) throw new Error(_mensajeErrorRed(), { cause: parseErr });
        await new Promise(function(r){ setTimeout(r, _REINTENTO_ESPERA_MS * intento); });
      }
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
}


/**
 * _peticionesEnVuelo
 * FIX (pendiente #4 de B5.5, 19-sep-2026): apiGet() no compartía las
 * peticiones EN VUELO entre llamadas concurrentes con la misma
 * acción+params+token. Esto ya se había parcheado puntualmente en
 * torneos.html (apiGetTorneosCompartido/_torneosEnVuelo, ver Lighthouse
 * 19-sep) porque cargarTorneos() y cargarSalonDeLaFama() arrancan a la vez
 * y piden los mismos 2 endpoints, duplicando las llamadas. Se generaliza
 * aquí para toda la capa, así cualquier página con dos cargas concurrentes
 * al mismo endpoint queda cubierta sin tener que repetir el patrón
 * puntual en cada `.html` (torneos.html ya se simplificó para usar este
 * mecanismo en vez del suyo propio).
 *
 * Se comparte tanto si la respuesta es cacheable como si es
 * opts.sinCache (ej. dos clics casi simultáneos del botón "Actualizar" de
 * guerra.html): ahí no se cachea el RESULTADO en sessionStorage/
 * localStorage, pero sí tiene sentido no disparar dos peticiones
 * idénticas mientras la primera todavía no responde. La entrada se
 * limpia (éxito o error) apenas la promesa resuelve, así una llamada
 * posterior — ya sin nada en vuelo — sí dispara una petición nueva (ej.
 * un reintento tras un error).
 *
 * Límite conocido y aceptado: si dos llamadas concurrentes a la MISMA
 * acción+params difieren en opts.sinCache u opts.staleIfError, gana el
 * opts de la primera en llegar (es la que arma la promesa compartida).
 * Hoy ningún punto de llamada del sitio mezcla ambos modos para el mismo
 * endpoint al mismo tiempo, así que no es un caso real todavía.
 */
const _peticionesEnVuelo = {};
/* NUEVO (09-oct-2026, Fase 5, pedido del usuario): cacheKey -> Date del respaldo local que apiGet() devolvió EN SILENCIO la última vez que
 * el servidor no respondió (opts.staleIfError). Se borra al intentar la red de nuevo y se vuelve a llenar solo si otra vez falla y se usa el
 * respaldo. Así apiGet() sigue devolviendo solo el dato (ningún llamador cambia) y quien quiera avisar «Datos guardados» lo consulta con
 * apiGetRespaldoUsado(). Vive solo en memoria de la pestaña. */
const _respaldoUsadoApiGet = {};


/**
 * _manejarSesionVencida(tokenEnviado)
 * Llamada por apiGet() cuando el backend marca sesionVencida:true (ver CAMBIO del
 * 03-oct-2026 arriba). Borra la sesión de admin guardada SOLO si sigue siendo la que se
 * mandó en esa petición; si ya no lo es (otra pestaña inició sesión de nuevo, o una
 * respuesta anterior ya la borró), no hace nada y no vuelve a avisar. Nunca lanza.
 */
function _manejarSesionVencida(tokenEnviado){
  try{
    if (!tokenEnviado || localStorage.getItem('terna_admin_token') !== tokenEnviado) return;
    localStorage.removeItem('terna_admin_token');
    localStorage.removeItem('terna_admin_info');
    localStorage.removeItem('terna_panel_permisos');
    try{ sessionStorage.removeItem('terna_alerta_tags_v1'); }catch(_){ /* caché del ⚠️ (mini-historial.js) */ }
  }catch(e){ return; /* localStorage inaccesible: no hay sesión que limpiar ni aviso útil */ }
  try{
    if (typeof actualizarNavCta === 'function') actualizarNavCta(); // auth.js: "Mi panel" -> "Acceder"
  }catch(e){ /* el nav no debe romper la carga */ }
  _mostrarAvisoSesionVencida();
}


/**
 * _mostrarAvisoSesionVencida()
 * Aviso corto fijo al pie de la página, con enlace a admin.html y botón para cerrarlo.
 * role="alert": un lector de pantalla lo anuncia al aparecer. No se oculta solo (un
 * aviso que desaparece con temporizador no da tiempo a leerlo). Solo un aviso a la vez.
 * Sin DOM (pruebas en Node sin document) no hace nada.
 */
function _mostrarAvisoSesionVencida(){
  if (typeof document === 'undefined' || !document.body) return;
  if (document.getElementById('avisoSesionVencida')) return;
  const aviso = document.createElement('div');
  aviso.id = 'avisoSesionVencida';
  aviso.setAttribute('role', 'alert');
  aviso.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:520px;margin:0 auto;padding:12px 14px;border-radius:10px;background:var(--bg-2,#090b12);color:var(--text,#fff);border:1px solid var(--line-gold,rgba(243,169,34,.45));box-shadow:0 8px 32px rgba(0,0,0,.5);font-size:14px;line-height:1.4;display:flex;gap:12px;align-items:center;';

  const texto = document.createElement('span');
  texto.style.cssText = 'flex:1;';
  texto.textContent = 'Tu sesión de administrador venció. Inicia sesión en Admin para volver a ver los datos de admin. ';
  const enlace = document.createElement('a');
  enlace.href = 'admin.html';
  enlace.textContent = 'Ir a Admin';
  enlace.style.cssText = 'color:var(--gold,#f3a922);text-decoration:underline;white-space:nowrap;';
  texto.appendChild(enlace);

  const cerrar = document.createElement('button');
  cerrar.type = 'button';
  cerrar.setAttribute('aria-label', 'Cerrar aviso');
  cerrar.textContent = '\u00d7';
  cerrar.style.cssText = 'min-width:32px;min-height:32px;background:transparent;border:1px solid var(--line-strong,rgba(162,57,255,.45));border-radius:8px;color:inherit;font-size:18px;line-height:1;cursor:pointer;';
  cerrar.addEventListener('click', function(){ aviso.remove(); });

  aviso.appendChild(texto);
  aviso.appendChild(cerrar);
  document.body.appendChild(aviso);
}


/**
 * _webLeerPorPostNoSoportado / _leerConSesionPorPost(accion, paramsPlanos, sessionToken, prioridad, maxIntentos)
 * NUEVO (3-dic-2026, §PF651): las consultas de admin llevaban el sessionToken en la URL del GET, y una URL queda en el historial del
 * navegador, en los registros de quien la reciba y en la cabecera Referer. Ahora viajan por POST ?accion=webLeer con el cuerpo
 * { accion, params, sessionToken } (el backend la resuelve con _webLeerPorPost_() en 38_Web_Endpoints.gs y reutiliza las mismas
 * acciones web* de doGet, así que la respuesta es idéntica a la del GET). `paramsPlanos` son los parámetros ya pasados por
 * URLSearchParams (todo texto), igual que habrían salido en la URL.
 *
 * RESPALDO TEMPORAL (una versión): el Web se publica en cuanto se sube a GitHub, pero el backend solo cambia cuando se corre
 * subirBaseDesdeGithub() y se despliega. Un backend sin webLeer cae en su camino del bot y responde el texto «OK», que no es JSON: el
 * parseo falla (SyntaxError). Solo en ese caso se marca _webLeerPorPostNoSoportado (por pestaña, en memoria) y se repite la lectura por GET,
 * como antes. Un fallo de red o un tiempo vencido NO activan el respaldo: se propagan igual que cualquier otra petición. El respaldo y
 * esta bandera se quitan en la versión siguiente, cuando el backend nuevo ya esté desplegado. §PF759 (H-012): el respaldo solo se activa si el cuerpo es exactamente «OK».
 * El POST se intenta como máximo 2 veces (una más por si Apps Script devolvió una página HTML suelta, como en _fetchYParsearInterno()).
 */
let _webLeerPorPostNoSoportado = false;

async function _leerConSesionPorPost(accion, paramsPlanos, sessionToken, prioridad, maxIntentos){
  const parametros = Object.assign({}, paramsPlanos);
  delete parametros.accion;       // la acción va aparte; el backend también descarta estas dos claves
  delete parametros.sessionToken; // el token va aparte (siempre el que se pasa aquí, nunca uno metido en params)
  if (!_webLeerPorPostNoSoportado){
    const intentosPost = (maxIntentos >= 1 && maxIntentos < 2) ? 1 : 2;
    try{
      return await _fetchYParsear(`${WEBAPP_URL}?accion=webLeer`, {
        method:'POST',
        cache:'no-store',
        body: JSON.stringify({ accion: accion, params: parametros, sessionToken: sessionToken || '' })
      }, !!prioridad, intentosPost);
    }catch(err){
      const causa = err && err.cause;
      if (!(causa && causa.name === 'SyntaxError')) throw err; // red caída o tiempo vencido: no es un backend viejo
      // §PF759 (H-012): solo el texto «OK» (el camino del bot de un backend sin webLeer) activa el respaldo por GET para toda la página; una página HTML de error u otro texto sube como error y el token no sale por la URL.
      if (!/^\s*"?OK"?\s*$/i.test(String(causa.cuerpoInicio || ''))) throw err;
      _webLeerPorPostNoSoportado = true;
    }
  }
  const qsRespaldo = new URLSearchParams(Object.assign({ accion: accion, sessionToken: sessionToken || '' }, parametros));
  return _fetchYParsear(`${WEBAPP_URL}?${qsRespaldo.toString()}`, { cache:'no-store' }, !!prioridad, maxIntentos);
}


async function apiGet(accion, params, opts){
  opts = opts || {};
  params = params || {};
  // CAMBIO (28-sep-2026, Fase 5b tanda A del Consolidado de mejoras): opts.conSesion
  // agrega el sessionToken del admin logueado (si hay uno) para que el backend
  // habilite los datos solo-admin de esa acción (hoy: el estado "Inactivo" de
  // webPerfil/webCompararJugadores). Con sesión la petición sale SIEMPRE fresca y
  // sin guardarse en sessionStorage ni en el respaldo de localStorage, para que
  // un dato solo-admin no quede en el navegador después de cerrar sesión. Sin
  // sesión (visitante) no cambia nada: mismo caché y mismos parámetros de antes.
  let tokenEnviado = null; // CAMBIO (03-oct-2026): para detectar sesionVencida en la respuesta (ver _manejarSesionVencida)
  if (opts.conSesion){
    const sessionToken = localStorage.getItem('terna_admin_token');
    if (sessionToken){
      tokenEnviado = sessionToken;
      opts = { ...opts, sinCache: true, staleIfError: false };
    }
  }
  // CAMBIO (3-dic-2026, §PF651): con sesión, el sessionToken ya no entra en `qs` ni en la URL; la lectura sale por POST (ver _leerConSesionPorPost()).
  const qs = new URLSearchParams({ accion, token: WEB_MEMBER_TOKEN, ...params });
  // La clave solo vive en memoria (con sesión siempre es sinCache): el sufijo evita compartir una petición en vuelo entre un visitante y un admin, o entre dos sesiones.
  const cacheKey = 'terna_cache_' + qs.toString() + (tokenEnviado ? '&_sesion=' + tokenEnviado : '');
  const ttlMs = (typeof opts.ttlMs === 'number' && opts.ttlMs >= 0) ? opts.ttlMs : API_GET_CACHE_TTL_MS;
  if(!opts.sinCache){
    try{
      const cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
      if(cached && (Date.now() - cached.t) < ttlMs) return cached.d;
    }catch(e){ /* sessionStorage corrupto/inaccesible: seguir a la red sin romper */ }
  }

  if (_peticionesEnVuelo[cacheKey]) return _peticionesEnVuelo[cacheKey];

  const promesa = (async function(){
    let data;
    delete _respaldoUsadoApiGet[cacheKey]; // nuevo intento de red: lo anterior ya no vale
    try{
      data = tokenEnviado
        ? await _leerConSesionPorPost(accion, Object.fromEntries(qs), tokenEnviado, !!opts.prioridad, opts.maxIntentos) // §PF651
        : await _fetchYParsear(`${WEBAPP_URL}?${qs.toString()}`, { cache:'no-store' }, !!opts.prioridad, opts.maxIntentos); // opts.prioridad: ver _encolarPeticion(); opts.maxIntentos: ver _fetchYParsearInterno()
    }catch(err){
      // FIX (B4/B-10): stale-if-error, solo si se pidió explícitamente.
      if(opts.staleIfError){
        const backup = _backupLocalLeer(cacheKey);
        if(backup){
          const t = new Date(backup.t);
          if(!isNaN(t.getTime())) _respaldoUsadoApiGet[cacheKey] = t; // NUEVO (09-oct-2026, Fase 5): ver apiGetRespaldoUsado()
          return backup.d;
        }
      }
      throw err;
    }
    if(data.error) throw new Error(data.error);
    if(tokenEnviado && data.sesionVencida === true) _manejarSesionVencida(tokenEnviado); // 03-oct-2026: el backend dice que ese token ya no vale
    if(!opts.sinCache){
      try{ sessionStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), d: data })); }
      catch(e){ /* storage lleno: no debe romper la carga por no poder cachear */ }
      _backupLocalGuardar(cacheKey, data);
    }
    return data;
  })();

  _peticionesEnVuelo[cacheKey] = promesa;
  const limpiar = function(){ delete _peticionesEnVuelo[cacheKey]; };
  promesa.then(limpiar, limpiar);
  return promesa;
}


/**
 * _marcarTokenEnviado(data, tokenEnviado)
 * 5-nov-2026 (pedido de la usuaria: «cuando la sesión vence o la cierro e ingreso mis datos en la misma pestaña sin recargar, siempre da error»):
 * agrega a la respuesta, como propiedad NO enumerable (no sale en JSON.stringify, for...in ni deepEqual), el token de sesión con que se armó
 * esa petición. Con él, quien reciba un «sesión inválida» puede saber si la respuesta es de la sesión anterior (token distinto del guardado hoy)
 * y no tratarla como un fallo de la sesión nueva (ver manejarRespuestaAuth() en admin.html). Si la respuesta no es un objeto no hace nada.
 */
function _marcarTokenEnviado(data, tokenEnviado){
  if (data && typeof data === 'object'){
    try{ Object.defineProperty(data, '_tokenEnviado', { value: String(tokenEnviado || ''), enumerable: false, configurable: true }); }
    catch(e){ /* objeto congelado o sin permiso: queda sin marca, como antes */ }
  }
  return data;
}


/* Escrituras que agregan filas sin comprobar si ya existen (H-034): se mandan UNA sola vez. Si la respuesta no llega o no es JSON,
 * el backend puede haber guardado igual, y reenviar duplicaría el registro. [→ Contexto_Base_Web.md §PF767] */
const _ACCIONES_POST_SIN_REINTENTO = new Set([
  'webAdminTorneoPlanificarGuardar', 'webAdminTorneoRegistrar',
  'webAdminSorteoPlanificarGuardar', 'webAdminSorteoRegistrar',
  'webCRListaGuardar'
]);
const _MENSAJE_GUARDADO_SIN_CONFIRMAR = 'No se pudo confirmar si se guardó. Revisa la lista antes de volver a enviarlo.';

/** POST a una acción del portal (login / acciones de admin). */
async function apiPost(accion, body){
  const url = `${WEBAPP_URL}?accion=${encodeURIComponent(accion)}`;
  const unaSolaVez = _ACCIONES_POST_SIN_REINTENTO.has(accion);
  let data;
  try{
    data = await _fetchYParsear(url, {
      method:'POST',
      cache:'no-store',
      body: JSON.stringify(body||{})
    }, false, unaSolaVez ? 1 : undefined);
  }catch(err){
    if (unaSolaVez) throw new Error(_MENSAJE_GUARDADO_SIN_CONFIRMAR, { cause: err });
    throw err;
  }
  // Solo si el cuerpo trae sessionToken (acciones de admin); webLogin no lo trae y no se marca.
  return (body && typeof body === 'object' && 'sessionToken' in body) ? _marcarTokenEnviado(data, body.sessionToken) : data;
}


/**
 * apiPrepararLecturas(lecturas) — §PF652: pide varias lecturas de admin ([{ accion, params }]) en una sola petición
 * (?accion=webLeerVarias). No devuelve nada: la siguiente apiGetAuth() de cada acción y parámetros usa la respuesta ya pedida.
 * Si la petición agrupada falla, o el backend todavía no la tiene, cada apiGetAuth() pide la suya por separado, como antes.
 */
const _lecturasPreparadas = new Map();
const _VIGENCIA_PREPARADA_MS = 30000; // una respuesta que nadie recogió no se sirve más tarde como si fuera nueva

function _claveLectura(accion, paramsPlanos, token){
  return JSON.stringify([token || '', accion, Object.entries(paramsPlanos).sort()]);
}

function apiPrepararLecturas(lecturas){
  _lecturasPreparadas.clear();
  const token = localStorage.getItem('terna_admin_token');
  if (!token || !lecturas || lecturas.length < 2) return;
  const lista = lecturas.map(function(l){ return { accion: l.accion, params: Object.fromEntries(new URLSearchParams(l.params || {})) }; });
  const entradas = [];
  const lote = _fetchYParsear(`${WEBAPP_URL}?accion=webLeerVarias`, {
    method:'POST',
    cache:'no-store',
    body: JSON.stringify({ lecturas: lista, sessionToken: token })
  }, false, 1).then(function(data){ // un solo intento: el respaldo es pedirlas por separado
    entradas.forEach(function(e){ e.llegoEn = Date.now(); });
    return (data && data.ok && Array.isArray(data.respuestas)) ? data.respuestas : [];
  }, function(){ return []; });
  lista.forEach(function(l, i){
    const entrada = { llegoEn: 0, promesa: lote.then(function(r){ return (r[i] && typeof r[i] === 'object') ? r[i] : null; }) };
    entradas.push(entrada);
    _lecturasPreparadas.set(_claveLectura(l.accion, l.params, token), entrada);
  });
}


/**
 * Lectura autenticada (requiere sessionToken de admin). CAMBIO (3-dic-2026, §PF651): ya no va por GET con el token en la URL sino por
 * POST ?accion=webLeer con el token en el cuerpo (ver _leerConSesionPorPost(), que trae también el respaldo temporal al GET).
 */
async function apiGetAuth(accion, params){
  const token = localStorage.getItem('terna_admin_token');
  const paramsPlanos = Object.fromEntries(new URLSearchParams(params || {}));
  const clave = _claveLectura(accion, paramsPlanos, token);
  const preparada = _lecturasPreparadas.get(clave);
  if (preparada){
    _lecturasPreparadas.delete(clave); // se usa una sola vez
    const dato = await preparada.promesa;
    if (dato && (!preparada.llegoEn || Date.now() - preparada.llegoEn < _VIGENCIA_PREPARADA_MS)) return _marcarTokenEnviado(dato, token);
  }
  return _marcarTokenEnviado(await _leerConSesionPorPost(accion, paramsPlanos, token || ''), token);
}


/**
 * apiGetEstatico(url, opts)
 * NUEVO (08-oct-2026): GET de un archivo JSON estático (hoy: guerra.json en la rama `data` de
 * GitHub, ver 39_Publicar_Guerra.gs). NO pasa por _encolarPeticion(): no es Apps Script, así que no
 * debe esperar detrás de sus peticiones ni ocupar su único lugar. Sin reintentos ni caché propia
 * (quien llama decide); aborta a los opts.timeoutMs (15 s por defecto) y lanza si no es 200 o no es JSON.
 */
async function apiGetEstatico(url, opts){
  opts = opts || {};
  const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  const timer = ctrl ? setTimeout(function(){ ctrl.abort(); }, opts.timeoutMs || 15000) : null;
  try{
    const res = await fetch(url, { cache:'no-store', signal: ctrl ? ctrl.signal : undefined });
    if(!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  }finally{
    if(timer) clearTimeout(timer);
  }
}


/**
 * ESTATICO_EDAD_MAX_MS_DEFECTO / apiGetEstaticoConEdad(url, opts)
 * NUEVO (09-oct-2026, Fase 1 del plan "JSON estático como último recurso"): apiGetEstatico() solo
 * baja el archivo; cada página decidía sola si era "vigente" (menos de 3 h desde `_publicadoEn`)
 * y, si no lo era, lo TIRABA y pedía a Apps Script. Si Apps Script también fallaba (Sheets o la
 * cuota caídos, que es justo cuando el bot deja de republicar y el archivo envejece), la página
 * quedaba sin datos aunque el archivo viejo sí existía.
 *
 * Esta función hace la misma lectura pero devuelve también la edad, para que quien llama pueda
 * usar el archivo vigente de inmediato y guardar el viejo como ÚLTIMO RECURSO:
 *   { est, pub, vigente, local } -> est: el JSON; pub: Date de `_publicadoEn`; vigente: pub más nuevo que edadMaxMs; local: true si el archivo no se pudo bajar y
 *                              est salió de la copia guardada en este navegador (ver apiBackupEstaticoGuardar()).
 *   null                   -> el JSON no trae `_publicadoEn` válido (no se sabe qué edad tiene: no se usa ni como último recurso).
 * Lanza lo mismo que apiGetEstatico() (sin archivo, sin red a GitHub, HTTP distinto de 200, JSON inválido).
 * NO valida el contenido (claves como `ctx`, `clanes`, etc.): eso sigue siendo de cada página, que
 * conoce su forma. El umbral de 3 h NO cambia: sigue sirviendo para preferir a Apps Script cuando
 * Sheets sí responde.
 * El nombre de la constante lleva el sufijo _DEFECTO a propósito: index/clan/comunidad/torneos ya
 * declaran su propio `const ESTATICO_EDAD_MAX_MS` en un <script> inline y una segunda declaración
 * con el mismo nombre en el ámbito global daría error de redeclaración.
 * @param {string} url
 * @param {{edadMaxMs?: number, timeoutMs?: number}} [opts]
 * @returns {Promise<{est: Object, pub: Date, vigente: boolean}|null>}
 */
const ESTATICO_EDAD_MAX_MS_DEFECTO = 3 * 60 * 60 * 1000;

async function apiGetEstaticoConEdad(url, opts){
  opts = opts || {};
  const edadMax = (typeof opts.edadMaxMs === 'number' && opts.edadMaxMs >= 0) ? opts.edadMaxMs : ESTATICO_EDAD_MAX_MS_DEFECTO;
  // NUEVO (18-oct-2026, §PF115 y §PF116): respaldo local de TODOS los JSON estáticos en un solo lugar. Si el archivo no se puede bajar (sin red,
  // GitHub caído, 404), se devuelve la última copia guardada en este navegador, con `local: true`, y la página la trata igual que un archivo
  // descargado: vigente si tiene menos de edadMax, vencido (último recurso, tras Apps Script) si no. Sin copia, lanza el mismo error de antes.
  let est, local = false;
  try{
    est = await apiGetEstatico(url, opts);
  }catch(err){
    const g = await apiBackupEstaticoLeer(url);
    if(!g) throw err;
    est = g.est; local = true;
  }
  const pub = est && est._publicadoEn ? new Date(est._publicadoEn) : null;
  if(!pub || isNaN(pub.getTime())) return null;
  // Copia nueva para la próxima vez: diferida para no retrasar el pintado; solo escribe si `_publicadoEn` es más nuevo que lo guardado.
  // La forma del contenido la valida apiBackupEstaticoGuardar() con BACKUP_ESTATICO_VALIDADORES (§PF117); la página sigue validando lo suyo al leer.
  if(!local && typeof est === 'object' && !est.error && typeof setTimeout === 'function') setTimeout(function(){ apiBackupEstaticoGuardar(url, est); }, 1500);
  return { est, pub, vigente: (Date.now() - pub.getTime()) < edadMax, local };
}


/**
 * Respaldo local de los JSON estáticos: apiBackupEstaticoGuardar(url, json) / apiBackupEstaticoLeer(url)
 * NUEVO (18-oct-2026, pedido de la usuaria: «Respaldo local para las cargas que salen de un JSON estático»;
 * decisiones y medidas en Contexto_Base_Web.md §PF115). Hasta ahora las cargas que salen de un archivo estático
 * (guerra.json y otros) no guardaban nada en localStorage: con GitHub y Apps Script caídos, o sin red, una página
 * recién abierta quedaba sin datos aunque la última carga buena existiera en ese mismo navegador.
 *
 * Por qué NO se guarda el JSON tal cual: guerra.json mide ~990 KB (~970 000 caracteres) y localStorage da ~5 MB
 * (unos 5 millones de caracteres): un solo archivo se llevaría casi el 20 %. Comprimido con gzip (CompressionStream)
 * y en base64 queda en ~146 000 caracteres (~3 %, medido el 18-oct-2026 con el archivo real).
 * Reglas para no estorbar al resto del respaldo (apiGet() guarda sus respuestas en la misma cuota):
 *   - Se guarda solo si `_publicadoEn` es válido y MÁS NUEVO que lo ya guardado (una marca pequeña aparte,
 *     `<clave>_t`, evita leer y descomprimir el respaldo para comparar). guerra.html recarga cada minuto y el bot
 *     publica como mínimo cada hora: sin esta regla se reescribiría ~1 MB sin necesidad cada minuto.
 *   - Solo se guarda (y solo se devuelve) un archivo con la forma que la página exige: ver BACKUP_ESTATICO_VALIDADORES (§PF117).
 *   - Si el navegador no sabe comprimir (sin CompressionStream) NO se guarda sin comprimir: se prefiere no tener respaldo.
 *   - Tope por archivo: BACKUP_ESTATICO_TOPE_CARACTERES (el valor ya comprimido). Si lo supera, no se guarda.
 *   - Si localStorage está lleno, solo se borra la propia entrada de ese archivo (nunca los respaldos de apiGet()).
 *   - Nada de esto lanza: devuelve false/null y la carga de la página sigue como siempre.
 * Clave: BACKUP_ESTATICO_PREFIX + nombre del archivo sin ruta ni ?t= (p. ej. `terna_backup_est_guerra.json`).
 * Valor: { t: ms de `_publicadoEn`, z: 'gzip-b64', d: texto base64 }.
 */
const BACKUP_ESTATICO_PREFIX = 'terna_backup_est_';
const BACKUP_ESTATICO_TOPE_CARACTERES = 400000; // ~2,7 veces lo que mide guerra.json comprimido hoy (~146 000)

function _claveBackupEstatico(url){
  const nombre = String(url || '').split('#')[0].split('?')[0].split('/').pop();
  return nombre ? BACKUP_ESTATICO_PREFIX + nombre : null;
}

/**
 * Validadores de la copia local (NUEVO 18-oct-2026, §PF117; era el límite (a) de §PF116). Un archivo con `_publicadoEn` más nuevo pero con la forma
 * rota ya no reemplaza a la copia buena, y una copia guardada con mala forma no se devuelve. Son las mismas reglas con las que cada página
 * acepta ese archivo (las que ya están en guerra.html, perfil.html, index.html, clan.html, directorio.html, comunidad.html y torneos.html); si una
 * página cambia lo que exige, hay que cambiarlo aquí también. Un archivo que no figura en la tabla solo debe traer `_publicadoEn` y no traer `error`.
 * home.json se valida por `clanInfo` (la sección principal); `ascensos` y el resto los sigue validando cada página al leer.
 */
const _clanesNoVacios = (c) => Array.isArray(c) && c.length > 0;
const BACKUP_ESTATICO_VALIDADORES = {
  'guerra.json': (j) => !!(j.ctx && typeof j.ctx === 'object'),
  'guerra_ctx.json': (j) => !!(j.ctx && typeof j.ctx === 'object'),
  'guerra_top.json': (j) => !!(j.valoresDiariosSelectores && typeof j.valoresDiariosSelectores === 'object'),
  'roster.json': (j) => _clanesNoVacios(j.clanes),
  'home.json': (j) => !!(j.clanInfo && !j.clanInfo.error && _clanesNoVacios(j.clanInfo.clanes)),
  'torneos.json': (j) => !!(j.torneos && !j.torneos.error && j.historial && !j.historial.error)
};

function _backupEstaticoValido(url, json){
  const clave = _claveBackupEstatico(url);
  if(!clave || !json || typeof json !== 'object' || json.error) return false;
  const validar = BACKUP_ESTATICO_VALIDADORES[clave.slice(BACKUP_ESTATICO_PREFIX.length)];
  try{ return validar ? !!validar(json) : true; }catch(e){ return false; }
}

async function _gzipABase64(texto){
  if(typeof CompressionStream === 'undefined' || typeof Blob === 'undefined' || typeof Response === 'undefined' || typeof btoa === 'undefined') return null;
  const flujo = new Blob([texto]).stream().pipeThrough(new CompressionStream('gzip'));
  const bytes = new Uint8Array(await new Response(flujo).arrayBuffer());
  let bin = '';
  for(let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
  return btoa(bin);
}

async function _base64AGzipTexto(b64){
  if(typeof DecompressionStream === 'undefined' || typeof Blob === 'undefined' || typeof Response === 'undefined' || typeof atob === 'undefined') return null;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for(let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const flujo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(flujo).text();
}

/**
 * @param {string} url Misma URL del archivo (con o sin ?t=).
 * @param {Object} json El archivo ya descargado y validado por la página (debe traer `_publicadoEn`).
 * @returns {Promise<boolean>} true si guardó; false si no hacía falta o no se pudo (nunca lanza).
 */
async function apiBackupEstaticoGuardar(url, json){
  try{
    const clave = _claveBackupEstatico(url);
    const pub = json && json._publicadoEn ? new Date(json._publicadoEn).getTime() : NaN;
    if(!clave || isNaN(pub) || !_backupEstaticoValido(url, json)) return false; // forma rota: se conserva la copia anterior
    const previo = Number(localStorage.getItem(clave + '_t'));
    if(previo && previo >= pub) return false; // ya está guardado ese archivo (o uno más nuevo)
    const z = await _gzipABase64(JSON.stringify(json));
    if(z == null || z.length > BACKUP_ESTATICO_TOPE_CARACTERES) return false;
    try{
      localStorage.setItem(clave, JSON.stringify({ t: pub, z: 'gzip-b64', d: z }));
      localStorage.setItem(clave + '_t', String(pub));
      return true;
    }catch(e){
      // Cuota llena: se quita solo lo propio para no dejar una entrada a medias; los respaldos de apiGet() no se tocan.
      try{ localStorage.removeItem(clave); localStorage.removeItem(clave + '_t'); }catch(e2){ /* inaccesible */ }
      return false;
    }
  }catch(e){ return false; }
}

/**
 * @param {string} url
 * @returns {Promise<{est: Object, pub: Date}|null>} El archivo guardado y su fecha de publicación; null si no hay, está
 *   dañado o el navegador no sabe descomprimir. No valida el contenido (eso sigue siendo de cada página).
 */
async function apiBackupEstaticoLeer(url){
  try{
    const clave = _claveBackupEstatico(url);
    if(!clave) return null;
    const crudo = localStorage.getItem(clave);
    if(!crudo) return null;
    const g = JSON.parse(crudo);
    if(!g || g.z !== 'gzip-b64' || typeof g.d !== 'string' || !(g.t > 0)) return null;
    const texto = await _base64AGzipTexto(g.d);
    if(texto == null) return null;
    const est = JSON.parse(texto);
    return _backupEstaticoValido(url, est) ? { est, pub: new Date(g.t) } : null;
  }catch(e){ return null; }
}


/** Clave de caché de apiGet() para una llamada sin sesión; solo la usa apiGetConRespaldoEstatico(). */
function _claveCacheApiGet(accion, params){
  // Misma clave que arma apiGet() para una llamada SIN sesión (ver también apiGetUltimaActualizacion()).
  const qs = new URLSearchParams({ accion, token: WEB_MEMBER_TOKEN, ...(params || {}) });
  return 'terna_cache_' + qs.toString();
}

/**
 * apiGetConRespaldoEstatico(accion, params, opts, viejo)
 * NUEVO (09-oct-2026, Fase 2 del plan "JSON estático como último recurso"): pide `accion` a Apps
 * Script con apiGet() y, SOLO si falla, elige entre dos respaldos el MÁS NUEVO:
 *   - `viejo`: el JSON estático que la página ya bajó pero estaba vencido (más de 3 h), con su fecha de publicación;
 *   - el respaldo de localStorage de apiGet() (solo si opts.staleIfError, como siempre).
 * Por qué hace falta: index y clan piden con staleIfError, y apiGet() devuelve ese respaldo sin avisar
 * de cuándo es. Si el JSON vencido solo se probara cuando NO hay respaldo local, un respaldo de hace días
 * ganaría siempre a un JSON de hace unas horas; y si el JSON vencido tuviera prioridad fija, ganaría
 * a un respaldo local de hace 5 minutos. Aquí se compara y gana el más reciente. Si ninguno de los dos existe, el error de
 * Apps Script sube igual que antes.
 *
 * `viejo` = { data, desde } (data: la parte del JSON que usa esa acción, YA validada por la página; desde: Date de
 * `_publicadoEn`), o null/undefined si la página no tiene JSON vencido que ofrecer. Con `viejo` nulo esta
 * función es exactamente apiGet(accion, params, opts), con sus mismas opciones y su mismo respaldo.
 * NO es para llamadas con opts.conSesion (esas salen sin caché ni respaldo y no se usan con el JSON público).
 *
 * Devuelve { data, desde, origen }:
 *   origen 'apps-script'    -> respondió Apps Script (o su caché de sesión); desde: null.
 *   origen 'respaldo-local' -> Apps Script falló y el respaldo de localStorage es más nuevo (o igual) que `viejo`, o (sin `viejo`)
 *                              apiGet() lo devolvió en silencio (ver apiGetRespaldoUsado()); desde: Date en que se guardó.
 *                              Es lo mismo que daría apiGetUltimaActualizacion().
 *   origen 'estatico-viejo' -> Apps Script falló y gana `viejo`; desde: su fecha de publicación.
 * Cualquier error de apiGet() (de red, o un `error` de aplicación del backend) cuenta como "Apps Script falló"
 * cuando hay `viejo`: peor que mostrar datos guardados con su fecha es dejar la página sin datos.
 * @param {string} accion
 * @param {Object|null} params
 * @param {Object} [opts] las mismas de apiGet()
 * @param {{data: *, desde: Date}|null} [viejo]
 * @returns {Promise<{data: *, desde: Date|null, origen: string}>}
 */
async function apiGetConRespaldoEstatico(accion, params, opts, viejo){
  opts = opts || {};
  const desdeViejo = viejo && viejo.desde && typeof viejo.desde.getTime === 'function' ? viejo.desde.getTime() : NaN;
  if(!viejo || viejo.data == null || isNaN(desdeViejo)){
    const data = await apiGet(accion, params, opts);
    // CAMBIO (09-oct-2026, Fase 5): sin `viejo`, apiGet() puede haber devuelto su respaldo local sin avisar; ahora se informa como 'respaldo-local'.
    const guardado = apiGetRespaldoUsado(accion, params);
    if(guardado) return { data, desde: guardado, origen: 'respaldo-local' };
    return { data, desde: null, origen: 'apps-script' };
  }
  try{
    // staleIfError se apaga aquí para poder comparar el respaldo local con `viejo` en vez de que apiGet() lo devuelva a ciegas.
    const data = await apiGet(accion, params, { ...opts, staleIfError: false });
    return { data, desde: null, origen: 'apps-script' };
  }catch(err){
    const backup = opts.staleIfError ? _backupLocalLeer(_claveCacheApiGet(accion, params)) : null;
    if(backup && backup.d != null && typeof backup.t === 'number' && backup.t >= desdeViejo){
      return { data: backup.d, desde: new Date(backup.t), origen: 'respaldo-local' };
    }
    return { data: viejo.data, desde: viejo.desde, origen: 'estatico-viejo' };
  }
}


/**
 * apiGetPublicoConEstatico(url, accion, extraer, opts)
 * NUEVO (09-oct-2026, Fase 5 del plan "JSON estático como último recurso"): el patrón que repetía cada página para un dato PÚBLICO que
 * también publica el bot como JSON en la rama `data`. 1) Baja el archivo; si está vigente (menos de 3 h desde `_publicadoEn`) lo usa y NO llama
 * a Apps Script. 2) Si está vencido, lo guarda como último recurso. 3) Si no hay archivo utilizable, o está vencido, pide `accion` con
 * apiGetConRespaldoEstatico() (5 min de caché y staleIfError, como siempre): gana Apps Script, y si falla, el más nuevo entre el archivo vencido y
 * el respaldo local. Los errores de apiGet() suben igual que antes cuando no hay nada que mostrar.
 * `extraer(json)` devuelve la parte del archivo que corresponde a la acción, YA validada (misma forma que la respuesta de Apps Script), o null si
 * no sirve (así un archivo mal formado no se usa). Sin sesión de admin: no es para llamadas con opts.conSesion.
 * Devuelve { data, desde, origen } como apiGetConRespaldoEstatico(); con el archivo vigente, origen 'estatico' y desde = su fecha de publicación.
 * @param {string} url Archivo JSON (sin el ?t=, que se agrega aquí por bloques de 5 min).
 * @param {string} accion Acción de Apps Script equivalente (ej. 'webRoster').
 * @param {function(Object): (Object|null)} extraer
 * @param {Object} [opts] las de apiGet(); por defecto { ttlMs: 300000, staleIfError: true }.
 * @returns {Promise<{data: *, desde: Date|null, origen: string}>}
 */
async function apiGetPublicoConEstatico(url, accion, extraer, opts){
  let viejo = null;
  try{
    // ?t= por bloques de 5 min: GitHub ya sirve el archivo con ~5 min de caché; esto solo evita que el navegador se quede con uno más viejo.
    const r = await apiGetEstaticoConEdad(url + '?t=' + Math.floor(Date.now() / 300000), {});
    const valor = r && r.est ? extraer(r.est) : null;
    if(valor != null){
      if(r.vigente) return { data: valor, desde: r.pub, origen: 'estatico' };
      viejo = { data: valor, desde: r.pub };
    }
  }catch(e){ /* sin archivo o sin red a GitHub: se sigue con Apps Script */ }
  return apiGetConRespaldoEstatico(accion, null, opts || { ttlMs: 300000, staleIfError: true }, viejo);
}
