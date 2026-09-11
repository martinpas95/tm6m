# INTEGRATIONS.md

Este documento **no reproduce ninguna credencial real** (Client ID, tokens, API keys) —
solo explica qué integraciones existen, cómo funcionan, y cómo configurarlas de nuevo si
hiciera falta.

## Google (Gmail API + Drive API)

**Archivo:** `js/google.js`
**Mecanismo:** Google Identity Services (`https://accounts.google.com/gsi/client`, CDN),
flujo OAuth **implícito** (`google.accounts.oauth2.initTokenClient`) — 100% client-side, sin
backend propio, sin Client Secret (ese flujo no lo usa).

**Scopes solicitados:**
```
https://www.googleapis.com/auth/gmail.send
https://www.googleapis.com/auth/drive.file
```
`drive.file` es scope mínimo: solo da acceso a archivos que la propia app crea, no a todo
el Drive del usuario.

**Endpoints usados directamente con `fetch()`:**
- `POST https://gmail.googleapis.com/gmail/v1/users/me/messages/send` — enviar el mail con
  el PDF adjunto (MIME armado a mano en `buildMimeMessage`, base64url-encoded).
- `POST https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart` — subir la
  copia del PDF a la raíz del Drive de la cuenta conectada.
- `GET https://www.googleapis.com/oauth2/v2/userinfo` — obtener el email de la cuenta
  conectada para mostrarlo en Ajustes.

**Cómo se configura (paso a paso, solo lo puede hacer el dueño de la cuenta, requiere su
login):**
1. Crear un proyecto en [console.cloud.google.com](https://console.cloud.google.com/).
2. Habilitar **Gmail API** y **Google Drive API** (buscador de arriba → nombre → Habilitar).
3. **APIs & Services → OAuth consent screen**, tipo External, agregar el propio mail como
   "Test user" (no hace falta publicarla ni verificarla para uso personal).
4. **APIs & Services → Credentials → Create Credentials → OAuth client ID**, tipo *Web
   application*. En "Authorized JavaScript origins" agregar la URL del sitio (sin barra al
   final), ej. `https://martinpas95.github.io`.
5. Copiar el Client ID (`...apps.googleusercontent.com`).
6. Pegarlo en la app: **Ajustes → Client ID de Google → Guardar → Conectar con Google**.

**Dónde vive el Client ID configurado:** `localStorage`, clave `tm6m_settings_v1`, campo
`googleClientId`. No está hardcodeado en ningún archivo del código.

**Estado de configuración actual (Sanatorio Finochietto / tm6m):** ya configurado y
funcionando por el usuario, con una cuenta de Google separada de su Gmail personal (para no
exponer su casilla personal al paciente — el nombre para mostrar del remitente también es
configurable aparte, `remitenteNombre` en settings, independiente de la dirección real de la
cuenta conectada). El Client ID exacto no se reproduce acá — si hace falta, está guardado en
Ajustes dentro de la app, o hay que pedírselo al usuario / volver a generarlo siguiendo los
pasos de arriba.

**Limitaciones conocidas:**
- El token de acceso dura ~1 hora, sin refresh automático (el flujo implícito de OAuth no
  da refresh tokens) — hay que reconectar a mano desde Ajustes cuando expira. No se
  considera un bug, es una limitación aceptada de no tener backend.
- Requiere que la Google Drive API esté habilitada en el proyecto de Cloud — si no lo está,
  el envío de mail funciona igual pero el backup a Drive falla con un error específico (que
  la app ya sabe mostrar por separado, con un link tocable a la pantalla de habilitación).

## jsPDF (generación de PDF)

**Archivo:** `js/pdf.js`
**Fuente:** CDN, `https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js`
(cargado con `defer` en `index.html`).
**Sin cuenta, sin auth, sin configuración.** Se usa la API core de jsPDF (texto, formas,
imágenes) dibujando el informe a mano campo por campo — no usa `html2canvas` ni ningún
plugin adicional, para no sumar otra dependencia.

## GitHub Pages (hosting)

No es una "integración" en el sentido de API, pero es la única infraestructura externa de
despliegue:
- Repo: `martinpas95/tm6m` (proyecto hermano `apphospital` tiene su propio repo separado,
  no documentado acá).
- URL en vivo: `https://martinpas95.github.io/tm6m/`.
- Deploy: subida manual de archivos por la interfaz web de GitHub (sin git, sin terminal).
- Cabeceras relevantes: GitHub Pages sirve todo con `Cache-Control: max-age=600` — ver
  `ARCHITECTURE.md` y `KNOWN_ISSUES.md` sobre el sistema de cache-busting que esto obliga a
  tener.

## Variables de entorno

**No existen.** No hay `.env`, no hay proceso de build que inyecte variables — toda la
configuración vive en `localStorage` (settings) o directamente en el código (nada
sensible está hardcodeado en el código fuente).
