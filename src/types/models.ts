/** Modelo de datos de HospedaYa Research (ver openspec/changes/add-research-mvp/design.md §3). */

export const SCHEMA_VERSION = 1;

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
export type ParkingMode = 'no' | 'incluida' | 'cobro' | 'no_sabe';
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
  roomCount?: number;
  roomTypes: string[];
  roomTypesOther?: string;
  staffCount?: number;
  permanentReception?: ReceptionMode;
  /** Canales por los que aceptan reservas (llamada, WhatsApp…). */
  bookingChannels: string[];
  /** ¿Tiene sitio web propio? Se puede revisar en internet antes de la visita. */
  website?: WebsiteMode;
  parking?: ParkingMode;
  parkingSpots?: number;
  toolsUsed: string[];
  toolsOther?: string;
  /** Meses de mayor demanda, 1..12. */
  peakMonths: number[];
  seasonNote?: string;
  status: EstablishmentStatus;
  observations: string;
  createdAt: string;
  updatedAt: string;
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
}
