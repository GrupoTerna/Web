# `perfil.html` — Perfil de jugador

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 30-nov-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Perfil detallado de un jugador de la Familia Terna: estadísticas, progreso de ascenso, torneos y ranking en el clan.

| Dato | Valor |
|---|---|
| Archivo | [`perfil.html`](../../perfil.html) (536 KB, con su JavaScript dentro) |
| Título | Perfil de jugador — Familia Terna |
| ¿La indexan los buscadores? | Sí, no está excluida en `robots.txt` |
| Endpoints del backend | 10 |
| Última entrada del CHANGELOG | 30-nov-2026 (159 entradas con esta página) |

## Encabezados fijos del HTML

Ninguno: la página arma sus encabezados con JavaScript al cargar los datos.

## Scripts

- **Propios de la página:** `assets/js/ui/imagenes-respaldo.js`, `assets/js/features/mini-historial.js`.
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webAdminBuscarInfiltrado`
- `webAdminMisPermisos`
- `webAdminOtrasCuentas`
- `webAdminVetar`
- `webBattlelogJugador`
- `webCofresJugador`
- `webGuerraEnVivo`
- `webHistorialGuerraComparador`
- `webPerfil`
- `webTorneosJugador`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/admin-ficha-clan-aspecto.test.js`](../../test/admin-ficha-clan-aspecto.test.js)
- [`test/clan-ranking-roster.test.js`](../../test/clan-ranking-roster.test.js)
- [`test/clanes-por-tag-6d.test.js`](../../test/clanes-por-tag-6d.test.js)
- [`test/clanes-por-tag-6f.test.js`](../../test/clanes-por-tag-6f.test.js)
- [`test/foco-p4-dom.test.js`](../../test/foco-p4-dom.test.js)
- [`test/grafica-lienzo-movil.test.js`](../../test/grafica-lienzo-movil.test.js)
- [`test/imagenes-respaldo-dom.test.js`](../../test/imagenes-respaldo-dom.test.js)
- [`test/insignia-maestria-respaldo-carta.test.js`](../../test/insignia-maestria-respaldo-carta.test.js)
- [`test/mini-historial-wsp.test.js`](../../test/mini-historial-wsp.test.js)
- [`test/minimo-cero-grafica.test.js`](../../test/minimo-cero-grafica.test.js)
- [`test/movil-sin-desborde-revision.test.js`](../../test/movil-sin-desborde-revision.test.js)
- [`test/perfil-acumulado-semanal-grafica.test.js`](../../test/perfil-acumulado-semanal-grafica.test.js)
- [`test/perfil-alerta-clanes-dom.test.js`](../../test/perfil-alerta-clanes-dom.test.js)
- [`test/perfil-barcos-vs-ataques-grafica.test.js`](../../test/perfil-barcos-vs-ataques-grafica.test.js)
- [`test/perfil-coleccion-maximo.test.js`](../../test/perfil-coleccion-maximo.test.js)
- [`test/perfil-copas-grafica.test.js`](../../test/perfil-copas-grafica.test.js)
- [`test/perfil-ctx-guerra.test.js`](../../test/perfil-ctx-guerra.test.js)
- [`test/perfil-eje-x-grafica.test.js`](../../test/perfil-eje-x-grafica.test.js)
- [`test/perfil-enlaces-externos.test.js`](../../test/perfil-enlaces-externos.test.js)
- [`test/perfil-fichas-sin-huecos.test.js`](../../test/perfil-fichas-sin-huecos.test.js)
- [`test/perfil-historial-guerra-tarjeta.test.js`](../../test/perfil-historial-guerra-tarjeta.test.js)
- [`test/perfil-historial-periodindex.test.js`](../../test/perfil-historial-periodindex.test.js)
- [`test/perfil-infiltrado-tarjeta.test.js`](../../test/perfil-infiltrado-tarjeta.test.js)
- [`test/perfil-logros-formato.test.js`](../../test/perfil-logros-formato.test.js)
- [`test/perfil-mazo-batalla-dom.test.js`](../../test/perfil-mazo-batalla-dom.test.js)
- [`test/perfil-mazo-rareza-elixir-csv.test.js`](../../test/perfil-mazo-rareza-elixir-csv.test.js)
- [`test/perfil-minigrafica-diario-encima.test.js`](../../test/perfil-minigrafica-diario-encima.test.js)
- [`test/perfil-movil-costo-y-cajas-centradas.test.js`](../../test/perfil-movil-costo-y-cajas-centradas.test.js)
- [`test/perfil-movil-dona-cabecera-y-detalles.test.js`](../../test/perfil-movil-dona-cabecera-y-detalles.test.js)
- [`test/perfil-niveles-evoluciones.test.js`](../../test/perfil-niveles-evoluciones.test.js)
- [`test/perfil-nombre-carta-cantidad.test.js`](../../test/perfil-nombre-carta-cantidad.test.js)
- [`test/perfil-promedio-semana-grafica.test.js`](../../test/perfil-promedio-semana-grafica.test.js)
- [`test/perfil-serie-externa-grafica.test.js`](../../test/perfil-serie-externa-grafica.test.js)
- [`test/perfil-sugerencias-mazo.test.js`](../../test/perfil-sugerencias-mazo.test.js)
- [`test/perfil-tooltip-estimado-lineas.test.js`](../../test/perfil-tooltip-estimado-lineas.test.js)
- [`test/perfil-tope-grafica.test.js`](../../test/perfil-tope-grafica.test.js)
- [`test/perfil-vista-grafica.test.js`](../../test/perfil-vista-grafica.test.js)
- [`test/promedio-general-guerra-paridad.test.js`](../../test/promedio-general-guerra-paridad.test.js)
- [`test/resalte-serie-grafica.test.js`](../../test/resalte-serie-grafica.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `perfil.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «perfil.html».
