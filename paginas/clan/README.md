# `clan.html` — Clan

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 18-dic-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Dashboard de un clan de la Familia Terna: información general, roster completo y el resumen de guerra de esta semana.

| Dato | Valor |
|---|---|
| Archivo | [`clan.html`](../../clan.html) (58 KB, con su JavaScript dentro) |
| Título | Clan — Familia Terna |
| ¿La indexan los buscadores? | Sí, no está excluida en `robots.txt` |
| Endpoints del backend | 4 |
| Última entrada del CHANGELOG | 13-dic-2026 (31 entradas con esta página) |

## Qué hay en la página, sección por sección

Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.

- Datos que pide la página y reparte entre varias secciones: `webRoster`, `webGuerraEnVivo`, `webAdminTagsConWsp`, `webAdminTagsClanesSospechosos`, `webPerfil`, `webAdminClanesSospechososJugador`, `webHistorialGuerraComparador`.

### 1. Resto de #clanSec (lo que queda fuera de los apartados siguientes) (`#clanSec`)

- Zonas que llena el JavaScript al cargar: `clanError`, `clanSemanalesCard`, `clanCopasCard`.
- Lo arma o actualiza el JavaScript: `mostrarErrorClan()`, `renderClanValoresSemanales()`, `cargarClan()`, `clanSemanalesOpciones()`, `aplicarFiltroLetraGrid()`, `clanObtenerInfo()` y 17 más.
- Datos que pide al backend: `webClanInfo`, `webRoster`.

### 2. Dashboard de clan

- Zonas que llena el JavaScript al cargar: `clanActualizadoTxt`, `clanInfoWrap`.
- Lo arma o actualiza el JavaScript: `renderClanBasico()`, `cargarClan()`, `clanFichaHtml()`, `clanObtenerInfo()`, `clanObtenerRoster()`, `clanCoincide()` y 6 más.
  - Botones que dibuja: «…RoyaleAPI», «…CWStats».
- Datos que pide al backend: `webClanInfo`, `webRoster`.

### 3. Directorio por clan

- Texto de apoyo: «Ver en el Directorio →».
- Enlaces: «Ver en el Directorio →».
- Zonas que llena el JavaScript al cargar: `rosterLetraFilter`, `rosterBuscador`, `rosterWrap`.
- Lo arma o actualiza el JavaScript: `renderClanRoster()`, `cargarClan()`, `aplicarFiltrosRoster()`, `renderRosterClan()`, `clanObtenerInfo()`, `clanObtenerRoster()` y 17 más.
  - Títulos que dibuja: «… (… miembro…)».
  - Botones que dibuja: «✕ Quitar filtros», «Seleccionar todo», «Desmarcar todo», «Cancelar», «Aceptar», «✕ Quitar orden».
  - Campos que dibuja: «Buscar valor…», «Valor…».
- Datos que pide al backend: `webClanInfo`, `webRoster`.

### 4. Guerra


### 5. Resumen de guerra de esta semana (`#clanGuerraTitulo`)

- Zonas que llena el JavaScript al cargar: `clanGuerraWrap`.
- Lo arma o actualiza el JavaScript: `renderClanGuerra()`, `cargarGuerraClan()`, `clanCoincide()`, `tagDeNombreClanPagina()`, `clanObtenerGuerra()`, `normTagClanPagina()` y 2 más.
- Datos que pide al backend: `webGuerraEnVivo`.

### 6. Guerra


### 7. 🗓️ Valores semanales

- Botones: «Solo con 0 ataques».
- Filtro «Año de los valores semanales» (lo llena el JavaScript).
- Filtro «Temporada de los valores semanales» (lo llena el JavaScript).
- Zonas que llena el JavaScript al cargar: `controlTemporadaBuscador`, `controlTemporadaLetraFilter`, `controlTemporadaWrap`.
- Lo arma o actualiza el JavaScript: `clanSemanalesPintarSelectores()`, `clanSemanalesPintarTabla()`, `renderClanValoresSemanales()`, `actualizarBotonSoloCero()`, `actualizarPastillasAtaques()`, `clanSemanalesFuente()` y 40 más.
  - Columnas de las tablas que dibuja: «Ataques», «Medallas», «Barcos».
  - Botones que dibuja: «⧉ Copiar», «⬇ CSV», «Seleccionar todo», «Desmarcar todo», «Cancelar», «Aceptar», «✕ Quitar orden».
  - Campos que dibuja: «Valor…», «Buscar valor…».

### 8. Evolución


### 9. Copas del clan

- Lo arma o actualiza el JavaScript: `cargarCopasClan()`, `clanCopasAviso()`, `vistaGraficaMontar()`, `clanCopasSvg()`, `vistaGraficaPintar()`, `vistaGraficaVisibles()` y 4 más.
  - Botones que dibuja: «Últimas … temporadas».
- Datos que pide al backend: `webClanCopas`.


## Scripts

- **Propios de la página:** `assets/js/features/vista-grafica.js`, `assets/js/features/mini-historial.js`, `assets/js/features/roster-tabla.js`, `assets/js/features/grid-guerra.js`.
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webClanCopas`
- `webClanInfo`
- `webGuerraEnVivo`
- `webRoster`

Todos tienen su `accion === '…'` en el backend.

Los scripts propios de la página piden además (no aparecen en el HTML): `webAdminClanesSospechososJugador`, `webAdminTagsClanesSospechosos`, `webAdminTagsConWsp`, `webHistorialGuerraComparador`, `webPerfil`.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/clan-badges-archivos.test.js`](../../test/clan-badges-archivos.test.js)
- [`test/clan-card.test.js`](../../test/clan-card.test.js)
- [`test/clan-coincide-por-tag.test.js`](../../test/clan-coincide-por-tag.test.js)
- [`test/clan-copas-grafica.test.js`](../../test/clan-copas-grafica.test.js)
- [`test/clan-datos-ficha.test.js`](../../test/clan-datos-ficha.test.js)
- [`test/clan-directorio-por-clan-dom.test.js`](../../test/clan-directorio-por-clan-dom.test.js)
- [`test/clan-ranking-roster.test.js`](../../test/clan-ranking-roster.test.js)
- [`test/fichas-textos-largos-celular.test.js`](../../test/fichas-textos-largos-celular.test.js)
- [`test/grafica-lienzo-movil.test.js`](../../test/grafica-lienzo-movil.test.js)
- [`test/html-scripts-sin-indefinidos.test.js`](../../test/html-scripts-sin-indefinidos.test.js)
- [`test/index-clan-estatico.test.js`](../../test/index-clan-estatico.test.js)
- [`test/sw-cache-tope.test.js`](../../test/sw-cache-tope.test.js)
- [`test/vista-grafica-otras-paginas.test.js`](../../test/vista-grafica-otras-paginas.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `clan.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «clan.html».
