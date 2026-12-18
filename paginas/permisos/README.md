# `permisos.html` — Permisos

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 18-dic-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

| Dato | Valor |
|---|---|
| Archivo | [`permisos.html`](../../permisos.html) (47 KB, con su JavaScript dentro) |
| Título | Permisos — Familia Terna |
| ¿La indexan los buscadores? | No: `robots.txt` pide que no (`Disallow: /permisos.html`) |
| Endpoints del backend | 5 |
| Última entrada del CHANGELOG | 13-dic-2026 (26 entradas con esta página) |

## Qué hay en la página, sección por sección

Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.

- Datos que pide la página y reparte entre varias secciones: `webPermisosManual`, `webPermisosGuardar`.

### 1. No tienes acceso a esta sección (`#sinAccesoSec`)

- Oculta al cargar: el JavaScript la muestra cuando corresponde.
- Etiqueta sobre el título: «Acceso restringido».
- Texto de apoyo: «Esta pantalla es solo para la administración de permisos. Si crees que esto es un error, contacta a la persona encargada.».
- Botones: «Volver al panel».
- Lo arma o actualiza el JavaScript: `mostrarSinAcceso()`.

### 2. Permisos de administradores (`#panelSec`)

- Oculta al cargar: el JavaScript la muestra cuando corresponde.
- Etiqueta sobre el título: «Panel de permisos».
- Apartados con título fijo: «Accesos y actividad».
- Texto de apoyo: «Quién ingresó a la web y cuándo. En línea es actividad en los últimos 5 minutos; Reciente , en los últimos 30. La hora es la de Lima. Solo cuenta a quienes tie…».
- Botones: «Cerrar sesión», «↻ Actualizar», «↻ Recargar».
- Campos: «Buscar administrador por nombre o tag».
- Zonas que llena el JavaScript al cargar: `accesosResumen`, `permisosMsg`.
- Lo arma o actualiza el JavaScript: `mostrarSinAcceso()`, `verificarAccesoYCargar()`, `pintarAccesos()`, `cargarAccesos()`, `cargarListado()`, `pintarLista()` y 15 más.
  - Columnas de las tablas que dibuja: «Administrador», «Estado», «Último ingreso», «Última actividad», «Ingresos», «Fallos», «Historial».
  - Títulos que dibuja: «Ver …».
  - Botones que dibuja: «👁 Ver manual», «📄 Descargar PDF», «Marcar todo», «Desmarcar todo», «Guardar».
- Datos que pide al backend: `webAdminMisPermisos`, `webAccesosListar`, `webPermisosListar`, `webPermisosGuardar`, `webPermisosManual`.


## Scripts

- **Propios de la página:** ninguno (solo los compartidos).
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webAccesosListar`
- `webAdminMisPermisos`
- `webPermisosGuardar`
- `webPermisosListar`
- `webPermisosManual`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/clanes-por-tag-6d.test.js`](../../test/clanes-por-tag-6d.test.js)
- [`test/generar-paginas.test.js`](../../test/generar-paginas.test.js)
- [`test/nav-permisos-dom.test.js`](../../test/nav-permisos-dom.test.js)
- [`test/permisos-accesos-dom.test.js`](../../test/permisos-accesos-dom.test.js)
- [`test/permisos-aviso-distintos-dom.test.js`](../../test/permisos-aviso-distintos-dom.test.js)
- [`test/permisos-cabecera-sin-desborde.test.js`](../../test/permisos-cabecera-sin-desborde.test.js)
- [`test/permisos-manual-dom.test.js`](../../test/permisos-manual-dom.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `permisos.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C; esta página no tiene apartado propio (se mira «Varias páginas u otros»).
