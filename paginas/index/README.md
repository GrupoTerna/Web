# `index.html` — Familia Terna — Comunidad Clash Royale

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 18-dic-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Portal de la Familia Terna: 4 clanes de Clash Royale. Consulta el directorio, tu progreso hacia ascensos y torneos, y el estado de guerra en vivo.

| Dato | Valor |
|---|---|
| Archivo | [`index.html`](../../index.html) (83 KB, con su JavaScript dentro) |
| Título | Familia Terna — Comunidad Clash Royale |
| ¿La indexan los buscadores? | Sí, no está excluida en `robots.txt` |
| Endpoints del backend | 5 |
| Última entrada del CHANGELOG | 13-dic-2026 (46 entradas con esta página) |

## Qué hay en la página, sección por sección

Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.

- Datos que pide la página y reparte entre varias secciones: `webGuerraEnVivo`.

### 1. El cuartel general de la Familia Terna .

- Etiqueta sobre el título: «Comunidad Competitiva · Clash Royale».
- Texto de apoyo: «Directorio, requisitos de ascenso, torneos y el estado de guerra de nuestros 4 clanes — todo en un mismo portal en tiempo real.».
- Botones: «🏆 Buscar mi progreso», «🤝 Unirse».

### 2. ¿Nuevo en la Familia Terna?

- Etiqueta sobre el título: «Comunidad & Competencia».
- Texto de apoyo: «Familia Terna es una alianza de 4 clanes en Clash Royale. Cada clan cuenta con sus propios requisitos de trofeos, ataques en guerra y participación en torneos…».
- Enlaces: «Directorio».

### 3. Resto de #clanes (lo que queda fuera de los apartados siguientes) (`#clanes`)

- Zonas que llena el JavaScript al cargar: `clanInfoActualizadoTxt`, `clanGrid`.
- Lo arma o actualiza el JavaScript: `cargarClanes()`, `obtenerHome()`, `cargarHomeEstatico()`.
- Datos que pide al backend: `webClanInfo`.

### 4. Nuestros Clanes


### 5. Los 4 Clanes Terna

- Texto de apoyo: «Cada clan con su propia exigencia y nivel competitivo — encuentra el ideal para tu perfil.».

### 6. Cargando clan…


### 7. Cargando clan…


### 8. Cargando clan…


### 9. Cargando clan…


### 10. Ingresos recientes (`#ingresos`)

- Etiqueta sobre el título: «Directorio en movimiento».
- Texto de apoyo: «Los miembros más nuevos de cada clan, ordenados por clan y luego por nombre.».
- Botones: «🆕 Ver ingresos recientes en el Directorio».

### 11. Los números que mueven a la comunidad (`#rankings-familia`)

- Etiqueta sobre el título: «🏆 Rankings de la Familia».
- Texto de apoyo: «Calculados en vivo desde el Directorio.».
- Lo arma o actualiza el JavaScript: `cargarRankings()`, `cargarEstadisticasCartas()`, `obtenerHome()`, `pintarRanking()`, `rarezaHtml()`, `cargarHomeEstatico()` y 1 más.
  - Botones que dibuja: «🦸 Héroe», «✨ Evolución».
- Datos que pide al backend: `webRankings`, `webEstadisticasCartas`.

### 12. 🏆 Top de la semana (`#topSemanaSection`)

- Oculta al cargar: el JavaScript la muestra cuando corresponde.
- Etiqueta sobre el título: «⚔️ Guerra de la Familia».
- Filtro «Clan del top de la semana» (lo llena el JavaScript).
- Zonas que llena el JavaScript al cargar: `topSemanaSub`, `topSemanaWrap`.
- Lo arma o actualiza el JavaScript: `topSemanaPintar()`, `cargarTopSemana()`, `obtenerGuerraTop()`.
- Datos que pide al backend: `webGuerraEnVivo`.

### 13. Aniversarios en la Familia (`#aniversarios`)

- Oculta al cargar: el JavaScript la muestra cuando corresponde.
- Etiqueta sobre el título: «Reconocimiento».
- Texto de apoyo: «Miembros que están por cumplir un nuevo hito de antigüedad en la Familia Terna.».
- Zonas que llena el JavaScript al cargar: `aniversariosWrap`.
- Lo arma o actualiza el JavaScript: `cargarAniversarios()`, `obtenerHome()`, `cargarHomeEstatico()`.
- Datos que pide al backend: `webAniversarios`.

### 14. Redes Oficiales (`#redes`)

- Etiqueta sobre el título: «Canales Verificados».
- Texto de apoyo: «Los únicos canales oficiales de Grupo乂Terna — mantente informado y conectado.».
- Enlaces: «Linktree linktr.ee/grupoternaoficial», «WhatsApp Grupo informativo», «Discord Servidor Terna», «Facebook Página oficial», «X (Twitter) @GrupoTernaTM», «Instagram @grupoternaoficial», «TikTok @grupoternaoficial», «RoyaleAPI grupoterna».

### 15. Bloque #tagline-cierre (su título lo arma el JavaScript) (`#tagline-cierre`)

- Texto de apoyo: «💜 GRUPO乂TERNA™ 💜».

### 16. Ventana emergente: ¿Cómo unirte? (`#joinModalOverlay`)

- Etiqueta sobre el título: «Postular a un clan».
- Texto de apoyo: «Los enlaces de invitación directa caducan rápidamente. Postula a través de nuestros canales oficiales:».
- Botones: «×».
- Zonas que llena el JavaScript al cargar: `joinModalOptions`.
- Lo arma o actualiza el JavaScript: `abrirModalUnirse()`, `cerrarModalUnirse()`, `initJoinModal()`.


## Scripts

- **Propios de la página:** `assets/js/features/join-modal.js`, `https://gc.zgo.at/count.js`.
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webAniversarios`
- `webClanInfo`
- `webEstadisticasCartas`
- `webGuerraEnVivo`
- `webRankings`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/clanes-por-tag-6d.test.js`](../../test/clanes-por-tag-6d.test.js)
- [`test/generar-paginas.test.js`](../../test/generar-paginas.test.js)
- [`test/inactivos-dom.test.js`](../../test/inactivos-dom.test.js)
- [`test/index-clan-estatico.test.js`](../../test/index-clan-estatico.test.js)
- [`test/nav-escape-dom.test.js`](../../test/nav-escape-dom.test.js)
- [`test/sw-cache-tope.test.js`](../../test/sw-cache-tope.test.js)
- [`test/torneos-index-celular.test.js`](../../test/torneos-index-celular.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `index.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «index.html / torneos.html / noticias.html».
