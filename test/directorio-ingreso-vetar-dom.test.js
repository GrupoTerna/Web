'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// NUEVO (29-nov-2026, pedido de la usuaria, §PF592): la tarjeta de «Ingresos recientes» de directorio.html lleva la pastilla
// «🚫 Vetar» solo cuando el admin tiene la función «Vetar» (adminPuedeVetar()) y la cuenta tiene Tag. Al pulsarla se abre el formulario de veto
// de las cuentas inactivas (_toggleFormVetarInactivo(), assets/js/features/inactivos.js). Se extrae nuevoCardHtml del <script> inline REAL.
// LÍMITE: se prueba el HTML generado como texto y el cableado del clic en el código; no un navegador.

const html = fs.readFileSync(path.join(__dirname, '..', 'directorio.html'), 'utf8');
const grande = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(t => t.includes('function nuevoCardHtml'));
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
// 22-oct-2026 (§PF171): ICONO_WSP_SOLO se movió a assets/js/data/clan-badges.js (lo comparte guerra.html).
const compartido = fs.readFileSync(path.join(__dirname, '..', 'assets/js/data/clan-badges.js'), 'utf8');
const iniConst = compartido.indexOf('const ICONO_WSP_SOLO');
assert.ok(iniConst >= 0, 'no se encontró ICONO_WSP_SOLO en clan-badges.js');
const lineaConst = compartido.slice(iniConst, compartido.indexOf('\n', iniConst));
assert.ok(!grande.includes('const ICONO_WSP_SOLO'), 'directorio.html no debe redefinir ICONO_WSP_SOLO');

const construir = new Function(`
  const ICONO_ROYALEAPI = '<i-royale></i-royale>', ICONO_CWSTATS = '<i-cw></i-cw>';
  const esc = s => String(s == null ? '' : s);
  const urlValida = u => /^https:\\/\\//.test(String(u || ''));
  const ingresoIncluido = () => true, claveIngreso = n => n.tag, primeraLetraFiltro = () => 'A';
  const fechaIngresoTexto = () => '', enlaceJugador = n => n, ingBadgeRivalHtml = () => '', ingBadgeReingresoHtml = () => '';
  const ingresoStatHtml = () => '', desgloseDiasHtml = () => '', fmtFechaVigenciaCorta = () => '';
  let ingresosOcultarAdmins = false, ingresosOcultarConWsp = false, ingresosOcultarSinPendientes = false, ingresosFiltros = { barcos: false, sinBarcos: false, inactivo: false, alerta: false }, ingresosGuerraCongelada = false;
  const ingresosClanesOcultos = new Set(), claveClanMiembro = () => 'clan'; // 18-nov-2026 (§PF512): la tarjeta lleva .oculto-clan si su clan está desmarcado
  const sinPendientesIngreso = () => false;
    const ocultoPorFiltrosIngreso = () => false;
  const esCuentaAdminIngreso = () => false;
  const tieneWspIngreso = n => !!(n && n.tieneWsp === true);
  // Simula botonHistJugador de mini-historial.js: con sinWsp no antepone ícono propio.
  const botonHistJugador = (f, opts) => '<button class="btn-hist-jugador"' + (opts && opts.sinWsp ? ' data-sin-wsp="1"' : '') + (opts && opts.sinAlerta ? ' data-sin-alerta="1"' : '') + ' data-tag="' + f.tag + '">📈</button>';
  // 5-nov-2026 (§PF383): simulan la sesión de admin y la lista de alertas (globalThis.__alerta = Set de Tags; sin él no hay sesión).
  const esAdminLogueado = () => !!globalThis.__alerta;
  const adminPuedeVetar = () => !!globalThis.__vetar; // 29-nov-2026 (§PF592): simula la función «Vetar» de la sesión de admin
  const alertaClanesDe = t => (globalThis.__alerta && globalThis.__alerta.has(t)) ? { n: 1, tipos: ['rival'] } : null;
  const botonAlertaClanesHtml = f => '<button class="btn-alerta-clanes" data-tag="' + f.tag + '">⚠️</button>';
  ${lineaConst}
  ${extraerFuncion(grande, 'nuevoCardHtml')}
  return nuevoCardHtml;
`)();

