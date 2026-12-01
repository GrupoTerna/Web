# `permisos.html` — Permisos

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 30-nov-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

| Dato | Valor |
|---|---|
| Archivo | [`permisos.html`](../../permisos.html) (39 KB, con su JavaScript dentro) |
| Título | Permisos — Familia Terna |
| ¿La indexan los buscadores? | No: `robots.txt` pide que no (`Disallow: /permisos.html`) |
| Endpoints del backend | 4 |
| Última entrada del CHANGELOG | 30-nov-2026 (15 entradas con esta página) |

## Encabezados fijos del HTML

Son los `h1` y `h2` escritos en el HTML; los que arma el JavaScript al cargar los datos no aparecen aquí.

- h1: No tienes acceso a esta sección
- h1: Permisos de administradores
- h2: Accesos y actividad

## Scripts

- **Propios de la página:** ninguno (solo los compartidos).
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webAccesosListar`
- `webAdminMisPermisos`
- `webPermisosGuardar`
- `webPermisosListar`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/clanes-por-tag-6d.test.js`](../../test/clanes-por-tag-6d.test.js)
- [`test/nav-permisos-dom.test.js`](../../test/nav-permisos-dom.test.js)
- [`test/permisos-accesos-dom.test.js`](../../test/permisos-accesos-dom.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `permisos.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C; esta página no tiene apartado propio (se mira «Varias páginas u otros»).
