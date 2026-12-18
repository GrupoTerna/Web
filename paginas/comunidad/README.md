# `comunidad.html` — Comunidad

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 18-dic-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

Conoce la historia de la Familia Terna, la comunidad de Clash Royale fundada en 2024 por ᴳ乂ᵀ ⚜️ Caandre.

| Dato | Valor |
|---|---|
| Archivo | [`comunidad.html`](../../comunidad.html) (30 KB, con su JavaScript dentro) |
| Título | Comunidad — Familia Terna |
| ¿La indexan los buscadores? | Sí, no está excluida en `robots.txt` |
| Endpoints del backend | 1 |
| Última entrada del CHANGELOG | 19-nov-2026 (14 entradas con esta página) |

## Qué hay en la página, sección por sección

Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.

- Datos que pide la página y reparte entre varias secciones: `webAscensosRecientes`.

### 1. La Familia Terna

- Etiqueta sobre el título: «Comunidad».
- Texto de apoyo: «Quiénes somos, de dónde venimos y qué nos une.».
- Enlaces: «WhatsApp», «Discord», «Facebook», «X (Twitter)», «Instagram», «TikTok».

### 2. ¿Qué es la ᴳ乂ᵀ ⚜️ Familia Terna?

- Texto de apoyo: «Somos una comunidad de Clash Royale formada por cuatro clanes, enfocada en la competitividad, el crecimiento y el trabajo en equipo.», «Nuestro objetivo es ofrecer un espacio organizado donde jugadores de todos los niveles puedan mejorar, participar en eventos y disfrutar del juego.».

### 3. Nuestra Historia

- Texto de apoyo: «La Familia Terna nació en 2024 gracias a la iniciativa de ᴳ乂ᵀ ⚜️ Caandre , quien fundó la comunidad con el objetivo de crear un espacio organizado, competitivo…», «Con el paso del tiempo, la comunidad fue creciendo hasta consolidarse como una familia compuesta por cuatro clanes, donde cada integrante aporta al desarrollo…», «Aunque ᴳ乂ᵀ ⚜️ Caandre ya no ocupa el cargo de líder del clan principal, continúa siendo el fundador de la comunidad y permanece activo, acompañando el crecimie…».

### 4. La Administración

- Texto de apoyo: «La Familia Terna cuenta con una administración encargada de coordinar el funcionamiento de toda la comunidad.», «Entre sus principales responsabilidades se encuentran:», «Los administradores pueden estar presentes en cualquiera de los clanes utilizando sus cuentas principales o secundarias.».
- Puntos que enumera: «Designar a los líderes temporales de cada clan.», «Supervisar el cumplimiento de las reglas.», «Organizar eventos, guerras y torneos.», «Garantizar un ambiente de respeto y competitividad.».

### 5. Organización

- Texto de apoyo: «Actualmente, la comunidad está integrada por cuatro clanes oficiales:».
- Puntos que enumera: «Grupo乂Terna™», «GrupoXTerna™2», «GrupoXTerna™3», «Mini乂Ternas™».

### 6. Compromiso Terna

- Texto de apoyo: «Todos los integrantes aceptan cumplir con las normas de la comunidad.», «Se espera de cada miembro:».
- Puntos que enumera: «Participar activamente.», «Contribuir al crecimiento del clan.», «Mantener una conducta respetuosa.», «Cumplir las actividades obligatorias.».

### 7. Guerra de Clanes

- Texto de apoyo: «Participación obligatoria», «Todos los miembros deben:», «El incumplimiento de estas normas puede derivar en sanciones o expulsión.».
- Puntos que enumera: «⚔️ Utilizar los 4 mazos diarios durante la guerra.», «🏅 Alcanzar el objetivo semanal de medallas establecido por la administración.», «📢 Si no se informa una meta específica, el mínimo será de 2000 medallas.», «🚫 Está prohibido atacar barcos durante la guerra.».

### 8. Ascensos y Descensos

- Apartados con título fijo: «Ascensos recientes».
- Texto de apoyo: «La comunidad premia el compromiso y el rendimiento.», «Los ascensos y descensos se realizan considerando:», «No existen favoritismos. Todos los miembros son evaluados bajo los mismos criterios.».
- Puntos que enumera: «Actividad.», «Rendimiento.», «Participación.», «Compromiso.».
- Zonas que llena el JavaScript al cargar: `ascensosActualizadoTxt`.
- Lo arma o actualiza el JavaScript: `cargarAscensos()`, `obtenerAscensos()`.
- Datos que pide al backend: `webAscensosRecientes`.

### 9. Convivencia

- Texto de apoyo: «Nuestra comunidad promueve un ambiente de respeto, compañerismo y juego limpio.».
- Puntos que enumera: «🤝 Trato respetuoso entre todos los miembros.», «💬 Comunicación cordial y sin ofensas.», «🚫 Prohibido contenido gore, sangriento, violencia explícita o contenido +18 (imágenes, v…», «⚖️ El incumplimiento de estas normas podrá ser sancionado o causar la expulsión.».

### 10. Comunicación

- Texto de apoyo: «La comunidad cuenta con diferentes canales para mantenerse organizada.», «Grupos generales», «Grupos privados» y 1 más.
- Puntos que enumera: «📢 Avisos», «💬 Chat General», «🌐 TERNA HUB».


## Scripts

- **Propios de la página:** ninguno (solo los compartidos).
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webAscensosRecientes`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/comunidad-dom.test.js`](../../test/comunidad-dom.test.js)
- [`test/noticias-pagina-dom.test.js`](../../test/noticias-pagina-dom.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `comunidad.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C; esta página no tiene apartado propio (se mira «Varias páginas u otros»).
