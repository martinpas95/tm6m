# START HERE — Handoff de migración del proyecto TM6M

Si estás leyendo esto, sos una instancia nueva de Claude (posiblemente en otra cuenta) que
acaba de recibir este proyecto. El usuario (Dr. Martín Pascansky) decidió migrar de cuenta
de Claude y quiere que continúes el desarrollo **exactamente donde quedó**, sin que tenga
que volver a explicarte el proyecto de cero.

## Qué es este proyecto

**TM6M** es una PWA (app web instalable, sin backend) para cargar y generar el informe
clínico del **Test de Marcha de 6 Minutos** (6MWT), hecha a medida para reemplazar una
planilla Excel que usaba el Dr. Pascansky, neumonólogo del Sanatorio Finochietto (Buenos
Aires, Argentina). Es de uso **personal, un solo usuario real**, no un producto
multi-tenant. Está en **uso clínico real activo** — no es un prototipo.

Existe además un **proyecto hermano**, `apphospital` (Hospital Ramos Mejía), que es una
copia independiente de esta misma app para otra institución/cuenta de Google, con su propio
repo de GitHub. Los cambios importantes (sobre todo en `js/calc.js`) se van portando a mano
entre los dos proyectos mediante prompts — mirá `DEVELOPMENT_HISTORY.md` y `DECISIONS.md`
para el detalle. **No confundas ni mezcles los dos proyectos.**

## Orden de lectura recomendado

1. **Este archivo** (ya estás acá).
2. `PROJECT_CONTEXT.md` — qué problema resuelve, para quién, alcance.
3. `CURRENT_STATE.md` — qué funciona, qué no, qué se hizo justo antes de esta migración.
4. `ARCHITECTURE.md` — cómo está armado técnicamente (sin idealizar: lo que hay de verdad).
5. `DATA_MODEL.md` — esquema exacto de los datos en localStorage.
6. `FEATURES.md` — inventario completo de funcionalidades y su estado.
7. `INTEGRATIONS.md` — Google (Gmail/Drive OAuth), jsPDF.
8. `DECISIONS.md` — **el archivo más importante para no romper cosas**. Decisiones técnicas
   y clínicas ya tomadas y confirmadas por el usuario, varias marcadas explícitamente como
   "no modificar sin consultar".
9. `KNOWN_ISSUES.md` — bugs ya resueltos (para no reintroducirlos) y limitaciones actuales.
10. `PENDING_WORK.md` — lo que queda por hacer, priorizado.
11. `DEVELOPMENT_HISTORY.md` — cómo se llegó al estado actual (para entender el "por qué").
12. `USER_PREFERENCES.md` — cómo le gusta trabajar al usuario con vos.
13. `FILE_MAP.md` — qué hace cada archivo y qué pasa si lo tocás.
14. `MIGRATION_CHECKLIST.md` — verificación de que esta migración esté completa.

## Estado actual (resumen — el detalle está en CURRENT_STATE.md)

La app está **funcionalmente completa y estable**: carga de paciente, cronómetro de la
caminata con registro minuto a minuto, paradas, finalización anticipada, recuperación,
revisión/edición, informe en pantalla, PDF profesional (A4, diseño propio con jsPDF), envío
por mail vía Gmail API con copia a Google Drive, backup JSON, instalación como PWA con
funcionamiento offline. Todos los cálculos clínicos (Enright & Sherrill, Tanaka, respuesta
de TA, desaturación significativa) están verificados y probados.

## Última tarea realizada antes de esta migración

1. Se re-auditó y corrigió `checkDesaturacion()` en `js/calc.js` **tres veces** en la misma
   sesión, a pedido del usuario, hasta llegar al criterio actual: desaturación significativa
   si (a) el SpO2 cae ≥4 puntos respecto de *cualquier* pico anterior de la prueba (no solo
   el basal), comparando cronológicamente, **O** (b) el SpO2 llega a ≤88% en algún momento,
   aunque la caída puntual sea menor a 4. Esto se investigó con fuentes actuales (no hay un
   número único "oficial" ATS/ERS — está confirmado en la literatura que el criterio no está
   consensuado) y el usuario eligió explícitamente el umbral ≤88% de la guía ATS de
   oxigenoterapia domiciliaria (2020). Ver `DECISIONS.md` para el detalle completo con
   fuentes.
2. Se sacó del informe (pantalla y PDF) la línea que mostraba los metros por vuelta /
   "circuito" — el usuario no quiere exponer que el sanatorio tiene un circuito más corto
   que el estándar.
3. Se armó un prompt para portar estos mismos cambios al proyecto hermano `apphospital`.
   **No está confirmado si ya se aplicó y subió del otro lado** — si el usuario lo menciona,
   puede valer la pena preguntar si ya lo hizo.
4. Se preparó este mismo paquete de migración (`/MIGRATION`).

## Próximo paso

No hay ninguna tarea técnica pendiente y confirmada en este momento — la app está en un
estado estable y probado. El único hilo suelto conocido es el punto 3 de arriba (confirmar
si `apphospital` ya recibió el port de `checkDesaturacion`/`home.js`). Fuera de eso, esperá
la próxima instrucción del usuario.

## Qué NO debés modificar sin preguntar primero

- Las fórmulas clínicas de `js/calc.js` (Enright & Sherrill, Tanaka) — ya están verificadas
  contra el Excel original y contra la literatura.
- El umbral de ±10 mmHg para clasificar la respuesta de TA — confirmado correcto por el
  médico.
- El criterio de desaturación significativa (≥4 puntos cronológico O ≤88%) — recién
  terminado de ajustar con el usuario, con fuentes citadas.
- Que NO se muestre "metros por vuelta"/circuito en el informe — decisión explícita.
- No reintroducir conexión Bluetooth con el oxímetro — se probó y se confirmó que es
  irrealizable con el hardware real del usuario (ver `DECISIONS.md` y `KNOWN_ISSUES.md`).
- No convertir el proyecto a un framework/build system — el usuario pidió explícitamente
  simplicidad y mantenibilidad por sobre todo, vanilla JS sin build es una decisión
  deliberada, no un descuido.
- No toques el proyecto hermano `apphospital` a menos que el usuario te lo pida
  explícitamente — son proyectos separados.

## Cómo trabajar con el usuario

Ver `USER_PREFERENCES.md` para el detalle, pero en resumen: es médico, no programador,
prefiere que le hables en español y de forma directa/concisa. Su celular es Android; prueba
todo ahí en la app real desplegada. **No confíes en que "ya lo subí" signifique que está
desplegado** — verificá siempre contra el sitio en vivo (con cache-busting, ver
`KNOWN_ISSUES.md` sobre el delay del CDN de GitHub Pages) antes de confirmar que algo
funciona.

## Dónde está la información importante

- Todo el código real está en la raíz del proyecto y en `js/`, `css/`, `assets/`, `icons/`.
- `README.md` (raíz del proyecto) — documentación orientada al usuario final, instrucciones
  de instalación y configuración de Google. Sigue siendo válida.
- `PROJECT_STATE.md` (raíz del proyecto) — un handoff anterior, escrito antes del rediseño
  del PDF, la función de hipotensión, el sistema de cache-busting y la última ronda de
  validaciones clínicas. **Está desactualizado en varios puntos** — esta carpeta
  `/MIGRATION` lo reemplaza como fuente de verdad; no te guíes por `PROJECT_STATE.md` si
  contradice algo de acá.

---

**Antes de realizar cualquier modificación, leé toda la carpeta MIGRATION y luego
inspeccioná el código real para verificar que la documentación coincida con la
implementación.**
