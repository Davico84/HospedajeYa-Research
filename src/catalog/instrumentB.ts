import { BedDouble, CalendarDays, ChartColumn, ClipboardCheck, Handshake, RefreshCw, Smartphone, Tag, Users, Wallet } from 'lucide-react';
import type { InstrumentDef, Question } from './types';
import { happened as occurred } from './rules';
import type { Option } from '../utils/options';
import {
  AVAILABILITY_CHECK,
  BOOKING_CHANNELS,
  BOOKING_RECORD,
  DAILY_INFO,
  GUEST_DATA,
  GUEST_DATA_HELP,
  INVOICE_REQUESTS,
  NOT_KNOWN,
  OTHER,
  PEOPLE,
} from './options';

/** Instrumento B: propietario o administrador (≈15 min). Ver catalog.md (v5). */

const o = (value: string, label: string): Option => ({ value, label });

const SOFTWARE_LIMITS: Option[] = [
  o('caro', 'Caro'),
  o('complicado', 'Complicado'),
  o('internet', 'Necesita internet'),
  o('rigido', 'No permite cambiar habitaciones o camas'),
  o('reportes', 'Faltan reportes'),
  o('soporte', 'Mal soporte'),
  o(OTHER, 'Otro'),
];

export const PROBLEMS: Option[] = [
  o('dobles_reservas', 'Dobles reservas'),
  o('disponibilidad', 'No saber rápido qué está disponible'),
  o('reservas_perdidas', 'Reservas de WhatsApp o llamadas que se pierden'),
  o('adelantos_saldos', 'Control de adelantos y saldos'),
  o('sin_cobrar', 'Consumos o saldos sin cobrar'),
  o('caja', 'Diferencias de caja'),
  o('tarifas', 'Tarifas no respetadas'),
  o('cambios_habitacion', 'Cambios de habitación desordenados'),
  o('limpieza', 'Coordinación con limpieza'),
  o('reportes', 'Falta de reportes'),
  o('ninguno', 'Ninguno'),
  o(OTHER, 'Otro'),
];

const ALWAYS_SOMETIMES_NEVER: Option[] = [o('siempre', 'Siempre'), o('a_veces', 'A veces'), o('nunca', 'Nunca')];

const b6: Question[] = [
  { id: 'b6.5', type: 'single', label: '¿Cada cuánto cuadran la caja?', options: [o('turno', 'Cada turno'), o('diario', 'Diario'), o('ocasional', 'Ocasional'), o('nunca', 'Nunca')] },
  { id: 'b6.7', type: 'frequency', label: '¿Les ha faltado o sobrado dinero al cuadrar la caja?' },
];

/** Lo que más le cuesta saber (b7.4) → problema sugerido en el cierre. */
const HARD_TO_KNOW: Record<string, string> = { ocupacion: 'disponibilidad', limpieza: 'limpieza' };

/** Problemas que se desprenden de las respuestas: se precargan en b9.1 para revisarlos. */
export function suggestProblems(a: Record<string, unknown>): string[] {
  const out: string[] = [];
  const add = (p: string) => out.includes(p) || out.push(p);
  const v = (id: string) => a[id] as Parameters<typeof occurred>[0];
  if (occurred(v('b2.5'))) add('dobles_reservas');
  const record = a['b2.1'];
  const onlyChatOrMemory =
    Array.isArray(record) && record.length > 0 && record.every((r) => r === 'chat_whatsapp' || r === 'memoria');
  // b2.10 = solo_chat queda en entrevistas de v5 o anteriores.
  if (onlyChatOrMemory || v('b2.10') === 'solo_chat') add('reservas_perdidas');
  if (occurred(v('b4.8'))) add('tarifas');
  if (occurred(v('b5.11'))) add('sin_cobrar');
  if (occurred(v('b6.7'))) add('caja');
  const hard = a['b7.4'];
  if (typeof hard === 'string' && hard !== 'nada') add(HARD_TO_KNOW[hard] ?? 'reportes');
  return out;
}

