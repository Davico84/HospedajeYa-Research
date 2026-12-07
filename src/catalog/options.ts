import type { Option } from '../utils/options';

/** Listas reutilizables entre instrumentos (ver openspec/changes/add-research-mvp/catalog.md). */

const o = (value: string, label: string): Option => ({ value, label });
export const OTHER = 'otro';
export const NOT_KNOWN = 'no_sabe';

export const FREQUENCY: Option[] = [
  o('nunca', 'Nunca'),
  o('alguna_vez', 'Alguna vez (1–2 al año)'),
  o('varias_al_ano', 'Varias veces al año'),
  o('mensual', 'Cada mes o más'),
  o(NOT_KNOWN, 'No sabe'),
];

export const PEOPLE: Option[] = [
  o('propietario', 'Propietario'),
  o('administrador', 'Administrador'),
  o('recepcionista', 'Recepcionista'),
  o('familiar', 'Familiar'),
  o(OTHER, 'Otro'),
];

export const BOOKING_RECORD: Option[] = [
  o('cuaderno', 'Cuaderno'),
  o('excel', 'Excel'),
  o('chat_whatsapp', 'Chat de WhatsApp'),
  o('calendario', 'Calendario del celular'),
  o('software', 'Software'),
  o('memoria', 'No registran (de memoria)'),
  o(OTHER, 'Otro'),
];

export const BOOKING_CHANNELS: Option[] = [
  o('llamada', 'Llamada'),
  o('whatsapp', 'WhatsApp'),
  o('presencial', 'Presencial'),
  o('ota', 'Booking / Airbnb'),
  o('facebook', 'Facebook'),
  o(OTHER, 'Otro'),
];

export const AVAILABILITY_CHECK: Option[] = [
  o('registro', 'Revisan cuaderno o Excel'),
  o('preguntan', 'Preguntan a otra persona'),
  o('recorren', 'Revisan las habitaciones'),
  o('software', 'En el software'),
  o('memoria', 'De memoria'),
  o(OTHER, 'Otro'),
];

export const DEPOSIT_RECORD: Option[] = [
  o('registro', 'Cuaderno o Excel'),
  o('captura', 'Captura en WhatsApp'),
  o('software', 'Software'),
  o('no_registra', 'No se registran'),
  o(OTHER, 'Otro'),
];

export const EXTRAS_RECORD: Option[] = [
  o('anotan', 'Se anotan'),
  o('al_momento', 'Se cobran al momento'),
  o('memoria', 'De memoria'),
  o('software', 'Software'),
  o(OTHER, 'Otro'),
];

export const ROOM_MOVE_RECORD: Option[] = [
  o('anotan', 'Se anota el movimiento'),
  o('corrigen', 'Se corrige sin dejar historial'),
  o('no_registra', 'No se registra'),
];

export const CLEANING_NOTICE: Option[] = [
  o('en_persona', 'En persona'),
  o('whatsapp', 'WhatsApp'),
  o('nota', 'Nota escrita'),
  o('sin_personal', 'No hay personal de limpieza aparte'),
  o(OTHER, 'Otro'),
];

export const SHIFT_HANDOVER: Option[] = [
  o('escrito', 'Sí, con registro escrito'),
  o('verbal', 'Sí, de palabra'),
  o('no', 'No'),
];

/** Frecuencia con que los huéspedes piden factura (B y C). */
export const INVOICE_REQUESTS: Option[] = [
  o('nunca', 'Nunca'),
  o('a_veces', 'A veces'),
  o('seguido', 'Seguido'),
  o('casi_siempre', 'Casi siempre'),
  o(NOT_KNOWN, 'No sabe'),
];

export const DAILY_INFO: Option[] = [
  o('ocupacion', 'Ocupación'),
  o('ingresos_dia', 'Ingresos del día'),
  o('llegadas_salidas', 'Llegadas y salidas'),
  o('pagos_pendientes', 'Pagos pendientes'),
  o('limpieza', 'Limpieza'),
  o(OTHER, 'Otro'),
];
