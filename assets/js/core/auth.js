/* auth.js — sesión de administrador (login/logout, botón CTA del nav). Extraído de common.js. */



/** true si hay un admin con sesión iniciada en este navegador (mismo
 * sessionStorage que usa apiGetAuth / admin.html). */
function esAdminLogueado(){
  return !!localStorage.getItem('terna_admin_token');
}


/**
 * adminPuedeVetar()
 * true si el admin logueado en este navegador tiene la Función 'Vetar'
 * asignada (mismo criterio que usa admin.html para mostrar/ocultar el
 * card "Vetar miembro"). Antes vivía duplicada solo dentro de perfil.html;
 * se sube a common.js (1-sep-2026) para reutilizarla también en la vista
 * de cuentas inactivas de directorio.html/index.html.
 */
function adminPuedeVetar(){
  if (!esAdminLogueado()) return false;
  const adminGuardado = localStorage.getItem('terna_admin_info');
  if (!adminGuardado) return false;
  try{
    const funciones = String(JSON.parse(adminGuardado).funciones || '');
    return funciones.indexOf('Vetar') !== -1;
  }catch(err){
    return false;
  }
}


/**
 * actualizarNavCta()
 * FIX (31-ago-2026, pedido usuario — "si ya se inició sesión no debería
 * seguir mostrando 'Acceder'"): el botón del nav (presente en TODAS las
 * páginas públicas: index/jugadores/guerra/torneos/comunidad) siempre
 * decía "Acceder" y apuntaba a admin.html, sin importar si el admin ya
 * había iniciado sesión ahí mismo. admin.html YA salta el formulario de
 * login y muestra el panel directo cuando hay un token guardado (ver, al
 * final de su script, `if(localStorage.getItem(SESSION_KEY))
 * mostrarPanel();`) — solo faltaba que el botón del nav lo reflejara en
 * vez de seguir mostrando "Acceder" como si nadie hubiera iniciado sesión.
 * Usa la MISMA clave que admin.html ('terna_admin_token', ahí declarada
 * como SESSION_KEY).
 *
 * FIX (04-sep-2026, pedido usuario — "sí puedo ver Directorio [para
 * inactivos] pero en guerra no aparecen los botones de admin aunque
 * tengo sesión activa"): esto vivía en sessionStorage, que se aísla POR
 * PESTAÑA (no por sitio) — una sesión iniciada en admin.html no era
 * visible al abrir guerra.html en una pestaña/ventana nueva, aunque el
 * usuario sí tuviera sesión activa "en el navegador". Se migra TODO el
 * mecanismo de sesión de admin (aquí y en admin.html/perfil.html/
 * sorteo.html) a localStorage, que sí se comparte entre pestañas del
 * mismo origen. Contrapartida asumida (pedido explícito del usuario):
 * la sesión ahora persiste más tiempo — sobrevive a cerrar la pestaña/
 * el navegador, hasta que se cierre sesión explícitamente o venza el
 * token en el backend — en vez de borrarse sola al cerrar la pestaña.
 *
 * FEATURE (19-sep-2026, pedido usuario — "migra la sección de mensajes a
 * su propio botón entre comunidad y 'acceder' o 'mi panel'"): la sección
 * "Mensajes" salió de admin.html a mensajes.html, con su propio link en el
 * nav (<a data-page="mensajes">, entre Comunidad y Acceder/Mi panel). Es
 * contenido solo-admin, así que el link nace oculto (style="display:none")
 * en cada página y esta misma función lo muestra únicamente cuando hay
 * sesión de admin. Es solo UX: mensajes.html vuelve a validar la sesión por
 * su cuenta (redirige a admin.html si no hay token) y el backend
 * (webAdminContenido) también exige el token en cada petición.
 */
const SESSION_KEY_ADMIN = 'terna_admin_token';
// PANEL DE PERMISOS EN EL NAV (04-nov-2026, pedido de la usuaria: «quita el panel de permisos de admin y ponlo como los
// botones entre mensajes y admin»): el link «Permisos» nace oculto como «Mensajes» y solo se muestra si hay sesión Y el
// backend confirmó (webAdminMisPermisos.panelPermisos) que este Celular es el de PANEL_PERMISOS_CELULAR. Esa confirmación
// la guardan admin.html y permisos.html en esta clave; aquí solo se lee, para no preguntar al backend en cada página.
// Es solo UX: permisos.html y el backend (_webPermisosExigirAcceso) vuelven a validar el acceso.
const PANEL_PERMISOS_KEY = 'terna_panel_permisos';

function guardarAccesoPanelPermisos(tieneAcceso){
  try{
    if(tieneAcceso) localStorage.setItem(PANEL_PERMISOS_KEY, '1');
    else localStorage.removeItem(PANEL_PERMISOS_KEY);
  }catch(err){ /* localStorage inaccesible: el link se queda oculto (falla cerrado) */ }
  actualizarNavCta();
}

