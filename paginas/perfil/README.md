# `perfil.html` — Perfil de jugador

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 18-dic-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Perfil detallado de un jugador de la Familia Terna: estadísticas, progreso de ascenso, torneos y ranking en el clan.

| Dato | Valor |
|---|---|
| Archivo | [`perfil.html`](../../perfil.html) (536 KB, con su JavaScript dentro) |
| Título | Perfil de jugador — Familia Terna |
| ¿La indexan los buscadores? | Sí, no está excluida en `robots.txt` |
| Endpoints del backend | 10 |
| Última entrada del CHANGELOG | 03-dic-2026 (165 entradas con esta página) |

## Qué hay en la página, sección por sección

Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.

- Datos que pide la página y reparte entre varias secciones: `webGuerraEnVivo`, `webAdminTagsConWsp`, `webAdminTagsClanesSospechosos`, `webAdminClanesSospechososJugador`.

### 1. Resto de #perfilSec (lo que queda fuera de los apartados siguientes) (`#perfilSec`)

- Zonas que llena el JavaScript al cargar: `perfilError`, `mMazoActualBtns`, `mMazoActualContenido`, `mFavoritaCard`, `mBatallasRecientesCard`, `mHistorialGuerraCard`, `mInfiltradoCard`, `mCicloCofresCard`, `mColeccionNivelPie`, `mColeccionOrden`, `mColeccionFiltrosTop`, `mTorresCard`, `mInsigniasCard`, `mLogrosCard` y 1 más.
- Lo arma o actualiza el JavaScript: `renderLogros()`, `_pintarInsignias()`, `renderCartaFavorita()`, `renderColeccion()`, `renderCartasTorre()`, `renderProgresoEventos()` y 62 más.
  - Títulos que dibuja: «Desbloqueadas…», «Maestrías……», «Carta de torre del mazo», «Cartas del mazo».
  - Botones que dibuja: «🦸 Héroe», «✨ Evolución», «Todas (…)», «⬆️ Mejora disponible (…)», «👑 Llegan al máximo (…)», «🦸 Héroe (…)», «✨ Evolución (…)», «Nv. … (…)», «Ver niveles y evoluciones», «🃏 Sugerencias de mazo».
  - Campos que dibuja: «Ordenar por».
- Datos que pide al backend: `webPerfil`, `webGuerraEnVivo`.

### 2. Perfil del jugador

- Botones: «🚫 Vetar», «🏆 Ver torneos», «Ver otras cuentas».
- Zonas que llena el JavaScript al cargar: `perfilActualizadoTxt`, `mSnapshotInfo`, `mClanIconoWrap`, `mInsigniaGuerraWrap`, `mRoyaleCwstatsBtns`, `mTorneosWrap`, `mOtrasCuentasWrap`, `mVetarWrap`, `mReqContenido`, `mCuadritosWrap`, `mMiniGraficosWrap`, `mExtWrap`.
- Lo arma o actualiza el JavaScript: `renderStatsAvanzadasCabecera()`, `renderSnapshotInfo()`, `renderExtendido()`, `renderMiembro()`, `verTorneosJugador()`, `verOtrasCuentas()` y 36 más.
  - Botones que dibuja: «Confirmar veto».
  - Campos que dibuja: «Detalle adicional para el registro de Comentarios», «Razón», «Comentario (opcional)».
- Datos que pide al backend: `webTorneosJugador`, `webAdminOtrasCuentas`, `webAdminVetar`, `webPerfil`, `webGuerraEnVivo`.

### 3. Competitivo (`#mLeyendasCard`)

- Zonas que llena el JavaScript al cargar: `mLeyendasContenido`.
- Lo arma o actualiza el JavaScript: `renderCaminoLeyendas()`, `rawClash()`.

### 4. Evolución


### 5. Ranking en el clan

