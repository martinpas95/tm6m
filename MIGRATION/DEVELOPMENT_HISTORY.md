# DEVELOPMENT_HISTORY.md

Historia útil para entender cómo se llegó al estado actual — no es un changelog mensaje por
mensaje, es un resumen por fases.

## Fase 1 — Construcción inicial desde el Excel

El punto de partida fue un archivo Excel (`HACER COPIA TEST DE CAMINATA.xlsx`) que el
usuario ya usaba para el 6MWT, con las fórmulas del informe armadas. Se extrajo y verificó
el XML crudo del Excel (la máquina de desarrollo no tiene Python/openpyxl) para replicar
las fórmulas exactas: metros predichos (Enright & Sherrill), FC máxima teórica (Tanaka),
BMI, y el texto de conclusión automática.

Se armó el proyecto completo de una vez: estructura de carpetas, `index.html`/`styles.css`,
los módulos JS core (`storage`, `calc`, `ui`), las pantallas (home, patient, test, recovery,
review, report, settings), `manifest.json`/`sw.js`, y un `README.md` inicial. Decisiones
clave tomadas en esta fase (con 3 preguntas al usuario, todas respondidas con la opción
recomendada): carga manual de SpO2/FC (no Bluetooth *por ahora*), informe en PDF, historial
local en el celular.

## Fase 2 — Intento y descarte de Bluetooth

El usuario pidió agregar conexión Bluetooth con su oxímetro (un producto de eBay, después
identificado como **Vibeat PO6B**). Se implementó Web Bluetooth completo: decodificación
IEEE-11073 SFLOAT, perfil estándar de oximetría BLE. Al probarlo, el dispositivo no aparecía
ni con "mostrar todos los dispositivos" — evidencia de que usa Bluetooth clásico (SPP), no
BLE. Se confirmó que es una limitación de la plataforma web, no arreglable con código, y se
sacó **todo** el código de Bluetooth (`ble.js` completo, y el botón "Sin señal" que había
quedado asociado). Ver `DECISIONS.md`.

## Fase 3 — Integración con Google (Gmail + Drive)

Se agregó envío del informe por mail y backup a Google Drive, usando OAuth implícito del
lado del navegador (Google Identity Services) con la cuenta de Google del propio usuario. Se
agregó también el logo del Sanatorio Finochietto (provisto como imagen por el usuario,
embebido en base64 en `js/logo.js`). Hubo varias rondas de troubleshooting real con
capturas de pantalla del usuario configurando su Google Cloud Console (error 401
invalid_client, elegir la cuenta correcta, etc.) hasta que quedó conectado y funcionando.
Un bug real de esta fase: un `.concat(` sin cerrar en `google.js` rompía todo el módulo — se
detectó corriendo `new Function(code)` sobre el JS del sitio en vivo.

## Fase 4 — Ronda larga de bugs de uso real

Con la app ya en uso real en el celular del usuario, empezó una serie de rondas de reporte
de bugs y pedidos de features, cada una terminando con "CHEQUEA TODO NUEVAMENTE QUE
FUNCIONE":
- Pantalla de Recuperación rota/superpuesta (bug crítico de CSS).
- El cronómetro de recuperación debía arrancar en el segundo real 360, no cuando se cargaba
  el dato del minuto 6.
- Agregar SpO2/FC a la parada del paciente.
- Auto-formato de TA ("120" → "120/80" mientras se escribe).
- Sacar el botón "Sin señal" definitivamente.
- Bug de metros totales que no se actualizaba al editar a mano.
- Reporte (no confirmado, posiblemente caché vieja) de overlap de texto en "Diagnóstico".
- Separar los mensajes de error de Gmail vs. Drive al enviar (para no dar a entender que el
  mail falló cuando en realidad solo falló el backup a Drive).
- Botón de Inicio (🏠) en el header.
- Captura de vitales al finalizar antes de tiempo.
- Flechas de dirección de marcha — implementadas, corregidas dos veces (ver `DECISIONS.md`).
- Mecanismo anti-caché vieja (el germen del sistema de cache-busting, ver Fase 6).

## Fase 5 — Rediseño del PDF

