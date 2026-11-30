# `torneos.html` — Torneos

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 30-nov-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Torneos de la Familia Terna: calendario, resultados y ganadores de cada edición. Las inscripciones se comparten solo en nuestros grupos de WhatsApp.

| Dato | Valor |
|---|---|
| Archivo | [`torneos.html`](../../torneos.html) (41 KB, con su JavaScript dentro) |
| Título | Torneos — Familia Terna |
| ¿La indexan los buscadores? | Sí, no está excluida en `robots.txt` |
| Endpoints del backend | 2 |
| Última entrada del CHANGELOG | 19-nov-2026 (21 entradas con esta página) |

## Encabezados fijos del HTML

Son los `h1` y `h2` escritos en el HTML; los que arma el JavaScript al cargar los datos no aparecen aquí.

- h1: Torneos Familia Terna

## Scripts

- **Propios de la página:** `https://gc.zgo.at/count.js`.
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webHistorialTorneos`
- `webTorneos`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/clanes-por-tag-6c.test.js`](../../test/clanes-por-tag-6c.test.js)
- [`test/movil-sin-desborde-revision.test.js`](../../test/movil-sin-desborde-revision.test.js)
- [`test/torneos-continuacion-dom.test.js`](../../test/torneos-continuacion-dom.test.js)
- [`test/torneos-dom.test.js`](../../test/torneos-dom.test.js)
- [`test/torneos-minimos-sorteo-obligatorio-dom.test.js`](../../test/torneos-minimos-sorteo-obligatorio-dom.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `torneos.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «index.html / torneos.html / noticias.html».
