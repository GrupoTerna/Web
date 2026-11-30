# `directorio.html` — Directorio

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 30-nov-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Los 4 clanes de la Familia Terna: estadísticas en vivo, directorio completo y busca tu progreso hacia el siguiente ascenso.

| Dato | Valor |
|---|---|
| Archivo | [`directorio.html`](../../directorio.html) (242 KB, con su JavaScript dentro) |
| Título | Directorio — Familia Terna |
| ¿La indexan los buscadores? | Sí, no está excluida en `robots.txt` |
| Endpoints del backend | 9 |
| Última entrada del CHANGELOG | 29-nov-2026 (92 entradas con esta página) |

## Encabezados fijos del HTML

Son los `h1` y `h2` escritos en el HTML; los que arma el JavaScript al cargar los datos no aparecen aquí.

- h1: Los 4 Clanes Terna
- h2: en medio. Este solo lo leen los lectores de pantalla (.h2-solo-sr, ver ); no cambia el aspecto. --> Tarjetas de los clanes
- h2: Busca tu perfil por nombre o tag
- h2: Comparar jugadores
- h2: Directorio por clan
- h2: Ingresos recientes

## Scripts

- **Propios de la página:** `assets/js/features/vista-grafica.js`, `assets/js/features/mini-historial.js`, `assets/js/features/promedio-general-guerra.js`, `assets/js/features/join-modal.js`, `https://gc.zgo.at/count.js`.
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webAdminActualizarRoster`
- `webAdminEstadoActualizacion`
- `webAdminMisPermisos`
- `webClanInfo`
- `webCompararJugadores`
- `webGuerraEnVivo`
- `webHistorialGuerraComparador`
- `webIngresosRecientes`
- `webRoster`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/clan-card.test.js`](../../test/clan-card.test.js)
- [`test/clanes-por-tag-6d.test.js`](../../test/clanes-por-tag-6d.test.js)
- [`test/directorio-actualizar-ingresos.test.js`](../../test/directorio-actualizar-ingresos.test.js)
- [`test/directorio-aviso-clan-vetado-dom.test.js`](../../test/directorio-aviso-clan-vetado-dom.test.js)
- [`test/directorio-clan-por-tag-dom.test.js`](../../test/directorio-clan-por-tag-dom.test.js)
- [`test/directorio-estatico.test.js`](../../test/directorio-estatico.test.js)
- [`test/directorio-filtro-accesibilidad-dom.test.js`](../../test/directorio-filtro-accesibilidad-dom.test.js)
- [`test/directorio-ingreso-vetar-dom.test.js`](../../test/directorio-ingreso-vetar-dom.test.js)
- [`test/directorio-ingreso-wsp-dom.test.js`](../../test/directorio-ingreso-wsp-dom.test.js)
- [`test/directorio-ingresos-clan-query-dom.test.js`](../../test/directorio-ingresos-clan-query-dom.test.js)
- [`test/directorio-ingresos-guerra-congelada-dom.test.js`](../../test/directorio-ingresos-guerra-congelada-dom.test.js)
- [`test/directorio-ingresos-orden-dom.test.js`](../../test/directorio-ingresos-orden-dom.test.js)
- [`test/directorio-ocultar-admins-dom.test.js`](../../test/directorio-ocultar-admins-dom.test.js)
- [`test/directorio-ocultar-clan-dom.test.js`](../../test/directorio-ocultar-clan-dom.test.js)
- [`test/directorio-ocultar-sin-pendientes-dom.test.js`](../../test/directorio-ocultar-sin-pendientes-dom.test.js)
- [`test/directorio-promedio-semana-dom.test.js`](../../test/directorio-promedio-semana-dom.test.js)
- [`test/directorio-roster-buscador-dom.test.js`](../../test/directorio-roster-buscador-dom.test.js)
- [`test/directorio-semana-una-linea.test.js`](../../test/directorio-semana-una-linea.test.js)
- [`test/directorio-solo-barcos-dom.test.js`](../../test/directorio-solo-barcos-dom.test.js)
- [`test/directorio-tope-grafica.test.js`](../../test/directorio-tope-grafica.test.js)
- [`test/grafica-lienzo-movil.test.js`](../../test/grafica-lienzo-movil.test.js)
- [`test/guerra-historial-valores-diarios.test.js`](../../test/guerra-historial-valores-diarios.test.js)
- [`test/mini-historial-alerta-clanes.test.js`](../../test/mini-historial-alerta-clanes.test.js)
- [`test/mini-historial-wsp.test.js`](../../test/mini-historial-wsp.test.js)
- [`test/minimo-cero-grafica.test.js`](../../test/minimo-cero-grafica.test.js)
- [`test/resalte-serie-grafica.test.js`](../../test/resalte-serie-grafica.test.js)
- [`test/vista-grafica-otras-paginas.test.js`](../../test/vista-grafica-otras-paginas.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `directorio.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «directorio.html».
