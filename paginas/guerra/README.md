# `guerra.html` — Guerra en Vivo

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 18-dic-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Estado en vivo de la guerra de clanes de la Familia Terna: puntos, ataques restantes y ranking de los 4 clanes actualizados en tiempo real.

| Dato | Valor |
|---|---|
| Archivo | [`guerra.html`](../../guerra.html) (195 KB, con su JavaScript dentro) |
| Título | Guerra en Vivo — Familia Terna |
| ¿La indexan los buscadores? | Sí, no está excluida en `robots.txt` |
| Endpoints del backend | 12 |
| Última entrada del CHANGELOG | 17-dic-2026 (153 entradas con esta página) |

## Qué hay en la página, sección por sección

Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.

- Datos que pide la página y reparte entre varias secciones: `webGuerraEnVivo`, `webGuerraPendientes`, `webAdminMisPermisos`, `webAdminEstadoActualizacion`, `webAdminActualizarRoster`, `webClanInfo`, `webGuerraPuestosDia`, `webAdminTagsConWsp`, `webAdminTagsClanesSospechosos`, `webPerfil`, `webAdminClanesSospechososJugador`, `webHistorialGuerraComparador`.
- Funciones que arman varias secciones a la vez: `render()`.

### 1. Control de guerra

- Etiqueta sobre el título: «Monitoreo en Vivo».
- Texto de apoyo: «Cargando estado de la temporada…».
- Botones: «🔄 Actualizar», «📈 Ver pronóstico».
- Zonas que llena el JavaScript al cargar: `clanCount`, `sub`, `puestoDiaNota`, `timeline`, `progressFill`.
- Lo arma o actualiza el JavaScript: `actualizarAgoText()`, `iniciarProgreso()`, `cargar()`, `seleccionarDiaPuestos()`, `pintarPuestosDiaEnTarjetas()`, `actualizarBotonPronostico()` y 9 más.
- Datos que pide al backend: `webGuerraEnVivo`, `webGuerraPendientes`, `webGuerraPuestosDia`.

### 2. 📊 Dashboard de guerra (`#dashGuerraSection`)

- Oculta al cargar: el JavaScript la muestra cuando corresponde.
- Texto de apoyo: «Puesto y medallas son de HOY (no de la semana), igual que en el mensaje de guerra. Toca "Copiar mensaje" y pégalo en el grupo de WhatsApp. Se actualiza solo ca…».
- Zonas que llena el JavaScript al cargar: `dashGuerraMeta`, `dashGuerraWrap`.
- Lo arma o actualiza el JavaScript: `pintarDashboardGuerra()`, `pintarMetaDashboardGuerra()`, `dashGuerraActivarClics()`, `cargarDashboardGuerraSiAdmin()`, `agruparPronosticoPorClan()`, `clanTagDeNombreGuerra()` y 15 más.
- Datos que pide al backend: `webAdminEstadoActualizacion`, `webAdminActualizarRoster`, `webAdminContenido`.

### 3. Guerra de Hoy

- Zonas que llena el JavaScript al cargar: `guerraCongeladoAviso`, `clanGrid`.
- Lo arma o actualiza el JavaScript: `aplicarCuposEnTarjetas()`, `pintarPronosticoEnTarjetas()`, `actualizarCabecerasClanes()`, `pintarValoresDiaEnTarjetas()`, `pintarPuestosDiaEnTarjetas()`, `clanTagDeNombreGuerra()` y 20 más.

### 4. 📈 Pronóstico del día (`#pronosticoSection`)

- Oculta al cargar: el JavaScript la muestra cuando corresponde.
- Zonas que llena el JavaScript al cargar: `pronosticoWrap`.
- Lo arma o actualiza el JavaScript: `cargarPronosticoGuerra()`, `actualizarPuestosClanes()`, `pronosticoDiaDe()`.
  - Columnas de las tablas que dibuja: «Clan», «Fama del día», «Techo (solo roster)», «Techo máximo», «Ataques del día».
- Datos que pide al backend: `webPronosticoGuerra`.

### 5. ⚠️ Pendientes de Atacar (`#pendSection`)

