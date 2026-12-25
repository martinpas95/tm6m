# KNOWN_ISSUES.md

## Bugs YA RESUELTOS (documentados para no reintroducirlos)

### El cronómetro de recuperación no arrancaba en el segundo correcto
**Problema:** la recuperación mostraba 00:00 al entrar a esa pantalla, sin importar cuánto
había tardado en cargarse el minuto 6.
**Causa:** `TM6M.recovery.start()` usaba `Date.now()` directo en vez de un timestamp del
instante real en que se cumplieron los 6:00.
**Solución:** `js/test.js` calcula `recoveryStart = Math.min(Date.now(), startedAt +
360000)` y lo pasa como parámetro. Ver `DECISIONS.md`.
**Estado:** resuelto, no reintroducir.

### Pantalla de recuperación superpuesta / rota (bug CRÍTICO)
**Problema:** el cronómetro de recuperación quedaba tapando toda la pantalla, nada era
usable.
**Causa:** `.timer-display { position: absolute; inset: 0 }` en `css/styles.css` estaba
pensado solo para el anillo circular de la pantalla de Prueba, pero no estaba scopeado y se
aplicaba también al timer plano de Recuperación.
**Solución:** se scopeó la regla a `.timer-ring-wrap .timer-display` específicamente.
**Estado:** resuelto.

### `google.js` roto por un paréntesis faltante
**Problema:** todo `TM6M.google` quedaba `undefined`, el guardado en Drive fallaba sin
explicación clara.
**Causa:** un `.concat(` sin cerrar introducido al hacer el cambio de "remitente genérico".
**Solución:** se detectó corriendo `new Function(code)` sobre cada archivo JS del sitio en
vivo para encontrar errores de sintaxis — técnica de verificación que vale la pena reusar si
algo "deja de andar todo junto" sin razón aparente.
**Estado:** resuelto.

### Carrera de `DOMContentLoaded`
**Problema:** la app a veces cargaba completamente en blanco.
**Causa:** `main.js` escuchaba `DOMContentLoaded` con `addEventListener` incluso cuando ese
evento ya había disparado antes de que el script terminara de parsear.
**Solución:** patrón defensivo en `js/main.js`: `if (document.readyState === 'loading') {
...addEventListener... } else { init(); }`.
**Estado:** resuelto.

### Flechas de sentido de marcha — dos bugs distintos, corregidos en dos rondas
**Problema 1:** aparecía una flecha ↑ fantasma al principio de CADA minuto, no solo al
arrancar toda la prueba.
**Problema 2 (después de arreglar el 1):** el usuario aclaró que la alternancia tiene que
ser continua a lo largo de TODA la prueba, no reiniciarse por minuto.
**Solución final:** `globalArrowTaps()` + `arrowsForMinute()` en `js/test.js` — ver
`DECISIONS.md`.
**Estado:** resuelto.

### Bug de TA — no se podía cargar una diastólica de 3 dígitos
**Problema:** el auto-formato de TA (`120` → `120/`) tenía un límite fijo de 5 dígitos
totales, insuficiente para "150/100" (6 dígitos).
**Causa:** `digits.slice(0, 5)` como cap absoluto en vez de un cap relativo al largo de la
sistólica.
**Solución:** `js/ui.js`, `formatTaDigits()` — cap dinámico `sysLen + 3` en vez de `5` fijo.
**Estado:** resuelto.

### Regex de TA sin anclar — un typo se leía silenciosamente mal
**Problema:** `parseTa("1200/80")` matcheaba "200/80" como substring válido, sin avisar del
error de tipeo.
**Solución:** regex anclado (`^...$`) en `js/calc.js`, `parseTa()`.
**Estado:** resuelto.

### Metros predichos podía dar negativo
**Problema:** con combinaciones extremas pero válidas (según `LIMITES`) de edad/peso/talla,
la fórmula de Enright & Sherrill podía devolver un número negativo, mostrado tal cual en el
informe.
**Solución:** `metrosPredichos()` devuelve `null` si el resultado es ≤0.
**Estado:** resuelto.

### FC máxima no consideraba paradas ni finalización anticipada
**Problema:** `fcMaxima()` solo miraba basal+6 minutos fijos, subestimando el pico real de
FC (que muchas veces se da justo en una parada por disnea).
**Solución:** `fcMaxima(t)` cambió de firma (recibe el test completo, no solo `filas`) y
suma también `paradas`/`terminoAnticipado`.
**Estado:** resuelto.

### Criterio de desaturación significativa — corregido tres veces
Ver el detalle completo en `DECISIONS.md`. Versión final: caída ≥4 puntos cronológica desde
cualquier pico anterior, O SpO2 ≤88% en cualquier momento.
**Estado:** resuelto (versión final confirmada por el usuario con fuentes citadas).

### "Diagnóstico" con overlap de texto reportado por el usuario
**Problema:** el usuario reportó (con captura) texto superpuesto en el campo Diagnóstico
del informe.
**Investigación:** no se pudo reproducir el overlap con mediciones de
`getBoundingClientRect()` en múltiples escenarios — se concluyó que probablemente fue un
artefacto de caché vieja en el celular del usuario. Se hizo el código más robusto de todos
modos (elementos DOM reales en vez de concatenación de strings en `innerHTML`).
**Estado:** no reproducido, mitigado defensivamente. Si vuelve a aparecer, sospechar
primero de caché vieja antes que de un bug real de layout.

### Metros totales no se actualizaba al editar un minuto a mano
**Problema:** editar metros de un minuto en la UI no reflejaba el nuevo total.
**Estado:** resuelto (no se preservó el detalle exacto de la causa en este documento — si
hace falta, está en el historial de conversación, no recuperable desde el código actual sin
más contexto).

