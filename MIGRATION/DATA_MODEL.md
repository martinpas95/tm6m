# DATA_MODEL.md

Toda la persistencia es **localStorage del navegador**, sin backend, sin IndexedDB. Definida
en `js/storage.js`.

## Claves de localStorage

| Clave | Contenido |
|---|---|
| `tm6m_tests_v1` | Array JSON con todos los tests guardados (historial completo) |
| `tm6m_settings_v1` | Objeto JSON único con la configuración |

El sufijo `_v1` en el nombre de la clave nunca se bumpeó — no hay un mecanismo real de
versionado/migración de esquema. Si se necesita cambiar el esquema de forma incompatible en
el futuro, habría que decidir una estrategia de migración explícita (no existe hoy).

## Settings — `DEFAULT_SETTINGS` en `js/storage.js`

```js
{
  medico: 'Dr. Martín Pascansky',
  matricula: 'M.N 176.629',
  especialidad: 'Neumonólogo Universitario',
  tecnicoDefault: 'Dr. Pascansky Martin',
  metrosPorVuelta: 15,
  googleClientId: '',              // el usuario lo pega a mano en Ajustes, no es secreto
  remitenteNombre: 'Test de Caminata - Sanatorio Finochietto'
}
```

`loadSettings()` hace `Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw))` — si se agrega
un campo nuevo a `DEFAULT_SETTINGS`, los usuarios que ya tenían settings guardados lo reciben
automáticamente con el valor default (esto SÍ funciona bien, a diferencia de los tests).

## Test — `TM6M.model.newTest(settings)` en `js/storage.js`

```js
{
  id: 'tm6m_<timestamp36>_<random6>',   // TM6M.storage.newId()
  createdAt: ISOString,
  fecha: 'YYYY-MM-DD',                  // hoy por defecto, editable
  paciente: string,
  edad: number|null,
  sexo: 'F'|'M',
  peso: number|null,
  talla: number|null,
  diagnostico: string,
  tecnico: string,                      // precargado desde settings.tecnicoDefault
  taInicial: string,                    // formato libre tipo "120/80"
  taFinal: string,
  metrosPorVuelta: number,              // snapshot de settings.metrosPorVuelta al crear el test
  filas: [                              // índice 0 = Basal, 1..6 = minutos
    {
      minuto: 'Basal' | 1..6,
      spo2: number|null,
      fc: number|null,
      metros: number|null,              // 0 para Basal, null en el resto hasta cargar
      borgDisnea: number|null,          // 0-10
      borgMmii: number|null,            // 0-10
      completado: boolean
    }
  ],
  vueltas: [number],                    // segundos transcurridos de cada toque REAL de
                                         // "Vuelta" (no incluye la vuelta inicial automática,
                                         // esa es solo un +metrosPorVuelta implícito)
  paradas: [
    { inicioSec: number, finSec: number|null, spo2: number|null, fc: number|null,
      borgDisnea: number|null, borgMmii: number|null }
  ],
  terminoAnticipado: null | { sec: number, spo2, fc, borgDisnea, borgMmii },
  startedAt: ISOString|null,            // instante real en que arrancó la caminata
  walkDone: boolean,                    // false mientras la caminata está en curso (permite
                                         // retomarla en vivo si se interrumpe sin querer);
                                         // true apenas termina y arranca la recuperación.
                                         // Ver DECISIONS.md — "Retomar la caminata en vivo".
  recuperacion: {
    fcAlMinuto: number|null,
    recuperaFcEnMin: number|null,
    recuperaSatEnMin: number|null
  },
  oxigeno: { suplementario: boolean, detalle: string },
  notas: {
    hipertensivos: boolean,
    dificultadSensado: boolean,
    dificultadSensadoDetalle: string,
    libre: string
  },
  pacienteEmail: string,
  finalizado: boolean                   // true recién cuando se guarda/envía el informe;
                                         // false mientras está en curso o solo autoguardado
}
```

## IDs

`TM6M.storage.newId()` → `'tm6m_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,8)`.
No hay colisiones prácticas esperables (un solo usuario, un test a la vez).

## Relaciones

No hay relaciones entre entidades — cada test es un documento autocontenido, no hay tabla de
pacientes separada (el nombre del paciente es solo un campo de texto libre dentro de cada
test; buscar "por paciente" en Home es un filtro de texto sobre `paciente`, no un join).

## Valores por defecto

Ver `DEFAULT_SETTINGS` arriba para settings. Para un test nuevo, todos los campos numéricos
arrancan en `null` (no en `0`) excepto `filas[0].metros` (Basal, siempre `0`) — la
distinción entre `null` ("no cargado") y `0` ("cargado, vale cero") es importante en todo el
código de cálculo (`TM6M.calc.isNum`).

## Migraciones

**No existen.** Si se agrega un campo nuevo al modelo de test (como pasó históricamente con
`terminoAnticipado`, `notas.dificultadSensado`, etc.), los tests guardados ANTES de ese
cambio no lo tienen. El código que lee esos campos nuevos generalmente usa
optional-chaining-style checks (`t.notas && t.notas.dificultadSensado`, o simplemente
confía en que el campo puede ser `undefined` y lo trata como falsy) pero no hay una pasada
de migración real al cargar tests viejos. **Si agregás un campo nuevo, revisar que todo el
código que lo lee tolere que sea `undefined` en tests viejos.**

## Versionado

El único "versionado" real del lado de los datos es el sufijo `_v1` de las claves de
localStorage (nunca bumpeado). El versionado que SÍ se usa activamente es el de la app en
sí (`TM6M.APP_VERSION` en `js/storage.js`, y `CACHE_NAME` en `sw.js`) — eso es sobre el
código desplegado, no sobre el esquema de datos. Ver `ARCHITECTURE.md` sobre el sistema de
cache-busting.

## Importación / exportación

`TM6M.storage.exportAll()` → `{ exportedAt, settings, tests }` como JSON descargable.
`TM6M.storage.importAll(jsonText)` → reemplaza settings (con merge sobre `DEFAULT_SETTINGS`)
y tests (reemplazo completo del array, sin merge) — **destructivo**, por eso en la UI
(`js/settings.js`) se pide confirmación explícita antes de importar.

## Sincronización

No hay sincronización entre dispositivos. Los datos viven solo en el `localStorage` del
navegador de un celular específico. El backup JSON manual (exportar/importar) es la única
forma de mover datos entre dispositivos o de recuperarlos si se borran los datos del
navegador.

## Credenciales / configuración sensible

`settings.googleClientId` vive en `localStorage`, cargado a mano por el usuario en Ajustes.
**No es un secreto real** — un OAuth Client ID de tipo "Web application" es público por
diseño (no requiere protegerse, a diferencia de un Client *Secret*, que este flujo ni
siquiera usa porque es OAuth implícito 100% client-side). Aun así, este documento no
reproduce el valor actual configurado — ver `INTEGRATIONS.md` para cómo configurarlo de
nuevo si hiciera falta.
