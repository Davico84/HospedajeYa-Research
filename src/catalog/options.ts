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

/** Dónde registran al huésped que llega (b2.16, c3). */
export const GUEST_RECORD: Option[] = [
  o('libro', 'Cuaderno o libro de registro'),
  o('excel', 'Excel'),
  o('software', 'Software'),
  o('ficha', 'Ficha impresa'),
  o(OTHER, 'Otro'),
];

/** Qué datos le piden al huésped (b2.17, c4): solo qué se pide, nunca el dato. */
export const GUEST_DATA: Option[] = [
  o('nombre', 'Nombre'),
  o('documento', 'Documento de identidad'),
  o('telefono', 'Teléfono'),
  o('procedencia', 'Procedencia'),
  o('placa', 'Placa del vehículo'),
  o(OTHER, 'Otro'),
];
export const GUEST_DATA_HELP = 'Marca solo qué se pide. Nunca anotes los datos del huésped.';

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
