# `guerra.html` — Guerra en Vivo

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 30-nov-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Estado en vivo de la guerra de clanes de la Familia Terna: puntos, ataques restantes y ranking de los 4 clanes actualizados en tiempo real.

| Dato | Valor |
|---|---|
| Archivo | [`guerra.html`](../../guerra.html) (192 KB, con su JavaScript dentro) |
| Título | Guerra en Vivo — Familia Terna |
| ¿La indexan los buscadores? | Sí, no está excluida en `robots.txt` |
| Endpoints del backend | 12 |
| Última entrada del CHANGELOG | 24-nov-2026 (140 entradas con esta página) |

## Encabezados fijos del HTML

Son los `h1` y `h2` escritos en el HTML; los que arma el JavaScript al cargar los datos no aparecen aquí.

- h1: Control de guerra
- h2: 📊 Dashboard de guerra
- h2: Guerra de Hoy
- h2: 📈 Pronóstico del día
- h2: ⚠️ Pendientes de Atacar

## Scripts

- **Propios de la página:** `assets/js/features/mini-historial.js`, `assets/js/features/grid-guerra.js`, `https://gc.zgo.at/count.js`.
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webAdminActualizarRoster`
- `webAdminContenido`
- `webAdminEstadoActualizacion`
- `webAdminMisPermisos`
- `webAdminParticipacionHoyGuerra`
- `webAportesInactivos`
- `webClanInfo`
- `webGuerraEnVivo`
- `webGuerraLog`
- `webGuerraPendientes`
- `webGuerraPuestosDia`
- `webPronosticoGuerra`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/buscador-tablas-guerra.test.js`](../../test/buscador-tablas-guerra.test.js)
- [`test/guerra-clan-preseleccionado-dom.test.js`](../../test/guerra-clan-preseleccionado-dom.test.js)
- [`test/guerra-columna-hoy-dom.test.js`](../../test/guerra-columna-hoy-dom.test.js)
- [`test/guerra-cupos-desglose.test.js`](../../test/guerra-cupos-desglose.test.js)
- [`test/guerra-dashboard-dom.test.js`](../../test/guerra-dashboard-dom.test.js)
- [`test/guerra-estatico.test.js`](../../test/guerra-estatico.test.js)
- [`test/guerra-filtro-accesibilidad-dom.test.js`](../../test/guerra-filtro-accesibilidad-dom.test.js)
- [`test/guerra-historial-valores-diarios.test.js`](../../test/guerra-historial-valores-diarios.test.js)
- [`test/guerra-log-aspecto-historial.test.js`](../../test/guerra-log-aspecto-historial.test.js)
- [`test/guerra-mensajes-frescos-dom.test.js`](../../test/guerra-mensajes-frescos-dom.test.js)
- [`test/guerra-participacion-wsp-dom.test.js`](../../test/guerra-participacion-wsp-dom.test.js)
- [`test/guerra-pastilla-mensajes-dom.test.js`](../../test/guerra-pastilla-mensajes-dom.test.js)
- [`test/guerra-pastillas-ataques-dom.test.js`](../../test/guerra-pastillas-ataques-dom.test.js)
- [`test/guerra-pestanas-dias-estrechas.test.js`](../../test/guerra-pestanas-dias-estrechas.test.js)
- [`test/guerra-pronostico-fama-dia-dom.test.js`](../../test/guerra-pronostico-fama-dia-dom.test.js)
- [`test/guerra-valores-dia-tarjetas.test.js`](../../test/guerra-valores-dia-tarjetas.test.js)
- [`test/mini-historial-wsp.test.js`](../../test/mini-historial-wsp.test.js)
- [`test/movil-sin-desborde-revision.test.js`](../../test/movil-sin-desborde-revision.test.js)
- [`test/nav-escape-dom.test.js`](../../test/nav-escape-dom.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `guerra.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «guerra.html».
