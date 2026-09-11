# FILE_MAP.md

Mapa de los archivos importantes del proyecto. No se documentan archivos triviales
(íconos, el logo en sí, `.claude/settings.local.json`).

---

**ARCHIVO:** `index.html`
**FUNCIÓN:** shell único de la app — todas las `<section class="view">` (home, patient,
test, recovery, review, report, settings) viven en este mismo documento. Al final, los
`<script>` que cargan todos los módulos JS en orden de dependencia, con `?v=N` de
cache-busting.
**IMPORTANCIA:** crítica.
**DEPENDENCIAS:** referenciado por todos los `js/*.js` (buscan elementos por `id`).
**QUÉ PASA SI SE MODIFICA:** si se cambia/borra un `id` usado por JS, esa pantalla se rompe
en silencio (los módulos hacen `document.getElementById(id)` sin chequear null). Si se
agrega un `<script>` nuevo hay que respetar el orden de carga y agregarlo también a
`CORE_FILES` en `sw.js`. Si se cambia el número de versión hay que cambiarlo en LOS TRES
lugares (ver `sw.js`).

---

**ARCHIVO:** `sw.js`
**FUNCIÓN:** Service Worker — cache-first, permite uso offline. Contiene el mecanismo de
cache-busting (`CACHE_NAME`, `CORE_FILES`).
**IMPORTANCIA:** crítica para el funcionamiento offline y para que las actualizaciones
lleguen al celular del usuario.
**DEPENDENCIAS:** registrado desde `js/main.js`. `CORE_FILES` debe coincidir EXACTO con las
URLs (incluido `?v=N`) que pide `index.html`.
**QUÉ PASA SI SE MODIFICA:** si `CORE_FILES` referencia un archivo que no existe (ej. un
logo con nombre equivocado), `cache.addAll()` falla completo y la instalación del Service
Worker se rompe entera (ya pasó una vez, ver `apphospital` en `DEVELOPMENT_HISTORY.md`).

---

**ARCHIVO:** `manifest.json`
**FUNCIÓN:** metadata de instalación PWA (nombre, íconos, colores, orientación).
**IMPORTANCIA:** media — solo afecta cómo se ve al instalar como app.
**QUÉ PASA SI SE MODIFICA:** cambios de `name`/`short_name` no toman efecto hasta
reinstalar la PWA en el celular.

---

**ARCHIVO:** `css/styles.css`
**FUNCIÓN:** todo el CSS de la app, un solo archivo, con variables CSS en `:root`. Incluye
las reglas `@media print` para la vista de informe.
**IMPORTANCIA:** alta.
**QUÉ PASA SI SE MODIFICA:** ojo con reglas sin scopear que puedan afectar más de una
pantalla (ya pasó con `.timer-display`, ver `KNOWN_ISSUES.md`).

---

**ARCHIVO:** `js/storage.js`
**FUNCIÓN:** persistencia en localStorage (`loadSettings`/`saveSettings`,
`loadTests`/`saveTests`/`upsertTest`/`deleteTest`/`getTest`, `exportAll`/`importAll`), más
`TM6M.model.newTest(settings)` (forma de un test nuevo) y `TM6M.APP_VERSION`.
**IMPORTANCIA:** crítica — es la fuente de verdad del esquema de datos, ver `DATA_MODEL.md`.
**DEPENDENCIAS:** usado por prácticamente todos los demás módulos.
**QUÉ PASA SI SE MODIFICA:** cambiar la forma de `newTest()` sin cuidado rompe la
compatibilidad con tests ya guardados (ver la nota de "sin migraciones" en `DATA_MODEL.md`).

---

