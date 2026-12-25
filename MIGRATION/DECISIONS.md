# DECISIONS.md

**El archivo más importante de esta carpeta.** Acá están las decisiones — técnicas y de
producto/clínicas — que ya se tomaron y, en varios casos, se confirmaron explícitamente con
el usuario. Una IA nueva podría mirar el código y pensar que algo de esto es un descuido o
una oportunidad de "mejora" — no lo es. Léelo antes de tocar nada de lo marcado como "no
modificar sin consultar: SÍ".

---

**DECISIÓN:** Vanilla JS sin framework ni build, un módulo por archivo colgado de
`window.TM6M`.
**QUÉ SE DECIDIÓ:** no usar React/Vue/ningún framework, no usar bundler/build step.
**POR QUÉ:** pedido explícito del usuario desde el primer mensaje: "Priorizá simplicidad,
velocidad y mantenimiento por encima de escalabilidad". Es una app de un solo usuario.
**ALTERNATIVAS DESCARTADAS:** app nativa Kotlin (descartada por complejidad de build
innecesaria para un solo usuario); framework JS moderno (descartado por el mismo motivo).
**IMPLEMENTACIÓN ACTUAL:** ver `ARCHITECTURE.md`.
**NO MODIFICAR SIN CONSULTAR:** SÍ.

---