const base = { tag: '#AAA', nombre: 'Ana', clan: 'X', royaleApi: 'https://royaleapi.com/p', cwstats: 'https://cwstats.com/p' };

test('con la función «Vetar» y Tag sale la pastilla y el contenedor del formulario', () => {
  globalThis.__vetar = true;
  const h = construir(base);
  assert.match(h, /class="js-ing-vetar-btn inactivo-btn-vetar"/);
  assert.match(h, /data-tag="#AAA"/);
  assert.match(h, /🚫 Vetar/);
  assert.match(h, /class="js-ing-vetar-wrap" style="display:none;"/);
  delete globalThis.__vetar;
});

test('sin la función «Vetar» (público o admin sin permiso) no sale la pastilla', () => {
  delete globalThis.__vetar;
  const h = construir(base);
  assert.doesNotMatch(h, /js-ing-vetar-btn/);
  assert.doesNotMatch(h, /js-ing-vetar-wrap/);
});

test('sin Tag no sale la pastilla aunque haya permiso (webAdminVetar busca por Tag)', () => {
  globalThis.__vetar = true;
  assert.doesNotMatch(construir({ nombre: 'Sin tag', clan: 'X' }), /js-ing-vetar-btn/);
  delete globalThis.__vetar;
});

test('la pastilla va después de la fila del clan y antes de las estadísticas', () => {
  globalThis.__vetar = true;
  const h = construir(base);
  const iClan = h.indexOf('nc-clan-row');
  const iVetar = h.indexOf('js-ing-vetar-btn');
  assert.ok(iClan >= 0 && iVetar > iClan, 'la pastilla debe ir después de la fila del clan');
  const iStats = h.indexOf('nc-stats-grid');
  assert.ok(iStats < 0 || iVetar < iStats, 'la pastilla debe ir antes de las estadísticas');
  delete globalThis.__vetar;
});

test('el clic de la pastilla llama a _toggleFormVetarInactivo con su contenedor y su Tag, y inactivos.js está cargado', () => {
  assert.match(html, /document\.addEventListener\('click', e => \{[\s\S]*?\.js-ing-vetar-btn[\s\S]*?_toggleFormVetarInactivo\(wrap, btn\.dataset\.tag, btn\);/);
  assert.match(html, /<script src="assets\/js\/features\/inactivos\.js"><\/script>/);
  const inactivos = fs.readFileSync(path.join(__dirname, '..', 'assets/js/features/inactivos.js'), 'utf8');
  assert.match(inactivos, /function _toggleFormVetarInactivo\(wrap, tag, btnDisparador, filaContenedora\)/);
  assert.match(inactivos, /apiPost\('webAdminVetar'/);
});

// 2-dic-2026 (pedido de la usuaria, §PF624): cada clic dentro del bloque «Vetar» de la tarjeta (pastilla, Razón, Comentario, Confirmar) abría el perfil en una pestaña nueva.
test('el clic de la tarjeta ignora lo que cae dentro de .nc-vetar (no abre el perfil)', () => {
  const m = html.match(/card\.addEventListener\('click', e => \{([\s\S]*?)window\.open\('perfil\.html\?tag='/);
  assert.ok(m, 'no se encontró el clic de la tarjeta de Ingresos recientes');
  const cuerpo = m[1];
  const iVetar = cuerpo.indexOf("if (e.target.closest('.nc-vetar')) return;");
  assert.ok(iVetar >= 0, 'el clic dentro de .nc-vetar debe salir sin abrir el perfil');
  assert.doesNotMatch(cuerpo, /stopPropagation/, 'no se usa stopPropagation: el clic de la pastilla se escucha en el documento');
});
