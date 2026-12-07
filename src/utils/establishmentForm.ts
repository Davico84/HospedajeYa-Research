import type { Establishment, EstablishmentStatus, EstablishmentType, GeoPoint, ParkingMode, ReceptionMode, WebsiteMode } from '../types/models';

/** Valores del formulario: los números se editan como texto para permitir campos vacíos. */
export interface EstablishmentFormValues {
  code: string;
  name: string;
  location: string;
  geo?: GeoPoint;
  type: EstablishmentType | '';
  typeOther: string;
  roomCount: string;
  roomTypes: string[];
  roomTypesOther: string;
  staffCount: string;
  permanentReception: ReceptionMode | '';
  bookingChannels: string[];
  website: WebsiteMode | '';
  parking: ParkingMode | '';
  parkingSpots: string;
  toolsUsed: string[];
  toolsOther: string;
  peakMonths: number[];
  seasonNote: string;
  status: EstablishmentStatus;
  observations: string;
}

export type FormErrors = Partial<Record<keyof EstablishmentFormValues, string>>;

export const emptyEstablishmentForm = (code: string): EstablishmentFormValues => ({
  code,
  name: '',
  location: '',
  type: '',
  typeOther: '',
  roomCount: '',
  roomTypes: [],
  roomTypesOther: '',
  staffCount: '',
  permanentReception: '',
  bookingChannels: [],
  website: '',
  parking: '',
  parkingSpots: '',
  toolsUsed: [],
  toolsOther: '',
  peakMonths: [],
  seasonNote: '',
  status: 'identificado',
  observations: '',
});

export function establishmentToForm(e: Establishment): EstablishmentFormValues {
  return {
    code: e.code,
    name: e.name,
    location: e.location,
    geo: e.geo,
    type: e.type ?? '',
    typeOther: e.typeOther ?? '',
    roomCount: e.roomCount?.toString() ?? '',
    roomTypes: e.roomTypes,
    roomTypesOther: e.roomTypesOther ?? '',
    staffCount: e.staffCount?.toString() ?? '',
    permanentReception: e.permanentReception ?? '',
    bookingChannels: e.bookingChannels ?? [],
    website: e.website ?? '',
    parking: e.parking ?? '',
    parkingSpots: e.parkingSpots?.toString() ?? '',
    toolsUsed: e.toolsUsed,
    toolsOther: e.toolsOther ?? '',
    peakMonths: e.peakMonths,
    seasonNote: e.seasonNote ?? '',
    status: e.status,
    observations: e.observations,
  };
}

const intOrUndefined = (s: string) => (s.trim() === '' ? undefined : Number.parseInt(s, 10));
const textOrUndefined = (s: string) => s.trim() || undefined;

export const MAX_COUNT = 999;

export function validateEstablishmentForm(v: EstablishmentFormValues): FormErrors {
  const errors: FormErrors = {};
  if (!v.name.trim()) errors.name = 'Escribe el nombre del establecimiento.';
  if (!v.code.trim()) errors.code = 'El código no puede quedar vacío.';
  for (const key of ['roomCount', 'staffCount', 'parkingSpots'] as const) {
    const n = intOrUndefined(v[key]);
    if (n !== undefined && (!Number.isFinite(n) || n < 0 || n > MAX_COUNT)) errors[key] = `Debe ser un número entre 0 y ${MAX_COUNT}.`;
  }
  return errors;
}

/** Datos listos para guardar (sin id ni fechas). Los textos "Otro" solo se guardan si aplican. */
export function formToEstablishmentData(v: EstablishmentFormValues): Omit<Establishment, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    code: v.code.trim().toUpperCase(),
    name: v.name.trim(),
    location: v.location.trim(),
    geo: v.geo,
    type: v.type || undefined,
    typeOther: v.type === 'otro' ? textOrUndefined(v.typeOther) : undefined,
    roomCount: intOrUndefined(v.roomCount),
    roomTypes: v.roomTypes,
    roomTypesOther: v.roomTypes.includes('otra') ? textOrUndefined(v.roomTypesOther) : undefined,
    staffCount: intOrUndefined(v.staffCount),
    permanentReception: v.permanentReception || undefined,
    bookingChannels: v.bookingChannels,
    website: v.website || undefined,
    parking: v.parking || undefined,
    parkingSpots: v.parking === 'incluida' || v.parking === 'cobro' ? intOrUndefined(v.parkingSpots) : undefined,
    toolsUsed: v.toolsUsed,
    toolsOther: v.toolsUsed.some((t) => t === 'software' || t === 'otro') ? textOrUndefined(v.toolsOther) : undefined,
    peakMonths: [...v.peakMonths].sort((a, b) => a - b),
    seasonNote: textOrUndefined(v.seasonNote),
    status: v.status,
    observations: v.observations.trim(),
  };
}

/** EST-001, EST-002…: siguiente número libre a partir de los códigos existentes. */
export function nextCode(prefix: string, existing: string[]): string {
  const re = new RegExp(`^${prefix}-(\\d+)$`, 'i');
  const max = existing.reduce((m, c) => Math.max(m, Number(re.exec(c)?.[1] ?? 0)), 0);
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
}
