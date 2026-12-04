# Design: HospedaYa Research

## 1. Inconsistencias y ambigüedades del brief (con propuesta)

| # | Hallazgo | Propuesta |
|---|----------|-----------|
| 1 | Nombre: repo `HospedajeYa-Research`, brief "HospedaYa". | Usar **HospedaYa Research** en la app; el repo puede quedar así. *Confirmar.* |
| 2 | El Instrumento A tiene los mismos campos que el modelo `Establecimiento`. | La ficha A **es** el registro del establecimiento (uno por establecimiento, editable), no una entrevista. Así se puede llenar sin entrevistar a nadie. |
| 3 | El Instrumento D tiene modelo propio (`Observación`). | D es una entidad aparte. Al crear una entrevista solo se elige entre **B** y **C**. |
| 4 | B repite preguntas de A (habitaciones, trabajadores, meses de demanda). | B **no las vuelve a preguntar**: muestra los datos de la ficha con un enlace para corregirla. |
| 5 | B8.4–6 (software usado) repite lo que surge en B2 si registran reservas con software. | Se pregunta una sola vez; la regla condicional evita la repetición. |
| 6 | `status` del establecimiento sin valores definidos. | `identificado`, `visitado`, `no_participa`, `cerrado`. "Con entrevista" se calcula, no se marca. |
| 7 | "Entrevistas pendientes" es ambiguo. | Se muestran dos cifras: entrevistas en **borrador** y establecimientos **visitados sin entrevista completa**. |
| 8 | Resultados pide "problemas más frecuentes" e "interés en utilizar software", pero ninguna pregunta los mide de forma cerrada. | B9 agrega: problemas presentes (el investigador marca lo que el entrevistado mencionó, **sin leer la lista**), el problema que eliminaría (elegido entre esos) y una escala de interés 1–5, todo **después** de conocer las necesidades. |
| 9 | Se piden "escalas de valoración", pero el brief no trae ninguna. | Escala de frecuencia común (Nunca … Cada semana) para problemas y escala 1–5 de interés. |
| 10 | Casi todas las preguntas son abiertas: 60–90 min por entrevista, sin estadística posible. | Opciones cerradas + "Otro" + nota opcional; texto libre solo donde aporta análisis cualitativo (B9.5, C10–12, notas). Meta: **B ≈ 25–35 min, C ≈ 10 min**. |
| 11 | Algunas preguntas inducen la respuesta, por ejemplo B4.9 ("¿cómo identifican habitaciones alquiladas por debajo del precio?") supone que pasa. | Redactar en neutral y preguntar primero la frecuencia: "¿Le ha pasado que…?". |
| 12 | El modelo `Observación` no tiene evidencia ni comentarios, aunque D los pide. | Agregar `evidence`, `comments`, `createdAt`, `updatedAt`. Evidencia solo en texto (sin fotos: podrían captar datos de huéspedes). |
| 13 | Consentimiento sin definir. | Paso obligatorio al iniciar B o C: "Acepta" / "Acepta de forma anónima" / "No acepta" (no se crea la entrevista). Nunca se guarda el nombre del entrevistado: solo rol y código (ENT-001). |
| 14 | "Ubicación" sin formato. | Texto (dirección o referencia) + GPS opcional sin internet, reutilizado de CebicheOS. *Confirmar.* |
| 15 | No se dice qué pasa con las respuestas de preguntas que dejan de mostrarse. | En borrador se conservan (por si cambian de opinión). Al **completar** se borran las respuestas ocultas, para no exportar datos incoherentes. |
| 16 | Eliminar un establecimiento que tiene entrevistas u observaciones. | Diálogo que indica cuántos registros se borrarán junto con él; requiere confirmación. |
| 17 | "B9 al final" es una regla del método. | El formulario muestra B9 siempre como último bloque y no salta a él desde el inicio. |
| 18 | Varios investigadores o varios celulares. | Cada uno trabaja en su equipo; los respaldos JSON se juntan por UUID sin duplicar (igual que en CebicheOS). |

## 2. Navegación

Barra inferior de 5 ítems (máximo recomendado), con ícono y texto:

1. **Inicio**: avance de la investigación, accesos rápidos (Nuevo establecimiento, Continuar borrador).
2. **Establecimientos**: lista con búsqueda (nombre/código) y filtros (tipo, estado, con o sin entrevista).
   - **Detalle del establecimiento**: ficha A y **historial** cronológico (entrevistas y observaciones),
     con botones **Nueva entrevista** y **Nueva observación**.
3. **Entrevistas**: todas, con filtros (instrumento, perfil, estado). Borradores primero.
4. **Resultados**: estadísticas por bloque y respuestas abiertas por pregunta.
5. **Respaldo**: exportar CSV/JSON, restaurar, estado del almacenamiento.

Flujo de una entrevista nueva (desde el establecimiento o desde Entrevistas):
`Establecimiento → Perfil del entrevistado → Instrumento sugerido (Propietario/Administrador → B;
Recepcionista → C; Otro → elegir) → Consentimiento → Bloques con pestañas de íconos → Completar`.

Observaciones: formulario corto de una pantalla, abierto desde el detalle del establecimiento.

