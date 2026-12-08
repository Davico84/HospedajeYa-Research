import type { AnswerValue } from '../types/models';
import { otherKey, type Block, type Condition, type InstrumentDef, type Question } from './types';

export type Answers = Record<string, AnswerValue>;
export type Notes = Record<string, string>;

export const asList = (v: AnswerValue | undefined): string[] =>
  Array.isArray(v) ? v : typeof v === 'string' && v !== '' ? [v] : [];

/** ¿Tiene respuesta? Vacíos: undefined, null, '', [], {}. */
export function hasValue(v: AnswerValue | undefined): boolean {
  if (v === undefined || v === null || v === '') return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'object') return Object.keys(v).length > 0;
  return true;
}

export function evaluate(c: Condition, answers: Answers): boolean {
  if ('all' in c) return c.all.every((x) => evaluate(x, answers));
  if ('any' in c) return c.any.some((x) => evaluate(x, answers));
  if ('not' in c) return !evaluate(c.not, answers);
  const v = answers[c.q];
  if ('includes' in c) return asList(v).some((x) => c.includes.includes(x));
  if ('notIn' in c) return hasValue(v) && asList(v).every((x) => !c.notIn.includes(x));
  if ('equals' in c) return v === c.equals;
  if ('gte' in c) return typeof v === 'number' && v >= c.gte;
  return hasValue(v);
}

/**
 * Visibilidad en orden del catálogo: una pregunta oculta cuenta como sin respuesta, así una
 * cadena de condiciones (A → B → C) se apaga entera aunque C conserve un valor viejo.
 */
export function visibleIds(def: InstrumentDef, answers: Answers): Set<string> {
  const visible = new Set<string>();
  const effective: Answers = {};
  for (const b of def.blocks) {
    for (const q of b.questions) {
      if (!q.showIf || evaluate(q.showIf, effective)) {
        visible.add(q.id);
        const v = answers[q.id];
        // Una opción que ya no está entre las permitidas (optionsFrom) cuenta como sin respuesta.
        const allowed = q.optionsFrom ? [...asList(effective[q.optionsFrom]), ...(q.extraOptions ?? []).map((o) => o.value)] : [];
        const stale = !!q.optionsFrom && hasValue(v) && !asList(v).every((x) => allowed.includes(x));
        if (v !== undefined && !stale) effective[q.id] = v;
      }
    }
  }
  return visible;
}

export function isAnswered(q: Question, answers: Answers): boolean {
  const v = answers[q.id];
  if (!hasValue(v)) return false;
  if (q.type === 'matrix') return (q.rows ?? []).every((r) => hasValue((v as Record<string, string>)[r.value]));
  return true;
}

/** Opciones efectivas (p. ej. "¿cuál eliminaría?" solo ofrece lo marcado antes). */
export function optionsOf(q: Question, answers: Answers) {
  const opts = q.options ?? [];
  if (!q.optionsFrom) return opts;
  const chosen = asList(answers[q.optionsFrom]);
  return [...opts.filter((o) => chosen.includes(o.value)), ...(q.extraOptions ?? [])];
}

export interface BlockProgress {
  answered: number;
  total: number;
  missing: string[];
}

export function blockProgress(b: Block, answers: Answers, visible: Set<string>): BlockProgress {
  const qs = b.questions.filter((q) => visible.has(q.id));
  return {
    answered: qs.filter((q) => isAnswered(q, answers)).length,
    total: qs.length,
    missing: qs.filter((q) => q.required && !isAnswered(q, answers)).map((q) => q.id),
  };
}

export function numberError(q: Question, v: AnswerValue | undefined): string | undefined {
  if (q.type !== 'number' || typeof v !== 'number') return undefined;
  const min = q.min ?? 0;
  const max = q.max ?? 99_999;
  return v < min || v > max ? `Debe estar entre ${min} y ${max}.` : undefined;
}

/** Obligatorias visibles sin responder y números fuera de rango, por id de pregunta. */
export function validate(def: InstrumentDef, answers: Answers): Record<string, string> {
  const visible = visibleIds(def, answers);
  const errors: Record<string, string> = {};
  for (const b of def.blocks) {
    for (const q of b.questions) {
      if (!visible.has(q.id)) continue;
      if (q.required && !isAnswered(q, answers)) errors[q.id] = 'Esta pregunta es obligatoria.';
      const n = numberError(q, answers[q.id]);
      if (n) errors[q.id] = n;
    }
  }
  return errors;
}

/**
 * Al completar se eliminan respuestas, textos "Otro" y notas de preguntas ocultas o de opciones
 * desmarcadas, para no exportar datos incoherentes. En borrador se conservan.
 */
export function purge(def: InstrumentDef, answers: Answers, notes: Notes): { answers: Answers; notes: Notes } {
  const visible = visibleIds(def, answers);
  const outA: Answers = {};
  const outN: Notes = {};
  for (const b of def.blocks) {
    for (const q of b.questions) {
      if (!visible.has(q.id)) continue;
      let v = answers[q.id];
      if (q.optionsFrom && hasValue(v)) {
        const allowed = optionsOf(q, answers).map((o) => o.value);
        v = asList(v).every((x) => allowed.includes(x)) ? v : undefined;
      }
      if (hasValue(v)) outA[q.id] = v!;
      const other = answers[otherKey(q.id)];
      if (q.otherValue && asList(v).includes(q.otherValue) && typeof other === 'string' && other.trim()) {
        outA[otherKey(q.id)] = other.trim();
      }
      if (q.note && notes[q.id]?.trim()) outN[q.id] = notes[q.id]!.trim();
    }
  }
  return { answers: outA, notes: outN };
}

/** Alterna una opción múltiple respetando las opciones exclusivas ("Ninguno"). */
export function toggleOption(q: Question, current: AnswerValue | undefined, option: string): string[] {
  const list = asList(current);
  const exclusive = q.exclusive ?? [];
  if (exclusive.includes(option)) return list.includes(option) ? [] : [option];
  const rest = list.filter((x) => !exclusive.includes(x));
  return rest.includes(option) ? rest.filter((x) => x !== option) : [...rest, option];
}

/** "Ocurrió al menos una vez" en una pregunta de frecuencia (ni Nunca ni No sabe). */
export const happened = (v: AnswerValue | undefined) => typeof v === 'string' && v !== '' && v !== 'nunca' && v !== 'no_sabe';

/** Sugerencias para las preguntas vacías de un bloque que las tienen (`suggest`). */
export function blockSuggestions(b: Block, answers: Answers, visible: Set<string>): Answers {
  const out: Answers = {};
  for (const q of b.questions) {
    if (!q.suggest || !visible.has(q.id) || hasValue(answers[q.id])) continue;
    const s = q.suggest(answers);
    if (s.length > 0) out[q.id] = s;
  }
  return out;
}

export const allQuestions = (def: InstrumentDef) => def.blocks.flatMap((b) => b.questions);
