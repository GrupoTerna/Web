# `404.html` — Página no encontrada

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 18-dic-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

La página que buscas no existe en el portal de la Familia Terna. Vuelve al inicio o consulta el directorio de clanes.

| Dato | Valor |
|---|---|
| Archivo | [`404.html`](../../404.html) (6 KB, con su JavaScript dentro) |
| Título | Página no encontrada — Familia Terna |
| ¿La indexan los buscadores? | Sí, no está excluida en `robots.txt` |
| Endpoints del backend | 0 |
| Última entrada del CHANGELOG | 19-oct-2026 (3 entradas con esta página) |

## Qué hay en la página, sección por sección

Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.

### 1. Esta página no existe

- Etiqueta sobre el título: «Error 404».
- Texto de apoyo: «El enlace que seguiste está roto o la página se movió. Vuelve al inicio o revisa el directorio de los 4 clanes de la Familia Terna.».
- Botones: «Ir al inicio», «Ver directorio».


## Scripts

- **Propios de la página:** ninguno (solo los compartidos).
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Ninguno en el HTML: esta página no llama al Web App de Apps Script con un nombre de acción propio (puede leer los JSON estáticos o los scripts compartidos).

## Pruebas

Ninguna prueba de `test/` nombra esta página.

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `404.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C; esta página no tiene apartado propio (se mira «Varias páginas u otros»).
