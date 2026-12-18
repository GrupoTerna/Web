# `torneos.html` — Torneos

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 18-dic-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Torneos de la Familia Terna: calendario, resultados y ganadores de cada edición. Las inscripciones se comparten solo en nuestros grupos de WhatsApp.

| Dato | Valor |
|---|---|
| Archivo | [`torneos.html`](../../torneos.html) (42 KB, con su JavaScript dentro) |
| Título | Torneos — Familia Terna |
| ¿La indexan los buscadores? | Sí, no está excluida en `robots.txt` |
| Endpoints del backend | 2 |
| Última entrada del CHANGELOG | 13-dic-2026 (23 entradas con esta página) |

## Qué hay en la página, sección por sección

Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.

### 1. Torneos Familia Terna

- Etiqueta sobre el título: «Torneos».
- Texto de apoyo: «Calendario, resultados y ganadores de cada edición — todo en un mismo lugar.».

### 2. 🏆 Ganadores del torneo más reciente

- Zonas que llena el JavaScript al cargar: `torneosActualizadoTxt`, `ganadoresResultadosWrap`.
- Lo arma o actualiza el JavaScript: `cargarTorneos()`, `apiGetTorneosCompartido()`, `textoActualizadoTorneos()`, `medallaPuesto()`, `enlaceParticipante()`, `todosResultadosHtml()` y 3 más.
  - Botones que dibuja: «Ver todos los resultados (…)».
- Datos que pide al backend: `webTorneos`, `webHistorialTorneos`.

### 3. Torneos recientes

- Lo arma o actualiza el JavaScript: `cargarTorneos()`, `apiGetTorneosCompartido()`, `textoActualizadoTorneos()`, `medallaPuesto()`, `enlaceParticipante()`, `todosResultadosHtml()` y 3 más.
  - Botones que dibuja: «Ver todos los resultados (…)».
- Datos que pide al backend: `webTorneos`, `webHistorialTorneos`.

### 4. 🏛️ Salón de la fama

- Texto de apoyo: «Resultado real de cada torneo, tal como quedó registrado.».
- Lo arma o actualiza el JavaScript: `cargarSalonDeLaFama()`, `apiGetTorneosCompartido()`, `renderRankingVictoriasTorneos()`, `medallaPuesto()`, `enlaceParticipante()`, `todosResultadosHtml()` y 4 más.
  - Botones que dibuja: «Ver todos los resultados (…)».
- Datos que pide al backend: `webTorneos`, `webHistorialTorneos`.

### 5. 🏆 Ranking de victorias en torneos

- Texto de apoyo: «Suma de victorias de cada miembro en todos los torneos jugados — cuentan todas las partidas ganadas, no solo quien llegó al podio, para incentivar la participa…».
- Lo arma o actualiza el JavaScript: `cargarSalonDeLaFama()`, `apiGetTorneosCompartido()`, `renderRankingVictoriasTorneos()`, `medallaPuesto()`, `enlaceParticipante()`, `todosResultadosHtml()` y 4 más.
  - Botones que dibuja: «Ver todos los resultados (…)».
- Datos que pide al backend: `webTorneos`, `webHistorialTorneos`.


## Scripts

- **Propios de la página:** `https://gc.zgo.at/count.js`.
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webHistorialTorneos`
- `webTorneos`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/clanes-por-tag-6c.test.js`](../../test/clanes-por-tag-6c.test.js)
- [`test/movil-sin-desborde-revision.test.js`](../../test/movil-sin-desborde-revision.test.js)
- [`test/torneos-continuacion-dom.test.js`](../../test/torneos-continuacion-dom.test.js)
- [`test/torneos-dom.test.js`](../../test/torneos-dom.test.js)
- [`test/torneos-index-celular.test.js`](../../test/torneos-index-celular.test.js)
- [`test/torneos-minimos-sorteo-obligatorio-dom.test.js`](../../test/torneos-minimos-sorteo-obligatorio-dom.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `torneos.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «index.html / torneos.html / noticias.html».
