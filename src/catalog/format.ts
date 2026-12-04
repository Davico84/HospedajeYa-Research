import type { AnswerValue } from '../types/models';
import { otherKey, type Question } from './types';
import { FREQUENCY } from './options';
import { MONTHS } from './establishment';
import type { Answers } from './rules';

const label = (q: Question, v: string) => (q.type === 'frequency' ? FREQUENCY : (q.options ?? [])).find((o) => o.value === v)?.label ?? v;

/** Texto legible de una respuesta; incluye lo escrito en "Otro". Vacío si no hay respuesta. */
export function formatAnswer(q: Question, answers: Answers, sep = ', '): string {
  const v: AnswerValue | undefined = answers[q.id];
  if (v === undefined || v === null || v === '') return '';
  const other = answers[otherKey(q.id)];
  const withOther = (s: string, value: string) => (q.otherValue === value && typeof other === 'string' && other ? `${s} (${other})` : s);
  switch (q.type) {
    case 'single':
    case 'frequency':
      return typeof v === 'string' ? withOther(label(q, v), v) : '';
    case 'multi':
      return Array.isArray(v) ? v.map((x) => withOther(label(q, x), x)).join(sep) : '';
    case 'months':
      return Array.isArray(v) ? [...v].sort((a, b) => Number(a) - Number(b)).map((m) => MONTHS[Number(m) - 1]).join(sep) : '';
    case 'yesno':
      return v === true ? 'Sí' : v === false ? 'No' : '';
    case 'scale':
      return typeof v === 'number' ? `${v} de 5` : '';
    case 'matrix':
      return typeof v === 'object' && !Array.isArray(v)
        ? (q.rows ?? [])
            .filter((r) => v[r.value])
            .map((r) => `${r.label}: ${label(q, v[r.value]!)}`)
            .join(sep)
        : '';
    default:
      return String(v);
  }
}
