# `clan.html` — Clan

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 30-nov-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Dashboard de un clan de la Familia Terna: información general, roster completo y el resumen de guerra de esta semana.

| Dato | Valor |
|---|---|
| Archivo | [`clan.html`](../../clan.html) (58 KB, con su JavaScript dentro) |
| Título | Clan — Familia Terna |
| ¿La indexan los buscadores? | Sí, no está excluida en `robots.txt` |
| Endpoints del backend | 4 |
| Última entrada del CHANGELOG | 24-nov-2026 (27 entradas con esta página) |

## Encabezados fijos del HTML

Son los `h1` y `h2` escritos en el HTML; los que arma el JavaScript al cargar los datos no aparecen aquí.

- h2: Directorio por clan
- h2: Resumen de guerra de esta semana
- h2: 🗓️ Valores semanales
- h2: Copas del clan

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

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/clan-badges-archivos.test.js`](../../test/clan-badges-archivos.test.js)
- [`test/clan-card.test.js`](../../test/clan-card.test.js)
- [`test/clan-coincide-por-tag.test.js`](../../test/clan-coincide-por-tag.test.js)
- [`test/clan-copas-grafica.test.js`](../../test/clan-copas-grafica.test.js)
- [`test/clan-datos-ficha.test.js`](../../test/clan-datos-ficha.test.js)
- [`test/clan-directorio-por-clan-dom.test.js`](../../test/clan-directorio-por-clan-dom.test.js)
- [`test/clan-ranking-roster.test.js`](../../test/clan-ranking-roster.test.js)
- [`test/grafica-lienzo-movil.test.js`](../../test/grafica-lienzo-movil.test.js)
- [`test/index-clan-estatico.test.js`](../../test/index-clan-estatico.test.js)
- [`test/vista-grafica-otras-paginas.test.js`](../../test/vista-grafica-otras-paginas.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `clan.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «clan.html».
