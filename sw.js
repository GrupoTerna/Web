/* =========================================================================
 * sw.js — Service Worker del portal Familia Terna.
 * MEJORA (18-sep-2026, propuesta y pedida por el usuario — "haz todas" las
 * mejoras sugeridas): el sitio ya tenía manifest.json (con íconos y modo
 * standalone) pero ningún Service Worker, así que varios navegadores no
 * ofrecían "Instalar app" y no había nada de caché para visitas repetidas
 * ni para cortes de conexión.
 *
 * Alcance deliberadamente conservador:
 *  - Solo intercepta peticiones GET del MISMO origen (this.location.origin).
 *    Nunca toca las llamadas al backend (Apps Script, otro origen) ni
 *    fuentes externas (Google Fonts, favicons de Google, etc.) — esos
 *    siguen yendo a la red tal cual, tal como ya lo esperan common.js y
 *    cada página (loaders/errores propios si el backend no responde).
 *  - Navegación entre páginas (mode:'navigate'): red primero (solo se
 *    guardan en caché las respuestas OK), caché como
 *    respaldo si no hay conexión, y como último recurso index.html (para
 *    no dejar una pantalla en blanco si se pide una página nunca visitada
 *    estando offline).
 *  - Assets estáticos (CSS/JS/imágenes propias): caché primero para que
 *    carguen al instante, refrescando el caché en segundo plano contra la
 *    red en cada visita (stale-while-revalidate) para no quedarse con una
 *    versión vieja indefinidamente.
 * ========================================================================= */

