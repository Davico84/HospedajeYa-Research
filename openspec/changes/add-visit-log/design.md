# Diseño: registro de visitas y nueva introducción

## Modelo
```ts
type VisitOutcome = 'no_estaba' | 'volver' | 'no_participa';
type RefusalReason = 'no_da_info' | 'sin_tiempo' | 'desconfia' | 'tiene_sistema' | 'otro';
interface Visit {
  id: string; establishmentId: string;
  visitedAt: string;          // ISO
  outcome: VisitOutcome;
  reason?: RefusalReason;     // solo con no_participa
  reasonOther?: string;
  returnAt?: string;          // ISO; no aplica con no_participa
  note?: string;              // sin nombres ni datos de huéspedes
  createdAt: string; updatedAt: string;
}
```
- La visita con entrevista no se registra como visita: la entrevista ya es el registro. Por eso el
  formulario solo tiene los tres resultados sin entrevista.
- Dexie v3 agrega `visits: 'id, establishmentId, visitedAt'`.

## Estado del establecimiento
- Guardar una visita `no_participa` → estado `no_participa`.
- Otra visita con estado `identificado` → `visitado` (igual que al observar o entrevistar).
- Borrar o editar una visita no revierte el estado: se corrige a mano en la ficha.

## "Por visitar"
Un establecimiento está pendiente si su visita más reciente es `no_estaba` o `volver`, no hay
entrevistas iniciadas después de esa visita, y el estado no es `no_participa` ni `cerrado`.
Se ordena por `returnAt` (sin fecha al final). Las vencidas se marcan.

## Resultados
- Contactados = establecimientos con alguna visita o entrevista.
- Aceptaron = con entrevista completa · Pendientes = contactados sin entrevista completa que no
  rechazaron · No participan = última visita `no_participa`.
- Motivos de rechazo: conteo por motivo de las visitas `no_participa`.

## Respaldo y CSV
- `SCHEMA_VERSION` = 2: el archivo trae `visits`. Se importan los v1 (sin visitas). Una app con v1
  rechaza el v2 ("actualiza la app") en vez de ignorar las visitas.
- Las visitas siguen las reglas de integridad de las observaciones (establecimiento existente, UUID).
- CSV `visitas`: código, establecimiento (si no es solo códigos), fecha, resultado, motivo, volver,
  nota. El ZIP pasa a 6 archivos.

## Guiones (Nueva entrevista)
1. **A quien recibe** (plegable): «Buenas, soy [nombre], de aquí de La Florida. Estoy conversando
   con los dueños de hospedajes de la zona para entender cómo manejan sus reservas. ¿A qué hora suelo
   encontrar al dueño o dueña? Vuelvo cuando le convenga.»
2. **Al dueño:** «Soy [nombre], de aquí de La Florida. Soy ingeniero de sistemas y estoy desarrollando
   una herramienta para administrar hospedajes. Antes de terminarla quiero aprender de quienes ya
   trabajan en esto, porque usted conoce el negocio mejor que yo. ¿Me regala unos 15 minutos para
   preguntarle cómo maneja sus reservas y pagos? Hoy no le vendo nada, y si le interesa, puede formar
   parte de la prueba gratis cuando esté lista.»
   Si no puede: «No se preocupe, ¿a qué hora le queda mejor? Paso mañana.»
3. **Consentimiento:** «No anoto su nombre ni datos de sus huéspedes. Si alguna pregunta no quiere
   responderla, la saltamos. ¿Empezamos?»
- Se evita la palabra "encuesta" y "estudio": se pide consejo, con tiempo y beneficio concretos.
- "No acepta" muestra un acceso a "Registrar visita" del establecimiento elegido.