- Botones: «✉ Mensajes de guerra».
- Zonas que llena el JavaScript al cargar: `pendCount`, `msjGuerraWrap`, `pendBuscador`, `pendClanTabs`, `pendLetraFilter`, `pendWrap`.
- Lo arma o actualiza el JavaScript: `aplicarFiltroLetraPendientes()`, `pintarPastillaMensajesGuerra()`, `pintarMetaMensajesGuerra()`, `cargarMensajesGuerraSiAdmin()`, `gridAplicarFiltros()`, `edadMensajesGuerra()` y 18 más.
  - Botones que dibuja: «⧉ Copiar — …».
- Datos que pide al backend: `webAdminContenido`, `webAdminMisPermisos`, `webAdminEstadoActualizacion`, `webAdminActualizarRoster`.

### 6. 🔁 Participación de Hoy (Reemplazos) (`#participacionHoySection`)

- Zonas que llena el JavaScript al cargar: `participacionHoyBuscador`, `participacionHoyClanTabs`, `participacionHoyWrap`.
- Lo arma o actualiza el JavaScript: `gestionarTabsClan()`, `aplicarBusquedaParticipacion()`, `cargarParticipacionHoySiAdmin()`, `claveClanTarjetaGuerra()`, `renderParticipacionHoyGuerra()`, `pendientesHoy()` y 8 más.
- Datos que pide al backend: `webAdminParticipacionHoyGuerra`.

### 7. 🗂️ Valores diarios (`#controlActivosSection`)