- Zonas que llena el JavaScript al cargar: `mRankingChart`.
- Lo arma o actualiza el JavaScript: `renderRankingChart()`, `_historialDiasGuerra()`, `ordenarHistorialPorSemana()`, `pintarGraficaPerfil()`, `parseFechaDDMMYYYY()`, `_periodIndexRegistro()` y 14 más.
  - Botones que dibuja: «Últimas … temporadas».

### 6. Copas (`#mCopasChartCard`)

- Zonas que llena el JavaScript al cargar: `mCopasChart`.
- Lo arma o actualiza el JavaScript: `renderCopasChart()`, `_historialDiasGuerra()`, `ordenarHistorialPorSemana()`, `pintarGraficaPerfil()`, `parseFechaDDMMYYYY()`, `_periodIndexRegistro()` y 14 más.
  - Botones que dibuja: «Últimas … temporadas».

### 7. Ataques por semana (`#mAtaquesChartCard`)

- Zonas que llena el JavaScript al cargar: `mAtaquesChart`.
- Lo arma o actualiza el JavaScript: `renderMetricasSemanales()`, `renderMetricaSemanal()`, `_historialDiasGuerra()`, `ordenarHistorialPorSemana()`, `_valoresDiariosDesdeAcumulado()`, `completarSemanasSinDato()` y 17 más.
  - Botones que dibuja: «Últimas … temporadas».

### 8. Medallas por semana (`#mPuntajeChartCard`)

- Zonas que llena el JavaScript al cargar: `mPuntajeChart`.
- Lo arma o actualiza el JavaScript: `renderMetricasSemanales()`, `renderMetricaSemanal()`, `_historialDiasGuerra()`, `ordenarHistorialPorSemana()`, `_valoresDiariosDesdeAcumulado()`, `completarSemanasSinDato()` y 17 más.
  - Botones que dibuja: «Últimas … temporadas».

### 9. Barcos por semana (`#mBarcosChartCard`)

- Zonas que llena el JavaScript al cargar: `mBarcosChart`.
- Lo arma o actualiza el JavaScript: `renderMetricasSemanales()`, `renderMetricaSemanal()`, `_historialDiasGuerra()`, `ordenarHistorialPorSemana()`, `_valoresDiariosDesdeAcumulado()`, `completarSemanasSinDato()` y 17 más.
  - Botones que dibuja: «Últimas … temporadas».

### 10. Mazo actual


### 11. Cartas equipadas ahora mismo


### 12. Personal


### 13. Carta favorita

- Zonas que llena el JavaScript al cargar: `mFavoritaContenido`.
- Lo arma o actualiza el JavaScript: `renderCartaFavorita()`, `rawClash()`, `rarezaKey()`, `_nombreCartaEs()`, `_numOrNull()`, `nivelAppAjustado()` y 16 más.
  - Botones que dibuja: «🦸 Héroe», «✨ Evolución».

### 14. Actividad


### 15. Batallas más recientes

- Texto de apoyo: «El historial de batallas más reciente de este jugador.».
- Botones: «⚔️ Ver batallas más recientes», «🔄 Forzar descarga».
- Zonas que llena el JavaScript al cargar: `mBatallasRecientesWrap`.
- Lo arma o actualiza el JavaScript: `pintarBatallasRecientes()`, `verBatallasRecientes()`, `mostrarBotonesForzarDescarga()`, `_mazoBatallaHtml()`, `msgErrorJson()`, `_cartaMazoFallback()` y 5 más.
- Datos que pide al backend: `webBattlelogJugador`, `webAdminMisPermisos`.

### 16. Guerra


### 17. Historial de guerra

- Texto de apoyo: «Los días de guerra de este jugador, del más reciente al más antiguo. Solo para administradores.».
- Botones: «📜 Ver historial de guerra».
- Zonas que llena el JavaScript al cargar: `mHistorialGuerraTablaWrap`.
- Lo arma o actualiza el JavaScript: `verHistorialGuerraPerfil()`, `histPaginador()`, `histPintarEn()`, `msgErrorJson()`, `histBotonMasHtml()`, `histVerMas()` y 20 más.
  - Títulos que dibuja: «¿Qué día de la semana deja ataques sin hacer?», «¿Hace barcos en los días incompletos?».
  - Botones que dibuja: «Seleccionar todo», «Desmarcar todo», «Cancelar», «Aceptar», «✕ Quitar orden».
  - Campos que dibuja: «Buscar valor…», «Valor…».
