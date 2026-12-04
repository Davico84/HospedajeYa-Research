import type { Establishment, Interview } from '../types/models';
import type { InstrumentDef, Question } from '../catalog/types';
import { otherKey } from '../catalog/types';
import { FREQUENCY, NOT_KNOWN } from '../catalog/options';
import { MONTHS } from '../catalog/establishment';
import { hasValue, visibleIds } from '../catalog/rules';
import type { Option } from '../utils/options';

/**
 * Estadísticas descriptivas a partir del catálogo. Solo cuentan entrevistas **completas**.
 * Los porcentajes se calculan sobre quienes respondieron, sin contar "No sabe" (catalog.md).
 */

export interface Bar {
  value: string;
  label: string;
  count: number;
  /** 0..100 sobre `base`. */
  pct: number;
}

export interface Distribution {
  bars: Bar[];
  /** Respondieron (sin "No sabe"): denominador de los porcentajes. */
  base: number;
  notKnown: number;
  /** Varias respuestas por persona: los porcentajes pueden sumar más de 100. */
  multi: boolean;
}

export type QuestionStat =
  | { kind: 'distribution'; q: Question; dist: Distribution }
  | { kind: 'matrix'; q: Question; rows: { label: string; dist: Distribution }[] }
  | { kind: 'number'; q: Question; n: number; min: number; median: number; max: number };

export const isClosed = (q: Question) => q.type !== 'text' && q.type !== 'longtext';

function optionsFor(q: Question): Option[] {
  if (q.type === 'frequency') return FREQUENCY;
  if (q.type === 'yesno') return [{ value: 'true', label: 'Sí' }, { value: 'false', label: 'No' }];
  if (q.type === 'scale') {
    const [lo, hi] = q.scaleLabels ?? ['', ''];
    return [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: n === 1 && lo ? `1 · ${lo}` : n === 5 && hi ? `5 · ${hi}` : String(n) }));
  }
  if (q.type === 'months') return MONTHS.map((m, i) => ({ value: String(i + 1), label: m }));
  return q.options ?? [];
}

/** Cuenta valores (uno o varios por persona) contra una lista de opciones. */
export function distribution(answers: (string | string[])[], options: Option[], multi: boolean): Distribution {
  const counts = new Map<string, number>();
  let notKnown = 0;
  let base = 0;
  for (const a of answers) {
    const list = Array.isArray(a) ? a : [a];
    if (list.length === 0) continue;
    if (list.every((v) => v === NOT_KNOWN)) {
      notKnown++;
      continue;
    }
    base++;
    for (const v of list) if (v !== NOT_KNOWN) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  const known = options.filter((o) => o.value !== NOT_KNOWN);
  // Valores que ya no están en el catálogo (versiones anteriores) se muestran tal cual al final.
  const extra = [...counts.keys()].filter((v) => !known.some((o) => o.value === v)).map((v) => ({ value: v, label: v }));
  const bars = [...known, ...extra].map((o) => {
    const count = counts.get(o.value) ?? 0;
    return { value: o.value, label: o.label, count, pct: base ? (count / base) * 100 : 0 };
  });
  return { bars, base, notKnown, multi };
}

const asAnswer = (v: unknown): string | string[] | undefined =>
  Array.isArray(v) ? v.map(String) : typeof v === 'boolean' || typeof v === 'number' ? String(v) : typeof v === 'string' && v ? v : undefined;

/** Respuestas de las entrevistas en que la pregunta se mostró y fue respondida. */
function answersOf(def: InstrumentDef, q: Question, interviews: Interview[]) {
  return interviews.filter((i) => visibleIds(def, i.answers).has(q.id) && hasValue(i.answers[q.id])).map((i) => i.answers[q.id]);
}

export function questionStat(def: InstrumentDef, q: Question, interviews: Interview[]): QuestionStat | undefined {
  if (!isClosed(q)) return undefined;
  const values = answersOf(def, q, interviews);
  if (q.type === 'matrix') {
    const opts = q.options ?? [];
    return {
      kind: 'matrix',
      q,
      rows: (q.rows ?? []).map((r) => ({
        label: r.label,
        dist: distribution(
          values.map((v) => (v as Record<string, string>)[r.value]).filter((x): x is string => !!x),
          opts,
          false,
        ),
      })),
    };
  }
  if (q.type === 'number') {
    const nums = values.filter((v): v is number => typeof v === 'number').sort((a, b) => a - b);
    if (nums.length === 0) return { kind: 'number', q, n: 0, min: 0, median: 0, max: 0 };
    const mid = Math.floor(nums.length / 2);
    const median = nums.length % 2 ? nums[mid]! : (nums[mid - 1]! + nums[mid]!) / 2;
    return { kind: 'number', q, n: nums.length, min: nums[0]!, median, max: nums[nums.length - 1]! };
  }
  const list = values.map(asAnswer).filter((x): x is string | string[] => x !== undefined);
  return { kind: 'distribution', q, dist: distribution(list, optionsFor(q), q.type === 'multi' || q.type === 'months') };
}

export const completed = (interviews: Interview[], instrument: string) =>
  interviews.filter((i) => i.status === 'completa' && i.instrument === instrument);

// ---------- Ficha (Instrumento A) ----------

export function fieldDistribution(
  establishments: Establishment[],
  pick: (e: Establishment) => string | string[] | undefined,
  options: Option[],
  multi: boolean,
): Distribution {
  const answers = establishments.map(pick).filter((v): v is string | string[] => (Array.isArray(v) ? v.length > 0 : !!v));
  return distribution(answers, options, multi);
}

// ---------- Respuestas abiertas ----------

export interface OpenAnswer {
  interviewCode: string;
  establishmentCode: string;
  text: string;
  /** Respuesta libre, texto de "Otro" o nota del investigador. */
  source: 'respuesta' | 'otro' | 'nota';
}

export interface OpenGroup {
  q: Question;
  blockTitle: string;
  answers: OpenAnswer[];
}

/** Textos libres por pregunta, con códigos (nunca nombres) para el análisis cualitativo. */
export function openAnswers(def: InstrumentDef, interviews: Interview[], estCode: (id: string) => string): OpenGroup[] {
  const groups: OpenGroup[] = [];
  for (const b of def.blocks) {
    for (const q of b.questions) {
      const answers: OpenAnswer[] = [];
      for (const i of interviews) {
        const base = { interviewCode: i.code, establishmentCode: estCode(i.establishmentId) };
        const v = i.answers[q.id];
        if (!isClosed(q) && typeof v === 'string' && v.trim()) answers.push({ ...base, text: v.trim(), source: 'respuesta' });
        const other = i.answers[otherKey(q.id)];
        if (typeof other === 'string' && other.trim()) answers.push({ ...base, text: other.trim(), source: 'otro' });
        const note = i.notes[q.id];
        if (note?.trim()) answers.push({ ...base, text: note.trim(), source: 'nota' });
      }
      if (answers.length > 0) groups.push({ q, blockTitle: b.title, answers });
    }
  }
  return groups;
}
