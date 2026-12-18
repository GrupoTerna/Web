# `admin.html` — Admin

> **Generado, no se edita a mano.** Se regenera con `node scripts/generar-paginas.js` (desde la raíz de `Web`, con `Backend` clonado al lado). Última generación: 18-dic-2026 (Lima). Índice de todas las páginas: [`Paginas.md`](../../Paginas.md).

| Dato | Valor |
|---|---|
| Archivo | [`admin.html`](../../admin.html) (598 KB, con su JavaScript dentro) |
| Título | Admin — Familia Terna |
| ¿La indexan los buscadores? | No: `robots.txt` pide que no (`Disallow: /admin.html`) |
| Endpoints del backend | 50 |
| Última entrada del CHANGELOG | 17-dic-2026 (210 entradas con esta página) |

## Qué hay en la página, sección por sección

Sale de leer el propio código (no se escribe a mano): el HTML da lo fijo (títulos, textos, botones, filtros, campos, listas) y el JavaScript de la página y de sus scripts propios da lo que se dibuja al cargar los datos (columnas de tabla, títulos, botones y los endpoints que pide cada grupo de funciones). **Lo que dibuja el JavaScript sale de leer los textos de sus funciones, así que puede quedar incompleto** (textos armados con piezas sueltas, nombres que vienen de la hoja); ante la duda, el código manda.

- Datos que pide la página y reparte entre varias secciones: `webAdminMisPermisos`, `webAdminSemanasRecientes`, `webAdminClanesFamilia`, `webAdminBuscarMiembroSugerencias`, `webAdminBuscarMiembro`, `webAdminVigiladoActualizar`, `webAdminBarcosAnterior`, `webAdminCuentasDeNomMulti`, `webAdminSemanasDeTemporada`, `webCRHistorialJugador`, `webAdminMarcarVistoEnGrupo`.
- Funciones que arman varias secciones a la vez: `mostrarPanel()`, `aplicarVisibilidadPorFunciones()`, `buscarMiembro()`, `reiniciarFichaClan()`.

### 1. Panel de administración (`#loginSec`)

- Etiqueta sobre el título: «Acceso restringido».
- Botones: «Ingresar».
- Campos: «Celular», «Clave (password)».
- Zonas que llena el JavaScript al cargar: `loginMsg`.
- Lo arma o actualiza el JavaScript: `mostrarLogin()`.
- Datos que pide al backend: `adminBienvenida`.

### 2. Resto de #panelSec (lo que queda fuera de los apartados siguientes) (`#panelSec`)

- Oculta al cargar: el JavaScript la muestra cuando corresponde.
- Texto de apoyo: «Solo se usa si el torneo no trae organizador en su propio registro de RoyaleAPI.», «Se marcan las 2 más recientes por defecto — usualmente son las que definen si un jugador puede participar.», «"Ingresar link" también sirve para corregir el link de un torneo ya registrado: pega el link nuevo y pon la misma fecha y hora (hasta el minuto) con la que que…» y 8 más.
- Botones: «↻ Precargar datos del último torneo registrado», «📅», «+ Agregar premio», «Registrar torneo», «Guardar cambios», «Planificar torneo», «↻ Precargar datos del último sorteo registrado», «Registrar sorteo», «Planificar sorteo», «↻ Volver a verificar», «↻ Precargar datos de la última corrida registrada», «+ Añadir temporada» y 1 más.
- Filtro «AM o PM»: «AM», «PM».
- Filtro «¿Quién organizó el torneo?»: «Lo organicé yo (el admin de esta sesión)», «Ninguna de las anteriores».
- Filtro «¿Con cuál cuenta organizó?»: «Elige la cuenta…».
- Filtro «Torneo»: «Cargando torneos…».
- Filtro «¿Qué tipo de torneo es?»: «Torneo principal», «Torneo de continuación».
- Filtro «AM o PM»: «AM», «PM».
- Filtro «¿Quién organizó el torneo?»: «Sin cambios (mantener autor actual)», «Ninguna de las anteriores».
- Filtro «¿Con cuál cuenta organizó?»: «Elige la cuenta…».
- Filtro «AM o PM»: «AM», «PM».
- Filtro «¿Quién organiza el torneo?»: «Lo organizo yo (el admin de esta sesión)», «Ninguna de las anteriores».
- Filtro «¿Con cuál cuenta organiza?»: «Elige la cuenta…».
- Filtro «AM o PM»: «AM», «PM».
- Filtro «¿Quién organizó el sorteo?»: «Lo organicé yo (el admin de esta sesión)», «Ninguna de las anteriores».
- Filtro «¿Con cuál cuenta organizó?»: «Elige la cuenta…».
- Filtro «Sorteo»: «Cargando sorteos de hoy…».
- Filtro «¿Qué tipo de sorteo es?»: «Sorteo principal», «Sorteo de continuación».
- Filtro «AM o PM»: «AM», «PM».
- Filtro «¿Quién organizó el sorteo?»: «Sin cambios (mantener autor actual)», «Ninguna de las anteriores».
- Filtro «¿Con cuál cuenta organizó?»: «Elige la cuenta…».
- Filtro «AM o PM»: «AM», «PM».
- Filtro «¿Quién organiza el sorteo?»: «Lo organizo yo (el admin de esta sesión)», «Ninguna de las anteriores».
- Filtro «¿Con cuál cuenta organiza?»: «Elige la cuenta…».
- Filtro «¿Cuál corrida?»: «Elige una opción…».
- Filtro «Corrida a verificar»: «La más reciente con propuestas».
- Filtro «AM o PM»: «AM», «PM».
- Filtro «¿Quién organizó esta corrida?»: «Yo (el admin de esta sesión)», «Ninguna de las anteriores».
- Campos: «Link del torneo», «Fecha», «tFecha (date)», «Hora», «Minutos», «tHora (time)», «Nombre de quien organizó el torneo», «Link del torneo a modificar», «Nueva fecha», «tFechaMod (date)» y 17 más.
- Enlaces: «‹ Cambiar».
- Zonas que llena el JavaScript al cargar: `clanSec`, `cardVigilados`, `cardCelulares`, `tCuentaOrgInfo`, `semanasSelectorReg`, `tAutorSoloLecturaModTexto`, `tCuentaOrgInfoMod`, `semanasSelectorMod`, `premiosEditorMod`, `tCuentaOrgInfoPlan`, `semanasSelectorPlan`, `premiosEditor`, `requisitosTorneoBox`, `torneoPrincipalElegidoMsg` y 23 más.
- Lo arma o actualiza el JavaScript: `mostrarLogin()`, `renderMiembro()`, `buscarClan()`, `_ceEnlaceClanInterno()`, `abrirClanEnBuscar()`, `repintarSelectoresSemanas()` y 100 más.
  - Columnas de las tablas que dibuja: «Nombre», «Tag», «Clan», «Rango actual», «Tipo», «Ataques», «Medallas», «Barcos», «Detalle».
  - Títulos que dibuja: «Aplicados conforme a la propuesta (…)».
  - Botones que dibuja: «Elegir este torneo principal», «Elegir este sorteo principal», «Reintentar», «Seleccionar todo», «Desmarcar todo», «Cancelar», «Aceptar», «✕ Quitar orden».
  - Campos que dibuja: «Ej. 20», «Ej. Skin legendaria», «Buscar valor…», «Tipo de premio», «Monto (S/)», «Describe el premio».