- Puntos que enumera: «Completo: todos sus días de guerra ya cerrados con 4 ataques; un día opcional (el clan ya…», «Incompleto: algún día obligatorio ya cerrado con menos de 4 ataques (incluye los 0).», «Cada día se juzga por separado: no se suman ataques de un día a otro.», «El día en curso con ataques pendientes y los días en que no estuvo en el clan no cuentan.».
- Botones: «Todos», «Completos», «Incompletos», «Solo con 0 ataques».
- Filtro «Año de los valores diarios» (lo llena el JavaScript).
- Filtro «Temporada de los valores diarios» (lo llena el JavaScript).
- Filtro «Semana de los valores diarios» (lo llena el JavaScript).
- Zonas que llena el JavaScript al cargar: `controlActivosCacheAviso`, `controlActivosBuscador`, `controlActivosClanTabs`, `controlActivosLetraFilter`, `controlActivosWrap`.
- Lo arma o actualiza el JavaScript: `pintarSelectoresValoresDiarios()`, `cargarAportesInactivosSiAdmin()`, `actualizarBotonSoloCero()`, `actualizarPastillasAtaques()`, `celdasMegacategoria()`, `atributosClanGuerra()` y 4 más.
  - Columnas de las tablas que dibuja: «Nombre», «Ataques», «Medallas», «Barcos», «Total».
  - Títulos que dibuja: «… (0 activos)».
- Datos que pide al backend: `webAportesInactivos`.

### 8. 🗓️ Valores semanales (`#controlTemporadaSection`)

- Puntos que enumera: «Completo: todas sus semanas ya cerradas en verde (16 ataques, menos 4 por cada día opcion…», «Incompleto: alguna semana cerrada por debajo de eso, es decir, con algún día obligatorio…», «Esta tabla solo trae el total de cada semana, así que no dice qué día falló; para eso mir…», «La semana en curso con ataques pendientes y las semanas en que no estuvo en el clan no cu…».
- Botones: «Todos», «Completos», «Incompletos», «Solo con 0 ataques».
- Filtro «Año de los valores semanales» (lo llena el JavaScript).
- Filtro «Temporada de los valores semanales» (lo llena el JavaScript).
- Zonas que llena el JavaScript al cargar: `controlTemporadaBuscador`, `controlTemporadaClanTabs`, `controlTemporadaLetraFilter`, `controlTemporadaWrap`.
- Lo arma o actualiza el JavaScript: `pintarSelectoresControlTemporada()`, `actualizarBotonSoloCero()`, `actualizarPastillasAtaques()`, `_selectoresTemporadaConDatos()`, `atqFiltroDeGridId()`, `_temporadaSemanalConDatos()` y 1 más.

### 9. 📜 Log de Guerra (Histórico) (`#guerraLogSection`)

- Oculta al cargar: el JavaScript la muestra cuando corresponde.
- Zonas que llena el JavaScript al cargar: `guerraLogTabs`, `guerraLogWrap`.
- Lo arma o actualiza el JavaScript: `cargarGuerraLog()`, `thFiltroGrid()`, `inicializarGridFiltro()`, `gridRepintar()`, `abrirGridFiltroColumna()`, `gridEstadoDe()` y 5 más.
  - Botones que dibuja: «Seleccionar todo», «Desmarcar todo», «Cancelar», «Aceptar», «✕ Quitar orden».
  - Campos que dibuja: «Valor…», «Buscar valor…».
- Datos que pide al backend: `webGuerraLog`.


## Scripts

- **Propios de la página:** `assets/js/features/mini-historial.js`, `assets/js/features/grid-guerra.js`, `assets/js/features/pdf-temporada.js`, `https://gc.zgo.at/count.js`.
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

Los scripts propios de la página piden además (no aparecen en el HTML): `webAdminClanesSospechososJugador`, `webAdminTagsClanesSospechosos`, `webAdminTagsConWsp`, `webHistorialGuerraComparador`, `webPerfil`.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/buscador-tablas-guerra.test.js`](../../test/buscador-tablas-guerra.test.js)
- [`test/generar-paginas.test.js`](../../test/generar-paginas.test.js)
- [`test/guerra-clan-preseleccionado-dom.test.js`](../../test/guerra-clan-preseleccionado-dom.test.js)
- [`test/guerra-colores-semanales.test.js`](../../test/guerra-colores-semanales.test.js)
- [`test/guerra-columna-hoy-dom.test.js`](../../test/guerra-columna-hoy-dom.test.js)
- [`test/guerra-cupos-desglose.test.js`](../../test/guerra-cupos-desglose.test.js)
- [`test/guerra-dashboard-dom.test.js`](../../test/guerra-dashboard-dom.test.js)
- [`test/guerra-estatico.test.js`](../../test/guerra-estatico.test.js)
- [`test/guerra-export-nombre-dom.test.js`](../../test/guerra-export-nombre-dom.test.js)
- [`test/guerra-filtro-accesibilidad-dom.test.js`](../../test/guerra-filtro-accesibilidad-dom.test.js)
- [`test/guerra-historial-valores-diarios.test.js`](../../test/guerra-historial-valores-diarios.test.js)
- [`test/guerra-inactivos-opc-dom.test.js`](../../test/guerra-inactivos-opc-dom.test.js)
- [`test/guerra-log-aspecto-historial.test.js`](../../test/guerra-log-aspecto-historial.test.js)
- [`test/guerra-mensajes-frescos-dom.test.js`](../../test/guerra-mensajes-frescos-dom.test.js)
- [`test/guerra-participacion-wsp-dom.test.js`](../../test/guerra-participacion-wsp-dom.test.js)
- [`test/guerra-pastilla-mensajes-dom.test.js`](../../test/guerra-pastilla-mensajes-dom.test.js)
- [`test/guerra-pastillas-ataques-dom.test.js`](../../test/guerra-pastillas-ataques-dom.test.js)
- [`test/guerra-pestanas-dias-estrechas.test.js`](../../test/guerra-pestanas-dias-estrechas.test.js)
- [`test/guerra-pronostico-fama-dia-dom.test.js`](../../test/guerra-pronostico-fama-dia-dom.test.js)
- [`test/guerra-recarga-automatica.test.js`](../../test/guerra-recarga-automatica.test.js)
- [`test/guerra-subtitulo-dia-guerra.test.js`](../../test/guerra-subtitulo-dia-guerra.test.js)
- [`test/guerra-valores-dia-tarjetas.test.js`](../../test/guerra-valores-dia-tarjetas.test.js)
- [`test/mini-historial-wsp.test.js`](../../test/mini-historial-wsp.test.js)
- [`test/movil-sin-desborde-revision.test.js`](../../test/movil-sin-desborde-revision.test.js)
- [`test/nav-escape-dom.test.js`](../../test/nav-escape-dom.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `guerra.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «guerra.html».