Visibles siempre: estado de conexión, indicador "Guardado en este dispositivo", aviso de
almacenamiento local en Inicio y Respaldo.

## 3. Modelo de datos

```ts
type Id = string; // UUID v4

interface Establishment {
  id: Id; code: string;            // EST-001, autogenerado, editable
  name: string; location: string; geo?: GeoPoint;
  type: 'hotel' | 'hostal' | 'hospedaje' | 'otro'; typeOther?: string;
  roomCount?: number; roomTypes: string[]; roomTypesOther?: string;
  staffCount?: number;
  permanentReception?: 'si_24h' | 'solo_dia' | 'no' | 'no_sabe';
  toolsUsed: string[]; toolsOther?: string;
  peakMonths: number[];            // 1..12
  seasonNote?: string;
  status: 'identificado' | 'visitado' | 'no_participa' | 'cerrado';
  observations: string;
  createdAt: string; updatedAt: string;   // ISO
}

type AnswerValue = string | string[] | number | boolean | Record<string, string> | null;

interface Interview {
  id: Id; code: string;            // ENT-001
  establishmentId: Id;
  respondentRole: 'propietario' | 'administrador' | 'recepcionista' | 'otro'; respondentRoleOther?: string;
  instrument: 'B' | 'C';
  consent: 'si' | 'anonimo';
  catalogVersion: number;          // versión del catálogo con que se respondió
  answers: Record<string, AnswerValue>;   // clave = id de pregunta (b2.1, c10…)
  notes: Record<string, string>;          // nota opcional por pregunta
  status: 'borrador' | 'completa';
  startedAt: string; completedAt?: string; updatedAt: string;
}

interface Observation {
  id: Id; establishmentId: Id;
  category: 'reservas' | 'habitaciones' | 'tarifas' | 'pagos' | 'recepcion' | 'limpieza' | 'reportes' | 'tecnologia' | 'otros';
  categoryOther?: string;
  description: string; evidence?: string; comments?: string;
  observedAt: string; createdAt: string; updatedAt: string;
}
```

Dexie (`hospedaya_research`):
`establishments: 'id, code, name, status, updatedAt'`,
`interviews: 'id, establishmentId, instrument, status, updatedAt'`,
`observations: 'id, establishmentId, category, observedAt'`,
`drafts: 'key'` (formularios de establecimiento y observación sin guardar).

- Las entrevistas se guardan **directamente** como `borrador` en `interviews` desde la primera
  respuesta (debounce de 500 ms y guardado al ocultar la página): sobreviven a cerrar o recargar y se
  pueden continuar desde la lista.
- Integridad: toda entrevista u observación apunta a un establecimiento existente; la importación
  rechaza los registros huérfanos.

## 4. Arquitectura

Stack igual a CebicheOS Research (ya probado en campo): React 19, TypeScript strict, Vite, Tailwind 4,
Dexie + dexie-react-hooks, vite-plugin-pwa, lucide-react, enrutado por hash, GitHub Pages.
No se agregan dependencias.

```
src/
  catalog/          catálogo declarativo de preguntas (fuente única de la encuesta)
    types.ts        Question (id, tipo, opciones, obligatoria, showIf, ayuda), Block, Instrument
    options.ts      listas reutilizables (frecuencia, canales, medios de pago…)
    instrumentB.ts  instrumentC.ts
    rules.ts        evaluación de showIf, preguntas visibles, progreso, limpieza de ocultas
  components/       QuestionRenderer (un componente por tipo), BlockTabs, campos, diálogo, toast
  db/               database.ts, repositorios por entidad (única puerta a IndexedDB)
  services/         export (CSV/JSON), import (validación contra el catálogo), storage
  pages/            Inicio, Establecimientos, Detalle, FichaForm, Entrevistas, InterviewForm,
                    ObservationForm, Resultados, Respaldo
```

Decisión clave: **el formulario se genera a partir del catálogo**. El formulario, la validación, el
progreso, las reglas condicionales, las columnas del CSV y las estadísticas leen la misma definición.
Cambiar una pregunta tras la prueba piloto es editar un archivo, no cinco.

Tipos de pregunta: `single`, `multi` (con opción exclusiva tipo "Ninguno"), `text`, `longtext`,
`number`, `scale` (1–5), `frequency`, `yesno`, `months`, `matrix` (filas con la misma escala) y
`info` (dato de la ficha, solo lectura). Cada pregunta tiene "Otro (especificar)" y nota opcional
cuando corresponde.

## 5. Exportación
- `establecimientos.csv`, `entrevistas-B.csv`, `entrevistas-C.csv`, `observaciones.csv`: una fila por
  registro y una columna por pregunta, en el orden del catálogo. Selección múltiple con " | ";
  matriz: una columna por fila.
- `respuestas-abiertas.csv` en formato largo (código, instrumento, pregunta, respuesta) para el
  análisis cualitativo.
- Opción **"Usar códigos en lugar de nombres"** (EST-001) para informes.
- Mismo formato probado: UTF-8 con BOM, separador `;` o `,`, protección contra fórmulas.
- JSON completo (`schemaVersion`, `catalogVersion`, tres tablas) y restauración validada: sin
  duplicados (UUID, gana el `updatedAt` más reciente), registros inválidos listados, confirmación.
