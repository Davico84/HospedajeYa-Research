import type { Option } from '../utils/options';
import type { EstablishmentStatus, EstablishmentType, ParkingMode, WebsiteMode } from '../types/models';

/** Opciones de la ficha de reconocimiento (Instrumento A, ver catalog.md). */

export const TYPE_OPTIONS: (Option & { value: EstablishmentType })[] = [
  { value: 'hotel', label: 'Hotel' },
  { value: 'hostal', label: 'Hostal' },
  { value: 'hospedaje', label: 'Hospedaje' },
  { value: 'otro', label: 'Otro' },
];

export const PARKING_OPTIONS: (Option & { value: ParkingMode })[] = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
  { value: 'no_sabe', label: 'No se pudo saber' },
];

export const WEBSITE_OPTIONS: (Option & { value: WebsiteMode })[] = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
  { value: 'no_sabe', label: 'No se pudo saber' },
];

export const STATUS_OPTIONS: (Option & { value: EstablishmentStatus })[] = [
  { value: 'identificado', label: 'Identificado' },
  { value: 'visitado', label: 'Visitado' },
  { value: 'no_participa', label: 'No desea participar' },
  { value: 'cerrado', label: 'Cerrado' },
];

export const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'];

/** Cochera de fichas anteriores a v4: "incluida" y "con cobro" pasan a "Sí". */
export const normalizeParking = (v: unknown): ParkingMode | undefined =>
  v === 'incluida' || v === 'cobro' || v === 'si' ? 'si' : v === 'no' || v === 'no_sabe' ? v : undefined;

export const labelOf = (options: Option[], value: string | undefined) =>
  options.find((o) => o.value === value)?.label ?? '';

export const labelsOf = (options: Option[], values: string[], sep = ', ') =>
  values.map((v) => labelOf(options, v) || v).join(sep);
