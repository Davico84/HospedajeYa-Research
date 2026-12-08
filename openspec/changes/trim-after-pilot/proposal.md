# Change: recorte de la ficha y de las entrevistas tras la primera entrevista real

> Estado: **en revisión, sección por sección**. Cada sección se decide en `design.md` antes de tocar
> código. Al terminar la revisión se implementa como catálogo **v4** (ficha A, B y C).

## Why
La primera entrevista real (ENT-001, EST-003, 2026-12-08, Instrumento B) duró unos 26 min y mostró que
sobran preguntas que no cambian el MVP:
- 3 respuestas "No sabe" en detalles operativos (b2.4, b2.11, b5.11).
- Preguntas que se pisan: b2.9 respondida con "No anotan hasta que llegue", que ya es b2.10 = llegada.
- Matriz b7.1 lenta y contradictoria con b7.2/b7.3 (4 de 5 filas "No le interesa").
- Faltan los datos clave: b9.9 (precio justo) y b9.6 (qué haría que valga pagarlo) quedaron vacías;
  b9.1 = "Ninguno" con interés 5, así que b9.2 y b9.3 no aparecieron.

La ficha del establecimiento (Instrumento A) se llena por reconocimiento, antes de conversar con el
dueño, pero pide datos que no se pueden ver desde fuera (habitaciones, tipos, trabajadores,
herramientas) o que la entrevista ya pregunta (canales de reserva, herramientas). Los meses de mayor
demanda no aportan: en La Florida–Ático la demanda es el verano y fuera de él no hay.

## What Changes
- **Ficha A:** solo datos observables desde fuera o en internet. Cochera pasa a Sí / No / No se pudo
  saber, sin espacios. Se quitan las preguntas no observables o repetidas (ver `design.md`).
- **Instrumento B y C:** recorte por bloque, conservando lo que mide los dolores del MVP (doble reserva,
  disponibilidad, reservas perdidas, adelantos y saldos, caja) y la validación comercial.
- **Validación comercial:** el precio justo (b9.9) pasa a obligatorio cuando aparece; la lista de
  problemas (b9.1) se marca durante la conversación, no al cierre.
- Catálogo **v4**; las entrevistas guardan su `catalogVersion`, así que las de v3 se siguen leyendo.

## Compatibilidad de datos
- Los campos quitados de la ficha quedan **opcionales en el modelo** y la restauración JSON los sigue
  aceptando; la app deja de pedirlos y de mostrarlos en Resultados y en el CSV.
- Cochera: los valores antiguos `incluida` y `cobro` se leen como `si`.
- Las respuestas de preguntas quitadas en B/C se conservan en las entrevistas ya hechas.

## Fuera de alcance
- Otras localidades (Caravelí, Chala, Camaná): no se agrega un campo de localidad hasta que el estudio
  salga de La Florida–Ático. La ubicación en texto libre basta por ahora.

## Impact
- Código: `types/models.ts`, `utils/establishmentForm.ts`, `pages/EstablishmentForm.tsx`,
  `pages/EstablishmentDetail.tsx`, `pages/Establishments.tsx`, `pages/InterviewForm.tsx` (resumen de la
  ficha), `pages/Results.tsx`, `services/csvService.ts`, `services/backupService.ts`,
  `catalog/instrumentB.ts`, `catalog/instrumentC.ts`.
- Documentos: `catalog.md` de `add-research-mvp` pasa a v4.
