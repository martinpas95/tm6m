# CURRENT_STATE.md

Estado real de la app al momento de esta migración (verificado contra el sitio en vivo,
`https://martinpas95.github.io/tm6m/`, en la versión `tm6m-v17` / `APP_VERSION
2026-08-07.4`).

**Actualización post-migración (2026-09-10):** versión en vivo actual `tm6m-v19` /
`APP_VERSION 2026-09-10.1`. Cambios hechos por la instancia de Claude que recibió esta
migración, verificados contra el sitio en vivo: nombre del paciente visible arriba de la
pantalla de la prueba (para poder llamarlo mientras camina), retomar la caminata en vivo
tras un cierre/recarga accidental (`walkDone` + `TM6M.test.resume()`), autoguardado cada
30s en vez de 2min, bloqueo del gesto de "pull to refresh", y botón para eliminar una
parada cargada por error desde Revisión. Ver `DECISIONS.md` y `KNOWN_ISSUES.md` para el
detalle de cada uno — el resto de este documento describe el estado ANTERIOR a estos
cambios (útil como historia, no como estado actual de esos puntos puntuales).

**Actualización 2026-12-24:** versión `tm6m-v20` / `APP_VERSION 2026-12-24.1`. Tres
correcciones al informe, pedidas por el usuario: (1) el PDF entra SIEMPRE en una sola hoja
A4 (se achican espacios y, de a poco, la letra) y la impresión ajusta el zoom para lo mismo;
(2) el SpO2 y la FC de una parada reemplazan los de la fila del minuto de referencia en la
tabla del informe; (3) la conclusión incluye SpO2 inicial/final y la mínima si bajó. Ver
`DECISIONS.md` (sección "Informe: 2026-12-24") y `KNOWN_ISSUES.md`.

## FUNCIONA

- Historial de tests (Home): listar, buscar por nombre, editar, borrar, distinguir
  visualmente tests "sin terminar".
- Carga de datos del paciente + basal, con validación bloqueante de edad/peso/talla
  (`TM6M.calc.validatePatientBasics`) y validación visual no bloqueante de SpO2/FC/TA
  (`.out-of-range`).
- Cronómetro de la caminata (anillo circular SVG), con vibración y aviso al llegar a cada
  minuto.
- Conteo de vueltas/metros, con la primera vuelta acreditada automáticamente al arrancar.
- Flechas de sentido de marcha (↑/↓), alternancia continua a lo largo de toda la prueba.
- Edición manual de metros por minuto.
- Parada del paciente (el cronómetro sigue corriendo), repetible.
- Finalización antes de tiempo, con carga de vitales del momento.
- **Guardado provisorio automático cada 2 minutos** durante la caminata (`js/test.js`,
  `autosave()`), más un guardado final al terminar la caminata.
- Cronómetro de recuperación que arranca en el segundo real en que se cumplieron los 6:00
  de caminata (no cuando se termina de cargar el minuto 6), con SpO2/FC basal mostrados
  como referencia junto a los botones de "recuperada".
- Revisión: absolutamente todos los campos del test son editables antes de generar el
  informe.
- Informe en pantalla con todos los cálculos (metros predichos, % FC predicha, % metros
  predicho, BMI, saturación mínima, desaturación significativa, respuesta de TA).
- PDF real (jsPDF, diseño propio tipo informe de sanatorio profesional, A4, con
  paginación defensiva si el contenido no entra en una hoja).
- Impresión (`window.print()`).
- Envío por mail (Gmail API, adjunta el PDF), con **guardado local automático** del test
  apenas el mail sale bien.
- Backup de una copia del PDF en Google Drive (paso separado del envío del mail; si falla
  no implica que el mail también falló).
- Conectar/desconectar cuenta de Google (OAuth implícito en el navegador).
- Ajustes: datos del médico, técnico por defecto, metros por vuelta, Client ID de Google,
  nombre del remitente.
- Backup manual: exportar/importar todo el localStorage como JSON.
- Botón "Forzar actualización" que borra el Service Worker + su caché y recarga con
  cache-busting.
- Instalación como PWA en Android (ícono en pantalla de inicio) y funcionamiento offline
  vía Service Worker.

## FUNCIONA CON LIMITACIONES