### El PDF no entraba en una sola hoja A4 — ronda larga de ajuste de espaciado
**Problema:** el informe PDF se pasaba a una segunda página incluso en casos simples (sin
incidencias), por espaciado excesivo en varias secciones (sobre todo el bloque de datos del
paciente, que daba a cada campo su propia fila completa).
**Solución:** rediseño del layout en `js/pdf.js` — campos compactados en filas compartidas,
resultados como lista con acento de color en vez de "tiles" grandes, ajuste fino de
paddings/gaps en cada sección. El caso común (0-1 incidencias) ahora entra con margen de
sobra; casos con muchas paradas/notas pasaban a una segunda hoja (aceptado entonces).
**ACTUALIZACIÓN 2026-12-24:** eso quedó SUPERADO — el usuario pidió que el informe entre
SIEMPRE en una hoja; ver DECISIONS.md "Informe: 2026-12-24".
**Estado:** resuelto y verificado con múltiples casos de prueba.

### Deslizar para abajo sin querer cerraba/recargaba la app y se perdía la caminata en curso
**Problema:** el usuario reportó que se le deslizó la pantalla hacia abajo sin
querer durante una caminata real (paciente todavía caminando), la app se recargó
("pull to refresh" de Android), y al volver a abrirla el test aparecía como informe
editable a medio cargar en Revisión, sin poder retomar el cronómetro en vivo.
**Causa:** dos cosas combinadas — (1) nada bloqueaba el gesto nativo de refresh del
navegador, y (2) un test "sin terminar" siempre se abría en Revisión (edición
estática), sin distinguir si la interrupción fue durante la caminata en sí o después.
**Solución:** `overscroll-behavior-y: contain` bloquea el gesto de refresh; se
agregó `walkDone` al modelo de test y `TM6M.test.resume()` para retomar el
cronómetro en vivo (tiempo real transcurrido, no desde 00:00) si la interrupción fue
durante la caminata; se bajó el autoguardado de 2 minutos a 30 segundos más guardados
puntuales en cada vuelta/parada/minuto completado. Ver `DECISIONS.md`.
**Estado:** resuelto.

### No se podía sacar del informe una "parada" cargada por error
**Problema:** el usuario tocó por error el botón de "El paciente se detiene" y no
había forma de eliminar esa parada del informe final sin editar el JSON a mano.
**Solución:** botón de eliminar por parada en la tarjeta "Paradas durante la
caminata" de Revisión (`js/review.js`). Ver `DECISIONS.md`.
**Estado:** resuelto.

## Limitaciones actuales (no son bugs, son restricciones conocidas del enfoque elegido)

### Delay de propagación del CDN de GitHub Pages
**Problema:** después de un deploy exitoso (confirmado vía la API de GitHub Actions), el
contenido servido en `https://martinpas95.github.io/tm6m/` puede seguir siendo el viejo
durante varios minutos — se observó un caso real de ~20 minutos.
**Causa:** el CDN de Fastly que sirve GitHub Pages cachea las respuestas, y un
`fetch(url, {cache:'no-store'})` normal solo evita el caché del NAVEGADOR que hace el
fetch, no el del CDN — puede seguir devolviendo la versión vieja igual.
**Workaround para verificar en vivo:** agregarle a la URL un parámetro random nunca antes
pedido, ej. `fetch(url + '?cb=' + Date.now() + Math.random(), {cache:'no-store'})` — eso
fuerza un cache MISS real en el CDN y trae el contenido actualizado sin esperar.
**Estado:** no es solucionable del lado de la app (es infraestructura de GitHub) —
documentado para que la próxima vez que parezca que "el deploy no llegó", se pruebe este
workaround antes de asumir que hubo un error de subida.

### Proceso de subida manual propenso a errores
**Problema recurrente:** el usuario reporta "ya lo subí" pero al verificar en vivo faltan
archivos o son versiones viejas — pasó varias veces en distintas rondas de trabajo.
**Causa:** flujo de subida manual por la interfaz web de GitHub, sin git, fácil de subir
solo una parte de una tanda de archivos.
**Mitigación:** verificar SIEMPRE contra el sitio en vivo (con el workaround de
cache-busting de arriba) antes de confirmarle al usuario que algo quedó bien. No confiar en
su palabra de que ya subió los archivos.

### Token de Google expira sin refresh
Ver `INTEGRATIONS.md`. Limitación aceptada del flujo OAuth implícito sin backend.

### Sin migraciones de esquema de datos
Ver `DATA_MODEL.md`.

## Pendiente de confirmar (no es exactamente un "issue", pero hay que hacerle seguimiento)

### Port a `apphospital` no confirmado
Se armó y entregó un prompt para portar al proyecto hermano la versión final de
`checkDesaturacion()` y el fix de `js/home.js` (abrir tests sin terminar en edición). No hay
confirmación de que el usuario ya lo haya aplicado y subido del otro lado. Si el tema
aparece en la conversación, vale la pena preguntar.

### Placeholder sin completar visto en `apphospital` (nota cruzada, no es de este proyecto)
Durante el trabajo de porting se notó que `apphospital`'s `js/storage.js` todavía tenía
`medico: '[COMPLETAR NOMBRE]'` (y matrícula/especialidad) sin completar en
`DEFAULT_SETTINGS`. No afecta a este proyecto (Sanatorio Finochietto) pero se anota acá por
si el usuario pregunta — puede que ya lo haya cargado a mano desde Ajustes en el celular
(en cuyo caso no es grave, Ajustes pisa el default), o puede que no.
