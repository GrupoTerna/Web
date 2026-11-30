# `admin.html` — Admin

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 30-nov-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

| Dato | Valor |
|---|---|
| Archivo | [`admin.html`](../../admin.html) (553 KB, con su JavaScript dentro) |
| Título | Admin — Familia Terna |
| ¿La indexan los buscadores? | No: `robots.txt` pide que no (`Disallow: /admin.html`) |
| Endpoints del backend | 45 |
| Última entrada del CHANGELOG | 24-nov-2026 (182 entradas con esta página) |

## Encabezados fijos del HTML

Ninguno: la página arma sus encabezados con JavaScript al cargar los datos.

## Scripts

- **Propios de la página:** ninguno (solo los compartidos).
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webAdminAscensosEditables`
- `webAdminBarcosAnterior`
- `webAdminBuscarClan`
- `webAdminBuscarInfiltrado`
- `webAdminBuscarMiembro`
- `webAdminBuscarMiembroSugerencias`
- `webAdminClanesExternos`
- `webAdminClanesFamilia`
- `webAdminCuentasDeNomMulti`
- `webAdminEditarAutorAscenso`
- `webAdminGanadoresTorneoDetalle`
- `webAdminGuardarGestion`
- `webAdminListaMiembrosClan`
- `webAdminMarcarVistoEnGrupo`
- `webAdminMisPermisos`
- `webAdminNomMultisAdmins`
- `webAdminNomMultisExistentes`
- `webAdminRegistrarNuevo`
- `webAdminRequisitosClanes`
- `webAdminRequisitosClanesSorteo`
- `webAdminSemanasDeTemporada`
- `webAdminSemanasRecientes`
- `webAdminSorteoModificar`
- `webAdminSorteoPlanificarGuardar`
- `webAdminSorteoRegistrar`
- `webAdminSorteosHoy`
- `webAdminTorneoModificar`
- `webAdminTorneoPlanificarGuardar`
- `webAdminTorneoRegistrar`
- `webAdminTorneoResolucionGuardar`
- `webAdminTorneosHoy`
- `webAdminUltimoRegistro`
- `webAdminVetar`
- `webAdminVetarClan`
- `webAdminVigenteGuardar`
- `webAdminVigenteListar`
- `webCRHistorialJugador`
- `webCRListaFilaPorId`
- `webCRListaGenerarPropuestas`
- `webCRListaGuardar`
- `webCRListaListar`
- `webCRListaPropuestas`
- `webCRListaVerificarYMarcar`
- `webLogin`
- `webMisCuentas`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/admin-buscar-clan-cinta-ancho.test.js`](../../test/admin-buscar-clan-cinta-ancho.test.js)
- [`test/admin-buscar-miembro-nombre-dom.test.js`](../../test/admin-buscar-miembro-nombre-dom.test.js)
- [`test/admin-buscar-miembro-scroll-dom.test.js`](../../test/admin-buscar-miembro-scroll-dom.test.js)
- [`test/admin-buscar-registrar-integrado-dom.test.js`](../../test/admin-buscar-registrar-integrado-dom.test.js)
- [`test/admin-clanes-externos-dom.test.js`](../../test/admin-clanes-externos-dom.test.js)
- [`test/admin-encabezado-tablas-opaco.test.js`](../../test/admin-encabezado-tablas-opaco.test.js)
- [`test/admin-ficha-clan-aspecto.test.js`](../../test/admin-ficha-clan-aspecto.test.js)
- [`test/admin-infiltrado-en-ficha-dom.test.js`](../../test/admin-infiltrado-en-ficha-dom.test.js)
- [`test/admin-relogin-sesion-vencida.test.js`](../../test/admin-relogin-sesion-vencida.test.js)
- [`test/admin-tres-tarjetas-torneos-sorteos-rango.test.js`](../../test/admin-tres-tarjetas-torneos-sorteos-rango.test.js)
- [`test/admin-vetar-en-ficha-dom.test.js`](../../test/admin-vetar-en-ficha-dom.test.js)
- [`test/api.test.js`](../../test/api.test.js)
- [`test/barcos-registro-anterior-dom.test.js`](../../test/barcos-registro-anterior-dom.test.js)
- [`test/cambio-rango-historial-dom.test.js`](../../test/cambio-rango-historial-dom.test.js)
- [`test/cambio-rango-verificar-dom.test.js`](../../test/cambio-rango-verificar-dom.test.js)
- [`test/clan-datos-ficha.test.js`](../../test/clan-datos-ficha.test.js)
- [`test/clan-ranking-roster.test.js`](../../test/clan-ranking-roster.test.js)
- [`test/clanes-por-tag-6e-enlaces.test.js`](../../test/clanes-por-tag-6e-enlaces.test.js)
- [`test/clanes-por-tag-6f.test.js`](../../test/clanes-por-tag-6f.test.js)
- [`test/foco-p4-dom.test.js`](../../test/foco-p4-dom.test.js)
- [`test/foco-resolucion-dom.test.js`](../../test/foco-resolucion-dom.test.js)
- [`test/modificar-sorteo-flujo-dom.test.js`](../../test/modificar-sorteo-flujo-dom.test.js)
- [`test/modificar-torneo-flujo-dom.test.js`](../../test/modificar-torneo-flujo-dom.test.js)
- [`test/modificar-torneo-precarga-dom.test.js`](../../test/modificar-torneo-precarga-dom.test.js)
- [`test/nav-permisos-dom.test.js`](../../test/nav-permisos-dom.test.js)
- [`test/noticias-pagina-dom.test.js`](../../test/noticias-pagina-dom.test.js)
- [`test/organizador-sorteos-nom-multi-dom.test.js`](../../test/organizador-sorteos-nom-multi-dom.test.js)
- [`test/torneo-principal-planificados-dom.test.js`](../../test/torneo-principal-planificados-dom.test.js)
- [`test/torneos-minimos-sorteo-obligatorio-dom.test.js`](../../test/torneos-minimos-sorteo-obligatorio-dom.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `admin.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «admin.html».
