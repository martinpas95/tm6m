# ARCHITECTURE.md

Esta es la arquitectura **real**, no una descripción idealizada. Todo lo de acá está
verificado leyendo el código fuente directamente al momento de escribir este documento.

## Stack

- **Lenguaje**: JavaScript vanilla, estilo ES5 (`var`, funciones con `function`, sin clases,
  sin arrow functions, sin `let`/`const`) por consistencia en todo el proyecto — no es una
  limitación técnica, es una convención deliberada para que el código sea uniforme.
- **Framework**: ninguno. Sin React/Vue/Angular/Svelte.
- **Build**: ninguno. Sin webpack/vite/rollup/babel. No hay `package.json`, no hay `npm
  install`. Los archivos se editan y se sirven tal cual.
- **CSS**: un solo archivo `css/styles.css`, sin preprocesador, con variables CSS nativas
  (`:root { --color-primary: ...; }`).
- **HTML**: un solo `index.html`, todas las pantallas son `<section class="view">` dentro
  del mismo documento (SPA de una sola página, sin router de verdad — ver sección Routing).

## Dependencias externas (las únicas dos, ambas por CDN, sin instalar nada)

- **jsPDF 2.5.1** (`https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js`,
  cargado con `defer`) — genera el PDF real del informe.
- **Google Identity Services**
  (`https://accounts.google.com/gsi/client`, cargado con `async defer`) — OAuth para Gmail
  y Drive.

## Estructura de carpetas

```
index.html          shell de la app, todas las <section class="view"> + <script> al final
manifest.json        metadata de instalación PWA
sw.js                 service worker cache-first
README.md             documentación orientada al usuario final
PROJECT_STATE.md       handoff previo, desactualizado — ver MIGRATION/ en su lugar
MIGRATION/             este paquete de migración

css/
  styles.css            todo el CSS de la app

js/
  storage.js             localStorage (tests + settings) + TM6M.model.newTest()
  calc.js                 TODAS las fórmulas y criterios clínicos (fuente de verdad única)
  ui.js                    router de vistas, componentes de formulario reutilizables
  logo.js                  logo del Sanatorio Finochietto embebido en base64
  pdf.js                    generación del PDF (jsPDF), espejo de report.js
  google.js                OAuth + Gmail API + Drive API
  home.js                   pantalla de inicio / historial
  patient.js                formulario de datos del paciente + basal
  test.js                    cronómetro de la caminata, vueltas, paradas, autosave
  recovery.js                cronómetro de recuperación
  review.js                  revisión/edición de todo antes del informe
  report.js                  informe en pantalla, guardar/imprimir/PDF/mail
  settings.js                ajustes, Google, backup, forzar actualización
  main.js                     arranque de la app

assets/
  logo-sanatorio.jpg         logo real del Sanatorio Finochietto (fuente de logo.js)

icons/
  icon-192.png, icon-512.png   íconos de la PWA
```

## Componentes principales / módulos

Cada archivo `js/*.js` es una IIFE que se cuelga del namespace global `window.TM6M`:

```js
window.TM6M = window.TM6M || {};
TM6M.nombreDelModulo = (function () {
  // funciones privadas acá
  return { funcion1: funcion1, funcion2: funcion2 }; // API pública
})();
```

No hay un sistema de módulos (ES modules / CommonJS) ni bundler — la separación en archivos
es puramente organizativa, y el **orden de los `<script>` en `index.html` importa** porque
todos comparten el mismo namespace global y algunos módulos usan funciones de otros
directamente (ej. `test.js` usa `TM6M.calc.*` y `TM6M.ui.*`). Orden actual (ver
`index.html`): `storage → calc → ui → logo → pdf → google → home → patient → test →
recovery → review → report → settings → main` (más los dos scripts CDN antes que todos
estos).

## Estado (state management)

No hay librería de estado. Existe una única variable mutable global:
`TM6M.state.current` — el objeto del test que se está cargando/editando/viendo en ese
momento (ver forma exacta en `DATA_MODEL.md`). Se pisa completo cada vez que se abre un test
nuevo, se edita uno existente desde el historial, o se arranca uno nuevo. No hay
store/reducer ni suscripciones — cada módulo lee y escribe directo sobre
`TM6M.state.current`, y llama a funciones `render()`/`renderX()` de otros módulos cuando
necesita que la UI se actualice.

## Routing

`TM6M.ui.showView(name)` (en `js/ui.js`) oculta todas las `.view` y muestra
`#view-<name>`, actualiza el título del header y el stepper de pasos, y hace
`history.pushState`/escucha `popstate` para que el botón atrás de Android funcione. No es
un router real con URLs por pantalla — es un simple show/hide de secciones con manejo manual
del historial del navegador.

Hay "leave guards" (`TM6M.ui.setLeaveGuard(name, fn)`): si `fn()` devuelve `false` (por
ejemplo, el usuario cancela un `confirm()`), se cancela la navegación. Se usan en la Prueba
y la Recuperación para no perder un cronómetro corriendo por accidente.

## Persistencia

`localStorage` únicamente. Dos claves: `tm6m_tests_v1` (array de tests) y
`tm6m_settings_v1` (un objeto de configuración). Ver el esquema exacto en `DATA_MODEL.md`.
No hay IndexedDB, no hay backend, no hay base de datos real.

## APIs / comunicación con servicios externos

Todo vive en `js/google.js`: OAuth implícito (Google Identity Services,
`initTokenClient`), llamadas directas `fetch()` a `gmail.googleapis.com` (enviar mail) y
`www.googleapis.com/upload/drive/v3/files` (subir a Drive). No hay backend propio — todo se
hace client-side con el token del propio usuario. Ver `INTEGRATIONS.md`.

## Flujo de datos

Lineal y simple: cada pantalla lee/escribe directo sobre `TM6M.state.current`, y al pasar
a la siguiente pantalla llama al `render()` de ese módulo y a `TM6M.ui.showView()`. El único
punto de cálculo centralizado es `TM6M.calc.computeReport(t)`, que recibe el test completo y
devuelve un objeto con todos los resultados/conclusiones ya calculados — tanto
`report.js` (HTML en pantalla) como `pdf.js` (PDF) parten de ese mismo objeto para no
duplicar lógica clínica y no desincronizarse entre sí.

## "Build" y despliegue

No hay build. El "despliegue" es: el usuario copia/pega o arrastra los archivos modificados
a la interfaz web de GitHub (repo `martinpas95/tm6m`, sin usar git ni terminal) y GitHub
Pages sirve el resultado en `https://martinpas95.github.io/tm6m/`. No hay CI/CD.

**Importante**: GitHub Pages sirve todo con `Cache-Control: max-age=600`. Por eso
`index.html` pide cada script/estilo local con un query string `?v=N`, y `sw.js` tiene una
lista `CORE_FILES` con esos mismos `?v=N` — hay que bumpear el mismo número en los tres
lugares (`CACHE_NAME`, `CORE_FILES`, los `?v=N` de `index.html`) en cada deploy real. Ver el
comentario al principio de `sw.js` y `KNOWN_ISSUES.md`.

## Entorno de desarrollo (importante para quien continúe)

**No hay Python ni Node instalados en la máquina de desarrollo.** Para probar localmente se
usa un servidor mínimo en PowerShell con `System.Net.HttpListener` (mapeando extensiones a
content-types), manejado a través del navegador embebido de Claude Code. No hay suite de
tests automatizada — toda la verificación es manual: se corren snippets de JS directo en la
consola del navegador (contra el servidor local primero, después contra el sitio en vivo)
para probar funciones de `calc.js`, generar PDFs de prueba, simular flujos completos, etc.
