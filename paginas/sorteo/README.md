# `sorteo.html` — Ruleta de Sorteo

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 30-nov-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Ruleta de sorteo en vivo de la Familia Terna — herramienta interna para administradores.

| Dato | Valor |
|---|---|
| Archivo | [`sorteo.html`](../../sorteo.html) (109 KB, con su JavaScript dentro) |
| Título | Ruleta de Sorteo — Familia Terna |
| ¿La indexan los buscadores? | No: `robots.txt` pide que no (`Disallow: /sorteo.html`) |
| Endpoints del backend | 0 |
| Última entrada del CHANGELOG | 06-nov-2026 (44 entradas con esta página) |

## Encabezados fijos del HTML

Son los `h1` y `h2` escritos en el HTML; los que arma el JavaScript al cargar los datos no aparecen aquí.

- h2: Ganadores de hoy 0
- h2: Reglas del sorteo
- h2: Participantes 0

## Scripts

- **Propios de la página:** ninguno (solo los compartidos).
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Ninguno en el HTML: esta página no llama al Web App de Apps Script con un nombre de acción propio (puede leer los JSON estáticos o los scripts compartidos).

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/clanes-por-tag-6c.test.js`](../../test/clanes-por-tag-6c.test.js)
- [`test/sorteo-accesibilidad.test.js`](../../test/sorteo-accesibilidad.test.js)
- [`test/sorteo-exportar-drive.test.js`](../../test/sorteo-exportar-drive.test.js)
- [`test/sorteo-hora-acta.test.js`](../../test/sorteo-hora-acta.test.js)
- [`test/sorteo-participantes-manuales.test.js`](../../test/sorteo-participantes-manuales.test.js)
- [`test/sorteo-premios-extra-dom.test.js`](../../test/sorteo-premios-extra-dom.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `sorteo.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «sorteo.html».
