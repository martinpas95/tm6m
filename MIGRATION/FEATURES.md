# FEATURES.md — Inventario completo de funcionalidades

Estados posibles: **COMPLETA** · **PARCIAL** · **BUG** · **PENDIENTE** · **DESCARTADA**.

---

### Historial (Home)
**Estado:** COMPLETA
**Dónde:** `js/home.js`, `#view-home` en `index.html`
**Descripción:** lista todos los tests guardados, buscador por nombre de paciente, abrir
para ver (si `finalizado:true`) o editar (si no), borrar con confirmación.
**Comportamiento esperado:** un test con `finalizado:false` (guardado provisorio o
interrumpido) se abre directo en la pantalla de Revisión para completarlo, no como informe
de solo lectura.
**Dependencias:** `TM6M.storage`, `TM6M.calc.metrosTotales`, `TM6M.review`/`TM6M.report`.
**Problemas conocidos:** ninguno.

### Carga de datos del paciente + basal
**Estado:** COMPLETA
**Dónde:** `js/patient.js`, `#view-patient`
**Descripción:** nombre, fecha, edad, sexo, peso, talla, diagnóstico, técnico, TA inicial,
y la fila "Basal" (SpO2/FC/Borg) antes de arrancar a caminar.
**Comportamiento esperado:** valida edad/peso/talla contra `TM6M.calc.LIMITES` de forma
**bloqueante** (no deja avanzar); SpO2/FC/TA se marcan visualmente si están fuera de rango
plausible pero **no bloquean** la carga (a veces el saturómetro falla y hay que poder
cargar igual). Si la talla no es un número entero de cm, pide confirmación (no bloquea).
**Dependencias:** `TM6M.calc.validatePatientBasics`, `TM6M.ui.buildFilaFields`.
**Problemas conocidos:** ninguno.

### Validación de rango bloqueante (edad/peso/talla)
**Estado:** COMPLETA
**Dónde:** `TM6M.calc.validatePatientBasics` + `TM6M.calc.LIMITES` en `js/calc.js`, usada en
`js/patient.js` y `js/review.js`.
**Descripción:** edad 1-120, peso 20-300kg, talla 100-250cm. Fuera de rango, no deja
avanzar (toast con el primer error).

### Validación de rango visual (SpO2/FC/TA)
**Estado:** COMPLETA
**Dónde:** `TM6M.ui.buildNumberInput` (opts.min/max) y `TM6M.ui.attachTaFormatter` +
`markTaRange` en `js/ui.js`; límites en `TM6M.calc.LIMITES` (spo2Min/Max, fcMin/Max,
taSisMin/Max, taDiaMin/Max).
**Descripción:** clase CSS `.out-of-range` (borde/fondo ámbar) en cualquier input de
SpO2/FC/TA que esté fuera del rango fisiológico plausible. Nunca bloquea la carga.
**Dónde se aplica:** basal y minuto a minuto (`buildFilaFields`), parada del paciente,
finalización antes de tiempo, revisión (paradas, finalización, FC al minuto de finalizar),
recuperación (FC al minuto de finalizar), TA inicial y final en cualquier pantalla.

### Cronómetro de la caminata
**Estado:** COMPLETA
**Dónde:** `js/test.js`, `#view-test`
**Descripción:** anillo circular SVG que se va llenando en 6:00, vibración + toast al llegar
a cada minuto si esa fila todavía no está cargada.

### Conteo de vueltas / metros
**Estado:** COMPLETA
**Dónde:** `js/test.js` (`addLap`, `recomputeMetros`, `lapCountsByMinute`)
**Descripción:** el botón "Vuelta" suma los metros configurados (`metrosPorVuelta`, default
15m en este proyecto). El minuto 1 arranca con una vuelta ya acreditada automáticamente
(así si nunca se toca el botón el total no da 0m). Editable a mano por minuto
(`onManualMetros`, marca esa fila como "manual" y `recomputeMetros` deja de tocarla).

### Flechas de sentido de marcha
**Estado:** COMPLETA
**Dónde:** `js/test.js` (`globalArrowTaps`, `arrowsForMinute`)
**Descripción:** ↑ automático una sola vez al arrancar toda la prueba; cada toque real de
"Vuelta" alterna la dirección de forma **continua a lo largo de toda la prueba** (no se
reinicia por minuto). Iterado dos veces tras corrección del usuario — ver `DECISIONS.md`.

### Parada del paciente
**Estado:** COMPLETA
**Dónde:** `js/test.js` (`toggleParada`, `renderParadas`)
**Descripción:** el cronómetro **no se pausa** (protocolo real). Pide SpO2/FC/Borg al
detenerse. Repetible. Genera una línea de texto por parada en el informe
(`TM6M.calc.buildParadaLines`).

### Finalización antes de tiempo
**Estado:** COMPLETA
**Dónde:** `js/test.js` (`requestEarlyFinish`, `renderEarlyFinishBox`)
**Descripción:** termina la prueba definitivamente antes de los 6:00, pidiendo SpO2/FC/Borg
del momento. Texto distinto al de "parada" en el informe
(`TM6M.calc.buildTerminoAnticipadoLine`).