- Datos que pide al backend: `adminBienvenida`, `webAdminBuscarClan`, `webAdminTorneosHoy`, `webAdminSorteosHoy`, `webAdminNomMultisAdmins`, `webAdminUltimoRegistro`, `webCRListaListar`, `webCRListaFilaPorId`, `webCRListaVerificarYMarcar`, `webCRListaPropuestas`, `webAdminCuentasDeNomMulti`, `webAdminSemanasDeTemporada`, `webAdminBarcosAnterior`, `webAdminSemanasRecientes`.

### 3. Panel de administración

- Etiqueta sobre el título: «Gestión de miembros».
- Botones: «Cerrar sesión».
- Lo arma o actualiza el JavaScript: `mostrarLogin()`.
- Datos que pide al backend: `adminBienvenida`.

### 4. Tus cuentas


### 5. Cuentas a tu cargo

- Texto de apoyo: «Copas, victorias de guerra y torneos de cada cuenta, de un vistazo.».
- Lo arma o actualiza el JavaScript: `cargarMisCuentas()`, `manejarRespuestaAuth()`, `fmtFechaVigenciaAdmin()`.
- Datos que pide al backend: `webMisCuentas`.

### 6. Buscar miembro

- Texto de apoyo: «Busca por nombre, Nom_Multi o Tag — cualquier miembro con registro en la Familia (activo o inactivo), en cualquier clan. Si escribes el Tag de un jugador que n…».
- Botones: «Tag o nombre», «Buscar en Directorio», «Buscar miembro».
- Filtro «Clan» (lo llena el JavaScript).
- Filtro «Filtrar por Rango»: «Todos los rangos», «Líder», «Colíder», «Veterano», «Miembro».
- Filtro «Filtrar por contacto de WhatsApp»: «Todos», «Con celular o usuario de WhatsApp», «Sin celular ni usuario de WhatsApp».
- Campos: «Buscar por nombre, Nom_Multi o tag».
- Zonas que llena el JavaScript al cargar: `buscarSugerencias`, `nmDirListaMsg`, `nmDirLista`, `buscarMsg`, `nmVerificarMsg`.
- Lo arma o actualiza el JavaScript: `renderSugerenciasMiembro()`, `invalidarRegistroNuevo()`, `mostrarRegistroNuevo()`, `actualizarModoBuscarMiembro()`, `initModoDirectorioNM()`, `cargarMiembrosClanNM()` y 5 más.
- Datos que pide al backend: `webAdminListaMiembrosClan`, `webAdminClanesFamilia`.

### 7. Registrar miembro nuevo (`#nmPaso2`)

- Botones: «Guardar registro».
- Filtro «Nombre multicuenta»: «Cargando…».
- Campos: «Nombre de la multicuenta nueva», «Prefijo (país)», «Celular», «Usuario de WhatsApp (opcional si pones el celular)».
- Zonas que llena el JavaScript al cargar: `nmGuardarMsg`.
- Lo arma o actualiza el JavaScript: `invalidarRegistroNuevo()`, `mostrarRegistroNuevo()`, `cargarNomMultisExistentes()`, `adminPuedeRegistrar()`, `manejarRespuestaAuth()`.
- Datos que pide al backend: `webAdminNomMultisExistentes`.

### 8. Bloque sin título fijo