**ARCHIVO:** `js/calc.js`
**FUNCIÓN:** TODAS las fórmulas y criterios clínicos — fuente de verdad única. Incluye
`computeReport(t)`, la función central que usan tanto `report.js` como `pdf.js`.
**IMPORTANCIA:** crítica, y **clínicamente sensible** — ver `DECISIONS.md`, varias
funciones acá están marcadas explícitamente "no modificar sin consultar" (umbral de TA,
criterio de desaturación).
**DEPENDENCIAS:** usado por `patient.js`, `test.js`, `review.js`, `report.js`, `pdf.js`,
`recovery.js`, `home.js`, `ui.js`.
**QUÉ PASA SI SE MODIFICA:** un cambio acá se propaga a TODOS los informes (pantalla y
PDF) automáticamente, porque ambos parten de `computeReport()`. Es también el archivo que
se porta manualmente entre este proyecto y `apphospital`.

---

**ARCHIVO:** `js/ui.js`
**FUNCIÓN:** router de vistas (`showView`/`goBack`/`goHome`/leave guards), componentes de
formulario reutilizables (`buildNumberInput`, `buildBorgSelector`, `buildSegmented`,
`buildTaInput`/`attachTaFormatter`, `buildFilaFields`), toast, vibración.
**IMPORTANCIA:** alta — es la capa de UI compartida por casi todas las pantallas.
**QUÉ PASA SI SE MODIFICA:** `buildNumberInput`/`attachTaFormatter` son usados por
`patient.js`, `test.js`, `review.js`, `recovery.js` — un cambio ahí afecta la carga de
datos en las 4 pantallas a la vez.

---

**ARCHIVO:** `js/logo.js`
**FUNCIÓN:** el logo del Sanatorio Finochietto embebido como base64 en
`TM6M.LOGO_DATA_URI`, generado a partir de `assets/logo-sanatorio.jpg`.
**IMPORTANCIA:** baja/cosmética.
**QUÉ PASA SI SE MODIFICA:** hay que regenerarlo si cambia la imagen fuente (no hay un
script automatizado para esto en el proyecto — se hizo a mano con herramientas del sistema).

---

**ARCHIVO:** `js/pdf.js`
**FUNCIÓN:** generación del PDF real (jsPDF) — diseño propio tipo informe clínico
profesional, A4, con paginación defensiva.
**IMPORTANCIA:** alta — es lo que el paciente/otro médico termina viendo como documento
formal.
**DEPENDENCIAS:** `TM6M.calc.computeReport`, `window.jspdf` (CDN), `TM6M.LOGO_DATA_URI`.
**QUÉ PASA SI SE MODIFICA:** es un espejo de `report.js` — si se cambia el CONTENIDO del
informe en uno, hay que replicarlo en el otro (ver `DECISIONS.md`). Es además el archivo
más sensible a ajustes de espaciado (ver la saga de "no entraba en una hoja A4" en
`DEVELOPMENT_HISTORY.md`) — cualquier cambio de layout conviene probarlo generando PDFs de
prueba con casos simples y con casos cargados (muchas paradas/notas) para no reintroducir
el problema de paginación.

---

**ARCHIVO:** `js/google.js`
**FUNCIÓN:** OAuth (Google Identity Services) + Gmail API (enviar mail) + Drive API (subir
backup).
**IMPORTANCIA:** alta para la funcionalidad de envío, pero la app funciona sin esto (solo
se desactiva el botón de mail si no hay Client ID configurado).
**QUÉ PASA SI SE MODIFICA:** ver `INTEGRATIONS.md` para los scopes y endpoints exactos —
no cambiar los scopes sin entender el impacto en permisos.

---

**ARCHIVO:** `js/home.js`
**FUNCIÓN:** pantalla de inicio / historial. `TM6M.home.startNewTest()` también se usa
desde `report.js` ("+ Nuevo test").
**IMPORTANCIA:** media.
**QUÉ PASA SI SE MODIFICA:** contiene la lógica de `t.finalizado ? openForView(t) :
openForEdit(t)` — ver `DECISIONS.md`, no revertir sin querer.

---

**ARCHIVO:** `js/patient.js`
**FUNCIÓN:** formulario de datos del paciente + basal, primera pantalla del flujo de un
test nuevo.
**IMPORTANCIA:** alta.
**QUÉ PASA SI SE MODIFICA:** acá está la validación bloqueante de edad/peso/talla (llama a
`TM6M.calc.validatePatientBasics`).

---