### Guardado provisorio automático (autosave)
**Estado:** COMPLETA
**Dónde:** `js/test.js` (`autosave`, `setInterval(autosave, 30000)`)
**Descripción:** cada 30 segundos durante la caminata, más al arrancar la prueba, después
de cada vuelta, cada cambio de parada, cada minuto completado, y una vez más justo al
terminarla — hace un `upsertTest` liviano a localStorage (test queda `finalizado:false`).
Para no perder datos si se cierra la app antes del guardado definitivo. Ver `DECISIONS.md`.

### Retomar la caminata en vivo tras un cierre/recarga accidental
**Estado:** COMPLETA
**Dónde:** `TM6M.test.resume()` en `js/test.js`, `canResumeWalk()`/`resumeWalk()` en
`js/home.js`, campo `walkDone` en el modelo de test.
**Descripción:** si la app se cierra o recarga sin querer DURANTE la caminata (antes de
completar el minuto 6), al reabrir el test desde el historial se retoma el cronómetro en
vivo con el tiempo real transcurrido (no desde 00:00), reconstruyendo vueltas/parada
activa/metros ya cargados. Si la interrupción fue después de terminar la caminata
(recuperación/revisión), sigue abriendo en Revisión como antes. Ver `DECISIONS.md`.

### Cronómetro de recuperación
**Estado:** COMPLETA
**Dónde:** `js/recovery.js`, `#view-recovery`
**Descripción:** arranca en el instante real en que se cumplieron los 6:00 de caminata
(`recoveryStart` calculado en `test.js`, pasado como parámetro a `TM6M.recovery.start`), no
cuando se termina de cargar el dato del minuto 6. Muestra SpO2/FC basal como referencia al
lado de los botones "Marcar saturación/FC recuperada". Aviso al minuto 1 para cargar "FC al
minuto de finalizar".

### Revisión / edición completa
**Estado:** COMPLETA
**Dónde:** `js/review.js`, `#view-review`
**Descripción:** reconstruye TODOS los campos del test como editables (paciente, las 7
filas basal+1-6, recuperación, paradas, finalización anticipada, oxígeno, notas) antes de
generar el informe definitivo. Nada se guarda hasta confirmar "Generar informe". Cada
parada tiene un botón para eliminarla del informe (ej. si se tocó por error el botón de
parada durante la caminata) — ver `DECISIONS.md`.

### Informe en pantalla
**Estado:** COMPLETA
**Dónde:** `js/report.js`, `#view-report`
**Descripción:** logo, datos, tabla minuto a minuto, resultados (TA, metros totales/
predichos, FC máxima, saturación mínima, % FC predicha, % metros predicho — **sin mostrar
metros por vuelta/circuito**, ver `DECISIONS.md`), conclusión en prosa, notas opcionales.

### Generación de PDF
**Estado:** COMPLETA
**Dónde:** `js/pdf.js`
**Descripción:** PDF real (jsPDF, no `window.print()`), diseño propio tipo informe clínico
profesional en A4: banda de encabezado con logo, ficha de datos del paciente compacta,
tabla minuto a minuto con zebra striping, caja de resultados con acento de color y "pill" de
color para la respuesta de TA (verde/ámbar/rojo según adecuada/aplanada/hipotensiva),
conclusión en viñetas, pie con firma. **Siempre una sola hoja A4** (desde v20): `build()`
dibuja con `render(t, settings, kg, kh, kf)` y, si no entra, lo reintenta con la escala
siguiente de `ESCALAS` (primero se achican los espacios, después las alturas de fila y por
último la letra, con piso ~86%). Solo si ni con la escala más chica entra (contenido
descomunal) cae en la paginación de respaldo (segunda página con encabezado de
continuación). La tabla usa `r.tablaFilas` (ver DECISIONS.md).

### Impresión
**Estado:** COMPLETA
**Dónde:** `js/report.js` (`print`, `fitSheetToOnePage`), reglas `@page` / `@media print` en
`css/styles.css`. Desde v20 `print()` mide una copia del informe al ancho útil de la hoja y
baja `--print-zoom` (mín. 0,70) hasta que entra en una hoja A4 (márgenes 10/12 mm).

### Envío por mail
**Estado:** COMPLETA
**Dónde:** `js/report.js` (`sendMail`), `js/google.js` (`sendMailWithAttachment`)
**Descripción:** genera el PDF, lo adjunta, lo manda por Gmail API a la casilla del
paciente (asunto fijo "Test de caminata", sin cuerpo). Nombre de remitente configurable
(`remitenteNombre` en Ajustes) para no mostrar el nombre personal del médico.
**Comportamiento esperado:** al salir bien, guarda el test localmente de forma automática
(`finalizado:true`) ANTES de intentar subir a Drive — si Drive falla después, no debe dar a
entender que el mail también falló.