// v2 (18-sep-2026): cambió CORE_ASSETS (se añadieron los módulos de assets/js/**),
// así que se sube la versión para que 'activate' borre el caché v1.
// v3 (20-sep-2026): se añade assets/js/features/join-modal.js (B-5, lo cargan
// index.html y directorio.html) que había quedado fuera de CORE_ASSETS; mismo
// motivo: cambia CORE_ASSETS, así que se sube la versión.
// Tanda 2 (20-sep-2026, sin subir versión: CORE_ASSETS no cambia): la revalidación en segundo plano
// de los assets estáticos usa cache:'no-cache' (ver el fetch handler de más abajo).
// v4 (20-sep-2026): config.js cambió (WEB_MEMBER_TOKEN rotado) y los navegadores
// seguían sirviendo el config.js viejo desde este caché. Se sube la versión para
// que 'activate' borre v3, y el precaché de 'install' ahora ignora el caché HTTP
// del navegador (cache:'reload') para no volver a guardar una copia vieja.
// v5 (28-sep-2026): join-modal.js cambió (evento de GoatCounter al abrir el modal, Fase 4 del
// Consolidado de mejoras) y config.js suma un comentario (Fase 5). Se sube la versión para que
// 'activate' borre v4 y todos los visitantes reciban de inmediato los archivos nuevos.
// v6 (28-sep-2026): api.js cambió (opts.conSesion en apiGet, Fase 5b tanda A del Consolidado de
// mejoras). Se sube la versión para que 'activate' borre v5 y perfil.html/directorio.html (que ya
// pasan conSesion) no corran con un api.js viejo que lo ignore.
// v7 (28-sep-2026): torneos.html cambió (CORE_ASSETS de abajo) -- ahora enlaza el nombre de cada
// participante a perfil.html?tag=... cuando el backend manda el Tag, y manda conSesion:true al
// pedir webTorneos/webHistorialTorneos (Fase 5b tanda D, AVISO A9 de 34_Web_API.gs). Se sube la
// versión para que 'activate' borre v6 y los visitantes no se queden con la versión vieja de
// torneos.html (sin los links) servida desde este caché de forma indefinida.
// v8 (sin fecha ni motivo registrados): la versión se subió sin dejar comentario aquí ni entrada en CHANGELOG.md; probablemente
// con el cambio de index.html del 29-sep-2026 (cartas de 72x84), sin confirmar.
// v9 (30-sep-2026): index.html cambió (CORE_ASSETS) -- los enlaces de Google Fonts pasan de display=swap a display=optional
// (CLS del hero). Se sube la versión para que 'activate' borre v8 y nadie se quede con el index.html viejo.
// v10 (02-oct-2026): guerra.html cambió (CORE_ASSETS) -- se invierte el orden de gestionarTabsClan() y
// activarBarraScrollTablas() para bajar el TBT. Se sube la versión para que 'activate' borre v9.
// v11 (03-oct-2026): api.js cambió (CORE_ASSETS) -- apiGet() ahora detecta sesionVencida:true del backend, borra la sesión de admin
// guardada y muestra un aviso (sesión de admin vencida, A4/A6). Se sube la versión para que 'activate' borre v10 y perfil/directorio/
// torneos/guerra no sigan sirviendo el api.js viejo desde este caché.
// v12 (03-oct-2026): assets/styles.css cambió (CORE_ASSETS) -- el panel del menú móvil cerrado pasa a visibility:hidden para que sus
// enlaces dejen de recibir foco con Tab estando fuera de pantalla. Se sube la versión para que 'activate' borre v11.
// v13 (04-oct-2026): guerra.html cambió (CORE_ASSETS) -- "Actualizar" (y la recarga automática de cada minuto) devuelve el foco al botón tras
// rehabilitarlo, en vez de dejarlo en <body>. Se sube la versión para que 'activate' borre v12 y nadie siga con el guerra.html viejo.
// v14 (05-oct-2026): guerra.html cambió (CORE_ASSETS) -- celdas vacías cuando el jugador no estuvo en el clan, resultados congelados de
// la última guerra fuera de día de guerra, orden fijo de las tarjetas de clan, aviso de congelado y leyenda. Se sube la versión para que
// 'activate' borre v13 y nadie siga con el guerra.html viejo.
// v15 (05-oct-2026): tables.js cambió (CORE_ASSETS) -- P-12: la barra superior de scroll de las tablas (aria-hidden) ya no recibe foco con
// Tab (tabindex=-1). Si v14 aún no se había publicado, v14 y v15 salen juntos; igual se sube para no depender de eso.
// v16 (06-oct-2026): guerra.html cambió (CORE_ASSETS) -- la tabla del Log de Guerra pasa a encabezados en español (Puesto, Barcos, Trofeos).
// Se sube la versión para que 'activate' borre v15 y nadie siga con el guerra.html viejo.
// v17 (09-oct-2026): api.js (nueva apiGetEstaticoConEdad) y guerra.html cambiaron (CORE_ASSETS) -- si Apps Script no responde, guerra.html
// usa el último guerra.json publicado aunque tenga más de 3 h y avisa que son datos guardados (Fase 1 del plan "JSON estático como último
// recurso"). Se sube la versión para que 'activate' borre v16 y nadie siga con el api.js/guerra.html viejos.
// v18 (09-oct-2026): api.js (nueva apiGetConRespaldoEstatico) e index.html cambiaron (CORE_ASSETS) -- si Apps Script no responde, la portada
// usa el último home.json / guerra_top.json publicado aunque tenga más de 3 h, salvo que el respaldo local sea más nuevo (Fase 2 del plan
// "JSON estático como último recurso"). clan.html también cambió, pero no está en CORE_ASSETS: se renueva por la revalidación en segundo plano.
// Se sube la versión para que 'activate' borre v17 y nadie siga con el api.js/index.html viejos.
// v19 (09-oct-2026): util.js (nuevos fmtTresTiempos / tsApiDeDatos) e index.html cambiaron (CORE_ASSETS) -- la portada y clan.html muestran
// tres momentos: consulta de la página, publicación del JSON y consulta del bot a Supercell (si el dato la trae). Se sube la versión para
// que 'activate' borre v18 y nadie siga con el util.js/index.html viejos.
// v20 (09-oct-2026): util.js (nueva fmtTresTiemposDeResultado), directorio.html y comunidad.html cambiaron (CORE_ASSETS) -- si Apps Script no
// responde, el directorio (info de clanes y roster) y los ascensos de comunidad usan el último JSON publicado aunque tenga más de 3 h, salvo que
// el respaldo local sea más nuevo, y muestran los tres momentos de actualización (Fase 3 del plan "JSON estático como último recurso").
// Se sube la versión para que 'activate' borre v19 y nadie siga con el util.js/directorio.html/comunidad.html viejos.
// v21 (09-oct-2026): torneos.html cambió (CORE_ASSETS); perfil.html también cambió pero NO está en CORE_ASSETS -- si Apps Script no responde,
// torneos usa el último torneos.json publicado aunque tenga más de 3 h (salvo que el respaldo local sea más nuevo) y muestra los tres momentos de
// actualización, y perfil usa el último guerra_ctx.json igual (Fase 4 del plan "JSON estático como último recurso"). Se sube la versión para que
// 'activate' borre v20 y nadie siga con el torneos.html viejo.
// v22 (09-oct-2026): util.js (nueva horaConsultaApiGet; fmtTresTiemposDeResultado ya no usa siempre «ahora»), index.html, directorio.html, comunidad.html y
// torneos.html cambiaron (CORE_ASSETS); clan.html también cambió pero NO está en CORE_ASSETS -- la hora de «Consulta» es ahora la real del último guardado
// cuando el dato salió de Apps Script (si apiGet() devolvió su respaldo local sin avisar, ya no dice «hace unos segundos»). Se sube la versión para que
// 'activate' borre v21 y nadie siga con el util.js y las páginas viejas.
// v23 (09-oct-2026): guerra.html cambió (CORE_ASSETS) -- su barra de estado ahora usa fmtTresTiempos() de util.js (mismo formato que el resto del sitio:
// «Consulta · JSON publicado · API Supercell») en vez de su propio formato. Se sube la versión para que 'activate' borre v22 y nadie siga con el guerra.html viejo.
// v24 (09-oct-2026): api.js (nueva apiGetRespaldoUsado; apiGetConRespaldoEstatico informa 'respaldo-local' cuando apiGet() devolvió su respaldo en silencio), util.js
// (nueva marcarDatosGuardados) e index.html cambiaron (CORE_ASSETS); clan.html también cambió pero NO está en CORE_ASSETS. Se sube la versión para que
// 'activate' borre v23 y nadie siga con el api.js, el util.js y la portada viejos.
// v25 (09-oct-2026): Fase 5 -- api.js (nueva apiGetPublicoConEstatico), clan-card.js (enlazarLideresClanes lee roster.json) y guerra.html (las cabeceras de clan leen
// home.json) cambiaron (CORE_ASSETS). Se sube la versión para que 'activate' borre v24 y nadie siga con esos tres archivos viejos.
// v26 (11-oct-2026): guerra.html cambió (CORE_ASSETS) -- en el mini historial y el comparador de un jugador, el día de guerra en curso se sombrea y, si lleva
// menos de 4 ataques y no es opcional, el número lleva un asterisco en superíndice con su nota al pie. Se sube la versión para que 'activate' borre v25 y
// nadie siga con el guerra.html viejo.
// v27 (11-oct-2026): assets/js/ui/effects.js cambió (CORE_ASSETS) -- la tecla Escape cierra el menú móvil abierto y devuelve el foco al botón ☰ (P-1).
// Se sube la versión para que 'activate' borre v26 y nadie siga con el effects.js viejo.
// v28 (11-oct-2026): guerra.html cambió (CORE_ASSETS) -- en entrenamiento el aviso «Entrenamiento en curso» de «Valores diarios» sale para todos (semana por defecto del backend) y se quita la copia en localStorage.
// Se sube la versión para que 'activate' borre v27 y nadie siga con el guerra.html viejo.
// v29 (11-oct-2026): index.html, directorio.html y guerra.html cambiaron (CORE_ASSETS) -- en los textos visibles el fame del jugador pasa de «Puntaje» a «Medallas».
// Se sube la versión para que 'activate' borre v28 y nadie siga con el index/directorio/guerra viejos.
// v30 (11-oct-2026): directorio.html y guerra.html cambiaron (CORE_ASSETS) -- segunda tanda de «Medallas»: «Fame» de las tablas pasa a «Medallas» y el «Trofeos» del Log de Guerra y de la gráfica de clanes pasa a «Trofeos de guerra».
// Se sube la versión para que 'activate' borre v29 y nadie siga con el directorio/guerra viejos.
// v31 (11-oct-2026): admin.html y guerra.html cambiaron (CORE_ASSETS) -- «Trofeos guerra» pasa a «Victorias de guerra» en admin; en guerra se retira «Miembros Activos por Clan», se añade la columna N° (automática) a todas las tablas y el 📈 queda a la derecha de la columna Nombre.
// Se sube la versión para que 'activate' borre v30 y nadie siga con el admin/guerra viejos.
// v32 (11-oct-2026): guerra.html cambió (CORE_ASSETS) -- «Participación de Hoy» con alto limitado y barra de desplazamiento morada propia; la pastilla de rango y «Inactivo» van a la derecha junto al 📈.
// Se sube la versión para que 'activate' borre v31 y nadie siga con el guerra.html viejo.
// v33 (11-oct-2026): index.html y guerra.html cambiaron (CORE_ASSETS) -- el sobrenombre del clan (Principal, Clan 2…) solo acompaña al nombre real en el Top de la semana de index; «Guerra de Hoy» trae un botón «Ver pronóstico» que carga el pronóstico a pedido.
// Se sube la versión para que 'activate' borre v32 y nadie siga con el index/guerra viejos.
// v34 (11-oct-2026): guerra.html cambió (CORE_ASSETS) -- Pendientes de Atacar con filtros por columna, Log de Guerra en una sola tabla centrada con filtros y barras de desplazamiento siempre visibles en todas las tablas.
// Se sube la versión para que 'activate' borre v33 y nadie siga con el guerra.html viejo.
// v35 (11-oct-2026): perfil.html cambió (CORE_ASSETS) -- las gráficas de línea del perfil (Ranking, Ataques, Medallas, Barcos) se acotan a 400 px de alto máximo para que quepan junto a su título.
// Se sube la versión para que 'activate' borre v34 y nadie siga con el perfil.html viejo.
// v51 (11-oct-2026): timeline-svg.js, perfil.html y directorio.html cambiaron (CORE_ASSETS) -- el tooltip de las gráficas se voltea a la izquierda cerca del borde derecho.
// Se sube la versión para que 'activate' borre v50 y nadie siga con esos tres archivos viejos.
// v52 (12-oct-2026): guerra.html cambió (CORE_ASSETS) -- más espacio entre filas de .part-lista (objetivo táctil de 24 px, §PF050).
// v53 (12-oct-2026): guerra.html cambió (CORE_ASSETS) -- subrayado punteado en los enlaces de jugador dentro de .part-lista (§PF050, Q-1).
// v54 (12-oct-2026): assets/styles.css y assets/js/util.js cambiaron (CORE_ASSETS) -- clase .sr-only y aviso «se abre en una pestaña nueva» en enlaceJugador() y enlaceClan() (§PF050, Q-2).
// v56 (12-oct-2026): admin.html cambió (CORE_ASSETS) -- más espacio entre el enlace del clan y el del jugador en la tarjeta de cuentas (objetivo de 24 px, §PF050).
// v55 (12-oct-2026): guerra.html cambió (CORE_ASSETS) -- los ceros de las cuadrículas (.ai-cell-zero) suben de 2.7:1 a ~5:1 de contraste (§PF050, D-20).
// v57 (12-oct-2026): admin.html cambió (CORE_ASSETS) -- al abrir el formulario de Resolución el foco pasa a «Tipo de resolución» y «Cancelar» devuelve el foco al botón que lo abrió (§PF050, H-1 y H-2).
// v58 (12-oct-2026): perfil.html cambió (CORE_ASSETS) -- cintas decorativas en las 7 tarjetas restantes del perfil (Competitivo, Evolución, Mazo actual, Batallas más recientes, Ciclo de cofres, Colección completa y Progreso de eventos y modos; §PF056). Las imágenes cinta-*-2.webp nuevas no se precachean.
// v59 (12-oct-2026): perfil.html cambió (CORE_ASSETS) -- se quita el relleno de 72 px que cada gráfica de Evolución heredaba de `section{padding:72px 0}` (§PF060).
// v63 (12-oct-2026): perfil.html cambió (CORE_ASSETS) -- banner (cinta azul de Mazo actual, sin imagen nueva) en la tarjeta de cabecera del perfil (§PF064).
// v64 (12-oct-2026): assets/styles.css, perfil.html y torneos.html cambiaron (CORE_ASSETS) -- las reglas de las cintas pasan a styles.css, la variable --cinta ahora lleva url(img/...) (relativa a styles.css) y entran las cintas de torneos y clan (§PF065). Las imágenes cinta-*.webp nuevas no se precachean.
// v65 (12-oct-2026): index.html cambió (CORE_ASSETS) -- banners en las 7 secciones de la página de inicio (§PF065, tanda 2). Las imágenes cinta-index-*.webp nuevas no se precachean.
// v66 (12-oct-2026): comunidad.html cambió (CORE_ASSETS) -- banners en la cabecera y las 10 secciones de la página (§PF065, tanda 3). Las imágenes cinta-comunidad-*.webp nuevas no se precachean.
// v67 (12-oct-2026): directorio.html cambió (CORE_ASSETS) -- banners en la cabecera y las 4 secciones de la página (§PF065, tanda 4). Las imágenes cinta-directorio-*.webp nuevas no se precachean.
// v68 (12-oct-2026): 404.html cambió (CORE_ASSETS) -- banner en la tarjeta de error; permisos.html y mensajes.html también llevan cintas (§PF065, tanda 5). Las imágenes cinta-*.webp nuevas no se precachean.
// v69 (12-oct-2026): guerra.html cambió (CORE_ASSETS) -- banners en la cabecera y las 6 secciones de la página (§PF065, tanda 7). Las imágenes cinta-guerra-*.webp nuevas no se precachean.
// v70 (12-oct-2026): perfil.html cambió (CORE_ASSETS) -- eje X de las gráficas: con más de 7 días solo se rotulan los domingos y, si una semana no trae su domingo, se agrega un placeholder interpolado (§PF066).
// v71 (13-oct-2026): styles.css, index.html, directorio.html, guerra.html, torneos.html, comunidad.html, perfil.html cambiaron (CORE_ASSETS) -- separación estándar entre secciones de 20 px y emotes decorativos en perfil (§PF069). Las imágenes deco-*.webp nuevas no se precachean.
// v72 (13-oct-2026): directorio.html cambió (CORE_ASSETS) -- menos espacio entre el subtítulo y el recuadro de cada sección con cinta (§PF069).
// v73 (13-oct-2026): styles.css, index.html, directorio.html y guerra.html cambiaron (CORE_ASSETS) -- espacio de 20 px entre el subtítulo de cada encabezado con cinta y su contenido (§PF069).
// v74 (13-oct-2026): styles.css e index.html cambiaron (CORE_ASSETS) -- botón de ingresos recientes en forma de pastilla (§PF069).
// v75 (13-oct-2026): styles.css, torneos.html y perfil.html cambiaron (CORE_ASSETS) -- nombre del clan en morado claro y pastilla dorada compartida .ver-mas-btn (§PF069).
// v76 (14-oct-2026): perfil.html cambió (CORE_ASSETS) -- una sola pastilla «Sugerencias de mazo» con ventana de opciones (§PF070).
// v77 (14-oct-2026): perfil.html cambió (CORE_ASSETS) -- ventana «Niveles y evoluciones» de la colección: dona sola en la página, diagrama de evoluciones y héroes y tabla de fragmentos y monedas (§PF071).
// v78 (14-oct-2026): perfil.html cambió (CORE_ASSETS) -- ventana «Niveles y evoluciones»: títulos de sección en negrita, dona más grande y centrada, nombres de los conjuntos a los lados (§PF071).
// v79 (14-oct-2026): perfil.html cambió (CORE_ASSETS) -- franja pequeña de banner (cinta, 56 px) arriba de las tres ventanas del perfil: Costo de mejora, Sugerencias de mazo y Niveles y evoluciones (§PF056 y §PF065).
// v80 (14-oct-2026): guerra.html cambió (CORE_ASSETS) -- al elegir un día Jue–Dom, las tarjetas de clan muestran los ataques, medallas, barcos y cuántos atacaron de ese día, no solo el puesto (§PF137).
// v81 (14-oct-2026): perfil.html cambió (CORE_ASSETS) -- ventana «Niveles y evoluciones»: los Campeones cuentan como carta base, oro de las cartas por desbloquear bajo cada nivel e ícono Wild Shard en los fragmentos (§PF071).
// v82 (14-oct-2026): util.js, index.html y clan.html cambiaron (CORE_ASSETS) -- los tres momentos de la portada y de clan.html salen de fmtTresTiemposDeResultado(), igual que el resto del sitio.
// v83 (14-oct-2026): guerra.html cambió (CORE_ASSETS) -- «— 0 pendientes» de Participación de Hoy sin opacidad, para llegar a 4.5:1 de contraste (§PF050).
// v84 (14-oct-2026): perfil.html cambió (CORE_ASSETS) -- en móvil la página medía 609 px (bloque de cuadritos con min-width fijo, tabla de Progreso en eventos sin salto de línea), por eso las ventanas abrían ampliadas y desplazadas (§PF076).
// v85 (14-oct-2026): perfil.html y test cambiaron (CORE_ASSETS) -- ventana «Niveles y evoluciones» en móvil: números del diagrama más grandes, tabla de costos como tarjetas y puntos de color en lugar de emojis dentro del SVG (§PF076).
// v86 (17-oct-2026): admin.html cambió (CORE_ASSETS) -- el selector de semanas de Torneos y Sorteos ya no queda como una barra vacía si la primera carga falla: avisa el motivo, ofrece «Reintentar» y se vuelve a pedir al entrar al panel (§PF097).
// v98 (18-oct-2026): api.js cambió (CORE_ASSETS) -- la copia local de los JSON estáticos solo se guarda y se devuelve si tiene la forma que cada página exige; un archivo nuevo pero roto ya no reemplaza a la copia buena (§PF117).
// v99 (18-oct-2026): admin.html cambió (CORE_ASSETS) -- las listas de torneos, sorteos y cambio de rango van de la más reciente a la más antigua, y «¿Cuál es el torneo principal?» también ofrece los planificados o sin link (§PF118).
// v97 (18-oct-2026): api.js y guerra.html cambiaron (CORE_ASSETS) -- el respaldo local de JSON estáticos pasa a apiGetEstaticoConEdad(): lo usan index, clan, directorio, comunidad, torneos, perfil y guerra, no solo guerra.json (§PF116).
// v96 (18-oct-2026): api.js y guerra.html cambiaron (CORE_ASSETS) -- guerra.json se guarda comprimido en localStorage y se usa como último recurso cuando no hay red ni Apps Script (§PF115).
// v95 (18-oct-2026): admin.html cambió (CORE_ASSETS) -- «¿Quién organizó el sorteo?» de Registrar, Modificar y Planificar sorteo ya lista los Nom_Multi de los admins, igual que Torneos y Cambio de rango (§PF111).
// v94 (18-oct-2026): admin.html cambió (CORE_ASSETS) -- «Torneos jugados mínimos por clan» es obligatorio en Registrar, Planificar y Modificar sorteo (el 0 vale como «no considerar torneos») y el 0 guardado se recarga como 0 (§PF110).
// v93 (18-oct-2026): admin.html cambió (CORE_ASSETS) -- «Modificar sorteo» lista también los sorteos Planificados de otro día, con fecha, hora y estado (§PF108).
// v92 (18-oct-2026): admin.html cambió (CORE_ASSETS) -- se centran los textos de las tarjetas de indicadores y de «Posiciones finales» en «Novedades de la semana».
// v107 (19-oct-2026): guerra.html cambió (CORE_ASSETS) -- se acaba el vacío bajo el pie de página: `.table-scroll{position:relative}` recorta los span .sr-only (enlaces de jugador y clan) que estiraban el documento (§PF128).
// v108 (19-oct-2026): perfil.html cambió (CORE_ASSETS) -- el recorte de la insignia de victorias de guerra prueba primero con otra clave de caché (`?cors=1`) y avisa en consola por qué falla (§PF129).
// v109 (19-oct-2026): perfil.html cambió (CORE_ASSETS) -- se quita el recorte con canvas de la insignia de guerra: el CDN de Supercell no envía CORS (§PF129).
// v110 (19-oct-2026): todas las páginas, manifest.json y sw.js cambiaron (CORE_ASSETS) -- las imágenes de assets/img pasaron a assets/img/Fankit/{Banners,Emotes,Íconos} y assets/img/Logo Terna; se actualizan todas las rutas (§PF130).
// v111 (19-oct-2026): perfil.html y assets/js/ui/imagenes-respaldo.js (CORE_ASSETS) -- si una imagen de la API de Supercell no carga, se prueba la copia en assets/<tipo>/api/ y luego la de assets/cards/Fankit/ (§PF130).
// v112 (20-oct-2026): perfil.html (CORE_ASSETS) -- si una insignia de maestría no carga y tampoco la imagen de su carta, se prueba la copia local de la carta (assets/cards/api/ y luego Fankit) antes de ocultarla (§PF130).
// v113 (20-oct-2026): perfil.html (CORE_ASSETS) -- una insignia sin imagen (sin enlace o con respaldos que no cargan) muestra el ícono genérico assets/img/Fankit/Emotes/emotes_goblin_nope_dl.png en vez de un hueco (§PF130).
// v114 (20-oct-2026): perfil.html (CORE_ASSETS) -- se quitó la regla CSS .badge-ico-vacio, que ya no se usaba (§PF130).
// v115 (20-oct-2026): todas las páginas, manifest.json, styles.css y sw.js cambiaron (CORE_ASSETS) -- las imágenes pasaron de assets/img, cards, chests, arenas y playerbadges a assets/Imágenes/<tipo>/{API,Fankit}; las copias de insignias están en badges/API/Maestrías e Insignias (§PF130).
// v116 (20-oct-2026): assets/js/data/clan-badges.js y perfil.html (CORE_ASSETS) -- el escudo de clan (iconoBadgeClanHtml) pedía assets/badges/<nombre>.png, que ya no existe; ahora apunta a assets/Imágenes/badges/Fankit/ (§PF130).
// Se sube la versión para que 'activate' borre v114 y nadie siga con las rutas viejas.
// v117 (20-oct-2026): perfil.html y directorio.html cambiaron (CORE_ASSETS) -- el tooltip de cada punto de las gráficas lleva una línea «Temporada N, Semana N, Día» (§PF133).
// v118 (20-oct-2026): assets/js/features/timeline-svg.js, assets/styles.css, perfil.html y directorio.html cambiaron (CORE_ASSETS) -- sombreado ligero e intercalado por temporada en las gráficas (§PF134).
// v119 (20-oct-2026): perfil.html cambió (CORE_ASSETS) -- el valor diario se dibuja siempre encima del acumulado en las gráficas (en «Barcos por semana» coinciden a propósito) y en la minigráfica «Medallas de guerra por día» (§PF135).
// v124 (20-oct-2026): perfil.html cambió (CORE_ASSETS) -- en la tabla «Fragmentos y monedas que faltan» los valores de la columna Variante van a la izquierda; el resto sigue centrado (§PF071).
// v123 (20-oct-2026): perfil.html cambió (CORE_ASSETS) -- la tabla «Fragmentos y monedas que faltan» centra encabezados y valores en pantalla ancha (§PF071).
// v122 (20-oct-2026): perfil.html cambió (CORE_ASSETS) -- ventana «Niveles y evoluciones»: números del diagrama centrados en su región y tabla de fragmentos y monedas solo con íconos, con leyenda debajo (§PF071).
// v121 (20-oct-2026): perfil.html cambió (CORE_ASSETS) -- el acumulado (línea de 6 y aro de radio 7) solo se destaca donde coincide con el diario; si no coinciden, línea y aro normales (§PF135).
// v120 (20-oct-2026): perfil.html cambió (CORE_ASSETS) -- el aro del acumulado era casi invisible detrás del punto diario: radio 7 (9 si es anomalía; 6,5 en la minigráfica) y línea verde más gruesa (§PF135).
// v91 (18-oct-2026): admin.html cambió (CORE_ASSETS) -- «Modificar sorteo» muestra primero la lista de sorteos y después el tipo (principal o continuación), que ya se puede cambiar, igual que «Modificar torneo» (§PF107).
// v90 (18-oct-2026): admin.html cambió (CORE_ASSETS) -- «Ataques a barcos» arranca con el Barcos del registro anterior (16 solo si no hay ninguno) en torneos, sorteos y cambio de rango, y «Modificar torneo» muestra primero la lista y después el tipo (principal o continuación), que ya se puede cambiar (§PF105).
// v89 (18-oct-2026): admin.html cambió (CORE_ASSETS) -- «Modificar torneo» y «Modificar sorteo» muestran 16 en «Ataques a barcos» cuando el registro no tiene Barcos (tope: 16 equivale a no evaluarlos), en vez de 0 o el valor de otro torneo (§PF102).
// v88 (18-oct-2026): admin.html cambió (CORE_ASSETS) -- «Modificar torneo» precarga los requisitos del torneo elegido (con «Cargando…» y sin guardar hasta que terminen) y deja el Nom_Multi y la cuenta organizadora ya elegidos, pudiendo cambiar a cualquier otra cuenta (§PF101).
// v87 (18-oct-2026): admin.html cambió (CORE_ASSETS) -- «Modificar torneo» ya lista también los torneos Planificados y los sin link (no solo los de hoy), con fecha, hora y estado, y precarga la hora real (§PF099).
// v125 (21-oct-2026): torneos.html cambió (CORE_ASSETS) -- un torneo con continuación se muestra como uno solo, con «Realizado en N partes» (§PF154).
// v126 (21-oct-2026): torneos.html cambió (CORE_ASSETS) -- cada fila de «Torneos recientes» busca su podio también por `id` (la lista del backend trae `id`, no `idTorneo`) (§PF154).
// v127 (21-oct-2026): las fechas con mes abreviado pasan a dd/mm/aaaa en util.js, directorio.html, perfil.html y admin.html (CORE_ASSETS) (§PF157).
// v128 (21-oct-2026): perfil.html cambió (CORE_ASSETS) -- el día de guerra de cada registro sale de `periodIndex`, y los ataques del día usan `ataquesHoy` cuando la resta del acumulado es imposible (§PF159).
// v129 (21-oct-2026): perfil.html cambió (CORE_ASSETS) -- el diario sale solo de la resta del acumulado semanal; se quitó el respaldo con `ataquesHoy` de v128 (§PF159).
// v130 (21-oct-2026): assets/js/util.js cambió (CORE_ASSETS) -- fmtNum() reutiliza un único Intl.NumberFormat en vez de crear uno por llamada (mismo texto; menos CPU al pintar las tablas de guerra, §PF018).
// v131 (21-oct-2026): perfil.html cambió (CORE_ASSETS) -- en la ventana «Niveles y evoluciones» el «CARTAS» del centro de la dona, la nota «Oro acumulado…» y la pastilla «Nivel promedio» pasan a 11 px (§PF076).
// v132 (22-oct-2026): assets/js/ui/imagenes-respaldo.js y perfil.html cambiaron (CORE_ASSETS) -- las insignias de jugador piden primero la copia local de badges/API/ (ya sin margen, §PF161) y dejan el enlace de Supercell como último recurso (§PF162).
// v133 (22-oct-2026): perfil.html cambió (CORE_ASSETS) -- el donut de Donaciones se muestra también con 0/0 (§PF163).
// v134 (22-oct-2026): directorio.html cambió (CORE_ASSETS) -- la tarjeta de Ingresos recientes muestra, solo a admins, un ícono de WhatsApp (sin enlace) cuando tenemos el celular de la cuenta (§PF165).
// v135 (22-oct-2026): guerra.html cambió (CORE_ASSETS) -- el mini historial y el comparador de un jugador muestran medallas y barcos del día, no acumulados de la semana (§PF167).
// v136 (22-oct-2026): util.js, guerra.html y directorio.html cambiaron (CORE_ASSETS) -- la conversión a medallas y barcos del día pasa a util.js (guerraAValoresDiarios()) y también la usa el comparador de directorio.html (§PF167).
// v137 (22-oct-2026): perfil.html cambió (CORE_ASSETS) -- el selector de semana del Historial de guerra muestra el rango lunes–domingo («S3 (19 OCT – 25 OCT)») en vez de un solo día (§PF168).
// v138 (22-oct-2026): perfil.html cambió (CORE_ASSETS) -- en el Historial de guerra, el año y el mes de la temporada salen del lunes de la semana, no del último día registrado (§PF168).
// v139 (22-oct-2026): directorio.html, guerra.html, assets/styles.css y el nuevo assets/js/features/mini-historial.js cambiaron (CORE_ASSETS) -- el mini historial de guerra (📈) pasa a un archivo compartido y la tabla del Directorio lo muestra junto al nombre de cada jugador (§PF169).
// v140 (22-oct-2026): guerra.html cambió (CORE_ASSETS) -- «Pendientes de Atacar» muestra el 📈 del mini historial junto al nombre de cada jugador (§PF170).
// v141 (22-oct-2026): guerra.html, directorio.html y assets/js/data/clan-badges.js cambiaron (CORE_ASSETS) -- «Participación de Hoy» muestra el 📈 del mini historial y, solo a admins, el ícono de WhatsApp (sin enlace) junto a cada cuenta; el ícono pasa a clan-badges.js (§PF171).
// v142 (22-oct-2026): guerra.html, directorio.html, assets/styles.css y assets/js/features/mini-historial.js cambiaron (CORE_ASSETS) -- el 📈 del mini historial va pegado a la derecha de la celda Nombre en Pendientes de Atacar y en el Directorio (como en Valores diarios) y, solo a admins, el ícono de WhatsApp va a su izquierda en todas las tablas (§PF172).
// v145 (23-oct-2026): assets/js/features/mini-historial.js y assets/styles.css cambiaron (CORE_ASSETS) -- la tabla «Comparar con» lleva N°, Fecha y Día, color por jugador y semanas alternadas, y los nombres del mini historial enlazan a su perfil (§PF174).
// v144 (22-oct-2026): assets/js/features/mini-historial.js y assets/styles.css cambiaron (CORE_ASSETS) -- una fila con 1 ataque también va en amarillo (clase .hist-a13, antes .hist-a23; §PF173).
// v143 (22-oct-2026): assets/js/features/mini-historial.js y assets/styles.css cambiaron (CORE_ASSETS) -- la tabla del mini historial lleva N°, Fecha (22/10/2026), Día (J, V, S, D), color de fila según los ataques y semanas sombreadas de forma alternada (§PF173).
// v146 (23-oct-2026): guerra.html cambió (CORE_ASSETS) -- la fila de mensajes de guerra de Pendientes de Atacar muestra a los admins el motivo cuando no carga o viene vacía, en vez de quedar en blanco.
// v147 (23-oct-2026): guerra.html cambió (CORE_ASSETS) -- el aviso de la fila de mensajes de guerra ya no repite el punto final del texto que manda el servidor.
// v148 (23-oct-2026): directorio.html y assets/js/features/mini-historial.js cambiaron (CORE_ASSETS) -- «Ingresos recientes» lleva el 📈 del mini historial a la derecha del WhatsApp y, solo para admins, la pastilla «Ocultar con número» (§PF175).
// v154 (23-oct-2026): directorio.html cambió (CORE_ASSETS) -- botón «Actualizar» (solo admins) en Ingresos recientes (§PF180).
// v155 (23-oct-2026): assets/js/features/mini-historial.js cambió (CORE_ASSETS) -- el armado de la tabla de días se extrajo a funciones compartidas y «Ver todos» pasó a «Ver más» de 28 en 28 (tanda 5, parte 1, §PF181).
// v156 (23-oct-2026): perfil.html cambió (CORE_ASSETS) -- tarjeta «Historial de guerra» (solo admins, a pedido) con la misma fuente y el mismo armado que el mini historial; carga mini-historial.js (tanda 5, parte 2, §PF181).
// v157 (23-oct-2026): perfil.html cambió (CORE_ASSETS) -- se quitan el botón «📜 Historial de guerra» de la cabecera, sus tres selectores y el historial semanal; queda solo la tarjeta «Historial de guerra» (tanda 5, parte 3, §PF181).
// v158 (23-oct-2026): perfil.html y assets/js/features/mini-historial.js cambiaron (CORE_ASSETS) -- el perfil ya no pide webAdminTagsConWsp de más (§PF181).
// v159 (23-oct-2026): guerra.html cambió (CORE_ASSETS) -- los botones «Copiar» de mensajes de guerra piden el texto fresco al hacer clic, muestran su antigüedad y se agregó «Regenerar ahora» (§PF193).
// v160 (23-oct-2026): guerra.html cambió (CORE_ASSETS) -- el «Pronóstico de hoy» muestra la fama, el techo y el puesto de HOY y no el acumulado de la semana (§PF194).
// v161 (24-oct-2026): assets/js/features/mini-historial.js cambió (CORE_ASSETS) -- la cabecera del perfil en el mini historial ahora lee `jugador` de la respuesta de webPerfil y se ve (tanda 8, corrección a la tanda 4, §PF195).
// v162 (24-oct-2026): perfil.html cambió (CORE_ASSETS) -- tarjeta «¿Es infiltrado?» (solo admins, a pedido) con el criterio de la «Detección de infiltrados» de admin.html (tanda 10, §PF196).
// v163 (24-oct-2026): assets/js/features/mini-historial.js y assets/styles.css cambiaron (CORE_ASSETS) -- en el móvil solo se desplaza la tabla del mini historial (§PF197).
// v164 (24-oct-2026): assets/styles.css cambió (CORE_ASSETS) -- todas las barras de desplazamiento, actuales y futuras, usan el estilo morado de las tablas de guerra (§PF199).
// v165 (24-oct-2026): perfil.html cambió (CORE_ASSETS) -- los botones RoyaleAPI y CWStats se arman desde el Tag para el admin cuando el backend no manda el enlace (inactivos; §PF200).
// v166 (24-oct-2026): guerra.html cambió (CORE_ASSETS) -- el bloque del pronóstico sigue al día elegido en Jue–Dom: en un día ya jugado muestra el resultado de ese día de cada clan y su título ya no dice «de hoy» (§PF203).
// v167 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- en la ruleta los nombres quedan pegados al borde exterior y el centro muestra el escudo de la Familia Terna (§PF210).
// v168 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- el escudo del centro de la ruleta queda centrado y la ruleta es más grande (hasta 560 px según el espacio y la altura de la pantalla; §PF210).
// v169 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- desplegable de sorteo con semanas y premios, y premio precargado en cada ganador (§PF211).
// v170 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- Reglas del sorteo arriba de Participantes y los ganadores pasan a la columna de la ruleta, en cuadrícula (§PF212).
// v171 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- si el backend no devuelve semanas ni premios, ya no dice que el sorteo no los tiene configurados (§PF213).
// v172 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- con un sorteo cargado se oculta «Cantidad de premios» (la cantidad sale de sus premios) y el panel de reglas y la columna derecha son más anchos (§PF214).
// v173 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- cada nombre de la ruleta queda en el centro de su propia franja (estaba corrido 90°) y se ajusta a su ancho (§PF215).
// v174 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- el escudo del centro de la ruleta llena todo el círculo (84 % a 100 %; §PF216).
// v175 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- la cabecera queda solo con «ᴳ乂ᵀ ⚜️ Familia Terna - Sorteo en vivo»: se quitan «Volver al panel admin», «Sorteo en vivo» y «Se transmite en vivo» (§PF217).
// v176 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- título de la ruleta centrado y círculo del escudo con fondo negro (§PF218).
// v177 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- se rediseña con la paleta «Dark Elixir» del resto del sitio: fondo negro, violeta y oro, tarjetas de vidrio y Rajdhani en mayúsculas (§PF219).
// v178 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- la ruleta va a la izquierda y el nombre del sorteado, el intento y «¡Girar!» a su derecha; el acta Word pasa a la paleta oscura (§PF220).
// v179 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- barras de desplazamiento moradas también en esa página, que no carga assets/styles.css (§PF199).
// v181 (24-oct-2026): directorio.html cambió (CORE_ASSETS) -- «Ingresos recientes» tiene la pastilla «⚔️ Ocultar sin pendientes» (oculta a quien ya hizo sus 4 ataques del día; de lunes a miércoles usa el último día de guerra, congelado) (§PF225).
// v184 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- «Descargar acta» manda premio, tickets y clan de cada ganador para que el documento de Drive los lleve a todos (§PF228).
// v183 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- el banner del título llega al borde del panel y, con un sorteo cargado, se pueden sumar premios extra a mano (§PF227).
// v182 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- carga assets/styles.css y usa sus reglas globales en vez de repetirlas (§PF226).
// v180 (24-oct-2026): guerra.html, assets/js/ui/filters.js y assets/styles.css cambiaron (CORE_ASSETS) -- buscador por nombre o Tag en las tablas de guerra (§PF224).
// v185 (24-oct-2026): sorteo.html cambió (CORE_ASSETS) -- la hora de cada ganador se arma a mano con dos cifras en hora, minutos y segundos (§PF232).
// v186 (29-oct-2026): directorio.html cambió (CORE_ASSETS) -- el nombre del jugador en «Ingresos recientes» mide al menos 24 px de alto (accesibilidad, §PF016).
// v187 (29-oct-2026): admin.html cambió (CORE_ASSETS) -- accesibilidad del desplegable de filtro de las tablas de «verificar» de Cambio de rango: el foco vuelve al embudo, el embudo dice si abre un cuadro y si la columna tiene filtro, el orden elegido y la tabla tienen nombre (§PF293).
// v188 (29-oct-2026): guerra.html cambió (CORE_ASSETS) -- accesibilidad del desplegable de orden y filtro de las tablas de guerra: el foco entra al abrirlo, Escape lo cierra, el foco vuelve al embudo y el cuadro y el embudo tienen rol, nombre y estado (§PF293).
// v189 (29-oct-2026): sorteo.html cambió (CORE_ASSETS) -- al guardar un ganador también se mandan los participantes agregados a mano (sin Tag) para que queden en S_Asistencia con Ganó = No (§PF294).
// v190 (29-oct-2026): sorteo.html cambió (CORE_ASSETS) -- al agregar a mano se sugieren miembros del clan con su Tag y clan (botón «Agregar de fuera» para alguien externo) y el ganador sin Tag recibe un aviso para escribirlo (§PF294).
// v191 (29-oct-2026): sorteo.html cambió (CORE_ASSETS) -- el ganador sin Tag puede buscar su Tag por nombre dentro del formulario de su resolución (§PF294).
// v192 (29-oct-2026): sorteo.html cambió (CORE_ASSETS) -- el buscador del ganador se ve siempre y acepta Tag o nombre; si el Tag no está en el directorio se puede usar tal cual (§PF294).
// v193 (29-oct-2026): sorteo.html cambió (CORE_ASSETS) -- roles ARIA de las listas de sugerencias corregidos para pasar html-validate: grupo de botones en el buscador de Tag del ganador y listbox conservado, con la regla silenciada, en el autocompletado (§PF294).
// v194 (29-oct-2026): directorio.html cambió (CORE_ASSETS) -- accesibilidad del desplegable de orden y filtro del roster: el foco entra al abrirlo, Escape lo cierra, el foco vuelve al embudo y el cuadro y el embudo tienen rol, nombre y estado (§PF293).
// v197 (2-nov-2026): guerra.html cambió (CORE_ASSETS) -- «Participación de Hoy» lista aparte, más tenues, las cuentas inactivas que atacaron hoy y cuenta los cupos del día (§PF344).
// v198 (2-nov-2026): guerra.html cambió (CORE_ASSETS) -- «Participación de Hoy» lista también a las cuentas que atacaron hoy y están ahora en otro clan o sin registro en el Directorio (§PF344).
// v199 (3-nov-2026): directorio.html cambió (CORE_ASSETS) -- de lunes a miércoles la ficha y el comparador rotulan «Ataques en la última guerra» cuando el backend manda guerraSemana.congelada (§PF125). perfil.html también cambió, pero no está en CORE_ASSETS.
// v202 (3-nov-2026): assets/styles.css cambió (CORE_ASSETS) -- .tabla-scroll-wrap lleva position:relative para que los .sr-only de las filas no alarguen la página bajo el pie de página (§PF349).
// v205 (4-nov-2026): perfil.html y auth.js cambiaron (CORE_ASSETS) -- gráficas del perfil con pastilla «Últimas 6 temporadas», zoom +/− con barra de desplazamiento y tooltip de fecha en el eje X (§PF352); el link «Permisos» ya no desaparece dentro de permisos.html (§PF351).
// v206 (4-nov-2026): clan.html, directorio.html, assets/styles.css y el nuevo assets/js/features/vista-grafica.js cambiaron (CORE_ASSETS) -- las gráficas de copas del clan, «… por semana» de Ingresos recientes y «Cara a cara» llevan la pastilla «Últimas 6 temporadas», el zoom +/− con barra de desplazamiento y el tooltip grande de la fecha en el eje X, como las del perfil (§PF353).
// v204 (4-nov-2026): las 11 páginas con barra de navegación, admin.html, permisos.html, auth.js y api.js cambiaron (CORE_ASSETS) -- el panel de permisos ya no es una tarjeta de admin.html: es el link «Permisos» del nav, entre Mensajes y Mi panel (§PF351).
// v203 (4-nov-2026): admin.html cambió (CORE_ASSETS) -- «Buscar miembro» lleva la vista al resultado y el foco al nombre; antes el resultado salía al final del panel, fuera de pantalla, y el botón parecía no hacer nada (§PF350).
// v208 (4-nov-2026): admin.html cambió (CORE_ASSETS) -- la tarjeta de Noticias muestra «Trofeos de guerra: pendientes» cuando el resultado de la semana aún no se aplica (§PF362).
// v209 (4-nov-2026): guerra.html, directorio.html y assets/styles.css cambiaron (CORE_ASSETS) -- el cuadro de filtro de columnas se coloca dentro de la ventana, se desplaza por dentro hasta «Aceptar» y ya no se cierra con el resize del móvil (§PF361).
// v210 (4-nov-2026): admin.html cambió (CORE_ASSETS) -- «Buscar miembro» busca por nombre o Nom_Multi: ya no toma por Tag cualquier texto de 4 o más letras y números (§PF350).
// v211 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- «Registrar miembro nuevo» → «Ingresar tag» no convierte un nombre en «#NOMBRE»; «Buscar miembro» resuelve a la única coincidencia que contiene lo escrito y su lista de sugerencias tiene fondo opaco (§PF350).
// v212 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- la ficha del miembro buscado sale dentro de la tarjeta «Buscar miembro» y no al final de todo el panel (§PF350).
// v213 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- «Registrar miembro nuevo» se integró a «Buscar miembro»: un Tag sin registro abre el Paso 2 de registro y uno con registro abre su ficha, con botón «Ver perfil completo» (§PF350).
// v214 (5-nov-2026): las 11 páginas con barra de navegación, admin.html y auth.js cambiaron (CORE_ASSETS) y se creó noticias.html -- el tablero de Noticias de la semana ya no es una tarjeta de admin.html: es el link «Noticias» del nav, entre Comunidad y Mensajes, que solo se ve con sesión (§PF364).
// v215 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- «Vetar miembro» ya no es una tarjeta aparte («Directorio»): es la pastilla «Vetar» de la ficha de «Buscar miembro», con el Tag del miembro elegido y el resto de la sección (Razón, Comentario y botón) al pulsarla (§PF365).
// v216 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- la pastilla «Vetar» pasó a la cabecera de la ficha de «Buscar miembro» (arriba a la derecha) y el campo «Préstamo» pide el nombre de la persona a quien se prestó la cuenta (§PF365).
// v217 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- junto a la pastilla «Vetar» de la ficha de «Buscar miembro» sale la pastilla «¿Infiltrado?», que integra «Detección de infiltrados» a la ficha con el Tag del miembro abierto (§PF366).
// v218 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- la pastilla «¿Infiltrado?» de la ficha suma los clanes externos donde el jugador jugó guerra (JSON individual) y la tarjeta «Detección de infiltrados» pasa a revisar solo clanes (§PF367).
// v219 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- «Detección de infiltrados: revisar un clan» pasa a ser la tarjeta «Buscar clan» (ficha con «Vetar» y «¿Infiltrado?») y las semanas anteriores a la T1 interna se muestran con la temporada de Supercell (§PF368).
// v220 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- el clan vetado (NARANJA x) se muestra como «Clan vetado» en «Buscar clan» y en «¿Infiltrado?», y su «Vetar» queda bloqueado (§PF368).
// v221 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- el botón «Ver clan en RoyaleAPI» lleva el ícono y, en el clan vetado, «¿Infiltrado?» lista a los jugadores nuestros que pasaron por él y ya salieron (§PF368).
// v222 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- «¿Infiltrado?» de «Buscar clan» lista a los jugadores nuestros que pasaron por cualquier clan, según el índice de clanes externos (§PF369).
// v223 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- la tabla «Jugadores nuestros que pasaron por este clan» suma la columna «Semanas en este clan» (§PF369).
// v224 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- la nota al pie de «Semanas en este clan» menciona «NARANJA x» solo en el clan vetado (§PF369).
// v225 (5-nov-2026): admin.html y assets/js/core/api.js cambiaron (CORE_ASSETS) -- al iniciar sesión sin recargar tras vencer o cerrar la sesión, las respuestas «sesión inválida» de la sesión anterior ya no borran la sesión nueva (api.js marca el token enviado; manejarRespuestaAuth() de admin.html lo compara).
// v226 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- «Jugadores nuestros que pasaron por este clan» se separa en activos (por clan nuestro) e inactivos, con semanas y primera → última (§PF372).
// v227 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- «Buscar clan» estrena su propia cinta (cinta-clan-roster.webp, ya en el sitio; antes repetía la de «Buscar miembro») y los textos de «¿Infiltrado?» ya no tienen ancho máximo: usan todo el ancho de la tarjeta, como la descripción de arriba.
// v228 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- los activos de «Jugadores nuestros que pasaron por este clan» ya no salen en bloques verticales: una sola tabla con pastillas por clan nuestro, con su cantidad entre paréntesis, como el roster del Directorio (§PF374).
// v229 (5-nov-2026): assets/js/features/mini-historial.js y assets/styles.css cambiaron (CORE_ASSETS) -- ⚠️ a la derecha del 📈 (solo admins) en quien estuvo en un clan vetado o rival; paso 1 de §PF375, el clic aún no abre nada.
// v230 (5-nov-2026): assets/js/features/mini-historial.js y assets/styles.css cambiaron (CORE_ASSETS) -- el clic en el ⚠️ abre su modal: clanes vetados o rivales del jugador con tipo, semanas, primera → última y tabla de sus semanas; paso 2 de §PF375.
// v231 (5-nov-2026): directorio.html cambió (CORE_ASSETS) -- el clic en el ⚠️ no abre además el perfil de la fila o tarjeta, y en Ingresos recientes va a la derecha del 📈 con su caja de 28 px; paso 3 de §PF375.
// v232 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- los paneles «¿Infiltrado?» se leen mejor: superficie propia, textos de apoyo de 15 px, títulos con marca dorada, encabezados de tabla en dorado y pastillas con borde visible (§PF374).
// v233 (5-nov-2026): assets/styles.css, assets/js/features/clan-card.js, assets/js/features/inactivos.js, assets/js/util.js y todas las páginas cambiaron (CORE_ASSETS) -- ninguna letra de texto baja de 13 px (salvo los ejes de las gráficas y las etiquetas dentro de figuras pequeñas) y los grises de apoyo --text-dim y --text-faint se aclaran (§PF374).
// v234 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- Torneos, Sorteos y Cambio de rango pasan a tres tarjetas propias, sin el selector de pastillas; cada una lleva sus dependencias (§PF377, parte 1).
// v235 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- Torneos, Sorteos y Cambio de rango: las acciones pasan a pastillas (el select y «Continuar» quedan ocultos), una sola línea dorada abierta por tarjeta y rótulos Configuración, Acciones, Resultados y Extras (§PF377, parte 2).
// v236 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- en la ficha de «Buscar clan», RoyaleAPI y CWStats pasan a pastillas con ícono y texto, debajo de «Vetar» y «¿Infiltrado?» (§PF381).
// v239 (5-nov-2026): directorio.html cambió (CORE_ASSETS) -- buscador «Buscar jugador o Tag…» en la tabla del roster (§PF384).
// v238 (5-nov-2026): mini-historial.js y directorio.html cambiaron (CORE_ASSETS) -- orden unificado ⚠️, WhatsApp, 📈 en todos los lugares donde aparecen y los cinco íconos (RoyaleAPI, CWStats, ⚠️, WhatsApp, 📈) en «Ingresos recientes» (§PF383).
// v237 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- en la ficha de «Buscar clan», Miembros, Puntos de clan y Trofeos de guerra pasan bajo la fila del Tag, en tarjetitas con el valor centrado (§PF382).
// v240 (5-nov-2026): perfil.html y mini-historial.js cambiaron (CORE_ASSETS) -- ⚠️ de clanes vetados o rivales a la izquierda del botón de RoyaleAPI (abre el modal), letras de los cuadritos más chicas y títulos de las minigráficas centrados (§PF385).
// v241 (5-nov-2026): perfil.html cambió (CORE_ASSETS) -- las fichas de carta (Mazo actual, Colección, Cartas de torre) ya no reservan filas vacías: si falta un dato, los demás suben en el mismo orden (§PF386).
// v242 (5-nov-2026): perfil.html cambió (CORE_ASSETS) -- en las fichas de carta, si el nombre y la cantidad (×N o 1,611/1,000) no caben en una línea, la cantidad baja a una segunda línea en vez de partir el nombre (§PF387).
// v243 (5-nov-2026): perfil.html cambió (CORE_ASSETS) -- en «Logros» el rótulo es más ancho para que «Recompensas del torneo» quepa en una línea y las descripciones grises llevan sangría (§PF388).
// v244 (5-nov-2026): perfil.html cambió (CORE_ASSETS) -- en «Mazo actual» la rareza y el elixir salen del dato del backend (Backup_Cards.csv) y el diccionario local queda de respaldo; Ronin y Montapuercos ya los muestran (§PF389).
// v246 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- en las tarjetas de «Tus cuentas» las copas, victorias de guerra y torneos ya no se parten (ícono y número en una línea) y «Vigencia:» queda en una línea con su fecha en la siguiente, pegada a la derecha, cuando no caben juntas.
// v247 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- en las tarjetas de «Tus cuentas» las barras de Copas, Victorias de guerra y Torneos ya se ven: ocupan el ancho que sobra a la derecha del número.
// v248 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- la ficha de «Buscar clan» toma el aspecto de la cabecera del perfil de jugador: cinta de fondo, nombre en dorado brillante y estadísticas en cuadritos parejos.
// v249 (5-nov-2026): admin.html cambió (CORE_ASSETS) -- el panel «¿Infiltrado?» de «Buscar clan» y de «Buscar miembro» se rediseña: título dorado, veredicto en recuadro con marca de color, secciones con línea fina, tabla sin cajas anidadas y avisos «Ninguno.» compactos.
// v250 (5-nov-2026): clan.html cambió (CORE_ASSETS) -- el dashboard de clan junta «Datos del clan» en la tarjeta principal: debajo de Líder y Liga va «Mín. trofeos» con el mismo estilo, luego los datos y, como cierre, los botones RoyaleAPI y CWStats.
// v253 (6-nov-2026): admin.html y perfil.html cambiaron (CORE_ASSETS) -- la ficha de «Buscar clan» muestra el puesto del clan en los rankings de Perú y del mundo, y el perfil el puesto en Camino de Leyendas; ambos se ocultan si no hay datos.
// v252 (6-nov-2026): clan.html y assets/js/features/clan-card.js cambiaron (CORE_ASSETS) -- sin línea divisoria en las cifras del clan, sección «Rankings» (se oculta si no hay datos) e íconos ⚠️, WhatsApp y 📈 junto al nombre en el roster, con la tabla centrada.
// v251 (6-nov-2026): clan.html cambió (CORE_ASSETS) -- se quitó el título «Datos del clan» de la tarjeta del clan (pedido de la usuaria).
// v254 (6-nov-2026): clan.html y el nuevo assets/js/features/roster-tabla.js cambiaron (CORE_ASSETS) -- el roster de clan.html se reemplaza por «Directorio por clan», la misma tabla de directorio.html pero solo con el clan de la página; «Ver en el Directorio» lleva a directorio.html con ese clan elegido.
// v255 (6-nov-2026): clan.html cambió (CORE_ASSETS) -- el dashboard de clan ordena sus tarjetas: datos del clan, Directorio por clan, Guerra y Evolución (antes el directorio iba al final).
// v256 (6-nov-2026): directorio.html cambió (CORE_ASSETS) -- en «Ingresos recientes», las pastillas «⚔️ Ataques», «⭐ Medallas» y «🚢 Barcos» de «Semana actual» dejan el emoji y la etiqueta en una sola línea.
// v258 (6-nov-2026): directorio.html cambió (CORE_ASSETS) -- el aviso «Estuvo en un clan rival» de Ingresos recientes dice cuando solo coincide el nombre del clan y no hay Tag para confirmarlo.
// v257 (6-nov-2026): guerra.html cambió (CORE_ASSETS) -- cada tarjeta de «Guerra de Hoy» muestra bajo «N/M atacaron hoy» cuántas cuentas nuevas pueden participar (solo admin) y «Participación de Hoy» separa reservadas, reemplazables y cuentas que se pueden agregar.
// v259 (6-nov-2026): clan.html, guerra.html, directorio.html, assets/styles.css y el nuevo assets/js/features/grid-guerra.js cambiaron (CORE_ASSETS) -- clan.html muestra «Valores semanales» solo con su clan; «Ver Guerra en vivo» abre guerra.html con ese clan elegido y «Ver en el Directorio» filtra también «Ingresos recientes» para ese clan.
// v260 (6-nov-2026): clan.html y directorio.html cambiaron (CORE_ASSETS) -- «Ver en el Directorio» manda también el Tag del clan y «Ingresos recientes» se filtra para ese clan comparando por Tag (el nombre solo de respaldo; regla de §PF401).
// v261 (6-nov-2026): guerra.html y clan.html cambiaron (CORE_ASSETS) -- las pestañas de clan, la preselección (?tag=), los cupos y la cabecera de las tarjetas de guerra comparan por Tag con el nombre de respaldo; clan.html compara su clan por Tag y «Ver Guerra en vivo» manda también el Tag (§PF412).
// v262 (6-nov-2026): directorio.html cambió (CORE_ASSETS) -- el «Directorio por clan» que arranca elegido, los grupos y pastillas de «Ingresos recientes» y la leyenda de las gráficas comparan por Tag con el nombre de respaldo, y un ?tag= junto a ?clan= (el de «Ver en el Directorio» de clan.html) ya no redirige a perfil.html
// v263 (6-nov-2026): torneos.html cambió (CORE_ASSETS) -- el cruce del podio por fecha y clan y el ranking de victorias identifican el clan por Tag (clanTag), con el nombre de respaldo
// v264 (6-nov-2026): assets/js/util.js, assets/js/features/clan-card.js e index.html cambiaron (CORE_ASSETS) -- enlaceClan() acepta el Tag del clan y agrega &tag= al enlace; Inicio (aniversarios y rankings), las tarjetas de clan, perfil.html y permisos.html pasan o agrupan por clanTag, con el nombre de respaldo
// v265 (6-nov-2026): directorio.html cambió (CORE_ASSETS) -- el título del «Directorio por clan» y la leyenda de las gráficas de «Ingresos recientes» enlazan al clan con su Tag (&tag=)
// v266 (6-nov-2026): noticias.html cambió (CORE_ASSETS) -- el color de cada clan, la leyenda del «Top de medallas» y los enlaces al clan (&tag=) de Posiciones, Ascensos e Ingresos y salidas usan el Tag (clanTag), con el nombre de respaldo (§PF416)
// v267 (6-nov-2026): admin.html y assets/js/features/mini-historial.js cambiaron (CORE_ASSETS) -- el clan de la ficha de miembro, de la cabecera del mini historial, de los participantes de la resolución de torneos y del «Encontrado en Clash Royale» enlazan con su Tag (&tag=) cuando el backend lo manda (§PF416)
// v268 (6-nov-2026): admin.html y perfil.html cambiaron (CORE_ASSETS) -- los siete enlaces de clan que seguían por nombre (ficha de infiltrado en admin y perfil, Mis cuentas, ascensos editables y propuestas de cambio de rango) enlazan con su Tag (&tag=) ahora que el backend lo manda (§PF417); perfil.html b.miClan sigue por nombre a propósito
// v269 (6-nov-2026): perfil.html cambió (CORE_ASSETS) -- el clan propio de cada batalla enlaza con su Tag (&tag=) cuando el backend manda miClanTag, que solo llega si el clan es Terna (§PF418)
// v270 (6-nov-2026): index.html cambió (CORE_ASSETS) -- el Top de la semana y su selector de clan muestran solo el nombre del clan, sin las etiquetas Principal, Clan 2, Clan 3 ni Mini, que se reservan para las tarjetas de clan (§PF420)
// v271 (8-nov-2026): perfil.html cambió (CORE_ASSETS) -- el clan propio externo de cada batalla del perfil enlaza a su página de RoyaleAPI (royaleapi.com/clan/<Tag>) cuando el backend manda miClanTagExt (§PF428); el clan Terna sigue con clan.html y &tag=
// v272 (8-nov-2026): perfil.html cambió (CORE_ASSETS) -- el clan del rival de cada batalla del perfil enlaza a su página de RoyaleAPI cuando el backend manda rivalClanTag (§PF429); sin Tag queda texto plano
// v273 (14-nov-2026): guerra.html cambió (CORE_ASSETS) -- «Participación de Hoy» y la línea de cupos de cada tarjeta de Guerra de Hoy nombran cuántos de los cupos libres son reemplazables y cuántos extras («7 cupos libres: 2 reemplazables y 5 extras»), como el resumen del Mensaje de Guerra (§PF455)
// v274 (18-nov-2026): admin.html cambió (CORE_ASSETS) -- nueva tarjeta «Clanes externos»: lista de clanes externos, vetados y rivales con los jugadores nuestros que pasaron por ellos; clan y jugador enlazan dentro de la web y a RoyaleAPI y CWStats con sus íconos (§PF508).
// v275 (18-nov-2026): admin.html cambió (CORE_ASSETS) -- «Clanes externos» muestra primero las categorías Rivales (agrupados por el clan nuestro al que enfrentan), Vetados y Externos, con «Ver más», activos e inactivos por clan y un filtro de clanes con miembros activos (§PF509).
// v276 (18-nov-2026): admin.html cambió (CORE_ASSETS) -- el filtro de texto y la casilla de «Clanes externos» toman el estilo oscuro del sitio (el campo salía blanco).
// v277 (18-nov-2026): admin.html cambió (CORE_ASSETS) -- «Clanes externos» muestra los números con coma de miles y suma «Ordenar por» (nombre, Tag, activos, inactivos o totales, ascendente o descendente).
// v278 (18-nov-2026): assets/js/features/timeline-svg.js, assets/styles.css y directorio.html cambiaron (CORE_ASSETS) -- en las gráficas con varias series, al acercarse a un punto se resalta toda su serie (§PF511).
// v279 (18-nov-2026): directorio.html cambió (CORE_ASSETS) -- en «Ingresos recientes», desmarcar un clan con su pastilla oculta las tarjetas de ese clan (la pastilla se queda para volver a marcarlo) (§PF512).
// v280 (18-nov-2026): directorio.html cambió (CORE_ASSETS) -- cada gráfica de «Ingresos recientes» (Ataques, Medallas y Barcos) trae un filtro por valor del eje Y: solo las series con todos sus valores por debajo de un tope (Ataques, Medallas) o por encima de un piso (Barcos) (§PF512).
// v281 (18-nov-2026): admin.html cambió (CORE_ASSETS) -- en «Clanes externos» los valores de las tres tarjetas de categoría y los de la tabla de jugadores van centrados (salvo la columna Jugador, a la izquierda); los encabezados van centrados.
// v282 (18-nov-2026): admin.html cambió (CORE_ASSETS) -- la tabla de jugadores de «Clanes externos» suma la columna «Clan actual» (clan nuestro del jugador activo, con enlace a «Buscar clan»; «—» si ya no está en la Familia).
// v283 (18-nov-2026): directorio.html cambió (CORE_ASSETS) -- en «Ingresos recientes», al apagar una tarjeta (desmarcar su casilla) baja al final de su clan: el orden es clan, visibles antes que apagadas, XP de mayor a menor y nombre.
// v284 (18-nov-2026): directorio.html cambió (CORE_ASSETS) -- en «Ingresos recientes», el aviso de un clan de la hoja Conflictos (el que se veta desde «Buscar clan») dice «Estuvo en un clan vetado» y no «rival»; «rival» queda para los clanes de la carrera de la temporada.
// v291 (19-nov-2026): admin.html cambió (CORE_ASSETS) -- en «Buscar clan», la pastilla pasa de «¿Infiltrado?» a «Cruce con roster» y el panel separa con títulos propios los miembros actuales del clan que están en nuestro roster y los jugadores nuestros que jugaron guerra en ese clan (§PF378).
// v292 (19-nov-2026): admin.html cambió (CORE_ASSETS) -- en «Buscar clan», el encabezado fijo de las tablas del panel «Cruce con roster» tiene fondo opaco y las filas ya no lo atraviesan al desplazar (§PF378).
// v293 (19-nov-2026): admin.html cambió (CORE_ASSETS) -- en «Clanes externos», el enlace de la columna «Clan actual» lleva al dashboard del clan (clan.html?clan=…&tag=…) y no a «Buscar clan» de admin.html.
// v294 (19-nov-2026): assets/js/features/mini-historial.js, assets/js/core/auth.js y assets/js/core/api.js cambiaron (CORE_ASSETS) -- el resumen del ⚠️ se guarda en sessionStorage para que salga junto con la tabla; se borra al cerrar sesión.
// v295 (19-nov-2026): admin.html cambió (CORE_ASSETS) -- las tablas de jugadores de «Clanes externos» (rivales, vetados y externos) llevan en cada columna, menos «Enlaces», el embudo de orden y filtro; el orden predeterminado se mantiene.
// v296 (19-nov-2026): assets/js/features/mini-historial.js cambió (CORE_ASSETS) -- el modal del ⚠️ toma el aspecto del modal del 📈: título con el jugador, franja de perfil, tarjetas de resumen por clan, filas coloreadas, sombreado por temporada y «Ver más».
// v297 (19-nov-2026): assets/js/features/mini-historial.js cambió (CORE_ASSETS) -- el modal del ⚠️ suma una leyenda de colores: menos de 16 ataques puede ser normal si el clan ya cruzó la meta.
// v298 (19-nov-2026): assets/js/util.js y directorio.html cambiaron (CORE_ASSETS) -- graficaLienzo(): en celular (hasta 600 px) las gráficas de línea usan un lienzo de 480 x 420 y salen más altas, con letras legibles; clan.html y perfil.html también cambiaron (fuera de CORE_ASSETS).
// v299 (19-nov-2026): comunidad.html e index.html cambiaron (CORE_ASSETS) -- el encabezado de Comunidad y la tarjeta «¿Nuevo en la Familia Terna?» ya no ensanchan la página en pantallas angostas (320 a 360 px).
// v303 (19-nov-2026): perfil.html cambió (CORE_ASSETS) -- vista móvil ordenada: cabecera con los datos en cuadritos de 2 columnas y botones centrados, barras de requisitos con el valor junto a la barra y cuadritos sin huecos (§PF525).
// v304 (19-nov-2026): perfil.html cambió (CORE_ASSETS) -- en celular, Copas va a la izquierda de Nivel de colección, los iconos de la cabecera quedan en la misma línea que su texto y «p. m.» no se parte (§PF525).
// v305 (19-nov-2026): perfil.html cambió (CORE_ASSETS) -- en celular las cartas de «Mazo actual» y la carta de torre van en 2 columnas, con nombre, imagen y datos apilados y Héroe y Evolución en filas separadas (§PF525).
// v306 (19-nov-2026): perfil.html cambió (CORE_ASSETS) -- en celular todas las fichas de carta (mazo, torre, favorita, colección y torres) se apilan en 2 columnas y el nombre del jugador, el estado y el clan van centrados (§PF525).
// v307 (19-nov-2026): perfil.html cambió (CORE_ASSETS) -- en celular, el bloque de datos de cada carta (rareza, tipo, elixir, nivel, Héroe y Evolución) se centra en la tarjeta con sus filas alineadas a la izquierda (§PF525).
// v308 (19-nov-2026): assets/styles.css cambió (CORE_ASSETS) -- el borde de la píldora de tipo de carta (.cc-tipo) es más visible, para que su borde izquierdo se vea alineado con el de la rareza (§PF525).
// v309 (19-nov-2026): assets/styles.css cambió (CORE_ASSETS) -- el tipo de carta (.cc-tipo) y las píldoras Héroe/Evolución sin activar (.cc-badge) pasan de gris apagado a --silver, con borde más claro, para leerse mejor (§PF525).
// v310 (19-nov-2026): guerra.html, mensajes.html, perfil.html y torneos.html cambiaron (CORE_ASSETS) -- en celular (320 a 390 px) la cinta «Monitoreo en Vivo» de guerra, la fila «Ver todos los resultados» de torneos, los botones de cada contenido de mensajes y la tabla del modal de costo de perfil ya no se salen del ancho de la pantalla (§PF526).
// v311 (19-nov-2026): perfil.html cambió (CORE_ASSETS) -- el texto «Coste de elixir promedio» pasa a «Costo» (léxico de Perú, como el resto de la web) y, en celular, «Carta favorita» y «Carta de torre del mazo» se centran en su tarjeta (§PF528).
// v312 (19-nov-2026): perfil.html y assets/styles.css cambiaron (CORE_ASSETS) -- en celular el gráfico «Cartas por nivel» queda centrado, «Carta favorita» no queda pegada a su título y «Costo de elixir promedio» va centrado; la cabecera fija (.nav) pasa de 0.78 a 0.96 de opacidad para que no se lea el texto que pasa por detrás (§PF529).
// v313 (19-nov-2026): assets/styles.css cambió (CORE_ASSETS) -- la cabecera fija (.nav) pasa de 0.96 de opacidad a sólida (rgb(4, 5, 8)), porque con 0.96 todavía se adivinaba el texto que pasa por detrás (§PF530).
// v314 (19-nov-2026): guerra.html cambió (CORE_ASSETS) -- las pestañas Jue–Dom pueden encogerse (min-width:0) y, debajo de 340 px, se reduce hueco, relleno y letra: a 320 px «DOM 22-nov.» se salía 12 px de la pantalla (§PF531).
// v315 (21-nov-2026): admin.html cambió (CORE_ASSETS) -- la tabla de propuestas de Cambio de rango trae un 📜 junto a cada nombre que abre una ventana con los cambios de rango anteriores de esa cuenta, leídos de Historial_A/D (§PF286 punto 17 (a)).
// v316 (21-nov-2026): directorio.html cambió (CORE_ASSETS) -- «Ingresos recientes» trae la pastilla «🚢 Solo con barcos», que deja solo a quienes hicieron ataques de barcos en la semana de guerra, de jueves a sábado (§PF553).
// v317 (21-nov-2026): directorio.html cambió (CORE_ASSETS) -- «⚔️ Ocultar sin pendientes» pasa a medirse por la semana de guerra (no solo el día actual) y «🚢 Solo con barcos» cuenta también el domingo (§PF553).
// v318 (21-nov-2026): directorio.html cambió (CORE_ASSETS) -- «Ingresos recientes» trae las pastillas «🚢 Sin barcos», «😴 Con días inactivos» (1 o más) y, para admins, «⚠️ Con alerta de clan» (§PF553).
// v319 (22-nov-2026): guerra.html cambió (CORE_ASSETS) -- sección «📊 Dashboard de guerra» para admins en día de guerra: por clan, el puesto de hoy, las medallas que faltan para el 1.º, los ataques pendientes y «Copiar mensaje»; si los mensajes tienen más de 5 min pide sola la actualización (§PF556).
// v320 (22-nov-2026): perfil.html y assets/js/features/timeline-svg.js cambiaron (CORE_ASSETS) -- en las gráficas de perfil el punto estimado ya no parpadea y muestra su valor (marcado «estimado»), y las líneas de unión muestran nombre, tag y clan actual al pasar el cursor (§PF066).
// v321 (22-nov-2026): perfil.html cambió (CORE_ASSETS) -- en las gráficas de perfil un día sin dato ya no lleva punto: la línea une el último punto con dato con el siguiente (tramo punteado) y la leyenda lo explica (§PF066).
// v322 (22-nov-2026): perfil.html cambió (CORE_ASSETS) -- en las gráficas de medallas, ataques y barcos del perfil, los administradores ven una serie azul con el total de cada semana jugada en un clan externo (un punto por domingo y clan, con tooltip, leyenda, tope semanal y aviso); el resto de usuarios no ve cambios (§PF066).
// v323 (22-nov-2026): perfil.html cambió (CORE_ASSETS) -- en el modal «Costo de mejora», el nivel que las cartas todavía no completan muestra 76/180 arriba, el avance dentro de la parte llena de la barra y lo que falta dentro de la parte vacía.
// v324 (22-nov-2026): perfil.html cambió (CORE_ASSETS) -- en el modal «Costo de mejora», la rareza y el tipo bajan a una fila debajo del nombre de la carta y la imagen pequeña de la carta va a la derecha.
// v325 (22-nov-2026): perfil.html cambió (CORE_ASSETS) -- en las fichas de carta, el contador de copias va en dorado brillante cuando alcanza para el nivel máximo; en «Colección completa», pastilla «Llegan al máximo» y pastilla de tres estados para las cartas que ya están al máximo.
// v326 (22-nov-2026): perfil.html cambió (CORE_ASSETS) -- en la gráfica de ataques del perfil, los administradores ya no ven como anomalía las semanas externas con más de 16 ataques hasta la temporada 104 de RoyaleAPI, semana 2 (el perfil sumaba entonces los días de entrenamiento; tope 28); desde la semana 3 el tope sigue en 16.
// v327 (22-nov-2026): perfil.html cambió (CORE_ASSETS) -- en la serie azul (clanes externos) de las gráficas del perfil, los ataques en 0 de las temporadas 64 a 68 de RoyaleAPI ya no se dibujan (son «sin dato»), la fama hasta la temporada 72 se compara con 9000 y no con 3600, y no se marca «más barcos que ataques» cuando los ataques son «sin dato».
// v339 (24-nov-2026): admin.html cambió (CORE_ASSETS) -- las tablas del cruce de roster de un clan llevan embudo de orden y filtro, y el cuadro del filtro es opaco (§PF582).
// v340 (24-nov-2026): assets/styles.css cambió (CORE_ASSETS) -- el encabezado fijo del Log de Guerra (Histórico) tiene fondo opaco y ya no deja ver los valores al desplazar (§PF583).
// v341 (28-nov-2026): directorio.html cambió y se agregó assets/js/features/promedio-general-guerra.js (CORE_ASSETS) -- los cuadritos de promedio de «Ingresos recientes» pasan a ser el promedio general de todos los registros, con la lógica de perfil.html (§PF590).
// v342 (28-nov-2026): directorio.html cambió (CORE_ASSETS) -- en las tarjetas de «Ingresos recientes», el bloque «Promedio general por día» va arriba y «Semana actual» (con su desglose) debajo (pedido de la usuaria, §PF590).
// v343 (29-nov-2026): directorio.html cambió (CORE_ASSETS) -- cada tarjeta de «Ingresos recientes» lleva la pastilla «🚫 Vetar» (solo con la función «Vetar»), que abre el formulario de veto de las cuentas inactivas (pedido de la usuaria, §PF592).
// v344 (29-nov-2026): directorio.html cambió (CORE_ASSETS) -- en «Ingresos recientes», las tarjetas desmarcadas van después de todas las visibles y cada grupo se ordena por clan, XP y nombre (antes: clan primero y luego visibilidad; pedido de la usuaria, §PF593).
// v345 (29-nov-2026): directorio.html cambió (CORE_ASSETS) -- en «Ingresos recientes», los cuadritos de «Promedio general por día» (⚔️ Ataques, ⭐ Medallas y 🚢 Barcos) dejan el emoji y la etiqueta en una sola línea, igual que los de «Semana actual» (pedido de la usuaria).
// v346 (30-nov-2026): perfil.html cambió (CORE_ASSETS) -- cada batalla de «Batallas más recientes» muestra, plegado, el mazo o las cartas que se usaron en esa batalla (§PF598).
// v347 (30-nov-2026): permisos.html, assets/common.js y assets/js/core/auth.js cambiaron (CORE_ASSETS) -- permisos.html trae la sección «Accesos y actividad» (webAccesosListar) y auth.js (arrancado desde common.js) manda un latido (webAdminPing) cada 3 min con sesión de admin y la pestaña visible, para el estado «En línea» (§PF602).
// v348 (1-dic-2026): guerra.html, assets/styles.css y el nuevo assets/js/features/pdf-temporada.js cambiaron (CORE_ASSETS) -- «Valores semanales» trae el botón «📄 PDF» con la tabla de todos los clanes (Ataques, Barcos y Medallas de las semanas jugadas) para guardar como PDF (§PF599).
// v349 (2-dic-2026): permisos.html cambió (CORE_ASSETS) -- cada tarjeta de administrador trae los botones «👁 Ver manual» y «📄 Descargar PDF», que piden a webPermisosManual el manual de la web de ese colíder según sus permisos guardados (§PF607).
// v350 (2-dic-2026): directorio.html cambió (CORE_ASSETS) -- en las gráficas de «Ingresos recientes», las fechas sin registro de un jugador ya no bajan a 0: la línea une el último punto conocido con el siguiente (tramo punteado) y no se dibujan puntos huecos (§PF608).
// v351 (2-dic-2026): directorio.html y assets/js/features/promedio-general-guerra.js cambiaron (CORE_ASSETS) -- el promedio general de «Ingresos recientes» suma también las semanas de RoyaleAPI del historial semanal (total de la semana ÷ 4 días) (§PF610).
// v352 (2-dic-2026): assets/js/features/mini-historial.js, assets/styles.css y perfil.html cambiaron (CORE_ASSETS) -- el 📈 y la tarjeta «Historial de guerra» del perfil muestran también las semanas anteriores que solo existen en RoyaleAPI, con la insignia «RoyaleAPI · semana» y contando 4 días cada una (§PF611).
// v359 (2-dic-2026): directorio.html cambió (CORE_ASSETS) -- en «Ingresos recientes», los clics dentro del bloque «🚫 Vetar» de la tarjeta (pastilla y formulario) ya no abren el perfil en una pestaña nueva (§PF624).
// v360 (3-dic-2026): admin.html cambió (CORE_ASSETS) -- campo «Usuario de WhatsApp» en «Registrar miembro nuevo» y «Datos de gestión»; el filtro y la lista de miembros del Directorio cuentan celular o usuario
// v361 (3-dic-2026): directorio.html, admin.html y mini-historial.js cambiaron (CORE_ASSETS) -- los textos del ícono de WhatsApp hablan de número o usuario (§PF637).
// v362 (3-dic-2026): perfil.html cambió (CORE_ASSETS) -- «otras cuentas» habla de celular o usuario de WhatsApp (§PF638).
// v366 (3-dic-2026): guerra.html y assets/js/features/pdf-temporada.js cambiaron (CORE_ASSETS) -- cada tarjeta de clan de «Valores diarios» trae «📄 PDF activos» y «📄 PDF inactivos», con las columnas J, V, S, D y Total (§PF599 punto 10).
// v365 (3-dic-2026): guerra.html y assets/js/features/pdf-temporada.js cambiaron (CORE_ASSETS) -- cada tarjeta de clan de «Valores semanales» trae dos PDF, «📄 PDF activos» y «📄 PDF inactivos» (§PF599 punto 9).
// v364 (3-dic-2026): guerra.html, assets/js/features/grid-guerra.js y assets/js/features/pdf-temporada.js cambiaron (CORE_ASSETS) -- el PDF de «Valores semanales» pasa a ser uno por clan: cada tarjeta de clan trae su botón «📄 PDF» (§PF599 punto 8).
// v363 (3-dic-2026): assets/js/features/grid-guerra.js cambió (CORE_ASSETS) -- el CSV y «Copiar» de las cuadrículas de guerra ya no agregan «(se abre en una pestaña nueva)» al nombre (§PF639).
// v368 (3-dic-2026): assets/styles.css cambió (CORE_ASSETS) -- encabezados del PDF de guerra legibles y botones de la tarjeta de clan sin desborde en 360 px (§PF649).
// v369 (3-dic-2026): assets/js/core/api.js cambió (CORE_ASSETS) -- las llamadas a Apps Script se abortan a los 90 s por intento; antes un fetch() colgado bloqueaba la cola de peticiones de la página (auditoría de debilidades).
// v370 (3-dic-2026): sw.js cambió -- las navegaciones y recursos con ?query (p. ej. perfil.html?tag=…) se guardan con un tope de 40 entradas; antes el caché crecía sin límite (§PF650).
// v371 (3-dic-2026): assets/js/core/api.js cambió (CORE_ASSETS) -- las lecturas con sesión de admin (apiGet con conSesion y apiGetAuth) salen por POST ?accion=webLeer y el sessionToken ya no va en la URL; con respaldo temporal al GET si el backend aún no tiene webLeer (§PF651).
// v372 (4-dic-2026): sorteo.html cambió (CORE_ASSETS) -- sus 5 lecturas de admin (sugerencias de miembros, calificados, datos y lista de sorteos) salen por POST ?accion=webLeer y el sessionToken ya no va en la URL; con respaldo temporal al GET si el backend aún no tiene webLeer (§PF651).
// v373 (4-dic-2026): admin.html cambió (CORE_ASSETS) -- «Ganadores del torneo más reciente» y «Editar autor de ascenso» se piden recién al abrir su sección (§PF651).
// v374 (4-dic-2026): admin.html cambió (CORE_ASSETS) -- ya no pide las semanas antes del ingreso (§PF652).
// v375 (4-dic-2026): admin.html y assets/js/core/api.js cambiaron (CORE_ASSETS) -- las lecturas de entrada salen juntas en webLeerVarias (§PF652).
// v376 (4-dic-2026): assets/styles.css cambió (CORE_ASSETS) -- rendija entre las dos filas fijas del encabezado del Log de Guerra (§PF583).
// v377 (4-dic-2026): assets/styles.css cambió (CORE_ASSETS) -- el arreglo de la rendija entre filas fijas vale para todas las tablas (§PF583).
// v378 (4-dic-2026): assets/styles.css cambió (CORE_ASSETS) -- en la ventana «Cambios de rango anteriores» el encabezado con la × queda fijo y solo se desplaza la lista (§PF286 punto 35).
// v379 (4-dic-2026): admin.html cambió (CORE_ASSETS) -- la ventana «Cambios de rango anteriores» mueve el foco a la × al abrir, lo devuelve al 📜 al cerrar y Tab no sale de ella (§PF286 punto 36).
// v380 (4-dic-2026): permisos.html cambió (CORE_ASSETS) -- el «Acceso restringido» pasa a un rojo más claro para llegar a 4,5:1 de contraste (§PF050).
// v381 (6-dic-2026): assets/js/ui/effects.js cambió (CORE_ASSETS) -- el scroll-reveal ya no deja invisible una sección más alta que ~5 300 px en celular (la de «Ingresos recientes» de directorio.html se veía como espacio vacío) (§PF676).
// v382 (6-dic-2026): directorio.html cambió (CORE_ASSETS) -- ayuda de diagnóstico ?depurar=saltos para encontrar por qué la página salta en el celular (§PF677).
// v383 (7-dic-2026): directorio.html cambió (CORE_ASSETS) -- ?depurar=saltos ahora anota también quién pide cada movimiento del scroll y los toques (§PF677).
// v384 (7-dic-2026): assets/js/features/vista-grafica.js cambió (CORE_ASSETS) -- al hacer zoom o pulsar «Últimas 6 temporadas» la gráfica pulsada se queda donde estaba en pantalla, aunque las demás cambien de altura (§PF677).
// v385 (7-dic-2026): directorio.html cambió (CORE_ASSETS) -- al desmarcar a un miembro de «Ingresos recientes» la página ya no salta a la primera fila de tarjetas: solo se mueve la tarjeta desmarcada (§PF686).
// v388 (8-dic-2026): admin.html cambió -- «Ver propuestas» de cambio de rango lista quiénes ya cambiaron de rango en la corrida (§PF696).
// v389 (8-dic-2026): admin.html y permisos.html cambiaron (CORE_ASSETS) -- tarjeta interna «Faltas y permisos» (justificar o marcar incumplimiento por día; no pedir celular) y su función queda entre las sensibles de permisos.html (§PF700).
// v392 (8-dic-2026): assets/js/features/grid-guerra.js, assets/js/features/pdf-temporada.js y guerra.html cambiaron (CORE_ASSETS) -- el día opcional o justificado por un administrador va en gris aunque el jugador no atacara o atacara incompleto, también en Inactivos y en el PDF (§PF703).
// v393 (8-dic-2026): admin.html cambió (CORE_ASSETS) -- campos oscuros en «Faltas y permisos» (§PF706).
// v394 (8-dic-2026): admin.html cambió (CORE_ASSETS) -- «Faltas y permisos» ordena por decisión y nombre, y no salta al marcar (§PF707).
// v395 (8-dic-2026): admin.html cambió (CORE_ASSETS) -- justificar una falta ya no exige motivo (§PF708).
// v396 (8-dic-2026): admin.html cambió (CORE_ASSETS) -- tarjeta «Jugadores vigilados» (§PF711).
// v397 (8-dic-2026): guerra.html, clan.html y estilos cambiaron (CORE_ASSETS) -- colores de Valores semanales y su PDF (§PF714).
// v398 (8-dic-2026): admin.html cambió (CORE_ASSETS) -- «Jugadores vigilados» y «Editar autor de ascenso» solo se ven con la función que el backend exige («Vetar» y «Corregir autor») (§PF715).
// v399 (8-dic-2026): assets/js/features/pdf-temporada.js y assets/styles.css cambiaron (CORE_ASSETS) -- PDF de guerra: color del rango de N.º a Clan, columnas al ancho del contenido, Clan centrado y sin el rectángulo negro del final (§PF716).
// v400 (9-dic-2026): assets/js/features/pdf-temporada.js y assets/styles.css cambiaron (CORE_ASSETS) -- PDF de guerra: encabezado con banner, bloque centrado en la hoja y celdas centradas en vertical (§PF717).
// v401 (9-dic-2026): assets/js/features/pdf-temporada.js y assets/styles.css cambiaron (CORE_ASSETS) -- PDF de guerra: la leyenda pasa a puntos de color con el texto breve del mismo color (§PF718).
// v402 (9-dic-2026): assets/js/features/pdf-temporada.js y assets/styles.css cambiaron (CORE_ASSETS) -- PDF de guerra: la leyenda conserva sus descripciones y solo cambia la pastilla del color por un punto (§PF718).
// v403 (9-dic-2026): assets/js/features/pdf-temporada.js y assets/styles.css cambiaron (CORE_ASSETS) -- PDF de guerra semanal: textos de la leyenda más cortos y los tres grupos (Ataques, Medallas, Barcos) en una sola línea.
// v404 (9-dic-2026): admin.html cambió (CORE_ASSETS) -- «Jugadores vigilados» con los estilos de la web: campos, selector y casillas oscuros, tarjeta de cada jugador y últimos movimientos (§PF721).
// v405 (9-dic-2026): assets/js/features/pdf-temporada.js y assets/styles.css cambiaron (CORE_ASSETS) -- PDF de guerra: encabezado en 4 filas (Control de guerra - clan; temporada con año y mes y semanas; leyenda; nota de la celda vacía) (§PF722).
// v406 (9-dic-2026): guerra.html y assets/js/features/pdf-temporada.js cambiaron (CORE_ASSETS) -- PDF de guerra: el año y el mes de «Temporada 39 (2026 - dic)» salen de la temporada elegida (selectores del backend), no de la fecha en que se genera (§PF722).
// v407 (9-dic-2026): assets/styles.css cambió (CORE_ASSETS) -- PDF de guerra: encabezados de la tabla con relleno negro y letras blancas (§PF723).
// v408 (9-dic-2026): assets/js/features/pdf-temporada.js y assets/styles.css cambiaron (CORE_ASSETS) -- PDF de guerra: se ocultan las columnas de Barcos si todo es cero y la de Clan si hay un solo clan, y se agrega la fila de resumen (§PF724).
// v409 (9-dic-2026): assets/js/features/pdf-temporada.js cambió (CORE_ASSETS) -- PDF de guerra: la hoja va vertical cuando no se muestra Barcos y horizontal cuando sí (§PF725).
// v410 (9-dic-2026): assets/js/features/pdf-temporada.js y assets/styles.css cambiaron (CORE_ASSETS) -- PDF de guerra: si todo cabe en una hoja, el bloque queda centrado también en vertical (§PF726).
// v411 (9-dic-2026): assets/js/features/pdf-temporada.js y assets/styles.css cambiaron (CORE_ASSETS) -- PDF de guerra: el color de Total y Prom (temporada) va en la letra y no en la celda (§PF727).
// v412 (9-dic-2026): assets/js/features/pdf-temporada.js, assets/styles.css y directorio.html cambiaron -- PDF de guerra: «Miembros activos (n)», la nota de la fila Resumen en su propia línea y «Generado el…» como pie al final del documento; «Ingresos recientes»: aviso «🔁 Reingreso» en las tarjetas (§PF728).
// v414 (10-dic-2026): admin.html cambió -- el mensaje de «Registrar en Sheets» de Cambio de rango ahora incluye los «Ascenso de clan» (§PF731).
// v413 (9-dic-2026): admin.html cambió -- aviso en las propuestas de Cambio de rango cuando el domingo de coliseo se evalúa antes del cierre (§PF696).
// v415 (10-dic-2026): admin.html cambió -- Cambio de rango muestra los avisos del backend (jugadores sin Clan_Tag cuyo clan no calza con la corrida) y cuántas propuestas no se agregaron por haber una igual pendiente de otra corrida (§PF731).
// v416 (10-dic-2026): sorteo.html cambió -- la ruleta ubica al ganador y al intento de prueba por el propio participante o su id, no por nombre, y los agregados a mano con Tag solo se excluyen por Tag (§PF732).
// v417 (10-dic-2026): admin.html cambió -- en «Faltas y permisos», un miembro escrito solo por nombre se acepta únicamente si el nombre es único; con dos iguales se pide elegirlo con su Tag (§PF732).
// v420 (11-dic-2026): admin.html cambió (CORE_ASSETS) -- en «Faltas y permisos», agregar a «No pedir celular» ya no exige motivo (§PF733).
// v421 (11-dic-2026): admin.html cambió (CORE_ASSETS) -- «No pedir celular»: desplegable por clan y por nombre, solo con quienes no tienen celular ni usuario de WhatsApp; la lista de permisos también va por clan (§PF735).
// v422 (11-dic-2026): torneos.html cambió (CORE_ASSETS) -- si el backend no pudo calcular el top 3 calificado (período de la API sospechoso), la página avisa que se está actualizando en vez de decir que no hay ganadores (§PF736).
// v423 (11-dic-2026): admin.html cambió (CORE_ASSETS) -- «No pedir celular» pasa a ser una tarjeta propia con su botón de carga (separada de «Faltas»); con un backend sin tieneContacto ya no ofrece a todos (§PF737).
// v424 (12-dic-2026): util.js y admin.html cambiaron (CORE_ASSETS) -- más tablas y listas protegidas contra saltos al repintar; «Cargando…» ya no suelta la altura (§PF677).
// v425 (12-dic-2026): util.js cambió (CORE_ASSETS) -- sin saltos al volver a comparar jugadores, cambiar de semana en Noticias o verificar Cambio de rango (§PF677).
// v426 (13-dic-2026): guerra.html cambió (CORE_ASSETS) -- el subtítulo «Día …» sale de ctx.diaLetra en día de guerra, no del reloj del navegador (§PF748).
// v427 (13-dic-2026): permisos.html cambió (CORE_ASSETS) -- la cabecera de cada administrador ya no ensancha la página a 320 px con un nombre largo y la etiqueta «Tú» (§PF749).
// v428 (13-dic-2026): admin.html y sorteo.html cambiaron (CORE_ASSETS) -- nombres largos en celular y sugerencias de «Buscar miembro» ya no quedan tapadas (§PF750).
// v429 (13-dic-2026): admin.html y clan.html cambiaron (CORE_ASSETS) -- textos largos en la ficha del miembro, permisos y vigilados, y «Quitar filtros» en pantallas angostas (§PF751).
// v430 (13-dic-2026): noticias.html cambió (CORE_ASSETS) -- los nombres largos ya no se pasan de la caja del panel y las etiquetas de las barras parten en dos líneas en celular (§PF752).
// v431 (13-dic-2026): clan.html cambió (CORE_ASSETS) -- una descripción de clan sin espacios ya no ensancha la página en celular (§PF752).
// v432 (13-dic-2026): assets/styles.css cambió (CORE_ASSETS) -- el PDF vertical cabe en una hoja con 48 a 50 miembros y la leyenda del PDF diario ya no se sale del banner (§PF752).
// v433 (13-dic-2026): torneos.html e index.html cambiaron (CORE_ASSETS) -- el ranking de victorias ya no se aplasta en celular y el «10.» del ranking del inicio cabe en su columna (§PF753).
// v434 (14-dic-2026): assets/js/core/api.js y sorteo.html cambiaron (CORE_ASSETS) -- el respaldo por GET de las lecturas de admin solo se activa si el backend responde «OK»; una página HTML de error ya no lo activa (§PF759, H-012).
// v435 (17-dic-2026): assets/js/core/api.js cambió (CORE_ASSETS) -- planificar o registrar torneos y sorteos y guardar un cambio de rango ya no se reenvían solos.
// v438 (18-dic-2026): mensajes.html cambió (CORE_ASSETS) -- el HTML del Doc original se limpia antes de mostrarse (H-037).
// v437 (17-dic-2026): admin.html cambió (CORE_ASSETS) -- el atributo data-lunes-iso de las semanas recientes se escapa con esc() (H-036).
// v436 (17-dic-2026): guerra.html cambió (CORE_ASSETS) -- la recarga automática ya no deja dos temporizadores al volver a la pestaña.
// v439 (26-dic-2026): sorteo.html cambió (CORE_ASSETS) -- las llamadas a Apps Script se abortan a los 90 s (§PF817).
const CACHE_NAME = 'terna-static-v439';

