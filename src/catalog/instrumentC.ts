import { CalendarCheck, Lightbulb } from 'lucide-react';
import type { InstrumentDef } from './types';
import { AVAILABILITY_CHECK, BOOKING_CHANNELS, BOOKING_RECORD, DAILY_INFO, GUEST_DATA, GUEST_DATA_HELP, GUEST_RECORD, INVOICE_REQUESTS, OTHER } from './options';

/** Instrumento C: recepcionista u operario (≈7 min). Ver catalog.md (v4). */
export const instrumentC: InstrumentDef = {
  id: 'C',
  title: 'Entrevista a recepcionista u operario',
  version: 4,
  blocks: [
    {
      id: 'c-reservas',
      short: 'Reservas',
      title: 'Reservas, check-in y comprobantes',
      icon: CalendarCheck,
      questions: [
        { id: 'c1a', type: 'multi', label: '¿Por dónde le llegan las reservas?', options: BOOKING_CHANNELS, otherValue: OTHER, required: true },
        { id: 'c1b', type: 'multi', label: '¿Dónde las anota?', options: BOOKING_RECORD, otherValue: OTHER, required: true },
        { id: 'c2', type: 'single', label: '¿Cómo sabe qué habitaciones están libres?', options: AVAILABILITY_CHECK, otherValue: OTHER },
        { id: 'c3', type: 'single', label: 'Cuando llega un huésped, ¿dónde lo registra?', options: GUEST_RECORD, otherValue: OTHER },
        { id: 'c4', type: 'multi', label: '¿Qué datos le pide al huésped?', help: GUEST_DATA_HELP, options: GUEST_DATA, otherValue: OTHER },
        { id: 'c5b', type: 'single', label: '¿Los huéspedes piden factura?', options: INVOICE_REQUESTS },
      ],
    },
    {
      id: 'c-dificultades',
      short: 'Dificultades',
      title: 'Dificultades y necesidades',
      icon: Lightbulb,
      questions: [
        {
          id: 'c10',
          type: 'multi',
          label: '¿Qué parte de su trabajo le cuesta más?',
          options: [
            { value: 'reservas', label: 'Tomar reservas' },
            { value: 'disponibilidad', label: 'Ver disponibilidad' },
            { value: 'checkin', label: 'Check-in' },
            { value: 'cobros', label: 'Cobros y saldos' },
            { value: 'consumos', label: 'Consumos' },
            { value: 'cambios', label: 'Cambios de habitación' },
            { value: 'limpieza', label: 'Coordinar limpieza' },
            { value: 'turno', label: 'Entrega de turno' },
            { value: 'caja', label: 'Cuadre de caja' },
            { value: 'ninguna', label: 'Ninguna' },
            { value: OTHER, label: 'Otra' },
          ],
          exclusive: ['ninguna'],
          otherValue: OTHER,
          note: '¿Por qué le cuestan?',
          required: true,
        },
        {
          id: 'c11',
          type: 'multi',
          label: '¿Qué errores pasan más seguido?',
          options: [
            { value: 'doble_reserva', label: 'Doble reserva' },
            { value: 'reserva_no_anotada', label: 'Reserva no anotada' },
            { value: 'cobro_olvidado', label: 'Cobro olvidado' },
            { value: 'caja', label: 'Error de vuelto o de caja' },
            { value: 'habitacion_sucia', label: 'Habitación sucia asignada' },
            { value: 'datos_incompletos', label: 'Datos del huésped incompletos' },
            { value: 'ninguno', label: 'Ninguno' },
            { value: OTHER, label: 'Otro' },
          ],
          exclusive: ['ninguno'],
          otherValue: OTHER,
          note: 'Ejemplo de un error reciente',
        },
        { id: 'c12', type: 'multi', label: '¿Qué información le gustaría tener a la mano?', options: DAILY_INFO, otherValue: OTHER },
      ],
    },
  ],
};