**DECISIÓN:** `localStorage` como única persistencia, sin backend.
**QUÉ SE DECIDIÓ:** todos los datos viven en el navegador del celular, sin servidor propio.
**POR QUÉ:** un solo usuario, volumen de datos bajo (texto/números, sin archivos grandes).
**ALTERNATIVAS DESCARTADAS:** IndexedDB (descartada por complejidad innecesaria para el
volumen de datos real); backend con base de datos (descartado, rompería "sin
mantenimiento").
**IMPLEMENTACIÓN ACTUAL:** ver `DATA_MODEL.md`.
**NO MODIFICAR SIN CONSULTAR:** SÍ.

---

**DECISIÓN:** PWA con Service Worker cache-first.
**QUÉ SE DECIDIÓ:** la app tiene que poder usarse sin conexión durante la prueba.
**POR QUÉ:** el celular puede no tener señal en el consultorio/pasillo del sanatorio
mientras se hace la caminata.
**IMPLEMENTACIÓN ACTUAL:** `sw.js`, con el sistema de cache-busting `?v=N` (ver más abajo).
**NO MODIFICAR SIN CONSULTAR:** SÍ.

---

**DECISIÓN:** Deploy manual vía interfaz web de GitHub, sin git ni terminal.
**QUÉ SE DECIDIÓ:** el usuario sube archivos a mano por el sitio de GitHub.
**POR QUÉ:** el usuario no es técnico y no tiene git configurado; además la máquina de
desarrollo no tiene Python ni Node instalados.
**ALTERNATIVAS DESCARTADAS:** ninguna considerada seriamente — es la única opción realista
dado el perfil del usuario.
**IMPLEMENTACIÓN ACTUAL:** repo `martinpas95/tm6m`, GitHub Pages.
**NO MODIFICAR SIN CONSULTAR:** no aplica cambiar esto sin que el usuario decida aprender
git — no forzarlo.

---

**DECISIÓN:** PDF generado a mano con jsPDF (dibujando campo por campo), no
`window.print()` ni `html2canvas`.
**POR QUÉ:** se necesitaba un PDF real (un `Blob`) para poder adjuntarlo a un mail o subirlo
a Drive — `window.print()` no da eso. Se descartó sumar `html2canvas` u otro plugin para no
agregar otra dependencia.
**ALTERNATIVAS DESCARTADAS:** `html2canvas` + jsPDF (descartado, dependencia extra
innecesaria).
**IMPLEMENTACIÓN ACTUAL:** `js/pdf.js`. Es una implementación PARALELA a `js/report.js`
(el HTML en pantalla) — ambas parten de `TM6M.calc.computeReport(t)` como fuente única de
verdad de los cálculos, pero el layout/dibujo está duplicado entre los dos archivos. Si se
cambia el contenido del informe, hay que tocar los dos.
**NO MODIFICAR SIN CONSULTAR:** el enfoque general no, pero **sí avisar** si se toca uno de
los dos archivos (`report.js`/`pdf.js`) sin el otro, para no desincronizarlos.

---

**DECISIÓN:** Bluetooth con el oxímetro, removido por completo (no solo deshabilitado).
**QUÉ SE DECIDIÓ:** se implementó Web Bluetooth completo (parseo del perfil estándar BLE de
oximetría, IEEE-11073 SFLOAT) y después se sacó TODO el código.
**POR QUÉ:** el oxímetro real del usuario (Vibeat PO6B, app "ViHealth") no aparece ni con
"mostrar todos los dispositivos" en el selector de Web Bluetooth — evidencia de que usa
Bluetooth clásico (SPP), invisible para cualquier navegador. Es una limitación de la
plataforma web, no arreglable con código, no un bug de esta app.
**ALTERNATIVAS DESCARTADAS:** ninguna — se confirmó que no hay forma de hacerlo funcionar
con ese hardware específico desde un navegador.
**IMPLEMENTACIÓN ACTUAL:** todo el ingreso de SpO2/FC es manual. Consecuencia directa: se
sacó también el botón "Sin señal" (quedó redundante — un campo vacío ya significa "no se
pudo tomar la lectura").
**NO MODIFICAR SIN CONSULTAR:** SÍ — no reintroducir Bluetooth sin que el usuario lo pida
explícitamente de nuevo (y en ese caso, preguntar primero la marca/modelo exacto del
oxímetro nuevo y confirmar si es BLE antes de reconstruir nada).

---

**DECISIÓN:** Vuelta inicial automática (+metros de una vuelta) acreditada al minuto 1, sin
flecha extra, al arrancar la prueba.
**POR QUÉ:** en el protocolo real del usuario, el paciente ya recorre el primer tramo del
circuito antes de que el técnico llegue a tocar el botón por primera vez.
**IMPLEMENTACIÓN ACTUAL:** `recomputeMetros()` en `js/test.js` — `base = (i===1) ?
t.metrosPorVuelta : 0`. El contador visual "Vueltas: X" arranca en 1 por este mismo motivo.
**NO MODIFICAR SIN CONSULTAR:** SÍ.

---

**DECISIÓN:** Flechas de sentido de marcha con alternancia GLOBAL continua, no reiniciada
por minuto.
**QUÉ SE DECIDIÓ:** la secuencia ↑↓↑↓... de las flechas sigue siendo continua a lo largo de
TODA la prueba, no se resetea al empezar un minuto nuevo.
**POR QUÉ:** el usuario corrigió esto **dos veces** tras probar en uso real — la primera
versión reiniciaba mal la secuencia por minuto (bug), y después el usuario aclaró
explícitamente que la alternancia tiene que ser continua sin importar el minuto.
**IMPLEMENTACIÓN ACTUAL:** `globalArrowTaps()` + `arrowsForMinute()` en `js/test.js`.
**NO MODIFICAR SIN CONSULTAR:** SÍ.

---

**DECISIÓN:** El cronómetro de recuperación arranca en el segundo real en que se cumplieron
los 6:00 de caminata, no cuando se termina de cargar el dato del minuto 6.
**POR QUÉ:** si tarda 30 segundos en cargar el minuto 6, la recuperación real del paciente
ya empezó hace 30 segundos — mostrar 00:00 en ese momento sería incorrecto clínicamente.
**IMPLEMENTACIÓN ACTUAL:** `recoveryStart = Math.min(Date.now(), startedAt + 360000)` en
`finishWalk()` (`js/test.js`), pasado como parámetro a `TM6M.recovery.start(recoveryStart)`.
Corregido como bug CRÍTICO reportado por el usuario ("la pantalla de recuperación está
superpuesta... no funciona nada" — en esa misma corrección también se arregló un bug de CSS
no relacionado donde `.timer-display { position: absolute; inset: 0 }` estaba sin
scopear y tapaba toda la pantalla de Recuperación).
**NO MODIFICAR SIN CONSULTAR:** SÍ.

---

**DECISIÓN:** La parada del paciente NO pausa el cronómetro de la caminata.
**POR QUÉ:** así lo indica el protocolo clínico real que sigue el usuario.
**IMPLEMENTACIÓN ACTUAL:** `toggleParada()` en `js/test.js` solo registra
`inicioSec`/`finSec`, no toca `timerInterval`.
**NO MODIFICAR SIN CONSULTAR:** SÍ.

---

**DECISIÓN:** El botón "Listo ✓" de cada minuto NO exige que SpO2/FC estén cargados.
**POR QUÉ:** a veces el saturómetro no logra tomar la lectura y hay que poder dejar el
campo vacío a propósito y seguir adelante.
**NO MODIFICAR SIN CONSULTAR:** SÍ (confirmado explícitamente por el usuario en la sesión
de auditoría más reciente, al mismo tiempo que se agregó la validación visual de rango).

---

**DECISIÓN:** Criterio de "desaturación significativa" — iterado 3 veces en la misma
sesión hasta el estado final.
**QUÉ SE DECIDIÓ (versión final):** significativa si se cumple CUALQUIERA de:
  1. El SpO2 cae ≥4 puntos respecto de **cualquier pico anterior** de la prueba (comparación
     cronológica: basal, minuto a minuto, y paradas/finalización anticipada en su instante
     real — no solo contra el basal específicamente). Una suba nunca cuenta.
  2. El SpO2 llega a **≤88%** en algún momento, aunque la caída puntual no llegue a 4.
**POR QUÉ (evolución completa):**
  - v1 (heredada de una corrección hecha primero en el proyecto hermano `apphospital`):
    caída ≥4 puntos respecto del basal específicamente, Y que el valor llegara a <90%
    (criterio combinado "el más aceptado" según una revisión de 2018).
  - v2: el usuario pidió que la comparación fuera contra **cualquier punto anterior de la
    prueba**, no solo el basal — ejemplo real que dio: basal 95%, sube a 97% en el minuto 1,
    cae a 93% en el minuto 4 → es significativo (cae 4 desde el pico de 97, aunque respecto
    del basal solo caiga 2). Al mismo tiempo pidió sacar el piso de <90% (criterio "cae >4%
    en cualquier momento, no importa si es respecto del basal o no").
  - v3 (final): el usuario preguntó específicamente si un caso "arranca en 91%, en algún
    momento está en 89%" (caída de solo 2 puntos) sería significativo según ATS, y pidió
    chequear con fuentes actuales antes de decidir. Se investigó (WebSearch/WebFetch) y se
    encontró que **no hay un número único "oficial" ATS/ERS** — la literatura usa criterios
    distintos: (a) caída ≥4% con nadir ≤88% ("el más aceptado" en la práctica clínica según
    una revisión de 2018), (b) caída >4% O SpO2 <90% en cualquier momento (estudio de 2023
    en hipertensión pulmonar), (c) solo ≤88% sin componente de caída (guía ATS de
    oxigenoterapia domiciliaria, 2020, específica para EPID). Se le presentaron las 3
    opciones al usuario con una tabla comparativa aplicada a su ejemplo concreto, y **eligió
    explícitamente la (c): agregar el umbral ATS 2020 de ≤88% como disparador
    independiente**, sumado al criterio cronológico de la v2.
**ALTERNATIVAS DESCARTADAS:** basal-anchored con piso de 90% (v1); solo caída cronológica
sin piso absoluto (v3 intermedia, antes de agregar el ≤88%); usar el criterio (b) del 2023
(caída >4% O <90%) — el usuario prefirió específicamente el ≤88% de ATS 2020 en vez del <90%
del estudio de 2023.
**IMPLEMENTACIÓN ACTUAL:** `TM6M.calc.checkDesaturacion(t)` en `js/calc.js` — leer el
comentario completo ahí, cita la fuente en el propio código.
**NO MODIFICAR SIN CONSULTAR:** SÍ, absolutamente. Este criterio se ajustó con mucho cuidado
y varias rondas de ida y vuelta — no "mejorarlo" ni "simplificarlo" sin hablarlo primero.

---

**DECISIÓN:** Umbral de ±10 mmHg para clasificar la respuesta de TA (adecuada / aplanada /
hipotensiva).
**QUÉ SE DECIDIÓ:** adecuada si la sistólica final sube ≥10mmHg respecto de la inicial;
hipotensiva si baja ≥10mmHg (final − inicial ≤ −10); aplanada en el medio.
**POR QUÉ:** **el médico confirmó explícitamente que estos números están bien así.**
**IMPLEMENTACIÓN ACTUAL:** `TM6M.calc.classifyTaResponse` en `js/calc.js`.
**NO MODIFICAR SIN CONSULTAR:** SÍ.

---

**DECISIÓN:** No mostrar "metros por vuelta" / longitud del circuito en el informe (ni en
pantalla ni en el PDF).
**QUÉ SE DECIDIÓ:** se había agregado una línea "Circuito: X m por vuelta" en los resultados
del informe (en la misma sesión de auditoría). El usuario pidió sacarla.
**POR QUÉ:** "es una limitante que tiene el sanatorio y no quiero exponerla" — el circuito
real es más corto que el estándar habitual, y el usuario no quiere que eso quede documentado
de cara al paciente en un informe formal. Solo le interesa que se muestre el total de metros
recorridos y los cálculos derivados de eso.
**IMPLEMENTACIÓN ACTUAL:** se revirtió el cambio en `js/report.js` y `js/pdf.js` — no queda
ninguna mención a "circuito" ni a `metrosPorVuelta` en ninguno de los dos. El dato
`t.metrosPorVuelta` se sigue guardando internamente (se usa para el cálculo de metros por
vuelta durante la prueba) pero nunca se expone en el informe final.
**NO MODIFICAR SIN CONSULTAR:** SÍ.

---

**DECISIÓN:** Validación de SpO2/FC/TA siempre **visual, nunca bloqueante**.
**QUÉ SE DECIDIÓ:** un valor fuera de rango fisiológico plausible (ej. SpO2 150%, TA
"999/999") se marca con un borde ámbar (`.out-of-range`), pero NUNCA impide guardar/avanzar.
**POR QUÉ:** a veces el saturómetro falla y da una lectura absurda, o hay que dejar el campo
vacío — bloquear la carga rompería el flujo de trabajo real. Contrasta con
edad/peso/talla, que SÍ bloquean (`validatePatientBasics`) porque esos datos entran una sola
vez al principio y son mucho menos propensos a error de sensor.
**IMPLEMENTACIÓN ACTUAL:** `TM6M.ui.buildNumberInput` (opts.min/max) y
`TM6M.ui.attachTaFormatter`/`markTaRange`, con límites en `TM6M.calc.LIMITES`.
**NO MODIFICAR SIN CONSULTAR:** SÍ — no convertir esto en bloqueante.

---

**DECISIÓN:** Cache-busting con `?v=N` en cada script/estilo, además del Service Worker.
**QUÉ SE DECIDIÓ:** `index.html` pide cada archivo local con un query string de versión, y
`sw.js` precachea esas mismas URLs versionadas.
**POR QUÉ:** el usuario reportó repetidas veces "ya lo subí pero la app sigue vieja".
Investigando se encontró que GitHub Pages sirve todo con `Cache-Control: max-age=600` — el
Service Worker solo (borrar su caché + `location.reload()`) no alcanzaba, porque el
navegador podía seguir sirviendo la copia vieja desde SU PROPIO caché HTTP durante esa
ventana de 10 minutos, sin que el borrado del Service Worker lo afecte.
**IMPLEMENTACIÓN ACTUAL:** ver comentario extenso al principio de `sw.js`. Hay que bumpear
el mismo número en TRES lugares en cada deploy real: `CACHE_NAME` (`sw.js`), la lista
`CORE_FILES` (`sw.js`), y los `?v=N` de los `<script>`/`<link>` en `index.html`. Además,
`forceUpdate()` en `js/settings.js` recarga con `location.href = pathname + '?_=' +
Date.now()` en vez de `location.reload()`, para esquivar también el caché del propio
`index.html`.
**NO MODIFICAR SIN CONSULTAR:** el mecanismo en sí no, pero **es crítico no olvidarse de
bumpear los tres lugares** en cada deploy — si se olvida alguno, vuelve el problema original.

---

**DECISIÓN:** Guardado provisorio automático cada 2 minutos durante la caminata.
**POR QUÉ:** pedido explícito del usuario — no quiere perder todos los datos de la caminata
si la app se cierra antes de llegar al guardado definitivo del informe.
**IMPLEMENTACIÓN ACTUAL:** `autosave()` en `js/test.js`, `setInterval(autosave, 120000)`,
más una llamada extra a `autosave()` justo en `finishWalk()`. Es liviano (un `upsertTest` a
localStorage), no debería introducir lag perceptible.
**NO MODIFICAR SIN CONSULTAR:** no, pero mantener la restricción de que sea "liviano y no
enlentezca" si se lo toca.

---

**DECISIÓN:** Un test "sin terminar" (`finalizado:false`) se abre en edición (Revisión), no
como informe de solo lectura.
**POR QUÉ:** bug encontrado en una auditoría propia (no pedido explícito del usuario, pero
consecuencia directa de agregar el autosave): abrir un test incompleto como informe
"terminado" no tenía sentido con datos a medio cargar.
**IMPLEMENTACIÓN ACTUAL:** `js/home.js`, el click del ítem del historial:
`t.finalizado ? openForView(t) : openForEdit(t)`.
**NO MODIFICAR SIN CONSULTAR:** no, pero tenerlo en cuenta si se cambia el flujo de
autosave/finalizado.

---

**DECISIÓN:** Retomar la caminata EN VIVO si la app se cierra/recarga sin querer
durante la prueba (ej. gesto de "pull to refresh" en Android), en vez de perder el
test o abrirlo como edición estática.
**QUÉ SE DECIDIÓ:** se agregó `t.walkDone` al modelo de test (`false` mientras la
caminata está en curso, `true` apenas se completa el minuto 6 o se finaliza antes de
tiempo). En el historial (`js/home.js`), si un test tiene `finalizado:false` Y
`walkDone === false` (comparación estricta, no solo falsy) Y tiene `startedAt`, tocarlo
llama a `TM6M.test.resume()` en vez de abrir Revisión: reconstruye vueltas/parada
activa/metros manuales desde lo último autoguardado, y el cronómetro sigue el tiempo
REAL transcurrido desde `t.startedAt` (no arranca de nuevo en 00:00) hasta que se
carguen los 6 minutos. El botón ✎ de editar sigue yendo siempre a Revisión, como
escape para el caso en que el médico prefiera cargar los datos a mano en vez de
retomar el cronómetro.
**POR QUÉ:** reporte real del usuario — se le deslizó la pantalla hacia abajo sin
querer, se recargó la app, la caminata en curso se cerró, y al volver a abrirla
apareció como informe editable a medio cargar mientras la paciente seguía caminando
en ese momento. Pidió explícitamente poder "retomar la caminata en vivo y en directo".
**IMPORTANTE — compatibilidad con tests viejos:** un test guardado ANTES de este
cambio no tiene el campo `walkDone` (queda `undefined`). Por eso la condición usa
`=== false` estricto y no simplemente `!t.walkDone`: para esos tests viejos no hay
forma de saber si la caminata ya había terminado o no, así que se los sigue mandando
a Revisión como comportamiento seguro por defecto, nunca se asume que se puede
retomar el cronómetro sin la marca explícita.
**IMPLEMENTACIÓN ACTUAL:** `TM6M.test.resume()` en `js/test.js`; `canResumeWalk()` /
`resumeWalk()` en `js/home.js`; `walkDone` en `TM6M.model.newTest()` (`js/storage.js`).
**NO MODIFICAR SIN CONSULTAR:** no, pero mantener la comparación estricta
`=== false` al tocar `canResumeWalk()` — no aflojarla a un chequeo falsy.

---

**DECISIÓN:** Autoguardado de la caminata cada 30 segundos (antes cada 2 minutos),
más un guardado inmediato al arrancar la prueba y después de cada vuelta, cada
cambio de parada, y cada minuto completado.
**QUÉ SE DECIDIÓ:** achicar la ventana de datos que se puede perder si la app se
cierra sin querer durante la caminata.
**POR QUÉ:** consecuencia directa del mismo incidente de arriba (cierre accidental a
mitad de la caminata) — con 2 minutos de intervalo se podía perder bastante más que
con 30 segundos, y encima recién ahora el test se vuelve retomable en vivo gracias a
estos guardados frecuentes.
**IMPLEMENTACIÓN ACTUAL:** `autosave()` en `js/test.js`, `setInterval(autosave, 30000)`,
más llamadas puntuales en `start()`, `addLap()`, `toggleParada()` y al completar
cada minuto (excepto el 6, que ya autoguarda como parte de `finishWalk()`). Sigue
siendo liviano (un `upsertTest` a localStorage), no debería introducir lag.
**NO MODIFICAR SIN CONSULTAR:** no, pero no volver a un intervalo más largo que 30s
sin hablarlo — es justamente lo que se pidió corregir.

---

**DECISIÓN:** `overscroll-behavior-y: contain` en `html, body` para bloquear el
gesto de "pull to refresh" del navegador/PWA.
**QUÉ SE DECIDIÓ:** evitar que deslizar hacia abajo desde el borde superior de la
pantalla dispare una recarga completa de la página.
**POR QUÉ:** es la causa raíz concreta del incidente de la caminata cerrada sin
querer — un deslizamiento accidental hacia abajo en el borde superior de la pantalla
de la prueba disparó el refresh nativo de Chrome/Android.
**IMPLEMENTACIÓN ACTUAL:** `css/styles.css`, regla `html, body`. No afecta el scroll
normal del contenido dentro de la página.
**NO MODIFICAR SIN CONSULTAR:** no, es una propiedad CSS estándar de bajo riesgo,
pero tenerla en cuenta como parte de la solución si el problema de recargas
accidentales vuelve a aparecer (junto con "Retomar la caminata en vivo" de arriba).

---

**DECISIÓN:** Se puede eliminar una parada cargada por error desde la pantalla de
Revisión.
**QUÉ SE DECIDIÓ:** cada parada listada en la tarjeta "Paradas durante la caminata"
de Revisión tiene un botón para borrarla (con confirmación); si se borran todas, la
tarjeta desaparece. La eliminación es solo en memoria como el resto de Revisión —
no se persiste hasta "Generar informe".
**POR QUÉ:** reporte real del usuario — tocó por error el botón de "El paciente se
detiene" durante la caminata y no había forma de sacar esa parada del informe final.
**ALCANCE:** deliberadamente solo la tarjeta de paradas en Revisión — no se agregó
un botón similar para "Finalización antes de tiempo" (no fue pedido, y deshacer eso
tiene más implicancias porque cambia cómo terminó la prueba, no es un dato aislado).
**IMPLEMENTACIÓN ACTUAL:** `paradasCard()` en `js/review.js`, `.parada-review-del`
en `css/styles.css`.
**NO MODIFICAR SIN CONSULTAR:** no.

---

**DECISIÓN:** Proyecto hermano `apphospital` (Hospital Ramos Mejía) como despliegue
INDEPENDIENTE, no como multi-tenant dentro de la misma app.
**QUÉ SE DECIDIÓ:** copiar todo el proyecto a una carpeta y repositorio de GitHub separados,
con su propio logo, su propio Client ID de Google (otra cuenta de Gmail), su propio
`CACHE_NAME`/versionado, en vez de agregar soporte multi-institución a esta misma app.
**POR QUÉ:** el usuario pidió replicar la app para otro servicio "sin modificar esta" y sin
mezclar cuentas de Google entre instituciones.
**IMPLEMENTACIÓN ACTUAL:** carpeta local `C:\Users\marti\CLAUDE\apphospital`, repo de
GitHub propio (no documentado en detalle acá — es un proyecto separado). Los cambios de
lógica clínica importantes (sobre todo `js/calc.js`) se van portando a mano entre los dos
proyectos, en ambas direcciones, mediante prompts que un Claude arma para el otro. Ver
`DEVELOPMENT_HISTORY.md`.
**NO MODIFICAR SIN CONSULTAR:** no toques `apphospital` a menos que el usuario te lo pida
explícitamente — son proyectos separados con sus propias particularidades (logo, nombre del
médico/matrícula distintos, `metrosPorVuelta` default 30 en vez de 15, técnico sin default
fijo, carpeta de Drive propia — `driveFolderId` en su `DEFAULT_SETTINGS`, algo que este
proyecto NO tiene).

---

## Informe: 2026-12-24 (v20)

**DECISIÓN 1:** el informe (PDF e impresión) debe entrar SIEMPRE en una sola hoja A4.
**QUÉ SE DECIDIÓ:** si las conclusiones/observaciones son largas se achican espacios y,
recién después y poco, la letra (piso ~86%). No se achica más allá de eso: si ni así entra,
pasa a una segunda hoja como último recurso.
**IMPLEMENTACIÓN ACTUAL:** `ESCALAS` y `render()` en `js/pdf.js`; `fitSheetToOnePage()` en
`js/report.js` + `zoom: var(--print-zoom)` en `@media print`.
**NO MODIFICAR SIN CONSULTAR:** no.

**DECISIÓN 2:** el SpO2 y la FC cargados en una parada REEMPLAZAN a los de la tabla minuto a
minuto del informe.
**QUÉ SE DECIDIÓ:** minuto de referencia = `floor(inicioSec/60)` limitado a 1..6 (parada a
las 4:30 → fila del minuto 4; una parada antes del minuto 1 cae en el 1, nunca en Basal).
Solo cuentan paradas con inicio y fin (las mismas que arman el texto "Detiene la
caminata…"). Reemplaza SpO2 y FC solo si la parada tiene ese valor; si hay dos paradas en el
mismo minuto gana la última. No toca Borg ni metros.
**IMPORTANTE:** solo cambia lo que se MUESTRA en la tabla (`TM6M.calc.tablaFilas(t)` →
`r.tablaFilas`, usada por `report.js` y `pdf.js`). Los datos guardados y los cálculos
(desaturación, FC máxima, SpO2 mínima) siguen usando los valores originales.
**NO MODIFICAR SIN CONSULTAR:** sí para el criterio de reemplazo (es una decisión de
presentación clínica pedida por el usuario).

**DECISIÓN 3:** la conclusión incluye SpO2 para poder copiarla a la historia clínica.
**QUÉ SE DECIDIÓ:** línea "Inicia la caminata con SpO2 de X% y finaliza con SpO2 de Y%." (si
falta uno de los dos se informa solo el otro; si terminó antes de tiempo, el final es el de
ese momento) y "SpO2 mínima durante la prueba: Z%." solo si Z es menor que la final (o la
inicial si no hay final). En el PDF se escribe "SpO2"; en pantalla `report.js` lo muestra
como "SpO₂" (la fuente estándar de jsPDF no tiene el subíndice, igual que con FiO2).
**IMPLEMENTACIÓN ACTUAL:** `buildConclusion` y `computeReport` en `js/calc.js`.
**NO MODIFICAR SIN CONSULTAR:** no.