- Datos que pide al backend: `webHistorialGuerraComparador`.

### 18. Administración


### 19. ¿Es infiltrado?

- Texto de apoyo: «Revisa si la cuenta juega hoy en un clan rival de esta temporada o en la lista de conflicto, y su historial en nuestros clanes. Solo para administradores.».
- Botones: «🕵️ Verificar si es infiltrado».
- Zonas que llena el JavaScript al cargar: `mInfiltradoResultado`.
- Lo arma o actualiza el JavaScript: `verificarInfiltradoPerfil()`, `infiltradoVeredictoHtml()`, `msgErrorJson()`.
  - Columnas de las tablas que dibuja: «Origen», «Nuestro roster», «Clan», «Razón».
- Datos que pide al backend: `webAdminBuscarInfiltrado`.

### 20. Actividad


### 21. Ciclo de cofres

- Texto de apoyo: «Los próximos cofres que este jugador va a abrir, en orden.».
- Botones: «📦 Ver ciclo de cofres», «🔄 Forzar descarga».
- Zonas que llena el JavaScript al cargar: `mCicloCofresWrap`.
- Lo arma o actualiza el JavaScript: `pintarCicloCofres()`, `verCicloCofres()`, `mostrarBotonesForzarDescarga()`, `agruparCofresConsecutivos()`, `nombreCofreMostrar()`, `msgErrorJson()`.
- Datos que pide al backend: `webCofresJugador`, `webAdminMisPermisos`.

### 22. Colección completa de cartas


### 23. Cartas de mazo

- Zonas que llena el JavaScript al cargar: `mColeccionResumen`, `mColeccionFiltros`, `mColeccionFiltrosTipo`, `mColeccionFiltrosVariante`, `mColeccionFiltrosNivel`.
- Lo arma o actualiza el JavaScript: `renderColeccion()`, `rawClash()`, `_selectorOrdenHtml()`, `_evoDesbloqueada()`, `rarezaKey()`, `_tipoCartaKey()` y 11 más.
  - Botones que dibuja: «Todas (…)», «⬆️ Mejora disponible (…)», «👑 Llegan al máximo (…)», «🦸 Héroe (…)», «✨ Evolución (…)», «Nv. … (…)», «Ver niveles y evoluciones».
  - Campos que dibuja: «Ordenar por».

### 24. Bloque #mColeccionTitDesbloq (su título lo arma el JavaScript) (`#mColeccionTitDesbloq`)

- Zonas que llena el JavaScript al cargar: `mColeccionTitDesbloq`, `mColeccionContenido`, `mColeccionBloqueadas`.
- Lo arma o actualiza el JavaScript: `pintarColeccionBloqueadas()`, `pintarColeccion()`, `_ordenarCartasBloqueadas()`, `_bloqSeccionHtml()`, `_compararColeccion()`, `_heroeTiene()` y 29 más.
  - Botones que dibuja: «🦸 Héroe», «✨ Evolución».

### 25. Cartas de torre


### 26. Bloque #mTorresTitDesbloq (su título lo arma el JavaScript) (`#mTorresTitDesbloq`)

- Zonas que llena el JavaScript al cargar: `mTorresTitDesbloq`, `mTorresContenido`, `mTorresBloqueadas`.
- Lo arma o actualiza el JavaScript: `pintarTorresBloqueadas()`, `renderCartasTorre()`, `_ordenarCartasBloqueadas()`, `_bloqSeccionHtml()`, `rawClash()`, `rarezaKey()` y 19 más.
  - Botones que dibuja: «🦸 Héroe», «✨ Evolución».

### 27. Insignias y logros


### 28. Insignias

