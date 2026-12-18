# `mensajes.html` — Mensajes

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 18-dic-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

| Dato | Valor |
|---|---|
| Archivo | [`mensajes.html`](../../mensajes.html) (42 KB, con su JavaScript dentro) |
| Título | Mensajes — Familia Terna |
| ¿La indexan los buscadores? | No: `robots.txt` pide que no (`Disallow: /mensajes.html`) |
| Endpoints del backend | 3 |
| Última entrada del CHANGELOG | 18-dic-2026 (15 entradas con esta página) |

## Qué hay en la página, sección por sección

Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.

- Datos que pide la página y reparte entre varias secciones: `webAdminCategorias`, `webAdminContenido`, `webAdminContenidoDocHtml`.

### 1. Mensajes

- Etiqueta sobre el título: «Mensajes para WhatsApp».
- Botones: «Cerrar sesión».
- Lo arma o actualiza el JavaScript: `mostrarPanel()`, `initMensajesAutomaticos()`, `manejarRespuestaAuth()`, `cargarContenidoCategoria()`, `cargarGrupoToggle()`, `irALogin()` y 2 más.
  - Botones que dibuja: «📄 Ver original», «⬇ Descargar PDF», «⧉ Copiar».
- Datos que pide al backend: `webAdminCategorias`, `webAdminContenido`, `webAdminContenidoDocHtml`.

### 2. Mensajes automáticos


### 3. Guerra, entrenamiento y mazos

- Texto de apoyo: «Preparación de guerra, estándar para todos los clanes: en Entrenamiento se piden las defensas de barcos, en Mazos se pide revisar RoyaleAPI para actualizar el…».

### 4. Día de guerra, entrenamiento y mazos

- Botones: «↻», «Guerra», «Entrenamiento», «Mazos».

### 5. Mensaje de ataques pendientes

- Botones: «↻».

### 6. Torneos, sorteos y ascensos

- Texto de apoyo: «Mensajes de torneos, sorteos y cambios de rango. Ábrelo para copiarlo o descargarlo.».

### 7. Torneos

- Botones: «↻», «Participantes», «Ganadores».

### 8. Sorteos

- Botones: «↻», «Participantes», «Ganadores».

### 9. Cambio de rango

- Botones: «↻».

### 10. Mensajes que no suelen enviarse

- Texto de apoyo: «Bienvenida e iniciales se envían una sola vez a cada persona; etiqueta y número de teléfono se piden esporádicamente; la descripción de grupos no se le envía a…».

### 11. Bienvenida de miembros

- Botones: «↻».

### 12. Aplicación de iniciales en iPhone

- Botones: «↻».

### 13. Etiqueta de miembro en grupos de WhatsApp

- Botones: «↻».

### 14. Solicitud de número de teléfono

- Botones: «↻».

### 15. Descripción de grupos de WSP

- Botones: «↻».


## Scripts

- **Propios de la página:** ninguno (solo los compartidos).
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webAdminCategorias`
- `webAdminContenido`
- `webAdminContenidoDocHtml`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/clanes-por-tag-6c.test.js`](../../test/clanes-por-tag-6c.test.js)
- [`test/mensajes-doc-original-limpio.test.js`](../../test/mensajes-doc-original-limpio.test.js)
- [`test/movil-sin-desborde-revision.test.js`](../../test/movil-sin-desborde-revision.test.js)
- [`test/nav-permisos-dom.test.js`](../../test/nav-permisos-dom.test.js)
- [`test/noticias-pagina-dom.test.js`](../../test/noticias-pagina-dom.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `mensajes.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C; esta página no tiene apartado propio (se mira «Varias páginas u otros»).