### Backup en Google Drive
**Estado:** COMPLETA (con configuración externa pendiente del lado del usuario, ver
`INTEGRATIONS.md`)
**Dónde:** `js/google.js` (`uploadToDrive`), llamado desde `js/report.js` después de un
envío de mail exitoso.
**Problemas conocidos:** requiere que el usuario haya habilitado la Google Drive API en su
proyecto de Google Cloud — es un paso manual que solo él puede hacer.

### Conectar / desconectar Google
**Estado:** COMPLETA
**Dónde:** `js/google.js` (`connect`, `disconnect`, `isConnected`), UI en `js/settings.js`.
**Comportamiento esperado:** el token dura ~1 hora, sin refresh automático — hay que
reconectar a mano desde Ajustes cuando expira. Esto es una limitación aceptada del enfoque
sin backend (Google no da refresh tokens en el flujo implícito de navegador).

### Ajustes
**Estado:** COMPLETA
**Dónde:** `js/settings.js`, `#view-settings`
**Descripción:** datos del médico (nombre/matrícula/especialidad), técnico por defecto,
metros por vuelta, Client ID de Google, nombre del remitente, botón de conectar/desconectar
Google, forzar actualización, exportar/importar backup JSON.

### Backup export/import JSON
**Estado:** COMPLETA
**Dónde:** `js/settings.js` (`btn-export`, `input-import`), `TM6M.storage.exportAll`/
`importAll`.
**Comportamiento esperado:** importar reemplaza TODO lo guardado en el celular (pide
confirmación explícita antes).

### Forzar actualización (anti-caché)
**Estado:** COMPLETA
**Dónde:** `js/settings.js` (`forceUpdate`)
**Descripción:** desregistra el Service Worker, borra su caché, y recarga con una URL
cache-busted (`?_=` + timestamp) para esquivar también el caché HTTP normal del navegador
(GitHub Pages sirve con `max-age=600`, un `location.reload()` simple no alcanzaba).

### Instalación PWA / offline
**Estado:** COMPLETA
**Dónde:** `manifest.json`, `sw.js`, registro en `js/main.js`.
**Descripción:** instalable desde Chrome Android ("Instalar app"/"Agregar a pantalla de
inicio"), funciona sin conexión gracias al Service Worker cache-first.

### Metros predichos (Enright & Sherrill)
**Estado:** COMPLETA
**Dónde:** `TM6M.calc.metrosPredichos`
**Descripción:** fórmula verificada dos veces contra el Excel original. Devuelve `null`
(en vez de un número negativo sin sentido físico) si la combinación extrema de
edad/peso/talla da un resultado ≤0.

### FC máxima teórica (Tanaka) y % alcanzado
**Estado:** COMPLETA
**Dónde:** `TM6M.calc.fcMaximaTeorica`, `pctFcPredicha`, `fcMaxima`.
**Descripción:** `fcMaxima(t)` junta la FC de basal+6min con la de paradas y finalización
anticipada — el pico de FC muchas veces se da justo en esos momentos.

### Respuesta de TA (adecuada / aplanada / hipotensiva)
**Estado:** COMPLETA
**Dónde:** `TM6M.calc.classifyTaResponse`, `isTaPlausible`, `buildTaRespLine`.
**Descripción:** adecuada si PAS sube ≥10mmHg, hipotensiva si PAS final−inicial ≤−10mmHg,
aplanada en el medio. Si algún valor de TA está fuera de rango plausible, no calcula nada
(devuelve `null`) en vez de arriesgar una conclusión con un dato mal cargado. Umbral ±10
**confirmado correcto por el médico, no modificar sin consultar**.

### Desaturación significativa
**Estado:** COMPLETA
**Dónde:** `TM6M.calc.checkDesaturacion`
**Descripción:** criterio final (tras 3 iteraciones) — significativa si (a) el SpO2 cae ≥4
puntos respecto de cualquier pico anterior de la prueba (comparación cronológica, no solo
vs. basal), o (b) el SpO2 llega a ≤88% en algún momento. Ver `DECISIONS.md` para el
detalle completo con fuentes citadas.

### Notas (hipertensivos / dificultad de sensado / libre)
**Estado:** COMPLETA
**Dónde:** `js/review.js` (`notesCard`), reflejado en `report.js`/`pdf.js`.

### Oxígeno suplementario
**Estado:** COMPLETA
**Dónde:** `js/review.js` (`oxigenoCard`).
**Descripción:** por defecto el informe dice "aire ambiente (FiO₂ 0,21%)"; si se marca,
usa el detalle cargado en su lugar.

---

### Conexión Bluetooth con oxímetro
**Estado:** DESCARTADA
Ver `DECISIONS.md` y `KNOWN_ISSUES.md`.

### Botón "Sin señal" para SpO2
**Estado:** DESCARTADA
Consecuencia de sacar el Bluetooth.

### Mostrar metros por vuelta / circuito en el informe
**Estado:** DESCARTADA
Se agregó y se sacó en la misma sesión. Ver `DECISIONS.md`.
