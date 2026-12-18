# Páginas del sitio

> **Generado, no se edita a mano.** Para regenerarlo: `node scripts/generar-paginas.js` (con el repo `Backend` clonado al lado, cruza también los endpoints). Última generación: 18-dic-2026 (Lima).

Cada página es un `.html` de la raíz con su JavaScript dentro; no hay paso de compilación. El detalle de cómo funciona cada una está en [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`) y su historial en [`CHANGELOG.md`](CHANGELOG.md). **Cada página tiene además su propio README en `paginas/<página>/README.md`** (enlazado en la tabla).

**Scripts compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Resumen

| Página | Título | Tamaño | Endpoints | Scripts propios | README |
|---|---|---|---|---|---|
| `404.html` | Página no encontrada — Familia Terna | 6 KB | 0 | 0 | [`paginas/404/`](paginas/404/README.md) |
| `admin.html` | Admin — Familia Terna | 598 KB | 50 | 0 | [`paginas/admin/`](paginas/admin/README.md) |
| `clan.html` | Clan — Familia Terna | 58 KB | 4 | 4 | [`paginas/clan/`](paginas/clan/README.md) |
| `comunidad.html` | Comunidad — Familia Terna | 30 KB | 1 | 0 | [`paginas/comunidad/`](paginas/comunidad/README.md) |
| `directorio.html` | Directorio — Familia Terna | 252 KB | 9 | 5 | [`paginas/directorio/`](paginas/directorio/README.md) |
| `guerra.html` | Guerra en Vivo — Familia Terna | 195 KB | 12 | 4 | [`paginas/guerra/`](paginas/guerra/README.md) |
| `index.html` | Familia Terna — Comunidad Clash Royale | 83 KB | 5 | 2 | [`paginas/index/`](paginas/index/README.md) |
| `mensajes.html` | Mensajes — Familia Terna | 41 KB | 3 | 0 | [`paginas/mensajes/`](paginas/mensajes/README.md) |
| `noticias.html` | Noticias — Familia Terna | 42 KB | 2 | 0 | [`paginas/noticias/`](paginas/noticias/README.md) |
| `perfil.html` | Perfil de jugador — Familia Terna | 536 KB | 10 | 2 | [`paginas/perfil/`](paginas/perfil/README.md) |
| `permisos.html` | Permisos — Familia Terna | 47 KB | 5 | 0 | [`paginas/permisos/`](paginas/permisos/README.md) |
| `sorteo.html` | Ruleta de Sorteo — Familia Terna | 112 KB | 3 | 0 | [`paginas/sorteo/`](paginas/sorteo/README.md) |
| `torneos.html` | Torneos — Familia Terna | 42 KB | 2 | 1 | [`paginas/torneos/`](paginas/torneos/README.md) |

## Una sección por página

### `404.html`

- **Título:** Página no encontrada — Familia Terna.
- **Descripción (meta):** La página que buscas no existe en el portal de la Familia Terna. Vuelve al inicio o consulta el directorio de clanes.
- **Scripts propios:** ninguno (solo los compartidos).
- **Secciones (1):** Esta página no existe. El detalle de cada una está en su README.
- **Endpoints del backend:** ninguno en el HTML.

### `admin.html`

- **Título:** Admin — Familia Terna.
- **Scripts propios:** ninguno (solo los compartidos).
- **Secciones (43):** Panel de administración · Resto de #panelSec (lo que queda fuera de los apartados siguientes) · Panel de administración · Tus cuentas · Cuentas a tu cargo · Buscar miembro · Registrar miembro nuevo · Bloque sin título fijo · Datos de gestión · Bloque #infiltradoPanel (su título lo arma el JavaScript) · Bloque #vetarMiembroBox (su título lo arma el JavaScript) · Buscar clan · Bloque sin título fijo · Bloque #clanInfiltradoPanel (su título lo arma el JavaScript) · Bloque #clanVetarBox (su título lo arma el JavaScript) · Clanes externos · Jugadores vigilados · Vigilar a otro jugador · Faltas · Permisos: no pedir celular · Agregar permiso · Torneos · Torneo vigente · Requisitos para participar en torneos · Ataques mínimos por semana por clan · Ataques a barcos permitidos por semana · Otros criterios · Ganadores del torneo más reciente · Sorteos · Sorteo vigente · Requisitos para participar en sorteos · Ataques mínimos por semana por clan · Ataques a barcos permitidos por semana · Torneos jugados mínimos por clan · Delta · Otros criterios · 🎡 Ruleta de sorteos · Cambio de rango · Cambio de rango vigente · Otros criterios · Otros criterios · Editar autor de ascenso · ventana: Bloque #ceVetoFondo (su título lo arma el JavaScript). El detalle de cada una está en su README.
- **Endpoints del backend** (50): `webAdminAscensosEditables`, `webAdminBarcosAnterior`, `webAdminBuscarClan`, `webAdminBuscarInfiltrado`, `webAdminBuscarMiembro`, `webAdminBuscarMiembroSugerencias`, `webAdminClanesExternos`, `webAdminClanesFamilia`, `webAdminCuentasDeNomMulti`, `webAdminEditarAutorAscenso`, `webAdminFaltas`, `webAdminFaltasDecidir`, `webAdminGanadoresTorneoDetalle`, `webAdminGuardarGestion`, `webAdminListaMiembrosClan`, `webAdminMarcarVistoEnGrupo`, `webAdminMisPermisos`, `webAdminNomMultisAdmins`, `webAdminNomMultisExistentes`, `webAdminRegistrarNuevo`, `webAdminRequisitosClanes`, `webAdminRequisitosClanesSorteo`, `webAdminSemanasDeTemporada`, `webAdminSemanasRecientes`, `webAdminSorteoModificar`, `webAdminSorteoPlanificarGuardar`, `webAdminSorteoRegistrar`, `webAdminSorteosHoy`, `webAdminTorneoModificar`, `webAdminTorneoPlanificarGuardar`, `webAdminTorneoRegistrar`, `webAdminTorneoResolucionGuardar`, `webAdminTorneosHoy`, `webAdminUltimoRegistro`, `webAdminVetar`, `webAdminVetarClan`, `webAdminVigenteGuardar`, `webAdminVigenteListar`, `webAdminVigiladoActualizar`, `webAdminVigiladoAgregar`, `webAdminVigilados`, `webCRHistorialJugador`, `webCRListaFilaPorId`, `webCRListaGenerarPropuestas`, `webCRListaGuardar`, `webCRListaListar`, `webCRListaPropuestas`, `webCRListaVerificarYMarcar`, `webLogin`, `webMisCuentas`.

### `clan.html`

- **Título:** Clan — Familia Terna.
- **Descripción (meta):** Dashboard de un clan de la Familia Terna: información general, roster completo y el resumen de guerra de esta semana.
- **Scripts propios:** `assets/js/features/vista-grafica.js`, `assets/js/features/mini-historial.js`, `assets/js/features/roster-tabla.js`, `assets/js/features/grid-guerra.js`.
- **Secciones (9):** Resto de #clanSec (lo que queda fuera de los apartados siguientes) · Dashboard de clan · Directorio por clan · Guerra · Resumen de guerra de esta semana · Guerra · 🗓️ Valores semanales · Evolución · Copas del clan. El detalle de cada una está en su README.
- **Endpoints del backend** (4): `webClanCopas`, `webClanInfo`, `webGuerraEnVivo`, `webRoster`.

### `comunidad.html`

- **Título:** Comunidad — Familia Terna.
- **Descripción (meta):** Conoce la historia de la Familia Terna, la comunidad de Clash Royale fundada en 2024 por ᴳ乂ᵀ ⚜️ Caandre.
- **Scripts propios:** ninguno (solo los compartidos).
- **Secciones (10):** La Familia Terna · ¿Qué es la ᴳ乂ᵀ ⚜️ Familia Terna? · Nuestra Historia · La Administración · Organización · Compromiso Terna · Guerra de Clanes · Ascensos y Descensos · Convivencia · Comunicación. El detalle de cada una está en su README.
- **Endpoints del backend** (1): `webAscensosRecientes`.

### `directorio.html`

- **Título:** Directorio — Familia Terna.
- **Descripción (meta):** Los 4 clanes de la Familia Terna: estadísticas en vivo, directorio completo y busca tu progreso hacia el siguiente ascenso.
- **Scripts propios:** `assets/js/features/vista-grafica.js`, `assets/js/features/mini-historial.js`, `assets/js/features/promedio-general-guerra.js`, `assets/js/features/join-modal.js`, `https://gc.zgo.at/count.js`.
- **Secciones (10):** Los 4 Clanes Terna · Cargando clan… · Cargando clan… · Cargando clan… · Cargando clan… · Busca tu perfil por nombre o tag · Comparar jugadores · Directorio por clan · Ingresos recientes · ventana: ¿Cómo unirte?. El detalle de cada una está en su README.
- **Endpoints del backend** (9): `webAdminActualizarRoster`, `webAdminEstadoActualizacion`, `webAdminMisPermisos`, `webClanInfo`, `webCompararJugadores`, `webGuerraEnVivo`, `webHistorialGuerraComparador`, `webIngresosRecientes`, `webRoster`.

### `guerra.html`

- **Título:** Guerra en Vivo — Familia Terna.
- **Descripción (meta):** Estado en vivo de la guerra de clanes de la Familia Terna: puntos, ataques restantes y ranking de los 4 clanes actualizados en tiempo real.
- **Scripts propios:** `assets/js/features/mini-historial.js`, `assets/js/features/grid-guerra.js`, `assets/js/features/pdf-temporada.js`, `https://gc.zgo.at/count.js`.
- **Secciones (9):** Control de guerra · 📊 Dashboard de guerra · Guerra de Hoy · 📈 Pronóstico del día · ⚠️ Pendientes de Atacar · 🔁 Participación de Hoy (Reemplazos) · 🗂️ Valores diarios · 🗓️ Valores semanales · 📜 Log de Guerra (Histórico). El detalle de cada una está en su README.
- **Endpoints del backend** (12): `webAdminActualizarRoster`, `webAdminContenido`, `webAdminEstadoActualizacion`, `webAdminMisPermisos`, `webAdminParticipacionHoyGuerra`, `webAportesInactivos`, `webClanInfo`, `webGuerraEnVivo`, `webGuerraLog`, `webGuerraPendientes`, `webGuerraPuestosDia`, `webPronosticoGuerra`.

### `index.html`

- **Título:** Familia Terna — Comunidad Clash Royale.
- **Descripción (meta):** Portal de la Familia Terna: 4 clanes de Clash Royale. Consulta el directorio, tu progreso hacia ascensos y torneos, y el estado de guerra en vivo.
- **Scripts propios:** `assets/js/features/join-modal.js`, `https://gc.zgo.at/count.js`.
- **Secciones (16):** El cuartel general de la Familia Terna . · ¿Nuevo en la Familia Terna? · Resto de #clanes (lo que queda fuera de los apartados siguientes) · Nuestros Clanes · Los 4 Clanes Terna · Cargando clan… · Cargando clan… · Cargando clan… · Cargando clan… · Ingresos recientes · Los números que mueven a la comunidad · 🏆 Top de la semana · Aniversarios en la Familia · Redes Oficiales · Bloque #tagline-cierre (su título lo arma el JavaScript) · ventana: ¿Cómo unirte?. El detalle de cada una está en su README.
- **Endpoints del backend** (5): `webAniversarios`, `webClanInfo`, `webEstadisticasCartas`, `webGuerraEnVivo`, `webRankings`.

### `mensajes.html`

- **Título:** Mensajes — Familia Terna.
- **Scripts propios:** ninguno (solo los compartidos).
- **Secciones (15):** Mensajes · Mensajes automáticos · Guerra, entrenamiento y mazos · Día de guerra, entrenamiento y mazos · Mensaje de ataques pendientes · Torneos, sorteos y ascensos · Torneos · Sorteos · Cambio de rango · Mensajes que no suelen enviarse · Bienvenida de miembros · Aplicación de iniciales en iPhone · Etiqueta de miembro en grupos de WhatsApp · Solicitud de número de teléfono · Descripción de grupos de WSP. El detalle de cada una está en su README.
- **Endpoints del backend** (3): `webAdminCategorias`, `webAdminContenido`, `webAdminContenidoDocHtml`.

### `noticias.html`

- **Título:** Noticias — Familia Terna.
- **Scripts propios:** ninguno (solo los compartidos).
- **Secciones (1):** Noticias. El detalle de cada una está en su README.
- **Endpoints del backend** (2): `webAdminNoticiasSemana`, `webAdminSemanasRecientes`.

### `perfil.html`

- **Título:** Perfil de jugador — Familia Terna.
- **Descripción (meta):** Perfil detallado de un jugador de la Familia Terna: estadísticas, progreso de ascenso, torneos y ranking en el clan.
- **Scripts propios:** `assets/js/ui/imagenes-respaldo.js`, `assets/js/features/mini-historial.js`.
- **Secciones (35):** Resto de #perfilSec (lo que queda fuera de los apartados siguientes) · Perfil del jugador · Competitivo · Evolución · Ranking en el clan · Copas · Ataques por semana · Medallas por semana · Barcos por semana · Mazo actual · Cartas equipadas ahora mismo · Personal · Carta favorita · Actividad · Batallas más recientes · Guerra · Historial de guerra · Administración · ¿Es infiltrado? · Actividad · Ciclo de cofres · Colección completa de cartas · Cartas de mazo · Bloque #mColeccionTitDesbloq (su título lo arma el JavaScript) · Cartas de torre · Bloque #mTorresTitDesbloq (su título lo arma el JavaScript) · Insignias y logros · Insignias · Insignias y logros · Logros · Actividad · Progreso de eventos y modos · ventana: Costo de mejora · ventana: Busca mazos en RoyaleAPI · ventana: Niveles, evoluciones y héroes. El detalle de cada una está en su README.
- **Endpoints del backend** (10): `webAdminBuscarInfiltrado`, `webAdminMisPermisos`, `webAdminOtrasCuentas`, `webAdminVetar`, `webBattlelogJugador`, `webCofresJugador`, `webGuerraEnVivo`, `webHistorialGuerraComparador`, `webPerfil`, `webTorneosJugador`.

### `permisos.html`

- **Título:** Permisos — Familia Terna.
- **Scripts propios:** ninguno (solo los compartidos).
- **Secciones (2):** No tienes acceso a esta sección · Permisos de administradores. El detalle de cada una está en su README.
- **Endpoints del backend** (5): `webAccesosListar`, `webAdminMisPermisos`, `webPermisosGuardar`, `webPermisosListar`, `webPermisosManual`.

### `sorteo.html`

- **Título:** Ruleta de Sorteo — Familia Terna.
- **Descripción (meta):** Ruleta de sorteo en vivo de la Familia Terna — herramienta interna para administradores.
- **Scripts propios:** ninguno (solo los compartidos).
- **Secciones (1):** Ganadores de hoy 0. El detalle de cada una está en su README.
- **Endpoints del backend** (3): `webAdminBuscarMiembroSugerencias`, `webAdminVigenteListar`, `webSorteoCalificados`.

### `torneos.html`

- **Título:** Torneos — Familia Terna.
- **Descripción (meta):** Torneos de la Familia Terna: calendario, resultados y ganadores de cada edición. Las inscripciones se comparten solo en nuestros grupos de WhatsApp.
- **Scripts propios:** `https://gc.zgo.at/count.js`.
- **Secciones (5):** Torneos Familia Terna · 🏆 Ganadores del torneo más reciente · Torneos recientes · 🏛️ Salón de la fama · 🏆 Ranking de victorias en torneos. El detalle de cada una está en su README.
- **Endpoints del backend** (2): `webHistorialTorneos`, `webTorneos`.
