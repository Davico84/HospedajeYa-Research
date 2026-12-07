import type { Option } from '../utils/options';
import type { EstablishmentStatus, EstablishmentType, ParkingMode, ReceptionMode, WebsiteMode } from '../types/models';

/** Opciones de la ficha de reconocimiento (Instrumento A, ver catalog.md). */

export const TYPE_OPTIONS: (Option & { value: EstablishmentType })[] = [
  { value: 'hotel', label: 'Hotel' },
  { value: 'hostal', label: 'Hostal' },
  { value: 'hospedaje', label: 'Hospedaje' },
  { value: 'otro', label: 'Otro' },
];

export const ROOM_TYPE_OPTIONS: Option[] = [
  { value: 'simple', label: 'Simple' },
  { value: 'doble', label: 'Doble' },
  { value: 'triple', label: 'Triple' },
  { value: 'matrimonial', label: 'Matrimonial' },
  { value: 'familiar', label: 'Familiar' },
  { value: 'otra', label: 'Otra' },
];

export const RECEPTION_OPTIONS: (Option & { value: ReceptionMode })[] = [
  { value: 'si_24h', label: 'Sí, 24 horas' },
  { value: 'solo_dia', label: 'Solo de día' },
  { value: 'no', label: 'No' },
  { value: 'no_sabe', label: 'No se pudo saber' },
];

export const CHANNEL_NOT_KNOWN = 'no_sabe';
export const BOOKING_CHANNEL_OPTIONS: Option[] = [
  { value: 'llamada', label: 'Llamada' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'presencial', label: 'Presencial' },
  { value: 'ota', label: 'Booking / Airbnb' },
  { value: 'facebook', label: 'Facebook' },
  { value: CHANNEL_NOT_KNOWN, label: 'No se pudo saber' },
];

export const PARKING_OPTIONS: (Option & { value: ParkingMode })[] = [
  { value: 'no', label: 'No' },
  { value: 'incluida', label: 'Sí, incluida en el precio' },
  { value: 'cobro', label: 'Sí, con cobro aparte' },
  { value: 'no_sabe', label: 'No se pudo saber' },
];

export const WEBSITE_OPTIONS: (Option & { value: WebsiteMode })[] = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
  { value: 'no_sabe', label: 'No se pudo saber' },
];

export const TOOL_NOT_KNOWN = 'no_sabe';
export const TOOL_OPTIONS: Option[] = [
  { value: 'cuaderno', label: 'Cuaderno' },
  { value: 'excel', label: 'Excel' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'software', label: 'Software especializado' },
  { value: 'otro', label: 'Otro' },
  { value: TOOL_NOT_KNOWN, label: 'No se pudo saber' },
];

export const STATUS_OPTIONS: (Option & { value: EstablishmentStatus })[] = [
  { value: 'identificado', label: 'Identificado' },
  { value: 'visitado', label: 'Visitado' },
  { value: 'no_participa', label: 'No desea participar' },
  { value: 'cerrado', label: 'Cerrado' },
];

export const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'];

export const labelOf = (options: Option[], value: string | undefined) =>
  options.find((o) => o.value === value)?.label ?? '';

export const labelsOf = (options: Option[], values: string[], sep = ', ') =>
  values.map((v) => labelOf(options, v) || v).join(sep);

export const monthsLabel = (months: number[]) =>
  [...months].sort((a, b) => a - b).map((m) => MONTHS[m - 1]).join(', ');
