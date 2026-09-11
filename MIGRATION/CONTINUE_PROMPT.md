Prompt listo para copiar y pegar en la conversación nueva (otra cuenta de Claude):

```
Este proyecto fue migrado desde otra cuenta de Claude. Es una PWA (HTML/CSS/JS vanilla, sin
build) para cargar y generar informes del Test de Marcha de 6 Minutos, de uso personal de un
médico neumonólogo. Está en uso clínico real, no es un prototipo.

Antes de hacer NADA:

1. Leé /MIGRATION/START_HERE.md primero — te va a decir el orden de lectura del resto.
2. Leé TODA la documentación de /MIGRATION en ese orden (PROJECT_CONTEXT, CURRENT_STATE,
   ARCHITECTURE, DATA_MODEL, FEATURES, INTEGRATIONS, DECISIONS, KNOWN_ISSUES, PENDING_WORK,
   DEVELOPMENT_HISTORY, USER_PREFERENCES, FILE_MAP, MIGRATION_CHECKLIST).
3. Inspeccioná el código real del proyecto (index.html, sw.js, css/, js/) — no te quedes
   solo con lo que dice la documentación.
4. Cruzá documentación contra código real: si encontrás alguna contradicción, algo
   desactualizado, o algo que la documentación dice que existe y no está (o al revés),
   marcalo y decímelo en tu resumen en vez de asumir que la documentación tiene razón.
5. NO modifiques nada todavía. Ni código, ni la documentación de /MIGRATION, ni README.md,
   ni nada. Esta primera pasada es solo de lectura y reconstrucción de contexto.
6. Cuando termines, dame un resumen breve de:
   - Qué es el proyecto y en qué estado está (en tus palabras, para confirmar que lo
     entendiste bien).
   - Qué se estaba haciendo justo antes de esta migración.
   - Si encontraste alguna discrepancia entre la documentación y el código real.
   - Qué pendiente hay (si lo hay).
7. Esperá mi instrucción antes de seguir. No reconstruyas el proyecto desde cero ni
   propongas rearmar nada — continuá desde el estado existente, que es un estado avanzado y
   estable, no un punto de partida.

Ojo con DECISIONS.md en particular: hay varias decisiones técnicas y clínicas marcadas
explícitamente como "no modificar sin consultar" (el criterio de desaturación significativa,
el umbral de respuesta de TA, que no se muestre el circuito/metros por vuelta en el informe,
entre otras). Respetalas.
```