- Botones: «Ver perfil completo», «🚫 Vetar», «🕵️ ¿Infiltrado?».
- Zonas que llena el JavaScript al cargar: `mNombre`, `mSub`, `mVGuerra`, `mTorneos`, `mAtaques`, `mReqTabs`, `mReqContenido`.
- Lo arma o actualiza el JavaScript: `renderRequisitos()`, `renderMiembro()`, `reiniciarVetarMiembro()`, `reiniciarInfiltradoFicha()`, `campoMinTSegunRango()`, `campoAtaquesSegunRango()` y 1 más.

### 9. Datos de gestión

- Botones: «Guardar cambios».
- Campos: «Prefijo (país)», «Celular», «Usuario de WhatsApp (basta con el celular o el usuario)», «Nombre multicuenta», «Préstamo».
- Zonas que llena el JavaScript al cargar: `guardarMsg`.
- Lo arma o actualiza el JavaScript: `renderMiembro()`.

### 10. Bloque #infiltradoPanel (su título lo arma el JavaScript) (`#infiltradoPanel`)

- Zonas que llena el JavaScript al cargar: `infFichaTitulo`, `fichaInfMsg`, `fichaInfResultado`.
- Lo arma o actualiza el JavaScript: `reiniciarInfiltradoFicha()`, `verificarInfiltradoFicha()`, `manejarRespuestaAuth()`, `renderInfiltrado()`, `_cerrarPopVerifCR()`, `_tablaCoincidencias()` y 15 más.
  - Columnas de las tablas que dibuja: «En clan rival», «Rol», «Clan», «Semanas», «Primera → última», «Hoy».
  - Títulos que dibuja: «… (… miembro…)».
  - Botones que dibuja: «Seleccionar todo», «Desmarcar todo», «Cancelar», «Aceptar», «✕ Quitar orden».
  - Campos que dibuja: «Buscar valor…».
- Datos que pide al backend: `webAdminBuscarInfiltrado`.

### 11. Bloque #vetarMiembroBox (su título lo arma el JavaScript) (`#vetarMiembroBox`)

- Botones: «Vetar».
- Filtro «Razón»: «Elige una razón…», «NARANJA x», «Vetado por clan», «Incumplimiento de ataques», «Conducta inapropiada», «Inactividad prolongada», «Solicitud propia».
- Campos: «Comentario (opcional)».
- Zonas que llena el JavaScript al cargar: `vTitulo`, `vMsg`.
- Lo arma o actualiza el JavaScript: `reiniciarVetarMiembro()`, `_ceAbrirVeto()`.

### 12. Buscar clan

