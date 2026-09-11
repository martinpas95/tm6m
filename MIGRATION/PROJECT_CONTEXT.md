# PROJECT_CONTEXT.md

## Propósito

Reemplazar una planilla de Excel (`HACER COPIA TEST DE CAMINATA.xlsx`) que el Dr. Martín
Pascansky usaba para cargar y generar el informe del **Test de Marcha de 6 Minutos (6MWT)**,
un estudio funcional respiratorio estándar en neumología. La planilla ya tenía las fórmulas
del informe armadas; el pedido fue digitalizarlo en una app de celular que fuera **más
rápida de usar durante la prueba en sí** (que dura exactamente 6 minutos, con datos que
cargar cada 60 segundos) y que generara el informe automáticamente al terminar.

## Problema que resuelve

Durante un 6MWT, el técnico/médico tiene que:
- Cronometrar 6 minutos exactos.
- Anotar SpO2, frecuencia cardíaca y escalas de Borg (disnea y esfuerzo de miembros
  inferiores) cada minuto, mientras el paciente camina.
- Contar vueltas de un circuito para calcular metros recorridos.
- Registrar si el paciente se detiene, y en qué condición.
- Después, monitorear la recuperación (cuándo vuelve la SpO2/FC a valores basales).
- Finalmente, calcular a mano (o con fórmulas de Excel) el % de la FC máxima predicha
  alcanzada, los metros predichos según la ecuación de Enright & Sherrill, si hubo
  desaturación significativa, la respuesta tensional, etc., y armar un informe con
  conclusión en prosa.

Hacer todo esto con papel y una planilla de Excel después es lento y propenso a errores de
transcripción. La app permite cargar todo en tiempo real desde el celular durante la propia
prueba, con botones grandes pensados para usarse mientras se camina al lado del paciente, y
genera el informe (PDF incluido) apenas termina.

## Usuario objetivo

**Un solo usuario real**: Dr. Martín Pascansky, M.N. 176.629, neumonólogo universitario,
Sanatorio Finochietto. No está pensado como producto multiusuario ni multi-tenant — esto
justifica decisiones como "todo en localStorage, sin backend" y "sin sistema de
autenticación propio" (ver `ARCHITECTURE.md` y `DECISIONS.md`).

Existe una segunda instancia de la misma app, `apphospital`, para el Hospital Ramos Mejía —
mismo médico, otra institución, con su propia cuenta de Google y su propio repositorio,
tratada como un proyecto **separado** (no multi-tenant dentro de la misma app; son dos
despliegues independientes que comparten código en su mayoría).

## Flujo principal

```
Inicio (historial de tests guardados)
  → Datos del paciente + basal (SpO2/FC/Borg antes de caminar)
    → Prueba: cronómetro de 6:00, carga minuto a minuto, vueltas/metros,
      paradas del paciente (opcional), finalización antes de tiempo (opcional)
      → Recuperación: cronómetro propio, arranca en el segundo real en que
        terminaron los 6:00 (no cuando se carga el dato del minuto 6)
        → Revisión: todo editable antes de confirmar el informe
          → Informe: ver en pantalla, imprimir, descargar PDF, enviar por
            mail (Gmail, con copia a Drive), guardar en el historial
```

Además de este flujo principal, hay una pantalla de **Ajustes** (datos del médico, técnico
por defecto, metros por vuelta, conexión con Google, backup JSON, forzar actualización).

## Alcance (explícito, dicho por el usuario desde el primer mensaje)

> "Priorizá simplicidad, velocidad y mantenimiento por encima de escalabilidad... yo tengo
> Android."

Esto es una decisión de producto explícita, no un descuido: la app está deliberadamente
optimizada para ser fácil de mantener y modificar por una IA sin toolchain complejo, no para
escalar a muchos usuarios ni a arquitecturas sofisticadas.

## Objetivos originales vs. actuales

Los objetivos no cambiaron sustancialmente desde el arranque — lo que cambió fue el alcance
de detalle:
- **Original**: reemplazar el Excel, carga manual rápida, generar PDF, guardar historial.
- **Se intentó y se descartó**: conexión Bluetooth automática con el oxímetro (ver
  `DECISIONS.md` — confirmado irrealizable con el hardware real del usuario, Vibeat PO6B usa
  Bluetooth clásico, no BLE).
- **Se agregó sobre la marcha** (a pedido del usuario, iterando sobre uso real): parada del
  paciente durante la caminata, finalización antes de tiempo, flechas de sentido de marcha,
  guardado provisorio automático, validación visual de rangos fisiológicos, clasificación de
  respuesta hipotensiva de TA, criterio de desaturación significativa (revisado varias veces
  hasta llegar a uno basado en fuentes clínicas actuales), rediseño completo del PDF a nivel
  "informe de sanatorio profesional", mecanismo de cache-busting para que las actualizaciones
  lleguen al celular sin demora.

## Funcionalidades principales (resumen — detalle completo en FEATURES.md)

Carga de paciente y basal · cronómetro de la caminata con registro minuto a minuto · conteo
de vueltas/metros · parada del paciente · finalización antes de tiempo · cronómetro de
recuperación · revisión/edición completa · informe en pantalla · generación de PDF ·
impresión · envío por Gmail con adjunto PDF · backup a Google Drive · historial local ·
backup/restore JSON · instalación como PWA con uso offline · actualización forzada
anti-caché.

## Estado de desarrollo

**Funcionalmente completo y en uso clínico real activo.** No es un prototipo ni un MVP —
el médico lo usa con pacientes reales y reporta bugs/pedidos desde el uso diario en su
celular. El trabajo reciente (ver `DEVELOPMENT_HISTORY.md`) fue mayormente refinamiento:
rediseño visual del PDF, ajustes de UX basados en feedback de uso real, y — la tanda más
reciente — una auditoría clínica a fondo de las fórmulas y criterios de validación,
comparando contra guías ATS/ERS y literatura actual.
