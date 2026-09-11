# MIGRATION_CHECKLIST.md

Verificación de que esta migración esté completa. Todo lo de abajo se confirmó al momento
de generar este paquete.

- [x] **Código presente** — todo el código fuente vive en la raíz del proyecto y en
      `js/`, `css/`, `assets/`, `icons/`, sin cambios respecto de lo que está desplegado en
      `https://martinpas95.github.io/tm6m/` (verificado en vivo, versión `tm6m-v17` /
      `2026-08-07.4`, durante la sesión en la que se armó este paquete).
- [x] **Documentación presente** — `README.md` y `PROJECT_STATE.md` (este último marcado
      como desactualizado) más los 15 archivos de `/MIGRATION`.
- [x] **Dependencias identificadas** — jsPDF 2.5.1 y Google Identity Services, ambas por
      CDN, sin instalación. Sin `package.json`, sin build. Ver `ARCHITECTURE.md`.
- [x] **Variables de entorno identificadas** — no existen (documentado explícitamente en
      `INTEGRATIONS.md`).
- [x] **Integraciones identificadas** — Google (Gmail API + Drive API vía OAuth implícito),
      jsPDF, GitHub Pages como hosting. Ver `INTEGRATIONS.md`. Sin credenciales reales
      copiadas a esta documentación (solo se explica dónde y cómo configurarlas de nuevo).
- [x] **Datos identificados** — esquema completo de `localStorage` (`tm6m_tests_v1`,
      `tm6m_settings_v1`) documentado en `DATA_MODEL.md`, incluyendo la forma exacta de un
      test y de settings.
- [x] **localStorage documentado** — ver `DATA_MODEL.md`.
- [x] **Decisiones documentadas** — 19 decisiones técnicas y clínicas en `DECISIONS.md`,
      con motivo, alternativas descartadas, implementación actual, y marca explícita de
      "no modificar sin consultar" donde aplica.
- [x] **Bugs documentados** — 11 bugs históricos ya resueltos (para no reintroducirlos) más
      las limitaciones actuales conocidas, en `KNOWN_ISSUES.md`.
- [x] **Pendientes documentados** — `PENDING_WORK.md` (deliberadamente corto: la app está
      estable, no hay backlog inventado).
- [x] **Contexto histórico documentado** — `DEVELOPMENT_HISTORY.md`, 9 fases desde la
      construcción inicial hasta este mismo paquete de migración.
- [x] **Último estado documentado** — `CURRENT_STATE.md`, con la última tarea realizada y
      el corte exacto de versión (`tm6m-v17` / `2026-08-07.4`).
- [x] **Próximo paso documentado** — en `START_HERE.md` y `CURRENT_STATE.md`: ninguna tarea
      técnica prescripta, con la salvedad de confirmar el port a `apphospital`.
- [x] **Prompt de continuidad creado** — `CONTINUE_PROMPT.md`, listo para copiar y pegar.
- [x] **Verificación cruzada realizada** — ver la sección siguiente.

## Verificación cruzada (documentación ↔ código real)

Se releyó el código fuente completo y actual de TODOS los archivos JS, `index.html`,
`sw.js`, `css/styles.css` y `manifest.json` (no de memoria de conversación, sino con lectura
directa) inmediatamente antes de escribir esta documentación, específicamente para evitar
que quedara desalineada. Puntos verificados explícitamente:

- La firma de `fcMaxima(t)` (recibe el test completo, no `filas`) coincide entre el código y
  lo documentado en `DECISIONS.md`/`KNOWN_ISSUES.md`/`FEATURES.md`.
- `metrosPredichos()` devuelve `null` en vez de negativo — confirmado en el código y en la
  documentación.
- `checkDesaturacion()` — se copió el comentario y la lógica EXACTA del código actual a
  `DECISIONS.md`, no una paráfrasis, para evitar cualquier desalineación en el criterio
  clínico más sensible del proyecto.
- `classifyTaResponse()`/`isTaPlausible()`/`parseTa()` con regex anclado — confirmado.
- El sistema de cache-busting (`?v=17` en `index.html`, `CACHE_NAME='tm6m-v17'` y
  `CORE_FILES` en `sw.js`) — confirmado que los tres están sincronizados en el código real
  al momento de escribir esto.
- Que NO exista ninguna mención a "Circuito"/`metrosPorVuelta` en `report.js` ni `pdf.js` —
  confirmado (se había agregado y revertido en la misma sesión).
- Que `js/home.js` tenga el fix de `t.finalizado ? openForView(t) : openForEdit(t)` —
  confirmado.
- Que la lista de archivos en `FILE_MAP.md` coincida con el listado real de la carpeta del
  proyecto (`find` sobre el directorio, sin `.git` porque no es un repositorio git local).
- No se encontraron funcionalidades mencionadas en la documentación que no existieran en el
  código, ni funcionalidades existentes sin documentar, en esta pasada.

## Problemas que NO pudieron recuperarse

- El detalle técnico exacto (causa raíz y fix preciso) del bug histórico "metros totales no
  se actualizaba al editar un minuto a mano" — se sabe que existió y se resolvió, pero el
  contexto de conversación disponible en esta sesión no tenía el detalle línea por línea.
  Marcado explícitamente como tal en `KNOWN_ISSUES.md` en vez de inventarlo.
- Las fechas exactas (calendario) de cada fase de `DEVELOPMENT_HISTORY.md` — se reconstruyó
  el ORDEN relativo de los eventos con confianza alta, pero no se tienen timestamps
  precisos de cada mensaje de las fases más tempranas de la conversación (el proyecto viene
  de una conversación previa que fue resumida antes de esta sesión).
- El contenido exacto del repositorio/carpeta de `apphospital` no se documentó en detalle
  en este paquete (es un proyecto separado, fuera del alcance de esta migración) — solo se
  referencia su existencia y su relación con este proyecto donde es relevante.
- El Client ID de Google configurado actualmente no se reprodujo en ningún documento
  (a propósito, ver `INTEGRATIONS.md`) — si hace falta, está guardado en Ajustes dentro de
  la app o hay que pedírselo al usuario.
