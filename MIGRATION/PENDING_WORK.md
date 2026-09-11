# PENDING_WORK.md

La app está en un estado estable y sin backlog grande pendiente. Esta lista es
deliberadamente corta — no se inventaron tareas que el usuario no pidió.

## CRÍTICO

Ninguno identificado en este momento.

## IMPORTANTE

### Confirmar que `apphospital` recibió el último port de lógica clínica
**Qué hay que hacer:** preguntarle al usuario (o verificar directamente si se tiene acceso
a esa carpeta/repo) si ya aplicó y subió a `apphospital` los dos cambios del último prompt
de porting: la versión final de `checkDesaturacion()` en `js/calc.js` (criterio
cronológico + ≤88%) y el fix de `js/home.js` (abrir tests sin terminar en edición, no en
vista de solo lectura).
**Por qué:** sin esto, el proyecto hermano queda con un criterio de desaturación
desactualizado/distinto al de este proyecto, lo cual podría ser clínicamente inconsistente
entre las dos instituciones.
**Qué archivos afecta:** (en `apphospital`, no en este proyecto) `js/calc.js`, `js/home.js`.
**Dependencias:** ninguna de este lado — es una tarea de seguimiento, no de desarrollo.
**Contexto previo:** ver `DECISIONS.md` (la decisión sobre desaturación) y
`DEVELOPMENT_HISTORY.md`.
**Qué se intentó anteriormente:** se armó y entregó un prompt completo con el código exacto
a portar, instrucciones de prueba local, y el recordatorio del workaround de cache-busting
para verificar en vivo.

## MEJORA

Ninguna solicitada explícitamente por el usuario en este momento. No se listan mejoras
especulativas para no inventar prioridades que no son del usuario.

## FUTURO

Nada comprometido. Si en el futuro el usuario menciona querer:
- Reintroducir alguna forma de conexión con oxímetro (con hardware distinto al Vibeat
  PO6B): ver la nota en `DECISIONS.md` sobre qué preguntar primero (marca/modelo, si es
  BLE) antes de reconstruir nada.
- Sincronización entre dispositivos: hoy no existe (ver `DATA_MODEL.md`), implicaría un
  cambio de arquitectura grande (backend) que iría en contra de la decisión explícita de
  "sin backend, simplicidad ante todo" — no proponerlo de oficio, esperar a que lo pida.
- Tests automatizados: hoy no hay ninguno; dado el perfil del usuario (no developer) y el
  tamaño del proyecto, no parece una prioridad real salvo que él la plantee.