- Texto de apoyo: «Busca un clan por su Tag (con o sin #). Verás su ficha y si es rival de esta temporada o está en la lista de conflicto (hoja "Conflictos"); desde ahí puedes ve…».
- Botones: «Buscar clan».
- Campos: «Tag del clan».
- Zonas que llena el JavaScript al cargar: `clanBuscarMsg`.
- Lo arma o actualiza el JavaScript: `buscarClan()`, `abrirClanEnBuscar()`, `manejarRespuestaAuth()`.
- Datos que pide al backend: `webAdminBuscarClan`.

### 13. Bloque sin título fijo

- Botones: «🚫 Vetar», «🔎 Cruce con roster».
- Enlaces: «RoyaleAPI», «CWStats».
- Zonas que llena el JavaScript al cargar: `cEscudo`, `cNombre`, `cSub`, `cMiembros`, `cPuntos`, `cTrofeos`, `cLiga`, `cDonaciones`, `cCopasProm`, `cActivos`, `cCopasReq`, `clanStatsRanking`, `cLider`, `cDescripcion` y 2 más.
- Lo arma o actualiza el JavaScript: `_estadoPastillaVetarClan()`, `pintarRankingClan()`.

### 14. Bloque #clanInfiltradoPanel (su título lo arma el JavaScript) (`#clanInfiltradoPanel`)

- Zonas que llena el JavaScript al cargar: `clanInfTitulo`, `clanInfMsg`, `clanInfResultado`.
- Lo arma o actualiza el JavaScript: `verificarInfiltradosClan()`, `manejarRespuestaAuth()`, `renderInfiltrado()`, `_cerrarPopVerifCR()`, `_tablaCoincidencias()`, `_seccionExMiembrosClan()` y 14 más.
  - Columnas de las tablas que dibuja: «En clan rival», «Rol», «Clan», «Semanas», «Primera → última», «Hoy».
  - Títulos que dibuja: «… (… miembro…)».
  - Botones que dibuja: «Seleccionar todo», «Desmarcar todo», «Cancelar», «Aceptar», «✕ Quitar orden».
  - Campos que dibuja: «Buscar valor…».
- Datos que pide al backend: `webAdminBuscarInfiltrado`.

### 15. Bloque #clanVetarBox (su título lo arma el JavaScript) (`#clanVetarBox`)

- Botones: «Vetar clan».
- Campos: «Motivo».
- Zonas que llena el JavaScript al cargar: `clanVTitulo`, `clanVMsg`.

### 16. Clanes externos (`#cardClanesExternos`)

- Texto de apoyo: «Clanes rivales, vetados y externos en los que jugó guerra alguno de nuestros jugadores, con los miembros que hemos compartido alguna vez. "Activo" es el jugado…».
- Botones: «Cargar lista».
- Filtro «Ordenar los clanes por»: «Predeterminado (activos, totales, nombre)», «Nombre del clan», «Tag», «Miembros activos», «Miembros inactivos», «Miembros totales».
- Filtro «Sentido del orden»: «Ascendente», «Descendente».
- Campos: «Filtrar por clan, jugador o Tag», «Solo clanes con miembros activos (checkbox)».
- Zonas que llena el JavaScript al cargar: `ceMsg`, `ceCategorias`, `ceLista`.
- Lo arma o actualiza el JavaScript: `_cePintarCategorias()`, `pintarClanesExternos()`, `cargarClanesExternos()`, `_ceEsTipo()`, `_ceNum()`, `_ceOrdenar()` y 22 más.
  - Títulos que dibuja: «… … … … … … · … … · … en total».
  - Botones que dibuja: «……… con miembros activos», «Ver más (… …)», «Seleccionar todo», «Desmarcar todo», «Cancelar», «Aceptar», «✕ Quitar orden».
  - Campos que dibuja: «Buscar valor…».
- Datos que pide al backend: `webAdminClanesExternos`.

### 17. Jugadores vigilados

- Texto de apoyo: «Jugadores que entran y salen de nuestros clanes. Se revisa su clan y su rol cada hora, se anota cada cambio y se avisa aquí cuando entran a un clan Terna. Si s…».
- Botones: «Cargar lista».
- Zonas que llena el JavaScript al cargar: `vigMsg`.
- Lo arma o actualiza el JavaScript: `_vigMsg()`, `cargarVigilados()`, `manejarRespuestaAuth()`.
- Datos que pide al backend: `webAdminVigilados`.

### 18. Vigilar a otro jugador (`#vigAgregarBox`)

- Botones: «Vigilar».
- Filtro «Razón del veto»: «Conducta inapropiada», «NARANJA x», «Vetado por clan», «Incumplimiento de ataques», «Inactividad prolongada», «Solicitud propia».
- Campos: «Tag del jugador a vigilar», «Motivo de la vigilancia», «Avisar si entra (checkbox)», «Vetar al entrar (checkbox)».
- Zonas que llena el JavaScript al cargar: `vigLista`, `vigEventos`.
- Lo arma o actualiza el JavaScript: `pintarVigilados()`, `agregarVigilado()`, `_vigEnviar()`, `manejarRespuestaAuth()`.
  - Títulos que dibuja: «Últimos movimientos».
- Datos que pide al backend: `webAdminVigiladoAgregar`.

### 19. Faltas (`#cardFaltas`)

- Texto de apoyo: «Días de guerra en que un miembro no hizo sus 4 ataques, por clan. "Justificado" vuelve opcional solo ese día (no se le exigen sus ataques ni sus medallas, tamp…».
- Botones: «Cargar faltas».
- Filtro «Temporada» (lo llena el JavaScript).
- Filtro «Filtrar por decisión»: «Todas las decisiones», «Sin revisar», «Incumplimiento», «Justificado».
- Campos: «Filtrar por nombre o Tag».
- Zonas que llena el JavaScript al cargar: `juMsg`, `juClanes`, `juLista`.
- Lo arma o actualiza el JavaScript: `_juFiltradas()`, `pintarFaltas()`, `cargarFaltas()`, `repintarFaltasSinSaltar()`, `_juBloqueFalta()`, `manejarRespuestaAuth()`.
  - Campos que dibuja: «Motivo (opcional)».
- Datos que pide al backend: `webAdminFaltas`.

### 20. Permisos: no pedir celular

- Texto de apoyo: «A los miembros de esta lista el sistema deja de reclamarles el celular. Para agregar a alguien, el desplegable muestra solo a quienes no dejaron celular ni usu…».
- Botones: «Cargar lista».
- Zonas que llena el JavaScript al cargar: `juCelCarga`.
- Lo arma o actualiza el JavaScript: `cargarCelulares()`, `manejarRespuestaAuth()`.
- Datos que pide al backend: `webAdminFaltas`.

### 21. Agregar permiso (`#juCelCuerpo`)

- Botones: «Agregar».
- Filtro «Miembro sin celular ni usuario de WhatsApp» (lo llena el JavaScript).
- Campos: «Motivo (opcional)».
- Zonas que llena el JavaScript al cargar: `juCelLista`, `juCelMsg`.
- Lo arma o actualiza el JavaScript: `pintarCelularesFaltas()`, `cargarCelulares()`, `cambiarCelularFaltas()`, `manejarRespuestaAuth()`.
  - Botones que dibuja: «Quitar».
- Datos que pide al backend: `webAdminFaltas`, `webAdminFaltasDecidir`.

### 22. Torneos


### 23. Torneo vigente

- Texto de apoyo: «Define cuál torneo usan los cálculos automáticos (Barcos, requisitos, calificados) que no reciben un torneo puntual elegido en su propio formulario. "Ninguno"…».
- Botones: «Guardar», «Planificar», «Registrar», «Modificar», «Continuar».
- Filtro «Torneo vigente»: «Cargando…».
- Filtro «¿Qué quieres hacer?»: «Elige una opción…», «Planificar torneo», «Registrar torneo», «Modificar torneo».
- Filtro «¿Qué tipo de torneo es?»: «Elige una opción…», «Torneo principal», «Torneo de continuación».
- Enlaces: «‹ Cambiar».
- Zonas que llena el JavaScript al cargar: `vigenteTorneoMsg`.
- Lo arma o actualiza el JavaScript: `initTorneoWizard()`, `aplicarTipoModificar()`, `renderTorneoPrincipalLista()`, `idsVigente()`, `poblarPremiosEditor()`, `enfocarPrimerControl()` y 1 más.
  - Botones que dibuja: «Elegir este torneo principal».

### 24. Requisitos para participar en torneos

- Texto de apoyo: «Requerimiento mínimo de medallas de guerra para mantenerse en cada clan.».
- Zonas que llena el JavaScript al cargar: `reqTrofeosGuerraGrid`.

### 25. Ataques mínimos por semana por clan

- Texto de apoyo: «Cantidad mínima de ataques de guerra por semana requerida en cada clan.».
- Zonas que llena el JavaScript al cargar: `reqAtaquesSemanaGrid`.

### 26. Ataques a barcos permitidos por semana

- Texto de apoyo: «Es un promedio semanal, no la cantidad acumulada. Si no se desea excluir a nadie por ataques a barcos, selecciona 16. Si no se desea permitir ningún ataque a b…».
- Filtro «Ataques a barcos permitidos por semana»: «0», «1», «2», «3», «4», «5», «6», «7» y 9 más.
- Lo arma o actualiza el JavaScript: `cargarRequisitosPorClan()`, `marcarCargaRequisitos()`, `armarPayloadRequisitos()`, `manejarRespuestaAuth()`, `barcosInicial()`, `idInputMiles()` y 2 más.
- Datos que pide al backend: `webAdminRequisitosClanes`, `webAdminBarcosAnterior`.

### 27. Otros criterios

- Filtro «Miembro activo»: «Sí», «No».
- Filtro «Reacción»: «Sí», «No».
- Filtro «Presencia en el grupo de WhatsApp»: «Sí», «No».
- Lo arma o actualiza el JavaScript: `cargarRequisitosPorClan()`, `marcarCargaRequisitos()`, `armarPayloadRequisitos()`, `manejarRespuestaAuth()`, `barcosInicial()`, `idInputMiles()` y 2 más.
- Datos que pide al backend: `webAdminRequisitosClanes`, `webAdminBarcosAnterior`.

### 28. Ganadores del torneo más reciente

- Botones: «Guardar resolución», «Cancelar».
- Filtro «Tipo de resolución»: «Descalificado», «Empate - Reparto de premio», «Empate - Partida de desempate», «Cuenta prestada — premio a quien jugó».
- Filtro «Motivo»: «-- Seleccionar --», «No está en el grupo de WhatsApp de ganadores», «No reaccionó a la publicación», «No se encuentra en el clan», «No alcanzó el mínimo de medallas de guerra», «No realizó la cantidad de ataques requeridos para este torneo», «Otro (especificar)».
- Filtro «Motivo»: «-- Seleccionar --», «Premio se reparte en partes iguales entre los empatados», «Premio se reparte proporcional a las medallas», «Otro (especificar)».
- Filtro «Motivo»: «-- Seleccionar --», «Ganó la partida de desempate», «Perdió la partida de desempate», «No se presentó a la partida de desempate», «Otro (especificar)».
- Campos: «Puesto final (tras la partida de desempate) (number)», «Motivo».
- Zonas que llena el JavaScript al cargar: `ganadoresMsg`, `ganadoresLista`, `resolucionParaTexto`, `resolucionMsg`.
- Lo arma o actualiza el JavaScript: `cargarGanadoresTorneo()`, `abrirResolucionForm()`, `actualizarVisibilidadMotivoResolucion()`, `manejarRespuestaAuth()`.
  - Títulos que dibuja: «Ver lista completa (…)».
- Datos que pide al backend: `webAdminGanadoresTorneoDetalle`.

### 29. Sorteos


### 30. Sorteo vigente

- Texto de apoyo: «Define cuál sorteo usan los cálculos automáticos que no reciben un sorteo puntual elegido en su propio formulario. "Ninguno" = usar el más reciente por fecha (…».
- Botones: «Guardar», «Planificar», «Registrar», «Modificar», «Continuar».
- Filtro «Sorteo vigente»: «Cargando…».
- Filtro «¿Qué quieres hacer?»: «Elige una opción…», «Planificar sorteo», «Registrar sorteo», «Modificar sorteo».
- Filtro «¿Qué tipo de sorteo es?»: «Elige una opción…», «Sorteo principal», «Sorteo de continuación».
- Enlaces: «‹ Cambiar».
- Zonas que llena el JavaScript al cargar: `vigenteSorteoMsg`.
- Lo arma o actualiza el JavaScript: `idsVigente()`, `mostrarPaso3Sorteo()`, `renderSorteoPrincipalLista()`, `aplicarTipoModificarSorteo()`, `poblarPremiosEditor()`, `parsearPremiosCSV()`.
  - Botones que dibuja: «Elegir este sorteo principal».

### 31. Requisitos para participar en sorteos

- Texto de apoyo: «Requerimiento mínimo de medallas de guerra para mantenerse en cada clan.».
- Zonas que llena el JavaScript al cargar: `reqTrofeosGuerraGridSorteo`.

### 32. Ataques mínimos por semana por clan

- Texto de apoyo: «Cantidad mínima de ataques de guerra por semana requerida en cada clan.».
- Zonas que llena el JavaScript al cargar: `reqAtaquesSemanaGridSorteo`.

### 33. Ataques a barcos permitidos por semana

- Texto de apoyo: «Es un promedio semanal, no la cantidad acumulada. Si no se desea excluir a nadie por ataques a barcos, selecciona 16. Si no se desea permitir ningún ataque a b…».
- Filtro «Ataques a barcos permitidos por semana»: «0», «1», «2», «3», «4», «5», «6», «7» y 9 más.
- Lo arma o actualiza el JavaScript: `cargarRequisitosSorteoPorClan()`, `armarPayloadRequisitosSorteo()`, `manejarRespuestaAuth()`, `barcosInicial()`, `idInputMiles()`, `formatoMiles()` y 1 más.
- Datos que pide al backend: `webAdminRequisitosClanesSorteo`, `webAdminBarcosAnterior`.

### 34. Torneos jugados mínimos por clan

- Texto de apoyo: «Cantidad mínima de torneos jugados requerida en cada clan — este requisito es exclusivo de Sorteos, Torneos no lo tiene. Es obligatorio llenar los 4 clanes: si…».
- Zonas que llena el JavaScript al cargar: `reqTorneosGridSorteo`.
- Lo arma o actualiza el JavaScript: `validarTorneosJugadosSorteo()`, `idInputMiles()`.

### 35. Delta

- Texto de apoyo: «Escalón de medallas extra que suma un ticket adicional en la ruleta — un solo valor para los 4 clanes (no hay Delta por clan, ver sección 5.1.1 del consolidado…».
- Campos: «Delta».
- Lo arma o actualiza el JavaScript: `cargarRequisitosSorteoPorClan()`, `armarPayloadRequisitosSorteo()`, `manejarRespuestaAuth()`, `barcosInicial()`, `idInputMiles()`, `formatoMiles()` y 1 más.
- Datos que pide al backend: `webAdminRequisitosClanesSorteo`, `webAdminBarcosAnterior`.

### 36. Otros criterios

- Filtro «Miembro activo»: «Sí», «No».
- Filtro «Reacción»: «Sí», «No».
- Filtro «Presencia en el grupo de WhatsApp»: «Sí», «No».
- Lo arma o actualiza el JavaScript: `cargarRequisitosSorteoPorClan()`, `armarPayloadRequisitosSorteo()`, `manejarRespuestaAuth()`, `barcosInicial()`, `idInputMiles()`, `formatoMiles()` y 1 más.
- Datos que pide al backend: `webAdminRequisitosClanesSorteo`, `webAdminBarcosAnterior`.

### 37. 🎡 Ruleta de sorteos

- Texto de apoyo: «Sorteo en vivo con ruleta, lista de participantes y exportación del acta a Word.».
- Botones: «Abrir Ruleta de Sorteos».

### 38. Cambio de rango


### 39. Cambio de rango vigente

- Texto de apoyo: «Define qué par de Ascenso y Descenso usan los documentos de cambio de rango (cambios aplicados, calificados y no calificados) y los mínimos de G que se leen de…».
- Botones: «Guardar», «Nueva corrida», «Editar», «Ver propuestas», «Verificar», «Continuar».
- Filtro «Par vigente»: «Cargando…».
- Filtro «¿Qué quieres hacer?»: «Elige una opción…», «Registrar nueva corrida», «Editar corrida existente», «Ver propuestas de una corrida», «Verificar un cambio de rango aplicado».
- Zonas que llena el JavaScript al cargar: `vigenteCRMsg`.
- Lo arma o actualiza el JavaScript: `actualizarTextoPropuestasSinGuardar()`, `cargarVigenteCR()`, `guardarVigenteCR()`, `manejarRespuestaAuth()`, `etiquetaParCR()`.
- Datos que pide al backend: `webAdminVigenteListar`, `webAdminVigenteGuardar`.

### 40. Otros criterios (`#crRequisitosAscenso`)

- Texto de apoyo: «Medallas mínimas y ataques mínimos de guerra requeridos por clan y por rol (Miembro/Veterano/Colíder) para calificar en esta corrida.», «Es el máximo permitido sobre la SUMA de ataques a barcos de todas las semanas evaluadas, no un promedio: el valor se compara tal cual, sin multiplicarlo por la…».
- Botones: «Continuar».
- Filtro «Ataques a barcos permitidos por semana»: «0», «1», «2», «3», «4», «5», «6», «7» y 9 más.
- Filtro «Miembro activo»: «Sí», «No».
- Filtro «Presencia en el grupo de WhatsApp»: «Sí», «No».
- Tabla fija con columnas: Clan · Miembro · Veterano · Colíder · Medallas · Ataques.
- Zonas que llena el JavaScript al cargar: `crGridAscenso`.
- Lo arma o actualiza el JavaScript: `pintarGridCR()`, `mostrarRequisitosAscensoCR()`, `mostrarRequisitosDescensoCR()`, `cargarClanesFamilia()`, `idCeldaCR()`, `initInputMiles()` y 1 más.
- Datos que pide al backend: `webAdminClanesFamilia`.

### 41. Otros criterios (`#crRequisitosDescenso`)

- Texto de apoyo: «‹ Volver a Requisitos de Ascenso», «Medallas mínimas y ataques mínimos de guerra requeridos por clan y por rol (Miembro/Veterano/Colíder) para calificar en esta corrida.», «Es el máximo permitido sobre la SUMA de ataques a barcos de todas las semanas evaluadas, no un promedio: el valor se compara tal cual, sin multiplicarlo por la…».
- Botones: «Guardar corrida».
- Filtro «Ataques a barcos permitidos por semana»: «0», «1», «2», «3», «4», «5», «6», «7» y 9 más.
- Filtro «Miembro activo»: «Sí», «No».
- Filtro «Presencia en el grupo de WhatsApp»: «Sí», «No».
- Tabla fija con columnas: Clan · Miembro · Veterano · Colíder · Medallas · Ataques.
- Enlaces: «‹ Volver a Requisitos de Ascenso».
- Zonas que llena el JavaScript al cargar: `crGridDescenso`, `crGuardarMsg`.
- Lo arma o actualiza el JavaScript: `pintarGridCR()`, `mostrarRequisitosAscensoCR()`, `mostrarRequisitosDescensoCR()`, `limpiarFormularioCR()`, `cargarClanesFamilia()`, `idCeldaCR()` y 6 más.
- Datos que pide al backend: `webAdminClanesFamilia`, `webAdminBarcosAnterior`.

### 42. Editar autor de ascenso (`#ascEditDetalle`)

- Texto de apoyo: «Corrige quién figura como autor de un cambio de rango. El cambio queda registrado en el Comentario de ese mismo registro (autor anterior, autor nuevo y quién l…».
- Botones: «↻ Refrescar».
- Campos: «Filtrar cambios de rango por nombre o tag».
- Zonas que llena el JavaScript al cargar: `ascEditMsg`, `ascEditLista`.
- Lo arma o actualiza el JavaScript: `cargarAscensosEditables()`, `renderAscensosEditablesLista()`, `manejarRespuestaAuth()`.
  - Botones que dibuja: «Editar autor», «Guardar», «Cancelar».
  - Campos que dibuja: «Nombre de quien corresponde», «Nuevo autor».
- Datos que pide al backend: `webAdminAscensosEditables`, `webAdminEditarAutorAscenso`.

### 43. Ventana emergente: Bloque #ceVetoFondo (su título lo arma el JavaScript) (`#ceVetoFondo`)

- Botones: «Cerrar», «Vetar».
- Filtro «Razón» (lo llena el JavaScript).
- Campos: «Motivo», «Comentario (opcional)».
- Zonas que llena el JavaScript al cargar: `ceVetoTitulo`, `ceVetoMsg`.
- Lo arma o actualiza el JavaScript: `_ceAbrirVeto()`, `_ceCerrarVeto()`.


## Scripts

- **Propios de la página:** ninguno (solo los compartidos).
- **Compartidos** (los cargan casi todas las páginas): `assets/common.js`, `assets/js/core/api.js`, `assets/js/core/auth.js`, `assets/js/core/config.js`, `assets/js/data/cards-es.js`, `assets/js/data/clan-badges.js`, `assets/js/features/clan-card.js`, `assets/js/features/inactivos.js`, `assets/js/features/timeline-svg.js`, `assets/js/ui/effects.js`, `assets/js/ui/filters.js`, `assets/js/ui/tables.js`, `assets/js/util.js`.

## Endpoints del backend

Nombres de acción que el HTML manda al Web App (`Base/src/38_Web_Endpoints.gs` del repo `Backend`):

- `webAdminAscensosEditables`
- `webAdminBarcosAnterior`
- `webAdminBuscarClan`
- `webAdminBuscarInfiltrado`
- `webAdminBuscarMiembro`
- `webAdminBuscarMiembroSugerencias`
- `webAdminClanesExternos`
- `webAdminClanesFamilia`
- `webAdminCuentasDeNomMulti`
- `webAdminEditarAutorAscenso`
- `webAdminFaltas`
- `webAdminFaltasDecidir`
- `webAdminGanadoresTorneoDetalle`
- `webAdminGuardarGestion`
- `webAdminListaMiembrosClan`
- `webAdminMarcarVistoEnGrupo`
- `webAdminMisPermisos`
- `webAdminNomMultisAdmins`
- `webAdminNomMultisExistentes`
- `webAdminRegistrarNuevo`
- `webAdminRequisitosClanes`
- `webAdminRequisitosClanesSorteo`
- `webAdminSemanasDeTemporada`
- `webAdminSemanasRecientes`
- `webAdminSorteoModificar`
- `webAdminSorteoPlanificarGuardar`
- `webAdminSorteoRegistrar`
- `webAdminSorteosHoy`
- `webAdminTorneoModificar`
- `webAdminTorneoPlanificarGuardar`
- `webAdminTorneoRegistrar`
- `webAdminTorneoResolucionGuardar`
- `webAdminTorneosHoy`
- `webAdminUltimoRegistro`
- `webAdminVetar`
- `webAdminVetarClan`
- `webAdminVigenteGuardar`
- `webAdminVigenteListar`
- `webAdminVigiladoActualizar`
- `webAdminVigiladoAgregar`
- `webAdminVigilados`
- `webCRHistorialJugador`
- `webCRListaFilaPorId`
- `webCRListaGenerarPropuestas`
- `webCRListaGuardar`
- `webCRListaListar`
- `webCRListaPropuestas`
- `webCRListaVerificarYMarcar`
- `webLogin`
- `webMisCuentas`

Todos tienen su `accion === '…'` en el backend.

## Pruebas

Pruebas de `test/` que nombran esta página (se corren con `npm test`):

- [`test/admin-buscar-clan-cinta-ancho.test.js`](../../test/admin-buscar-clan-cinta-ancho.test.js)
- [`test/admin-buscar-miembro-nombre-dom.test.js`](../../test/admin-buscar-miembro-nombre-dom.test.js)
- [`test/admin-buscar-miembro-scroll-dom.test.js`](../../test/admin-buscar-miembro-scroll-dom.test.js)
- [`test/admin-buscar-registrar-integrado-dom.test.js`](../../test/admin-buscar-registrar-integrado-dom.test.js)
- [`test/admin-clanes-externos-dom.test.js`](../../test/admin-clanes-externos-dom.test.js)
- [`test/admin-encabezado-tablas-opaco.test.js`](../../test/admin-encabezado-tablas-opaco.test.js)
- [`test/admin-faltas-permisos-dom.test.js`](../../test/admin-faltas-permisos-dom.test.js)
- [`test/admin-ficha-clan-aspecto.test.js`](../../test/admin-ficha-clan-aspecto.test.js)
- [`test/admin-infiltrado-en-ficha-dom.test.js`](../../test/admin-infiltrado-en-ficha-dom.test.js)
- [`test/admin-jugadores-vigilados-dom.test.js`](../../test/admin-jugadores-vigilados-dom.test.js)
- [`test/admin-relogin-sesion-vencida.test.js`](../../test/admin-relogin-sesion-vencida.test.js)
- [`test/admin-semanas-recientes-escapa-lunes.test.js`](../../test/admin-semanas-recientes-escapa-lunes.test.js)
- [`test/admin-tres-tarjetas-torneos-sorteos-rango.test.js`](../../test/admin-tres-tarjetas-torneos-sorteos-rango.test.js)
- [`test/admin-vetar-en-ficha-dom.test.js`](../../test/admin-vetar-en-ficha-dom.test.js)
- [`test/admin-visibilidad-tarjetas-dom.test.js`](../../test/admin-visibilidad-tarjetas-dom.test.js)
- [`test/api.test.js`](../../test/api.test.js)
- [`test/barcos-registro-anterior-dom.test.js`](../../test/barcos-registro-anterior-dom.test.js)
- [`test/cambio-rango-avisos-dom.test.js`](../../test/cambio-rango-avisos-dom.test.js)
- [`test/cambio-rango-cambios-corrida-dom.test.js`](../../test/cambio-rango-cambios-corrida-dom.test.js)
- [`test/cambio-rango-desglose-clanes-dom.test.js`](../../test/cambio-rango-desglose-clanes-dom.test.js)
- [`test/cambio-rango-historial-dom.test.js`](../../test/cambio-rango-historial-dom.test.js)
- [`test/cambio-rango-verificar-dom.test.js`](../../test/cambio-rango-verificar-dom.test.js)
- [`test/clan-datos-ficha.test.js`](../../test/clan-datos-ficha.test.js)
- [`test/clan-ranking-roster.test.js`](../../test/clan-ranking-roster.test.js)
- [`test/clanes-por-tag-6e-enlaces.test.js`](../../test/clanes-por-tag-6e-enlaces.test.js)
- [`test/clanes-por-tag-6f.test.js`](../../test/clanes-por-tag-6f.test.js)
- [`test/fichas-textos-largos-celular.test.js`](../../test/fichas-textos-largos-celular.test.js)
- [`test/foco-p4-dom.test.js`](../../test/foco-p4-dom.test.js)
- [`test/foco-resolucion-dom.test.js`](../../test/foco-resolucion-dom.test.js)
- [`test/generar-paginas.test.js`](../../test/generar-paginas.test.js)
- [`test/modificar-sorteo-flujo-dom.test.js`](../../test/modificar-sorteo-flujo-dom.test.js)
- [`test/modificar-torneo-flujo-dom.test.js`](../../test/modificar-torneo-flujo-dom.test.js)
- [`test/modificar-torneo-precarga-dom.test.js`](../../test/modificar-torneo-precarga-dom.test.js)
- [`test/nav-permisos-dom.test.js`](../../test/nav-permisos-dom.test.js)
- [`test/nombres-largos-celular.test.js`](../../test/nombres-largos-celular.test.js)
- [`test/noticias-pagina-dom.test.js`](../../test/noticias-pagina-dom.test.js)
- [`test/organizador-sorteos-nom-multi-dom.test.js`](../../test/organizador-sorteos-nom-multi-dom.test.js)
- [`test/sw-cache-tope.test.js`](../../test/sw-cache-tope.test.js)
- [`test/torneo-principal-planificados-dom.test.js`](../../test/torneo-principal-planificados-dom.test.js)
- [`test/torneos-minimos-sorteo-obligatorio-dom.test.js`](../../test/torneos-minimos-sorteo-obligatorio-dom.test.js)

## Dónde está el detalle

- Cómo funciona y por qué se decidió así: [`Contexto_Base_Web.md`](https://github.com/GrupoTerna/Backend/blob/main/Contexto_Base_Web.md) (repo `Backend`); busca `admin.html`.
- Qué se cambió y cuándo: [`CHANGELOG.md`](../../CHANGELOG.md).
- Lo que falta probar: `Pendientes.md` del repo `Backend`, grupo C, apartado «admin.html».
