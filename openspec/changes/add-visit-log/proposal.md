# Change: registro de visitas y nueva introducción a la entrevista

## Why
El 2026-12-08, además de ENT-002 (≈12 min), hubo dos negativas: en un hospedaje dijeron que el dueño
no estaba y en otro no quisieron dar información. Ninguna quedó registrada: la app solo guarda
entrevistas aceptadas, así que se pierde a quién volver a visitar, cuándo, y cuántos rechazan y por qué.

La introducción actual («Estamos haciendo un estudio… es de uso interno y no vendemos nada») no dice
quién pregunta ni qué gana el dueño, y se dirige al dueño aunque quien abre es casi siempre el
recepcionista o un familiar. En campo se presentó como "ingeniero de sistemas que desarrolla una
herramienta y tiene una encuesta": "encuesta" suena a trámite y "herramienta" sin más, a venta.

## What Changes
- **Visitas (nuevo registro):** desde el establecimiento, "Registrar visita" con resultado (el dueño
  no estaba / volver otro día / no quiere participar), motivo del rechazo, cuándo volver y nota.
  - No quiere participar → el establecimiento pasa a "No participa"; si no, "Identificado" pasa a
    "Visitado".
  - Inicio: lista "Por visitar" con las vueltas pendientes, la más próxima primero.
  - Resultados: aceptación (con entrevista / pendientes / no participan) y motivos de rechazo.
  - Respaldo JSON (`schemaVersion` 2) y CSV `visitas`.
- **Introducción:** tres guiones en "Nueva entrevista": para quien recibe (pedir la hora del dueño),
  para el dueño (quién es, para qué, 15 min, acceso a la prueba gratis) y consentimiento corto.
  "No acepta" ofrece registrar la visita.

## Impact
- Nueva tabla `visits` (Dexie v3), nuevo modelo `Visit`.
- `backupService`, `csvService`, `Home`, `EstablishmentDetail`, `Results`, `InterviewNew`, `Backup`.
- Respaldos v1 se siguen importando (sin visitas). Una app anterior rechaza los respaldos v2 en vez de
  perder las visitas en silencio.
