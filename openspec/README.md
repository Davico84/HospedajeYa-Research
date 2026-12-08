# OpenSpec

Entregables del proyecto en formato [OpenSpec](https://github.com/Fission-AI/OpenSpec).

- `project.md`: contexto, stack y convenciones.
- `changes/<id>/`: cambio en curso (`proposal.md`, `design.md`, `tasks.md`, `specs/`).
- `specs/`: verdad actual; se llena al archivar un cambio terminado.

Cambios activos:
- `add-research-mvp`: propuesta aprobada (2026-12-04). Incrementos 0–6 implementados (base, establecimientos,
  respaldo JSON, motor de entrevistas, Instrumentos B y C, observaciones D, inicio y resultados, exportación CSV); prueba piloto hecha (3.2); pendiente 0.5 (instalación offline en celular desde Pages). Incluye `catalog.md` con todas las
  preguntas y reglas condicionales.
- `trim-after-pilot`: recorte de la ficha y de las entrevistas tras la primera entrevista real
  (catálogo v4, 2026-12-08). Implementado; ENT-002 duró ≈12 min (meta ≤ 15).
- `add-visit-log`: registro de visitas sin entrevista (no estaba, volver, no participa) y nueva
  introducción a la entrevista (2026-12-08).