- Zonas que llena el JavaScript al cargar: `mInsigniasContenido`.
- Lo arma o actualiza el JavaScript: `_pintarInsignias()`, `_nombreInsigniaEs()`, `insigniaEsMaestria()`, `_compararInsignias()`, `_bloqSeccionHtml()`, `_selectorOrdenHtml()` y 2 más.
  - Títulos que dibuja: «Desbloqueadas…», «Maestrías……».
  - Campos que dibuja: «Ordenar por».

### 29. Insignias y logros


### 30. Logros

- Zonas que llena el JavaScript al cargar: `mLogrosContenido`.
- Lo arma o actualiza el JavaScript: `renderLogros()`, `rawClash()`, `barraRequisito()`.

### 31. Actividad


### 32. Progreso de eventos y modos

- Zonas que llena el JavaScript al cargar: `mProgresoContenido`.
- Lo arma o actualiza el JavaScript: `renderProgresoEventos()`, `rawClash()`.

### 33. Ventana emergente: Costo de mejora (`#costoModalOverlay`)

- Botones: «×».
- Zonas que llena el JavaScript al cargar: `costoModalSub`, `costoModalTablaWrap`.
- Lo arma o actualiza el JavaScript: `abrirModalCostoCarta()`, `cerrarModalCostoCarta()`, `rarezaKey()`, `_tipoCartaTxt()`, `_datosCarta()`, `_barraCartasSegmentadaHtml()` y 2 más.
  - Columnas de las tablas que dibuja: «Nivel», «Oro», «Cartas».

### 34. Ventana emergente: Busca mazos en RoyaleAPI (`#mazoModalOverlay`)

- Etiqueta sobre el título: «Sugerencias de mazo».
- Botones: «×», «Generar enlace».
- Filtro «Qué cartas usar»: «Incluir y excluir cartas», «Solo incluir cartas», «Solo excluir cartas».
- Filtro «Nivel mínimo de las cartas» (lo llena el JavaScript).
- Zonas que llena el JavaScript al cargar: `mazoModalSub`, `mazoModalModoAyuda`, `mazoModalNivelAyuda`.
- Lo arma o actualiza el JavaScript: `_mazoModalAyudas()`, `abrirModalMazo()`, `cerrarModalMazo()`, `mazoCartasValidas()`, `mazoNivelPromedio()`, `mazoNivelesDisponibles()`.

### 35. Ventana emergente: Niveles, evoluciones y héroes (`#coleccionModalOverlay`)

- Etiqueta sobre el título: «Colección».
- Botones: «×».
- Zonas que llena el JavaScript al cargar: `coleccionModalContenido`.
- Lo arma o actualiza el JavaScript: `abrirModalColeccion()`, `cerrarModalColeccion()`, `_evoHeroeResumen()`, `_vennEvoHeroeHtml()`, `_tablaEvoHeroeHtml()`, `_evoTiene()` y 2 más.
  - Columnas de las tablas que dibuja: «Variante», «Existen», «Tienes», «Faltan», «Cada una», «Para las que faltan».
  - Títulos que dibuja: «Cartas por nivel», «Evoluciones y héroes», «Fragmentos y monedas que faltan».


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

Los scripts propios de la página piden además (no aparecen en el HTML): `webAdminClanesSospechososJugador`, `webAdminTagsClanesSospechosos`, `webAdminTagsConWsp`.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/admin-ficha-clan-aspecto.test.js`](../../test/admin-ficha-clan-aspecto.test.js)
- [`test/clan-ranking-roster.test.js`](../../test/clan-ranking-roster.test.js)
- [`test/clanes-por-tag-6d.test.js`](../../test/clanes-por-tag-6d.test.js)
- [`test/clanes-por-tag-6f.test.js`](../../test/clanes-por-tag-6f.test.js)
- [`test/foco-p4-dom.test.js`](../../test/foco-p4-dom.test.js)
- [`test/generar-paginas.test.js`](../../test/generar-paginas.test.js)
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
- [`test/sw-cache-tope.test.js`](../../test/sw-cache-tope.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `perfil.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «perfil.html».
