# `directorio.html` — Directorio

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 18-dic-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Los 4 clanes de la Familia Terna: estadísticas en vivo, directorio completo y busca tu progreso hacia el siguiente ascenso.

| Dato | Valor |
|---|---|
| Archivo | [`directorio.html`](../../directorio.html) (252 KB, con su JavaScript dentro) |
| Título | Directorio — Familia Terna |
| ¿La indexan los buscadores? | Sí, no está excluida en `robots.txt` |
| Endpoints del backend | 9 |
| Última entrada del CHANGELOG | 11-dic-2026 (104 entradas con esta página) |

## Qué hay en la página, sección por sección

Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.

- Datos que pide la página y reparte entre varias secciones: `webClanInfo`, `webAdminTagsConWsp`, `webAdminTagsClanesSospechosos`, `webPerfil`, `webAdminClanesSospechososJugador`.

### 1. Los 4 Clanes Terna

- Etiqueta sobre el título: «Nuestros Clanes».
- Texto de apoyo: «Estadísticas en vivo de la alianza, el directorio completo de los 4 clanes y tu progreso hacia el siguiente ascenso — todo en un mismo lugar.».

### 2. Cargando clan…


### 3. Cargando clan…


### 4. Cargando clan…


### 5. Cargando clan…


### 6. Busca tu perfil por nombre o tag

- Etiqueta sobre el título: «Directorio de la comunidad».
- Texto de apoyo: «Ingresa tu nombre o tag para ver tus ataques de guerra, torneos y si calificas para un ascenso — se abre en una pestaña nueva.».
- Botones: «Buscar».
- Campos: «Nombre o tag del jugador a buscar».
- Zonas que llena el JavaScript al cargar: `buscarMsg`.
- Lo arma o actualiza el JavaScript: `buscarMiembro()`, `coincidenciasDirectorio()`, `renderListaCoincidencias()`.

### 7. Comparar jugadores

- Etiqueta sobre el título: «Cara a cara».
- Texto de apoyo: «Ingresa dos nombres o tags para ver sus estadísticas lado a lado.».
- Botones: «Comparar».
- Campos: «Jugador 1: nombre o tag», «Jugador 2: nombre o tag».
- Zonas que llena el JavaScript al cargar: `compMsg`, `compWrap`, `compBarrasWrap`, `compGuerraChartWrap`.
- Lo arma o actualiza el JavaScript: `elegirComparadorLado1()`, `elegirComparadorLado2()`, `compararJugadores()`, `resolverLadoComparador()`, `renderListaCoincidencias()`, `renderComparadorLado()` y 15 más.
- Datos que pide al backend: `webCompararJugadores`, `webHistorialGuerraComparador`.

### 8. Directorio por clan (`#roster`)

- Etiqueta sobre el título: «Directorio».
- Texto de apoyo: «Elige un clan y toca un nombre para ver su progreso al instante.».
- Zonas que llena el JavaScript al cargar: `rosterActualizadoTxt`, `clanTabs`, `rosterLetraFilter`, `rosterBuscador`.
- Lo arma o actualiza el JavaScript: `renderClanTabs()`, `aplicarFiltrosRoster()`, `renderRosterClanActivo()`, `cargarRoster()`, `cerrarFiltroPopover()`, `pintarFilasRoster()` y 12 más.
  - Títulos que dibuja: «… (… miembro…)».
  - Botones que dibuja: «✕ Quitar filtros», «Seleccionar todo», «Desmarcar todo», «Cancelar», «Aceptar», «✕ Quitar orden».
  - Campos que dibuja: «Buscar valor…», «Valor…».
- Datos que pide al backend: `webRoster`.

### 9. Ingresos recientes (`#ingresosRecientes`)

- Etiqueta sobre el título: «Directorio en movimiento».
- Texto de apoyo: «Los miembros más nuevos de cada clan, ordenados por clan y luego por nombre.».
- Botones: «🔄 Actualizar», «📊 Mostrar gráficas».
- Zonas que llena el JavaScript al cargar: `ingClanPills`, `nuevosCount`, `ingActualizarEstado`, `ingresosLetraFilter`, `ingresosChartsWrap`.
- Lo arma o actualiza el JavaScript: `renderNuevoGrid()`, `aplicarFiltroLetraIngresos()`, `actualizarPillsIngresos()`, `reordenarTarjetasIngresos()`, `aplicarFiltroIngresos()`, `inicializarToggleGraficasIngresos()` y 44 más.
  - Botones que dibuja: «Todos», «🛡️ Ocultar admins …», «📱 Ocultar con número …», «⚔️ Ocultar sin pendientes …», «Quitar filtro».
  - Campos que dibuja: «Valor», «Ver solo series con todos sus valores … que».
- Datos que pide al backend: `webIngresosRecientes`, `webRoster`, `webAdminEstadoActualizacion`, `webAdminActualizarRoster`, `webAdminMisPermisos`.

### 10. Ventana emergente: ¿Cómo unirte? (`#joinModalOverlay`)

- Etiqueta sobre el título: «Postular a un clan».
- Texto de apoyo: «Los enlaces de invitación directa caducan rápidamente. Postula a través de nuestros canales oficiales:».
- Botones: «×».
- Zonas que llena el JavaScript al cargar: `joinModalOptions`.
- Lo arma o actualiza el JavaScript: `abrirModalUnirse()`, `cerrarModalUnirse()`, `initJoinModal()`.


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

Los scripts propios de la página piden además (no aparecen en el HTML): `webAdminClanesSospechososJugador`, `webAdminTagsClanesSospechosos`, `webAdminTagsConWsp`, `webPerfil`.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/clan-card.test.js`](../../test/clan-card.test.js)
- [`test/clanes-por-tag-6d.test.js`](../../test/clanes-por-tag-6d.test.js)
- [`test/directorio-actualizar-ingresos.test.js`](../../test/directorio-actualizar-ingresos.test.js)
- [`test/directorio-aviso-clan-vetado-dom.test.js`](../../test/directorio-aviso-clan-vetado-dom.test.js)
- [`test/directorio-clan-por-tag-dom.test.js`](../../test/directorio-clan-por-tag-dom.test.js)
- [`test/directorio-estatico.test.js`](../../test/directorio-estatico.test.js)
- [`test/directorio-filtro-accesibilidad-dom.test.js`](../../test/directorio-filtro-accesibilidad-dom.test.js)
- [`test/directorio-ingreso-reingreso-dom.test.js`](../../test/directorio-ingreso-reingreso-dom.test.js)
- [`test/directorio-ingreso-vetar-dom.test.js`](../../test/directorio-ingreso-vetar-dom.test.js)
- [`test/directorio-ingreso-wsp-dom.test.js`](../../test/directorio-ingreso-wsp-dom.test.js)
- [`test/directorio-ingresos-cargando.test.js`](../../test/directorio-ingresos-cargando.test.js)
- [`test/directorio-ingresos-clan-query-dom.test.js`](../../test/directorio-ingresos-clan-query-dom.test.js)
- [`test/directorio-ingresos-guerra-congelada-dom.test.js`](../../test/directorio-ingresos-guerra-congelada-dom.test.js)
- [`test/directorio-ingresos-orden-dom.test.js`](../../test/directorio-ingresos-orden-dom.test.js)
- [`test/directorio-ingresos-reorden-minimo-dom.test.js`](../../test/directorio-ingresos-reorden-minimo-dom.test.js)
- [`test/directorio-ingresos-sin-dato-une-puntos.test.js`](../../test/directorio-ingresos-sin-dato-une-puntos.test.js)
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
