# `noticias.html` — Noticias

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 18-dic-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

| Dato | Valor |
|---|---|
| Archivo | [`noticias.html`](../../noticias.html) (42 KB, con su JavaScript dentro) |
| Título | Noticias — Familia Terna |
| ¿La indexan los buscadores? | No: `robots.txt` pide que no (`Disallow: /noticias.html`) |
| Endpoints del backend | 2 |
| Última entrada del CHANGELOG | 13-dic-2026 (5 entradas con esta página) |

## Qué hay en la página, sección por sección

Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.

- Datos que pide la página y reparte entre varias secciones: `webAdminSemanasRecientes`.

### 1. Noticias (`#panelSec`)

- Oculta al cargar: el JavaScript la muestra cuando corresponde.
- Etiqueta sobre el título: «Resumen de la semana de guerra».
- Apartados con título fijo: «Noticias de la semana».
- Texto de apoyo: «El resumen de lo que pasó en los clanes durante la semana de guerra, para no tener que armarlo a mano. Elige la semana y el tablero se arma solo.».
- Botones: «Cerrar sesión», «↻ Actualizar».
- Filtro «Semana»: «Cargando semanas…».
- Zonas que llena el JavaScript al cargar: `noticiasMsg`.
- Lo arma o actualiza el JavaScript: `noticiasSemanaElegida()`, `poblarSelectorNoticias()`, `cargarNoticias()`, `renderNoticias()`, `iniciarNoticias()`, `mostrarPanel()` y 22 más.
  - Columnas de las tablas que dibuja: «Jugador», «Ataques», «Ganados», «Perdidos».
  - Títulos que dibuja: «…: … sin ningún ataque», «…: detalle por jugador (…)», «Ver los … cambios», «Ver los … movimientos».
- Datos que pide al backend: `webAdminNoticiasSemana`, `webAdminSemanasRecientes`.


## Scripts

- **Propios de la página:** ninguno (solo los compartidos).
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webAdminNoticiasSemana`
- `webAdminSemanasRecientes`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/clanes-por-tag-6d.test.js`](../../test/clanes-por-tag-6d.test.js)
- [`test/clanes-por-tag-6e.test.js`](../../test/clanes-por-tag-6e.test.js)
- [`test/noticias-pagina-dom.test.js`](../../test/noticias-pagina-dom.test.js)
- [`test/noticias-textos-largos-celular.test.js`](../../test/noticias-textos-largos-celular.test.js)
- [`test/resalte-serie-grafica.test.js`](../../test/resalte-serie-grafica.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `noticias.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «index.html / torneos.html / noticias.html».
