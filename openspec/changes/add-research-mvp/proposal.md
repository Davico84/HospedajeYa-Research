# Change: HospedaYa Research, herramienta de estudio de mercado hotelero

> Estado: **propuesta para aprobación**. No hay código. Al aprobarse se agregan `specs/` y se
> implementa por incrementos (ver `tasks.md`).

## Why
Antes de construir HospedaYa (PMS para hoteles y hospedajes independientes de La Florida–Ático) hay
que conocer con evidencia cómo trabajan, qué problemas tienen y cuáles justifican el MVP comercial.
Las entrevistas son presenciales, desde un celular, con internet poco confiable.

## What Changes
- PWA offline, mobile-first, datos solo en el dispositivo (IndexedDB). Sin backend ni cuentas.
- **Establecimientos**: la ficha de reconocimiento (Instrumento A) es el propio registro del
  establecimiento, con estado de investigación e historial.
- **Entrevistas** asociadas a un establecimiento: Instrumento B (propietario/administrador) e
  Instrumento C (recepcionista/operario), con consentimiento, borrador automático, progreso,
  preguntas condicionales, edición y estado borrador/completa.
- **Observaciones de campo** (Instrumento D) vinculadas al establecimiento.
- **Dashboard** del avance y **Resultados** descriptivos, con consulta de respuestas abiertas.
- **Exportación** CSV por entidad e instrumento, respuestas abiertas en formato largo, respaldo y
  restauración JSON, opción de usar códigos en lugar de nombres.
- Despliegue en GitHub Pages (HTTPS, necesario para instalar la PWA y trabajar offline).

## Fuera de alcance (según brief)
Backend, autenticación, multiusuario, sincronización en la nube, fotos o archivos adjuntos, datos de
huéspedes, datos bancarios.

## Impact
- Repositorio nuevo. Reutiliza la base técnica probada de CebicheOS Research (PWA offline, Dexie,
  autoguardado, CSV/JSON, despliegue) con un modelo de datos y un motor de preguntas propios.
- Documentos: `design.md` (análisis, navegación, modelo, arquitectura), `catalog.md` (preguntas y
  reglas condicionales), `tasks.md` (incrementos).
