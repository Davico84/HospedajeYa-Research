import type { Option } from '../utils/options';
import type { RefusalReason, Visit, VisitOutcome } from '../types/models';

export const VISIT_OUTCOMES: (Option & { value: VisitOutcome })[] = [
  { value: 'no_estaba', label: 'El dueño no estaba' },
  { value: 'volver', label: 'Pidió volver otro día' },
  { value: 'no_participa', label: 'No quiere participar' },
];

export const REFUSAL_REASONS: (Option & { value: RefusalReason })[] = [
  { value: 'no_da_info', label: 'No da información' },
  { value: 'sin_tiempo', label: 'No tiene tiempo' },
  { value: 'desconfia', label: 'Desconfía' },
  { value: 'tiene_sistema', label: 'Ya tiene un sistema' },
  { value: 'otro', label: 'Otro' },
];

export const outcomeLabel = (o: VisitOutcome) => VISIT_OUTCOMES.find((x) => x.value === o)?.label ?? o;

export function reasonLabel(v: Pick<Visit, 'reason' | 'reasonOther'>): string | undefined {
  if (!v.reason) return undefined;
  const label = REFUSAL_REASONS.find((x) => x.value === v.reason)?.label ?? v.reason;
  return v.reason === 'otro' && v.reasonOther ? `${label} (${v.reasonOther})` : label;
}

export interface PendingReturn {
  establishmentId: string;
  visit: Visit;
}

/**
 * Vueltas pendientes: la última visita de cada establecimiento es "no estaba" o "volver", no hay
 * entrevista iniciada después y el establecimiento sigue participando. Las de fecha más próxima
 * primero; sin fecha, al final.
 */
export function pendingReturns(
  visits: Visit[],
  interviews: { establishmentId: string; startedAt: string }[],
  establishments: { id: string; status: string }[],
): PendingReturn[] {
  const last = new Map<string, Visit>();
  for (const v of visits) {
    const prev = last.get(v.establishmentId);
    if (!prev || v.visitedAt > prev.visitedAt) last.set(v.establishmentId, v);
  }
  const status = new Map(establishments.map((e) => [e.id, e.status]));
  const out: PendingReturn[] = [];
  for (const [establishmentId, visit] of last) {
    if (visit.outcome === 'no_participa') continue;
    const s = status.get(establishmentId);
    if (!s || s === 'no_participa' || s === 'cerrado') continue;
    if (interviews.some((i) => i.establishmentId === establishmentId && i.startedAt >= visit.visitedAt)) continue;
    out.push({ establishmentId, visit });
  }
  return out.sort((a, b) => (a.visit.returnAt ?? '￿').localeCompare(b.visit.returnAt ?? '￿'));
}

export type ContactResult = 'acepto' | 'pendiente' | 'no_participa';

export const CONTACT_RESULTS: (Option & { value: ContactResult })[] = [
  { value: 'acepto', label: 'Aceptaron (entrevista completa)' },
  { value: 'pendiente', label: 'Pendientes (volver o sin terminar)' },
  { value: 'no_participa', label: 'No quieren participar' },
];

/**
 * Resultado del contacto por establecimiento contactado (con alguna visita o entrevista), y el
 * motivo de rechazo de su última visita cuando no participa.
 */
export function contactResults(
  visits: Visit[],
  interviews: { establishmentId: string; status: string }[],
): { result: ContactResult; reason?: RefusalReason }[] {
  const last = new Map<string, Visit>();
  for (const v of visits) {
    const prev = last.get(v.establishmentId);
    if (!prev || v.visitedAt > prev.visitedAt) last.set(v.establishmentId, v);
  }
  const ids = new Set([...last.keys(), ...interviews.map((i) => i.establishmentId)]);
  return [...ids].map((id) => {
    if (interviews.some((i) => i.establishmentId === id && i.status === 'completa')) return { result: 'acepto' as const };
    const v = last.get(id);
    if (v?.outcome === 'no_participa') return { result: 'no_participa' as const, reason: v.reason };
    return { result: 'pendiente' as const };
  });
}