El PDF original era funcional pero visualmente pobre ("está feo", pidió el usuario, "a la
altura del mejor sanatorio del mundo"). Se rediseñó completo en `js/pdf.js`: banda de
encabezado con logo, ficha de datos del paciente, tabla con zebra striping, caja de
resultados con acento de color, conclusión en viñetas, pie con firma. Hubo una ronda
adicional larga de ajuste fino de espaciado porque el informe se pasaba a una segunda hoja
A4 en casos simples — se identificó que el bloque de datos del paciente reservaba demasiado
espacio por campo, se compactó, y se llegó a un layout donde el caso común entra en una sola
hoja con margen de sobra.

## Fase 6 — Función de hipotensión y el problema del caché de GitHub Pages

Se agregó la clasificación de "respuesta hipotensiva" de TA (además de adecuada/aplanada
que ya existía), con el umbral de ±10mmHg confirmado por el médico. En paralelo, el usuario
reportó repetidamente que sus cambios subidos "no se veían" en el celular ni tocando
"Forzar actualización". Se investigó a fondo y se encontró la causa real: GitHub Pages sirve
todo con `Cache-Control: max-age=600`, y ni el Service Worker ni un `location.reload()`
esquivaban ese caché del navegador. Se implementó el sistema de cache-busting con `?v=N` en
cada script (ver `DECISIONS.md` y `ARCHITECTURE.md`) — esto resolvió el problema del lado
del usuario. Además se descubrió, en una sesión posterior, que el propio CDN de GitHub Pages
(Fastly) puede tardar varios minutos en propagar un deploy incluso después de un build
exitoso — se documentó el workaround de agregar un query string random para verificar en
vivo sin esperar (ver `KNOWN_ISSUES.md`).

## Fase 7 — Auditoría clínica y de validaciones (varias rondas)

Pedido explícito del usuario de revisar bugs, validaciones y errores técnicos "que puedan
alterar la viabilidad y facilidad de la app", comparando contra las guías ATS/ERS del 6MWT.
Se encontraron y corrigieron varios bugs reales:
- `fcMaxima()` no consideraba FC de paradas ni finalización anticipada.
- `metrosPredichos()` podía dar negativo en combinaciones extremas de datos.
- Regex de TA sin anclar (un typo como "1200/80" se leía mal silenciosamente).
- Sin validación de rango fisiológico plausible en SpO2/FC/TA (se agregó, siempre visual, no
  bloqueante — ver `DECISIONS.md`).
- El criterio de desaturación significativa medía mal la dirección (contaba subas) y no
  tenía piso absoluto.

Estos 4 primeros fixes fueron portados **desde** el proyecto hermano `apphospital` — el
usuario ya los había pedido y probado ahí primero, y trajo el mismo prompt de cambios para
aplicar acá.

## Fase 8 — Ida y vuelta final sobre desaturación significativa

En una auditoría final punto por punto, el usuario pidió específicamente cambiar el criterio
de desaturación para que también contara una caída ≥4% "en algún momento, independientemente
del basal". Se reescribió el criterio para comparar cronológicamente contra cualquier pico
anterior de la prueba (no solo el basal). El usuario preguntó con dos ejemplos numéricos
concretos si distintos escenarios darían "significativo", lo cual llevó a una pregunta más
de fondo: "¿esto es lo que dice la ATS?" — se investigó con fuentes actuales (WebSearch +
WebFetch a papers/revisiones), se encontró que no hay consenso único, se presentaron 3
criterios distintos usados en la literatura con una tabla aplicada al ejemplo del usuario, y
el usuario eligió explícitamente agregar el umbral ATS 2020 de ≤88% como disparador
independiente adicional al criterio cronológico. Se probó exhaustivamente (más de 15 casos
de prueba, incluyendo límites exactos) contra el sitio en vivo.

Se sacó también, en la misma sesión, la línea de "Circuito"/metros por vuelta del informe
(se había agregado momentáneamente durante la auditoría, y el usuario pidió sacarla por
motivos de imagen institucional — ver `DECISIONS.md`).

Se armó un prompt para portar estos cambios finales de vuelta **hacia** `apphospital`
(dirección inversa a la Fase 7) — no confirmado si ya se aplicó, ver `PENDING_WORK.md`.

## Fase 9 — Este paquete de migración

El usuario decidió migrar de cuenta de Claude y pidió preparar un paquete de continuidad
completo (`/MIGRATION`) para que la próxima instancia pueda seguir sin perder contexto. Este
mismo documento es parte de ese paquete.

## Nota sobre qué NO se pudo recuperar

Esta historia se reconstruyó a partir del código actual y del contexto de conversación
disponible en esta sesión. Hay detalles menores de fases tempranas (por ejemplo, la causa
exacta y el fix preciso del bug "metros totales no se actualizaba al editar") que no
quedaron con suficiente detalle en el contexto disponible para reconstruirlos con precisión
— se marcaron como tales en `KNOWN_ISSUES.md` en vez de inventar una explicación. Si hace
falta ese nivel de detalle, no está disponible en esta migración.