function actualizarNavCta(){
  const haySesion = !!localStorage.getItem(SESSION_KEY_ADMIN);
  // En permisos.html el link no puede desaparecer mientras haya sesión: es la página donde estás (04-nov-2026, la usuaria
  // veía que al entrar el botón se esfumaba). La puerta real sigue siendo webAdminMisPermisos / _webPermisosExigirAcceso.
  const enPermisos = !!(document.body && document.body.dataset && document.body.dataset.page === 'permisos');
  const verPermisos = haySesion && (enPermisos || localStorage.getItem(PANEL_PERMISOS_KEY) === '1');
  document.querySelectorAll('.nav .links a[data-page="permisos"]').forEach(a => {
    a.style.display = verPermisos ? '' : 'none';
  });
  document.querySelectorAll('.nav .links a.cta[data-page="admin"]').forEach(a => {
    a.textContent = haySesion ? 'Mi panel' : 'Acceder';
  });
  // NOTICIAS (5-nov-2026, pedido de la usuaria: «mueve el panel de noticias a su propio botón entre comunidad y mensajes»): igual que
  // «Mensajes», solo se ve con sesión de admin. Es solo UX: noticias.html redirige al login sin token y webAdminNoticiasSemana exige el token.
  document.querySelectorAll('.nav .links a[data-page="noticias"]').forEach(a => {
    a.style.display = haySesion ? '' : 'none';
  });
  document.querySelectorAll('.nav .links a[data-page="mensajes"]').forEach(a => {
    a.style.display = haySesion ? '' : 'none';
  });
}


/**
 * cerrarSesionAdmin()
 * FIX (19-sep-2026, pedido usuario — "no me deja cerrar sesión"): antes el
 * botón "Cerrar sesión" (admin.html y mensajes.html) hacía
 * `await apiPost('webAuthLogout')` ANTES de borrar el token local. Pero
 * apiPost() pasa por _encolarPeticion() con _MAX_PETICIONES_SIMULTANEAS = 1
 * (todas las peticiones a Apps Script salen en serie, ver api.js) y
 * _fetchYParsear() no tiene tiempo límite, con hasta 5 reintentos: el aviso
 * de logout se formaba detrás de TODAS las peticiones ya pendientes del
 * panel (mostrarPanel() dispara 7-8 de golpe) y, mientras tanto, la pantalla
 * no cambiaba, así que el botón parecía muerto.
 *
 * Ahora la sesión se cierra en el acto del lado del cliente (se borra el
 * token, síncrono) y el aviso al servidor, para que invalide el token en su
 * CacheService (FIX B-27, 18-sep-2026), se manda SIN esperarlo: la función
 * devuelve la promesa por si quien llama quiere esperarla un tiempo acotado
 * (mensajes.html la espera hasta 3 s antes de cambiar de página), pero nunca
 * rechaza.
 *
 * FIX (19-sep-2026, segunda vuelta — "ya me deja cerrar sesión, ahora no me
 * deja entrar"): la primera versión mandaba este aviso con un fetch propio
 * FUERA de la cola de api.js. Eso rompía la garantía de _encolarPeticion()
 * (que Apps Script nunca reciba dos peticiones a la vez): si el usuario
 * volvía a iniciar sesión enseguida, el webLogin coincidía con el
 * webAuthLogout todavía en curso. Ahora vuelve a pasar por apiPost(), o sea
 * por la misma cola en serie, así que el siguiente login siempre sale
 * después del logout.
 */
function cerrarSesionAdmin(){
  const token = localStorage.getItem(SESSION_KEY_ADMIN);
  localStorage.removeItem(SESSION_KEY_ADMIN);
  localStorage.removeItem('terna_admin_info');
  localStorage.removeItem(PANEL_PERMISOS_KEY);
  try{ sessionStorage.removeItem('terna_alerta_tags_v1'); }catch(_){ /* caché del ⚠️ (mini-historial.js) */ }
  if(!token) return Promise.resolve();
  try{
    return apiPost('webAuthLogout', { sessionToken: token }).then(() => {}, () => { /* se ignora: el cierre local ya se hizo */ });
  }catch(err){
    return Promise.resolve();
  }
}

/**
 * iniciarLatidoAdmin() — §PF602 (30-nov-2026)
 * Mientras haya sesión de admin y la pestaña esté visible, manda `webAdminPing` cada 3 minutos para que el
 * backend anote la «última actividad» (estado «En línea» del panel de permisos, 61_Registro_Accesos.gs).
 * Una pestaña abierta pero oculta no cuenta como conectada. Si el backend dice que la sesión venció, se detiene
 * (el aviso de sesión vencida ya lo da cada página al usar su token). No hace nada fuera del navegador.
 * NO se arranca al cargar este archivo (en las pruebas con jsdom un intervalo vivo cuelga el proceso): lo arranca
 * assets/common.js en DOMContentLoaded. El intervalo existe aunque aún no haya sesión: cada tick mira el token, así que
 * un inicio de sesión sin recargar la página también queda cubierto.
 */
const LATIDO_ADMIN_MS = 3 * 60 * 1000;
let _latidoAdminTimer = null;
function _latidoAdminEnviar(){
  try{
    if(typeof document === 'undefined' || document.visibilityState !== 'visible') return;
    if(!localStorage.getItem(SESSION_KEY_ADMIN) || typeof apiGetAuth !== 'function') return;
    Promise.resolve(apiGetAuth('webAdminPing', {})).then(function(res){
      if(res && res.ok === false && res.sesionVencida && _latidoAdminTimer){
        clearInterval(_latidoAdminTimer);
        _latidoAdminTimer = null;
      }
    }, function(){ /* sin red: el siguiente latido lo reintenta */ });
  }catch(_){ /* nunca debe romper la página */ }
}
function iniciarLatidoAdmin(){
  try{
    if(_latidoAdminTimer || typeof document === 'undefined' || typeof setInterval !== 'function') return;
    _latidoAdminTimer = setInterval(_latidoAdminEnviar, LATIDO_ADMIN_MS);
    if(_latidoAdminTimer && typeof _latidoAdminTimer.unref === 'function') _latidoAdminTimer.unref();
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState === 'visible') _latidoAdminEnviar();
    });
  }catch(_){ /* se ignora */ }
}
