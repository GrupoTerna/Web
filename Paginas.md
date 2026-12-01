# Páginas del sitio

> **Generado, no se edita a mano.** Para regenerarlo: `node scripts/generar-paginas.js` (con el repo `Backend` clonado al lado, cruza también los endpoints). Última generación: 30-nov-2026 (Lima).

Cada página es un `.html` de la raíz con su JavaScript dentro; no hay paso de compilación. El detalle de cómo funciona cada una está en [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`) y su historial en [`CHANGELOG.md`](CHANGELOG.md). **Cada página tiene además su propio README en `paginas/<página>/README.md`** (enlazado en la tabla).

**Scripts compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Resumen

| Página | Título | Tamaño | Endpoints | Scripts propios | README |
|---|---|---|---|---|---|
| `404.html` | Página no encontrada — Familia Terna | 6 KB | 0 | 0 | [`paginas/404/`](paginas/404/README.md) |
| `admin.html` | Admin — Familia Terna | 553 KB | 45 | 0 | [`paginas/admin/`](paginas/admin/README.md) |
| `clan.html` | Clan — Familia Terna | 58 KB | 4 | 4 | [`paginas/clan/`](paginas/clan/README.md) |
| `comunidad.html` | Comunidad — Familia Terna | 30 KB | 1 | 0 | [`paginas/comunidad/`](paginas/comunidad/README.md) |
| `directorio.html` | Directorio — Familia Terna | 242 KB | 9 | 5 | [`paginas/directorio/`](paginas/directorio/README.md) |
| `guerra.html` | Guerra en Vivo — Familia Terna | 192 KB | 12 | 3 | [`paginas/guerra/`](paginas/guerra/README.md) |
| `index.html` | Familia Terna — Comunidad Clash Royale | 83 KB | 5 | 2 | [`paginas/index/`](paginas/index/README.md) |
| `mensajes.html` | Mensajes — Familia Terna | 41 KB | 3 | 0 | [`paginas/mensajes/`](paginas/mensajes/README.md) |
| `noticias.html` | Noticias — Familia Terna | 41 KB | 2 | 0 | [`paginas/noticias/`](paginas/noticias/README.md) |
| `perfil.html` | Perfil de jugador — Familia Terna | 536 KB | 10 | 2 | [`paginas/perfil/`](paginas/perfil/README.md) |
| `permisos.html` | Permisos — Familia Terna | 39 KB | 4 | 0 | [`paginas/permisos/`](paginas/permisos/README.md) |
| `sorteo.html` | Ruleta de Sorteo — Familia Terna | 109 KB | 0 | 0 | [`paginas/sorteo/`](paginas/sorteo/README.md) |
| `torneos.html` | Torneos — Familia Terna | 41 KB | 2 | 1 | [`paginas/torneos/`](paginas/torneos/README.md) |

## Una sección por página

### `404.html`

- **Título:** Página no encontrada — Familia Terna.
- **Descripción (meta):** La página que buscas no existe en el portal de la Familia Terna. Vuelve al inicio o consulta el directorio de clanes.
- **Scripts propios:** ninguno (solo los compartidos).
- **Endpoints del backend:** ninguno en el HTML.

### `admin.html`

- **Título:** Admin — Familia Terna.
- **Scripts propios:** ninguno (solo los compartidos).
- **Endpoints del backend** (45): `webAdminAscensosEditables`, `webAdminBarcosAnterior`, `webAdminBuscarClan`, `webAdminBuscarInfiltrado`, `webAdminBuscarMiembro`, `webAdminBuscarMiembroSugerencias`, `webAdminClanesExternos`, `webAdminClanesFamilia`, `webAdminCuentasDeNomMulti`, `webAdminEditarAutorAscenso`, `webAdminGanadoresTorneoDetalle`, `webAdminGuardarGestion`, `webAdminListaMiembrosClan`, `webAdminMarcarVistoEnGrupo`, `webAdminMisPermisos`, `webAdminNomMultisAdmins`, `webAdminNomMultisExistentes`, `webAdminRegistrarNuevo`, `webAdminRequisitosClanes`, `webAdminRequisitosClanesSorteo`, `webAdminSemanasDeTemporada`, `webAdminSemanasRecientes`, `webAdminSorteoModificar`, `webAdminSorteoPlanificarGuardar`, `webAdminSorteoRegistrar`, `webAdminSorteosHoy`, `webAdminTorneoModificar`, `webAdminTorneoPlanificarGuardar`, `webAdminTorneoRegistrar`, `webAdminTorneoResolucionGuardar`, `webAdminTorneosHoy`, `webAdminUltimoRegistro`, `webAdminVetar`, `webAdminVetarClan`, `webAdminVigenteGuardar`, `webAdminVigenteListar`, `webCRHistorialJugador`, `webCRListaFilaPorId`, `webCRListaGenerarPropuestas`, `webCRListaGuardar`, `webCRListaListar`, `webCRListaPropuestas`, `webCRListaVerificarYMarcar`, `webLogin`, `webMisCuentas`.

### `clan.html`

- **Título:** Clan — Familia Terna.
- **Descripción (meta):** Dashboard de un clan de la Familia Terna: información general, roster completo y el resumen de guerra de esta semana.
- **Scripts propios:** `assets/js/features/vista-grafica.js`, `assets/js/features/mini-historial.js`, `assets/js/features/roster-tabla.js`, `assets/js/features/grid-guerra.js`.
- **Endpoints del backend** (4): `webClanCopas`, `webClanInfo`, `webGuerraEnVivo`, `webRoster`.

### `comunidad.html`

- **Título:** Comunidad — Familia Terna.
- **Descripción (meta):** Conoce la historia de la Familia Terna, la comunidad de Clash Royale fundada en 2024 por ᴳ乂ᵀ ⚜️ Caandre.
- **Scripts propios:** ninguno (solo los compartidos).
- **Endpoints del backend** (1): `webAscensosRecientes`.

### `directorio.html`

- **Título:** Directorio — Familia Terna.
- **Descripción (meta):** Los 4 clanes de la Familia Terna: estadísticas en vivo, directorio completo y busca tu progreso hacia el siguiente ascenso.
- **Scripts propios:** `assets/js/features/vista-grafica.js`, `assets/js/features/mini-historial.js`, `assets/js/features/promedio-general-guerra.js`, `assets/js/features/join-modal.js`, `https://gc.zgo.at/count.js`.
- **Endpoints del backend** (9): `webAdminActualizarRoster`, `webAdminEstadoActualizacion`, `webAdminMisPermisos`, `webClanInfo`, `webCompararJugadores`, `webGuerraEnVivo`, `webHistorialGuerraComparador`, `webIngresosRecientes`, `webRoster`.

### `guerra.html`

- **Título:** Guerra en Vivo — Familia Terna.
- **Descripción (meta):** Estado en vivo de la guerra de clanes de la Familia Terna: puntos, ataques restantes y ranking de los 4 clanes actualizados en tiempo real.
- **Scripts propios:** `assets/js/features/mini-historial.js`, `assets/js/features/grid-guerra.js`, `https://gc.zgo.at/count.js`.
- **Endpoints del backend** (12): `webAdminActualizarRoster`, `webAdminContenido`, `webAdminEstadoActualizacion`, `webAdminMisPermisos`, `webAdminParticipacionHoyGuerra`, `webAportesInactivos`, `webClanInfo`, `webGuerraEnVivo`, `webGuerraLog`, `webGuerraPendientes`, `webGuerraPuestosDia`, `webPronosticoGuerra`.

### `index.html`

- **Título:** Familia Terna — Comunidad Clash Royale.
- **Descripción (meta):** Portal de la Familia Terna: 4 clanes de Clash Royale. Consulta el directorio, tu progreso hacia ascensos y torneos, y el estado de guerra en vivo.
- **Scripts propios:** `assets/js/features/join-modal.js`, `https://gc.zgo.at/count.js`.
- **Endpoints del backend** (5): `webAniversarios`, `webClanInfo`, `webEstadisticasCartas`, `webGuerraEnVivo`, `webRankings`.

### `mensajes.html`

- **Título:** Mensajes — Familia Terna.
- **Scripts propios:** ninguno (solo los compartidos).
- **Endpoints del backend** (3): `webAdminCategorias`, `webAdminContenido`, `webAdminContenidoDocHtml`.

### `noticias.html`

- **Título:** Noticias — Familia Terna.
- **Scripts propios:** ninguno (solo los compartidos).
- **Endpoints del backend** (2): `webAdminNoticiasSemana`, `webAdminSemanasRecientes`.

### `perfil.html`

- **Título:** Perfil de jugador — Familia Terna.
- **Descripción (meta):** Perfil detallado de un jugador de la Familia Terna: estadísticas, progreso de ascenso, torneos y ranking en el clan.
- **Scripts propios:** `assets/js/ui/imagenes-respaldo.js`, `assets/js/features/mini-historial.js`.
- **Endpoints del backend** (10): `webAdminBuscarInfiltrado`, `webAdminMisPermisos`, `webAdminOtrasCuentas`, `webAdminVetar`, `webBattlelogJugador`, `webCofresJugador`, `webGuerraEnVivo`, `webHistorialGuerraComparador`, `webPerfil`, `webTorneosJugador`.

### `permisos.html`

- **Título:** Permisos — Familia Terna.
- **Scripts propios:** ninguno (solo los compartidos).
- **Endpoints del backend** (4): `webAccesosListar`, `webAdminMisPermisos`, `webPermisosGuardar`, `webPermisosListar`.

### `sorteo.html`

- **Título:** Ruleta de Sorteo — Familia Terna.
- **Descripción (meta):** Ruleta de sorteo en vivo de la Familia Terna — herramienta interna para administradores.
- **Scripts propios:** ninguno (solo los compartidos).
- **Endpoints del backend:** ninguno en el HTML.

### `torneos.html`

- **Título:** Torneos — Familia Terna.
- **Descripción (meta):** Torneos de la Familia Terna: calendario, resultados y ganadores de cada edición. Las inscripciones se comparten solo en nuestros grupos de WhatsApp.
- **Scripts propios:** `https://gc.zgo.at/count.js`.
- **Endpoints del backend** (2): `webHistorialTorneos`, `webTorneos`.