// Shell mínimo precacheado en la instalación — páginas públicas más
// visitadas y los assets que usa prácticamente toda la web. admin.html y
// sorteo.html (noindex, uso interno) no se precachean a propósito, pero
// igual quedan cacheadas de forma oportunista la primera vez que se
// visitan (ver el fetch handler de navegación más abajo).
const CORE_ASSETS = [
  'index.html',
  'directorio.html',
  'guerra.html',
  'torneos.html',
  'comunidad.html',
  '404.html',
  'manifest.json',
  'assets/styles.css',
  'assets/common.js',
  // Módulos que cargan todas las páginas (mismo orden que sus <script src>).
  'assets/js/core/config.js',
  'assets/js/util.js',
  'assets/js/core/api.js',
  'assets/js/core/auth.js',
  'assets/js/ui/tables.js',
  'assets/js/ui/filters.js',
  'assets/js/ui/effects.js',
  'assets/js/ui/imagenes-respaldo.js',
  'assets/js/data/cards-es.js',
  'assets/js/data/clan-badges.js',
  'assets/js/features/clan-card.js',
  'assets/js/features/inactivos.js',
  'assets/js/features/timeline-svg.js',
  'assets/js/features/vista-grafica.js',
  'assets/js/features/mini-historial.js',
  'assets/js/features/promedio-general-guerra.js',
  'assets/js/features/roster-tabla.js',
  'assets/js/features/grid-guerra.js',
  'assets/js/features/pdf-temporada.js',
  'assets/js/features/join-modal.js',
  'assets/Im%C3%A1genes/Logo%20Terna/logo-cuadrado.jpg',
  'assets/Im%C3%A1genes/Logo%20Terna/icon-192.png',
  'assets/Im%C3%A1genes/Logo%20Terna/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS.map(ruta => new Request(ruta, { cache: 'reload' }))))
      .catch(() => { /* si algún asset falla (ej. red lenta en el install), no bloquea el resto */ })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(nombres => Promise.all(
      nombres.filter(n => n !== CACHE_NAME).map(n => caches.delete(n))
    ))
  );
  self.clients.claim();
});

