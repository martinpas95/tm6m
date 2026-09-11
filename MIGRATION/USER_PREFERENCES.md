# USER_PREFERENCES.md

Preferencias que el usuario expresó específicamente durante el desarrollo de ESTE proyecto
(no preferencias genéricas inventadas).

## Sobre cómo debe funcionar la app

- **"Priorizá simplicidad, velocidad y mantenimiento por encima de escalabilidad."** — la
  frase fundacional del proyecto, dicha en el primer mensaje. Sigue siendo el criterio
  rector para cualquier decisión técnica.
- La validación de datos clínicos que dependen de un sensor (SpO2, FC, TA) **nunca debe
  bloquear la carga** — solo avisar visualmente. Los sensores fallan, y el flujo de trabajo
  durante una prueba en curso no puede detenerse por eso.
- La validación de datos que se cargan una sola vez al principio y son poco propensos a
  error de sensor (edad, peso, talla) **sí puede bloquear**.
- El botón "Listo ✓" de cada minuto de la caminata no debe exigir SpO2/FC cargados —
  confirmado explícitamente, no cambiar.
- El cronómetro de la caminata y de recuperación tienen que reflejar tiempos **reales**
  (basados en `Date.now()`/timestamps), no en cuándo se termina de cargar un dato en la UI.
- No quiere que se exponga en el informe ninguna información que revele limitaciones
  institucionales del sanatorio (ejemplo concreto: la longitud del circuito de marcha).

## Sobre decisiones clínicas

- Cuando hay una duda sobre un criterio clínico (ej. umbral de desaturación
  significativa), **quiere que se investigue con fuentes actuales antes de asumir o
  inventar un número** — pidió explícitamente "chequeá con fuentes fehacientes y más
  modernas" y esperó una respuesta con fuentes citadas, no una opinión.
- Le gusta validar la lógica con ejemplos numéricos concretos antes de aceptar un cambio
  ("si digamos que parte basal 95, minuto 1 está en 97 y minuto 4 está en 93%, ¿es
  significativo?") — responder ese tipo de preguntas ejecutando el código real, no
  explicando de memoria.
- Cuando hay varios criterios posibles en la literatura sin un único consenso, prefiere que
  se le presenten las opciones con sus diferencias aplicadas a un ejemplo concreto, y decide
  él cuál usar — no elegir por él sin preguntar en temas clínicos ambiguos.
- Es médico (neumonólogo), no programador — las explicaciones técnicas está bien que sean
  directas, pero las explicaciones de lógica clínica conviene darlas en términos concretos
  ("en criollo: el sistema compara cada valor contra el máximo visto hasta ese momento...")
  en vez de solo mostrar código.

## Sobre el proceso de trabajo / deploy

- **No confiar en que "ya lo subí" signifique que está desplegado.** Es un patrón muy
  recurrente que suba solo una parte de los archivos, o una versión vieja. Siempre verificar
  contra el sitio en vivo antes de confirmar que algo funciona.
- Cuando se le pide "chequeá todo", espera una verificación **real** — funciones ejecutadas
  contra el sitio en vivo, no solo relectura de código.
- Prefiere que Claude sea proactivo detectando bugs en una auditoría completa cuando se lo
  pide ("un último chequeo punto por punto"), no solo reactivo a lo puntualmente reportado
  — varios bugs reales (fcMaxima, metrosPredichos, regex de TA, home.js) se encontraron así,
  no porque el usuario los hubiera notado primero.
- No usa git ni terminal — sube archivos a mano por la interfaz web de GitHub. No asumir que
  sabe comandos de git ni pedirle que los use.
- Prueba todo en su celular Android real, con la app instalada como PWA.

## Sobre comunicación

- Prefiere que le hables en **español**, de forma directa y concisa.
- Su tono a veces es informal o brusco cuando algo sigue sin funcionar después de un
  supuesto fix ("corregilo pelotudo", "hijodeputaaa") — no es personal, es frustración
  normal de alguien no técnico iterando sobre problemas de deploy. Responder con calma,
  seguir verificando a fondo, no ponerse a la defensiva.
- Cuando pide un prompt para otra conversación/cuenta (para el proyecto hermano, o para esta
  misma migración), lo quiere **autocontenido y listo para copiar y pegar**, con todo el
  contexto necesario porque la sesión destino no va a tener memoria de esta conversación.

## Sobre datos/privacidad

- No quiere que su mail personal quede expuesto al paciente — de ahí el nombre de remitente
  configurable y la recomendación de usar una cuenta de Google separada para conectar.
- Los datos de los tests viven solo en el celular (decisión de arquitectura, no solo
  técnica) — le importa el backup manual como red de seguridad, no la sincronización en la
  nube automática.

## Sobre el proyecto hermano (`apphospital`)

- Quiere los dos proyectos claramente separados — nombres de caché distintos, logos
  distintos, cuentas de Google distintas — y que un Claude trabajando en uno no toque el
  otro sin que se lo pidan explícitamente.
- Está de acuerdo con portar mejoras técnicas/de validación entre ambos proyectos cuando
  aplica (mismo motor de cálculo clínico), pero cada proyecto mantiene su propia identidad
  (branding, datos del médico, configuración).
