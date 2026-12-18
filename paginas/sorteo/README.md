# `sorteo.html` — Ruleta de Sorteo

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 18-dic-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Ruleta de sorteo en vivo de la Familia Terna — herramienta interna para administradores.

| Dato | Valor |
|---|---|
| Archivo | [`sorteo.html`](../../sorteo.html) (112 KB, con su JavaScript dentro) |
| Título | Ruleta de Sorteo — Familia Terna |
| ¿La indexan los buscadores? | No: `robots.txt` pide que no (`Disallow: /sorteo.html`) |
| Endpoints del backend | 3 |
| Última entrada del CHANGELOG | 14-dic-2026 (49 entradas con esta página) |

## Qué hay en la página, sección por sección

Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.

### 1. Ganadores de hoy 0

- Apartados con título fijo: «Reglas del sorteo», «Participantes 0».
- Texto de apoyo: «Actualiza el documento "Ganadores (sorteo)" de Drive y descarga esa misma versión en Word (.docx). Los nombres son los que estén escritos en cada campo de gana…», «Elige el sorteo y trae a quienes cumplen sus requisitos, agrupados por clan.», «¿Falta alguien o falló la carga automática? Búscalo por nombre o Tag y elígelo de la lista:».
- Botones: «¡Girar!», «Reiniciar intentos de esta ronda», «Buscar», «Guardar resolución», «Cancelar», «Descargar acta del sorteo (Word)», «Cargar participantes calificados», «Agregar de fuera», «+ Importar lista completa (uno por línea)», «Reemplazar lista», «Agregar a la lista», «Igualar probabilidades» y 2 más.
- Filtro «Resultado»: «Califica», «No califica».
- Filtro «Razón»: «-- Seleccionar --», «No está en el grupo de WhatsApp», «No reaccionó a la publicación», «No se encuentra en el clan».
- Filtro «Sorteo»: «Cargando sorteos…».
- Campos: «Título del sorteo», «Girar (number)», «Tag», «Buscar al ganador por Tag o por nombre», «⚠️ No se conoce el Tag de este ganador. Confirmo que es intencional (cuenta externa a los clanes o caso especial) y quiero guardarlo igual, sin Tag. (checkbox)», «Premio», «Tickets (con los que entró a la ruleta) (number)», «Cantidad de premios (number)», «Descartar ganadores (checkbox)», «Descartar intentos de prueba (checkbox)» y 3 más.
- Zonas que llena el JavaScript al cargar: `wheelLabels`, `resultName`, `resultSub`, `prizeProgress`, `winnersList`, `winnerResolucionParaTexto`, `winnerResTagResultados`, `winnerResTagBuscarEstado`, `winnerResGuardarStatus`, `exportDocRealStatus`, `sorteoInfo`, `qualifyStatus`, `sugerenciasParticipante`, `agregarEstado` y 1 más.


## Scripts

- **Propios de la página:** ninguno (solo los compartidos).
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webAdminBuscarMiembroSugerencias`
- `webAdminVigenteListar`
- `webSorteoCalificados`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/clanes-por-tag-6c.test.js`](../../test/clanes-por-tag-6c.test.js)
- [`test/nombres-largos-celular.test.js`](../../test/nombres-largos-celular.test.js)
- [`test/sorteo-accesibilidad.test.js`](../../test/sorteo-accesibilidad.test.js)
- [`test/sorteo-exportar-drive.test.js`](../../test/sorteo-exportar-drive.test.js)
- [`test/sorteo-hora-acta.test.js`](../../test/sorteo-hora-acta.test.js)
- [`test/sorteo-jugadores-por-tag.test.js`](../../test/sorteo-jugadores-por-tag.test.js)
- [`test/sorteo-lectura-post.test.js`](../../test/sorteo-lectura-post.test.js)
- [`test/sorteo-participantes-manuales.test.js`](../../test/sorteo-participantes-manuales.test.js)
- [`test/sorteo-premios-extra-dom.test.js`](../../test/sorteo-premios-extra-dom.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `sorteo.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «sorteo.html».