// Auditoría de debilidades (3-dic-2026, §PF650): cada navegación con ?query (p. ej. perfil.html?tag=…) se guardaba sin tope y el caché crecía sin límite. Solo se recortan las entradas con query: las páginas sin query y el shell (CORE_ASSETS) no se tocan. cache.keys() devuelve las más antiguas primero.
const MAX_ENTRADAS_CON_QUERY = 40;
function recortarEntradasConQuery(cache){
  return cache.keys().then(reqs => {
    const conQuery = reqs.filter(r => { try { return new URL(r.url).search !== ''; } catch (err) { return false; } });
    return Promise.all(conQuery.slice(0, Math.max(0, conQuery.length - MAX_ENTRADAS_CON_QUERY)).map(r => cache.delete(r)));
  });
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return; // nunca cachear POST (todas las llamadas al backend son POST, ver apiPost() en common.js)

  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return; // deja pasar Apps Script, Google Fonts, favicons, etc. sin tocar

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          // Solo se guardan respuestas correctas: un 404/5xx cacheado se serviría después estando offline.
          if (res && res.ok) {
            const copia = res.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, copia).then(() => recortarEntradasConQuery(cache))).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then(cacheado => cacheado || caches.match('index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cacheado => {
      // 20-sep-2026 (tanda 2): cache:'no-cache' obliga a validar contra el servidor (If-None-Match/ETag)
      // en vez de aceptar la copia del caché HTTP del navegador (GitHub Pages: max-age=600). Si el
      // archivo no cambió, el servidor responde 304 (casi sin costo); si cambió, llega completo.
      const enRed = fetch(req, { cache: 'no-cache' }).then(res => {
        if (res && res.ok) {
          const copia = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copia).then(() => recortarEntradasConQuery(cache))).catch(() => {});
        }
        return res;
      }).catch(() => cacheado);
      return cacheado || enRed;
    })
  );
});
