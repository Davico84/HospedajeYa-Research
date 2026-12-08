import type { Establishment, EstablishmentStatus, EstablishmentType, GeoPoint, ParkingMode, WebsiteMode } from '../types/models';
import { normalizeParking } from '../catalog/establishment';

/** Valores de la ficha v4: solo lo observable sin entrevistar al dueño. */
export interface EstablishmentFormValues {
  code: string;
  name: string;
  location: string;
  geo?: GeoPoint;
  type: EstablishmentType | '';
  typeOther: string;
  website: WebsiteMode | '';
  parking: ParkingMode | '';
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
  website: '',
  parking: '',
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
    website: e.website ?? '',
    parking: normalizeParking(e.parking) ?? '',
    status: e.status,
    observations: e.observations,
  };
}

const textOrUndefined = (s: string) => s.trim() || undefined;

export function validateEstablishmentForm(v: EstablishmentFormValues): FormErrors {
  const errors: FormErrors = {};
  if (!v.name.trim()) errors.name = 'Escribe el nombre del establecimiento.';
  if (!v.code.trim()) errors.code = 'El código no puede quedar vacío.';
  return errors;
}

/**
 * Datos listos para guardar (sin id ni fechas). Los campos de la ficha anterior a v4 no se tocan:
 * al editar se conservan los que ya tenía el registro.
 */
export function formToEstablishmentData(v: EstablishmentFormValues): Omit<Establishment, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    code: v.code.trim().toUpperCase(),
    name: v.name.trim(),
    location: v.location.trim(),
    geo: v.geo,
    type: v.type || undefined,
    typeOther: v.type === 'otro' ? textOrUndefined(v.typeOther) : undefined,
    website: v.website || undefined,
    parking: v.parking || undefined,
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