export const instrumentB: InstrumentDef = {
  id: 'B',
  title: 'Entrevista a propietario o administrador',
  version: 6,
  blocks: [
    {
      id: 'b1',
      short: 'Contexto',
      title: '1. Contexto',
      icon: Users,
      questions: [
        { id: 'b1.0', type: 'number', label: '¿Cuántas habitaciones tienen?', min: 1, max: 999 },
        { id: 'b1.1', type: 'multi', label: '¿Quién se encarga de las reservas?', options: PEOPLE, otherValue: OTHER, required: true },
      ],
    },
    {
      id: 'b2',
      short: 'Reservas',
      title: '2. Reservas y llegada del huésped',
      icon: CalendarDays,
      questions: [
        { id: 'b2.1', type: 'multi', label: '¿Dónde anotan las reservas?', options: BOOKING_RECORD, otherValue: OTHER, required: true },
        { id: 'b2.2', type: 'multi', label: '¿Por dónde les llegan las reservas?', options: BOOKING_CHANNELS, otherValue: OTHER, required: true },
        { id: 'b2.3', type: 'single', label: '¿Cómo saben qué habitaciones están libres?', options: AVAILABILITY_CHECK, otherValue: OTHER },
        { id: 'b2.5', type: 'frequency', label: '¿Les ha pasado que dieron la misma habitación a dos clientes?' },
        {
          id: 'b2.10',
          type: 'single',
          label: 'Las reservas que llegan por WhatsApp o llamada, ¿en qué momento las pasan a su registro?',
          options: [o('inmediato', 'De inmediato'), o('fin_dia', 'Al final del día'), o('llegada', 'Cuando llega el huésped'), o(OTHER, 'Otro')],
          otherValue: OTHER,
          // Solo si tienen dónde pasarlas: si solo queda en el chat o de memoria, b2.1 ya lo dice.
          showIf: {
            all: [
              { q: 'b2.2', includes: ['llamada', 'whatsapp'] },
              { q: 'b2.1', includes: ['cuaderno', 'excel', 'calendario', 'software', OTHER] },
            ],
          },
        },
        {
          id: 'b2.18',
          type: 'single',
          label: 'Cuando llega el huésped, ¿lo anotan en el mismo lugar que las reservas o en otro?',
          options: [
            o('mismo', 'En el mismo lugar que las reservas'),
            o('libro', 'En un libro o cuaderno de registro aparte'),
            o('ficha', 'Ficha impresa'),
            o('excel', 'Excel'),
            o('software', 'Software'),
            o(OTHER, 'Otro'),
          ],
          otherValue: OTHER,
        },
        { id: 'b2.17', type: 'multi', label: '¿Qué datos le piden al huésped?', help: GUEST_DATA_HELP, options: GUEST_DATA, otherValue: OTHER },
        { id: 'b2.13', type: 'text', label: '¿Qué sistema usan?', showIf: { q: 'b2.1', includes: ['software'] } },
        {
          id: 'b2.15',
          type: 'multi',
          label: '¿Qué no le gusta o qué le falta?',
          options: SOFTWARE_LIMITS,
          otherValue: OTHER,
          note: 'Nota sobre el software',
          showIf: { q: 'b2.1', includes: ['software'] },
        },
      ],
    },
    {
      id: 'b3',
      short: 'Cuartos',
      title: '3. Habitaciones',
      icon: BedDouble,
      questions: [
        {
          id: 'b3.9',
          type: 'single',
          label: 'Cuando les piden una cama extra o juntar camas, ¿cobran aparte?',
          options: [o('no_piden', 'No se lo piden'), o('si', 'Sí, cobran aparte'), o('no', 'No, mismo precio'), o('a_veces', 'A veces')],
        },
        { id: 'b3.5', type: 'frequency', label: '¿Cada cuánto un huésped pide cambiarse de habitación?' },
      ],
    },
    {
      id: 'b4',
      short: 'Tarifas',
      title: '4. Tarifas',
      icon: Tag,
      questions: [
        {
          id: 'b4.9',
          type: 'single',
          label: 'Si un cliente le pide una rebaja, ¿se la hacen?',
          help: 'Ej.: «Me quedo 3 noches, ¿me lo deja a 50?» o «Somos 4, ¿cuánto me hace?»',
          options: [o('no', 'No, el precio es fijo'), o('a_veces', 'A veces'), o('casi_siempre', 'Casi siempre')],
        },
        { id: 'b4.10', type: 'yesno', label: '¿Suben los precios en verano?' },
        {
          id: 'b4.4',
          type: 'multi',
          label: 'Si el cliente pide rebaja, ¿quién puede dársela?',
          options: [o('propietario', 'Solo el propietario'), o('administrador', 'Administrador'), o('recepcionista', 'Recepcionista'), o('cualquiera', 'Cualquiera')],
          showIf: { q: 'b4.9', notIn: ['no'] },
        },
        {
          id: 'b4.8',
          type: 'frequency',
          label: '¿Le ha pasado que una habitación se cobró a un precio distinto del que debía?',
          note: '¿Cómo se enteró?',
        },
      ],
    },
    {
      id: 'b5',
      short: 'Pagos',
      title: '5. Pagos y comprobantes',
      icon: Wallet,
      questions: [
        {
          id: 'b5.1',
          type: 'multi',
          label: '¿Cómo les pagan los huéspedes?',
          options: [o('yape', 'Yape'), o('plin', 'Plin'), o('efectivo', 'Efectivo'), o('pos', 'Tarjeta (POS)'), o('transferencia', 'Transferencia'), o(OTHER, 'Otro')],
          otherValue: OTHER,
          required: true,
        },
        { id: 'b5.2', type: 'single', label: '¿Piden adelanto para separar la habitación?', options: ALWAYS_SOMETIMES_NEVER },
        {
          id: 'b5.6',
          type: 'single',
          label: 'Si un cliente cancela y ya dio adelanto, ¿qué hacen?',
          options: [o('todo', 'Devuelven todo'), o('parte', 'Devuelven una parte'), o('nada', 'No devuelven'), o('otra_fecha', 'Lo guardan para otra fecha'), o('depende', 'Depende'), o('no_paso', 'No ha pasado')],
          showIf: { q: 'b5.2', notIn: ['nunca'] },
        },
        { id: 'b5.8', type: 'yesno', label: '¿Venden algo aparte, como bebidas o lavandería?' },
        { id: 'b5.11', type: 'frequency', label: '¿Se les ha pasado cobrar un saldo o un consumo?' },
        {
          id: 'b5.12',
          type: 'multi',
          label: '¿Qué comprobantes entregan?',
          help: 'No pidas el RUC ni el régimen tributario.',
          options: [o('boleta', 'Boleta'), o('factura', 'Factura'), o('ninguno', 'Ninguno'), o(NOT_KNOWN, 'No sabe')],
          exclusive: ['ninguno', NOT_KNOWN],
        },
        {
          id: 'b5.13',
          type: 'multi',
          label: '¿Cómo los emiten?',
          options: [
            o('portal_sunat', 'Portal de SUNAT (SEE-SOL)'),
            o('sistema', 'Sistema o proveedor de facturación'),
            o('contador', 'Los hace el contador'),
            o('talonario', 'Talonario físico'),
            o(OTHER, 'Otro'),
          ],
          otherValue: OTHER,
          showIf: { q: 'b5.12', includes: ['boleta', 'factura'] },
        },
        { id: 'b5.14', type: 'single', label: '¿Qué tan seguido les piden factura?', options: INVOICE_REQUESTS },
      ],
    },
    {
      id: 'b6',
      short: 'Turnos',
      title: '6. Recepción y turnos',
      icon: RefreshCw,
      questions: [
        { id: 'b6.1', type: 'yesno', label: '¿En recepción se turnan varias personas durante el día?' },
        // El resto del bloque solo aplica si hay cambio de responsable.
        ...b6.map((q) => ({ ...q, showIf: { q: 'b6.1', equals: true } as const })),
      ],
    },
    {
      id: 'b7',
      short: 'Reportes',
      title: '7. Reportes',
      icon: ChartColumn,
      questions: [
        { id: 'b7.2', type: 'multi', label: 'Cuando empieza el día, ¿qué es lo primero que revisa o pregunta del hospedaje?', help: 'Ej.: cuántos cuartos hay ocupados, quién llega o se va hoy, cuánto se cobró ayer, quién debe. Deja que responda libre y marca lo que mencione.', options: DAILY_INFO, otherValue: OTHER },
        {
          id: 'b7.4',
          type: 'single',
          label: 'De eso, ¿qué es lo que más le cuesta averiguar?',
          options: DAILY_INFO.filter((x) => x.value !== OTHER),
          optionsFrom: 'b7.2',
          extraOptions: [o('nada', 'Nada, todo lo sé al instante')],
          showIf: { q: 'b7.2', answered: true },
        },
        {
          id: 'b7.3',
          type: 'multi',
          label: 'A fin de mes, ¿qué revisa?',
          help: 'Deja que responda libre y marca lo que mencione.',
          options: [o('ingresos', 'Ingresos totales'), o('ocupacion', 'Ocupación'), o('gastos', 'Gastos'), o('medio_pago', 'Ingresos por medio de pago'), o('trabajador', 'Por trabajador'), o('no_revisa', 'No revisa'), o(OTHER, 'Otro')],
          exclusive: ['no_revisa'],
          otherValue: OTHER,
        },
      ],
    },
    {
      id: 'b8',
      short: 'Tecnología',
      title: '8. Tecnología y adopción',
      icon: Smartphone,
      questions: [
        {
          id: 'b8.1',
          type: 'multi',
          label: '¿Qué equipos usan para trabajar?',
          options: [o('android', 'Celular Android'), o('iphone', 'iPhone'), o('tablet', 'Tablet'), o('pc', 'PC o laptop'), o('ninguno', 'Ninguno')],
          exclusive: ['ninguno'],
        },
        {
          id: 'b8.2',
          type: 'single',
          label: '¿Qué tal funciona el internet aquí?',
          options: [o('estable', 'Estable'), o('falla', 'A veces falla'), o('inestable', 'Muy inestable'), o('no', 'No tienen')],
        },
        {
          id: 'b8.4',
          type: 'single',
          label: '¿Han usado algún sistema para hoteles?',
          help: 'Si ya dijo que usa software para las reservas, esta pregunta no aparece.',
          options: [o('actual', 'Sí, actualmente'), o('antes', 'Sí, antes'), o('nunca', 'Nunca')],
          showIf: { not: { q: 'b2.1', includes: ['software'] } },
        },
        {
          id: 'b8.5',
          type: 'multi',
          label: '¿Por qué lo dejaron?',
          options: SOFTWARE_LIMITS,
          otherValue: OTHER,
          note: '¿Qué le gustó o disgustó?',
          showIf: { q: 'b8.4', equals: 'antes' },
        },
        {
          id: 'b8.6',
          type: 'multi',
          label: '¿Qué le haría dudar de usar un sistema nuevo?',
          options: [
            o('nada', 'Nada, lo usaría'),
            o('costo', 'Costo'),
            o('tiempo', 'Tiempo para aprender'),
            o('personal', 'El personal no sabría usarlo'),
            o('internet', 'Internet'),
            o('confianza', 'No confía en dejar sus datos ahí'),
            o('no_necesita', 'No lo necesita'),
            o(OTHER, 'Otro'),
          ],
          exclusive: ['nada'],
          otherValue: OTHER,
          note: 'Nota (p. ej. si la decisión la toma otra persona)',
        },
        {
          id: 'b8.8',
          type: 'single',
          label: '¿Cuánto tiempo le podría dedicar a aprenderlo?',
          options: [o('menos_1h', 'Menos de 1 hora'), o('1_3h', '1–3 horas'), o('dia', 'Un día'), o('dias', 'Varios días'), o('ninguno', 'No tendría tiempo')],
        },
      ],
    },
    {
      id: 'b9',
      short: 'Comercial',
      title: '9. Validación comercial',
      icon: Handshake,
      final: true,
      questions: [
        {
          id: 'b9.2',
          type: 'single',
          label: 'Si un sistema le resolviera una sola cosa, ¿cuál sería?',
          help: 'No leas la lista. Marca la opción más cercana a lo que diga.',
          options: PROBLEMS.filter((x) => x.value !== 'ninguno'),
          otherValue: OTHER,
        },
        {
          id: 'b9.3',
          type: 'multi',
          label: '¿Qué ganaría si eso se resuelve?',
          options: [o('tiempo', 'Ahorrar tiempo'), o('dinero', 'Evitar pérdidas de dinero'), o('control', 'Más control del personal'), o('atencion', 'Mejor atención'), o('tranquilidad', 'Tranquilidad'), o(OTHER, 'Otro')],
          otherValue: OTHER,
          note: 'Nota sobre el beneficio',
          showIf: { q: 'b9.2', answered: true },
        },
        { id: 'b9.4', type: 'yesno', label: '¿Hoy paga por algún programa o servicio para administrar?' },
        { id: 'b9.4b', type: 'text', label: '¿Cuál y cuánto paga al mes (S/)?', showIf: { q: 'b9.4', equals: true } },
        {
          id: 'b9.7',
          type: 'scale',
          label: 'Si hubiera un sistema que resuelva eso, ¿cuánto le interesaría probarlo?',
          scaleLabels: ['Nada', 'Mucho'],
          required: true,
        },
        {
          id: 'b9.8',
          type: 'single',
          label: '¿Cómo preferiría pagarlo?',
          options: [o('mensual', 'Mes a mes'), o('anual', 'Una vez al año'), o('unico', 'Un solo pago'), o(OTHER, 'Otra')],
          otherValue: OTHER,
          showIf: { q: 'b9.7', gte: 3 },
        },
        {
          id: 'b9.9',
          type: 'single',
          label: '¿Cuánto le parecería justo pagar al mes?',
          options: [
            o('no_pagaria', 'No pagaría'),
            o('hasta_30', 'Hasta S/ 30'),
            o('31_60', 'S/ 31–60'),
            o('61_100', 'S/ 61–100'),
            o('101_200', 'S/ 101–200'),
            o('mas_200', 'Más de S/ 200'),
            o(NOT_KNOWN, 'No sabe'),
          ],
          required: true,
          showIf: { q: 'b9.7', gte: 3 },
        },
        {
          id: 'b9.12',
          type: 'single',
          label: '¿Pagaría un poco más si el sistema también emite boletas y facturas?',
          options: [o('si', 'Sí'), o('no', 'No'), o(NOT_KNOWN, 'No sabe')],
          showIf: { all: [{ q: 'b5.12', includes: ['boleta', 'factura'] }, { q: 'b9.7', gte: 3 }] },
        },
        {
          id: 'b9.11',
          type: 'single',
          label: '¿Le gustaría probar el sistema gratis cuando esté listo?',
          help: 'Si acepta, anota su contacto fuera de la app (en tu agenda) junto al código del local. No lo guardes aquí.',
          options: [o('si', 'Sí'), o('tal_vez', 'Tal vez'), o('no', 'No')],
          required: true,
        },
      ],
    },
    {
      id: 'b10',
      short: 'Cierre',
      title: 'Cierre del entrevistador',
      icon: ClipboardCheck,
      questions: [
        {
          id: 'b9.1',
          type: 'multi',
          label: 'Problemas que el entrevistado mencionó',
          help: 'Llénalo cuando el entrevistado ya se fue. Viene marcado según sus respuestas: revisa y agrega lo que contó.',
          options: PROBLEMS,
          exclusive: ['ninguno'],
          otherValue: OTHER,
          required: true,
          suggest: (a) => suggestProblems(a),
        },
      ],
    },
  ],
};
