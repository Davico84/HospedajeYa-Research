/** Modelo de datos de HospedaYa Research (ver openspec/changes/add-research-mvp/design.md §3). */

/** 2: el respaldo incluye las visitas (2026-12-08). */
export const SCHEMA_VERSION = 2;

/** Ubicación capturada con el GPS del dispositivo (funciona sin datos móviles). */
export interface GeoPoint {
  latitude: number;
  longitude: number;
  /** Precisión en metros. */
  accuracy: number;
  capturedAt: string;
}

export type EstablishmentType = 'hotel' | 'hostal' | 'hospedaje' | 'otro';
export type EstablishmentStatus = 'identificado' | 'visitado' | 'no_participa' | 'cerrado';
export type ReceptionMode = 'si_24h' | 'solo_dia' | 'no' | 'no_sabe';
export type ParkingMode = 'si' | 'no' | 'no_sabe';
/** Valores de cochera anteriores a la ficha v4 (se leen como `si`). */
export type LegacyParkingMode = 'incluida' | 'cobro';
export type WebsiteMode = 'si' | 'no' | 'no_sabe';

/** Ficha de reconocimiento (Instrumento A): es el propio registro del establecimiento. */
export interface Establishment {
  id: string;
  /** Código para informes, p. ej. EST-001. */
  code: string;
  name: string;
  location: string;
  geo?: GeoPoint;
  type?: EstablishmentType;
  typeOther?: string;
  /** ¿Tiene sitio web propio? Se puede revisar en internet antes de la visita. */
  website?: WebsiteMode;
  parking?: ParkingMode;
  status: EstablishmentStatus;
  observations: string;
  createdAt: string;
  updatedAt: string;
  // Campos de la ficha anterior a v4 (2026-12-08): ya no se piden ni se muestran, pero se
  // conservan en la base y en el respaldo para no perder lo registrado. El número de habitaciones
  // se ofrece como respuesta de b1.0 al entrevistar.
  roomCount?: number;
  roomTypes?: string[];
  roomTypesOther?: string;
  staffCount?: number;
  permanentReception?: ReceptionMode;
  bookingChannels?: string[];
  parkingSpots?: number;
  toolsUsed?: string[];
  toolsOther?: string;
  peakMonths?: number[];
  seasonNote?: string;
}

export type RespondentRole = 'propietario' | 'administrador' | 'recepcionista' | 'otro';
export type InstrumentId = 'B' | 'C';
export type Consent = 'si' | 'anonimo';
export type InterviewStatus = 'borrador' | 'completa';

export type AnswerValue = string | string[] | number | boolean | Record<string, string> | null;

export interface Interview {
  id: string;
  /** Código para informes, p. ej. ENT-001. Nunca se guarda el nombre del entrevistado. */
  code: string;
  establishmentId: string;
  respondentRole: RespondentRole;
  respondentRoleOther?: string;
  instrument: InstrumentId;
  consent: Consent;
  /** Versión del catálogo de preguntas con que se respondió. */
  catalogVersion: number;
  /** Clave = id de pregunta del catálogo (b2.1, c10…). */
  answers: Record<string, AnswerValue>;
  /** Nota opcional por pregunta. */
  notes: Record<string, string>;
  status: InterviewStatus;
  startedAt: string;
  completedAt?: string;
  updatedAt: string;
}

export type ObservationCategory =
  | 'reservas'
  | 'habitaciones'
  | 'tarifas'
  | 'pagos'
  | 'recepcion'
  | 'limpieza'
  | 'reportes'
  | 'tecnologia'
  | 'otros';

/** Observación de campo (Instrumento D). Solo texto: sin fotos ni datos de huéspedes. */
export interface Observation {
  id: string;
  establishmentId: string;
  category: ObservationCategory;
  categoryOther?: string;
  description: string;
  evidence?: string;
  comments?: string;
  observedAt: string;
  createdAt: string;
  updatedAt: string;
}

export type VisitOutcome = 'no_estaba' | 'volver' | 'no_participa';
export type RefusalReason = 'no_da_info' | 'sin_tiempo' | 'desconfia' | 'tiene_sistema' | 'otro';

/** Visita sin entrevista: el dueño no estaba, pidió volver o no quiso participar. */
export interface Visit {
  id: string;
  establishmentId: string;
  visitedAt: string;
  outcome: VisitOutcome;
  /** Solo cuando no quiere participar. */
  reason?: RefusalReason;
  reasonOther?: string;
  /** Cuándo volver; no aplica si no quiere participar. */
  returnAt?: string;
  /** Sin nombres ni datos de huéspedes. */
  note?: string;
  createdAt: string;
  updatedAt: string;
}

/** Formulario sin guardar (ficha de establecimiento u observación), por clave. */
export interface FormDraft {
  key: string;
  values: unknown;
  updatedAt: string;
}

export interface BackupFile {
  app: 'hospedaya-research';
  schemaVersion: number;
  exportedAt: string;
  establishments: Establishment[];
  interviews: Interview[];
  observations: Observation[];
  visits: Visit[];
}
