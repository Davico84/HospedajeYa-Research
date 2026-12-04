import type { InstrumentId, RespondentRole } from '../types/models';
import type { Option } from '../utils/options';
import type { InstrumentDef } from './types';
import { instrumentC } from './instrumentC';

/** Instrumentos disponibles. B se agrega en el incremento 3. */
export const INSTRUMENTS: Partial<Record<InstrumentId, InstrumentDef>> = { C: instrumentC };

export const INSTRUMENT_INFO: Record<InstrumentId, { title: string; short: string; duration: string }> = {
  B: { title: 'Entrevista a propietario o administrador', short: 'Propietario/administrador', duration: '25–35 min' },
  C: { title: 'Entrevista a recepcionista u operario', short: 'Recepcionista/operario', duration: '≈10 min' },
};

export const ROLE_OPTIONS: (Option & { value: RespondentRole })[] = [
  { value: 'propietario', label: 'Propietario' },
  { value: 'administrador', label: 'Administrador' },
  { value: 'recepcionista', label: 'Recepcionista u operario' },
  { value: 'otro', label: 'Otro' },
];

/** Instrumento sugerido según el perfil; "Otro" elige el investigador. */
export const suggestedInstrument = (role: RespondentRole | ''): InstrumentId | undefined =>
  role === 'propietario' || role === 'administrador' ? 'B' : role === 'recepcionista' ? 'C' : undefined;

export const CONSENT_OPTIONS = [
  { value: 'si', label: 'Acepta' },
  { value: 'anonimo', label: 'Acepta de forma anónima' },
  { value: 'no', label: 'No acepta' },
];