**ARCHIVO:** `js/test.js`
**FUNCIÓN:** el módulo más complejo — cronómetro de la caminata, conteo de vueltas/metros,
flechas de dirección, parada del paciente, finalización antes de tiempo, autosave cada 2
minutos.
**IMPORTANCIA:** crítica — es el corazón operativo de la app durante la prueba en sí.
**QUÉ PASA SI SE MODIFICA:** tiene varias piezas de lógica no triviales y ya corregidas más
de una vez (flechas, vuelta inicial automática, timing de recuperación) — ver `DECISIONS.md`
antes de tocar cualquiera de esas partes.

---

**ARCHIVO:** `js/recovery.js`
**FUNCIÓN:** cronómetro de recuperación, con offset de arranque real pasado desde
`test.js`.
**IMPORTANCIA:** alta.

---

**ARCHIVO:** `js/review.js`
**FUNCIÓN:** pantalla de revisión — reconstruye TODOS los campos del test como editables.
**IMPORTANCIA:** alta — es el último punto de corrección antes de generar el informe.
**QUÉ PASA SI SE MODIFICA:** si se agrega un campo nuevo al modelo de datos, probablemente
haya que agregar también su editor acá.

---

**ARCHIVO:** `js/report.js`
**FUNCIÓN:** informe en pantalla, guardar, imprimir, descargar PDF, enviar por mail.
**IMPORTANCIA:** crítica.
**QUÉ PASA SI SE MODIFICA:** ver la nota de `pdf.js` sobre mantener ambos sincronizados.
`sendMail()` tiene la lógica de auto-guardar al enviar exitosamente y de separar errores de
Gmail vs. Drive — no simplificar esa separación sin querer.

---

**ARCHIVO:** `js/settings.js`
**FUNCIÓN:** Ajustes — datos del médico, Google, backup, forzar actualización.
**IMPORTANCIA:** media-alta.
**QUÉ PASA SI SE MODIFICA:** `forceUpdate()` tiene el mecanismo de cache-busting completo
— no volver a un `location.reload()` simple sin entender por qué se cambió (ver
`DECISIONS.md`).

---

**ARCHIVO:** `js/main.js`
**FUNCIÓN:** arranque de la app — inicializa todos los módulos, registra el Service Worker.
**IMPORTANCIA:** crítica pero muy pequeño y estable.
**QUÉ PASA SI SE MODIFICA:** tiene el patrón defensivo de `readyState` para evitar la
carrera de `DOMContentLoaded` — no sacarlo.

---

**ARCHIVO:** `assets/logo-sanatorio.jpg`
**FUNCIÓN:** imagen fuente del logo, usada para generar `js/logo.js`.
**IMPORTANCIA:** baja/cosmética.

---

**ARCHIVO:** `README.md` (raíz del proyecto)
**FUNCIÓN:** documentación orientada al usuario final — instrucciones de instalación,
configuración de Google paso a paso, cómo modificar cosas comunes.
**IMPORTANCIA:** media — sigue siendo válida y útil, mantenida más o menos al día durante
el desarrollo.
**QUÉ PASA SI SE MODIFICA:** no forma parte de este paquete de migración, pero si se
agregan features nuevas conviene mantenerla actualizada para el usuario final.

---

**ARCHIVO:** `PROJECT_STATE.md` (raíz del proyecto)
**FUNCIÓN:** un handoff de migración ANTERIOR a este (`/MIGRATION`).
**IMPORTANCIA:** baja ahora — **desactualizado**, escrito antes del rediseño del PDF, la
función de hipotensión, el sistema de cache-busting y la última ronda de validaciones
clínicas. Se deja como está (no se modifica ni se borra) pero no debe usarse como fuente de
verdad — usar `/MIGRATION` en su lugar.

---

**ARCHIVO:** `MIGRATION/` (esta carpeta)
**FUNCIÓN:** paquete de continuidad para la migración de cuenta de Claude.
**IMPORTANCIA:** alta para la instancia nueva de Claude, nula para el funcionamiento de la
app en sí (no es código, no se despliega).