- **Envío por mail / Drive**: requiere que el usuario haya creado su propio Client ID de
  Google Cloud (paso manual, una sola vez, solo él puede hacerlo porque necesita su login).
  El token de conexión dura ~1 hora sin refresh automático — hay que reconectar a mano.
- **Actualización tras un deploy**: GitHub Pages sirve los archivos con
  `Cache-Control: max-age=600` (10 minutos), y además el propio build/deploy de GitHub
  Pages puede tardar varios minutos en propagarse al CDN (Fastly) incluso después de un
  build exitoso — se observó una demora real de hasta ~20 minutos en una ocasión. El
  mecanismo de cache-busting (`?v=N` en cada script + `CACHE_NAME` en `sw.js`) soluciona el
  problema del lado del navegador del usuario cuando toca "Forzar actualización", pero
  **verificar desde afuera (Claude) que un deploy ya está en vivo requiere agregarle a la
  URL un parámetro random nunca antes pedido** (`?cb=` + `Date.now()`), porque incluso un
  `fetch(url, {cache:'no-store'})` normal puede seguir pegándole a una respuesta cacheada
  por el CDN. Ver `KNOWN_ISSUES.md`.
- **Flujo de deploy manual**: el usuario sube los archivos a mano por la interfaz web de
  GitHub (no usa git ni terminal). Es un proceso propenso a errores — varias veces subió
  solo una parte de los archivos de una tanda, o subió versiones viejas por error. Siempre
  hay que verificar en el sitio en vivo antes de confirmar que algo quedó bien.
- **Sin migraciones de esquema**: si se agrega un campo nuevo al modelo de test, los tests
  ya guardados en el celular del usuario no lo tienen automáticamente (se maneja con checks
  defensivos de `null`/`undefined` en el código que lee esos campos, pero no hay una
  migración real).

## PARCIAL

No hay funcionalidades a medio implementar en este momento. La app está en un estado
consistente.

## PENDIENTE

- **Confirmar si el proyecto hermano `apphospital` ya recibió y aplicó** el port de la
  versión final de `checkDesaturacion()` (criterio cronológico + ≤88%) y el fix de
  `js/home.js` (abrir en edición los tests sin terminar). Se armó y entregó el prompt para
  portarlo, pero no hay confirmación de que se haya subido del otro lado.
- No hay otros pendientes concretos y confirmados por el usuario en este momento — ver
  `PENDING_WORK.md` para más detalle (incluye algunas notas de bajo impacto).

## DESCARTADO

- **Conexión Bluetooth con el oxímetro** (Web Bluetooth/BLE): implementada por completo y
  luego eliminada del todo. El oxímetro real del usuario (Vibeat PO6B) usa Bluetooth
  clásico (SPP), invisible para cualquier navegador — confirmado irreparable, no es un bug
  de esta app sino una limitación de la plataforma web. No reintroducir sin que el usuario
  lo pida explícitamente de nuevo con hardware distinto.
- **Botón "Sin señal"** para SpO2 (dejar el campo vacío con un botón dedicado): eliminado,
  quedó redundante tras sacar el Bluetooth — un campo vacío ya significa "no se pudo tomar
  la lectura".
- **Mostrar "metros por vuelta" / longitud del circuito en el informe**: se agregó y se
  volvió a sacar en la misma sesión — el usuario no quiere exponer en el informe que el
  circuito del sanatorio es más corto que el estándar. Solo se muestra el total de metros
  recorridos y los cálculos derivados de eso.

## ÚLTIMA TAREA

Auditoría clínica final del criterio de "desaturación significativa" en `js/calc.js`,
iterada tres veces en la misma conversación hasta llegar al criterio actual (caída ≥4 puntos
cronológica desde cualquier pico anterior, O SpO2 ≤88% en cualquier momento — dos
disparadores independientes), investigando fuentes actuales sobre el tema (no hay consenso
único ATS/ERS, se citaron 3 criterios distintos usados en la literatura) y dejando que el
usuario eligiera el umbral final. En paralelo se sacó "Circuito"/metros por vuelta del
informe, y se armó un prompt para portar estos cambios al proyecto hermano `apphospital`.
Justo después de eso, el usuario pidió preparar este paquete de migración.

## PRÓXIMO PASO

Ninguno técnico prescripto. Esperar la próxima instrucción del usuario. Si surge el tema,
preguntar si ya confirmó la migración de `apphospital`.
