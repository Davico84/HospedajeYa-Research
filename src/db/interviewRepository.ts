import { db } from './database';
import type { Consent, InstrumentId, Interview, RespondentRole } from '../types/models';
import type { InstrumentDef } from '../catalog/types';
import { purge, type Answers, type Notes } from '../catalog/rules';
import { uuid } from '../utils/uuid';
import { nextCode } from '../utils/establishmentForm';

/** Borrador de edición de una entrevista ya completa (no toca el registro hasta guardar). */
export const interviewEditDraftKey = (id: string) => `interview:${id}`;

export const getInterview = (id: string) => db.interviews.get(id);

export interface NewInterview {
  establishmentId: string;
  respondentRole: RespondentRole;
  respondentRoleOther?: string;
  instrument: InstrumentId;
  consent: Consent;
  catalogVersion: number;
}

/** Crea la entrevista como borrador desde el inicio: sobrevive a cerrar o recargar la app. */
export async function createInterview(data: NewInterview): Promise<Interview> {
  return db.transaction('rw', db.interviews, db.establishments, async () => {
    if (!(await db.establishments.get(data.establishmentId))) throw new Error('El establecimiento ya no existe.');
    const codes = (await db.interviews.toCollection().toArray()).map((i) => i.code);
    const now = new Date().toISOString();
    const record: Interview = {
      ...data,
      id: uuid(),
      code: nextCode('ENT', codes),
      answers: {},
      notes: {},
      status: 'borrador',
      startedAt: now,
      updatedAt: now,
    };
    await db.interviews.add(record);
    // Entrevistar implica haber visitado: avanza el estado si seguía como identificado.
    await db.establishments
      .where('id')
      .equals(data.establishmentId)
      .modify((e) => {
        if (e.status === 'identificado') {
          e.status = 'visitado';
          e.updatedAt = now;
        }
      });
    return record;
  });
}

/** Autoguardado de un borrador: escribe respuestas tal cual (sin limpiar ocultas). */
export async function saveInterviewProgress(id: string, answers: Answers, notes: Notes): Promise<void> {
  await db.interviews
    .where('id')
    .equals(id)
    .modify((i) => {
      if (i.status !== 'borrador') return; // una completa solo cambia al guardar explícitamente
      i.answers = answers;
      i.notes = notes;
      i.updatedAt = new Date().toISOString();
    });
}

/**
 * Completa o guarda cambios de una completa: limpia respuestas ocultas, marca `completedAt`
 * solo la primera vez y actualiza `updatedAt`. Guarda la versión del catálogo con la que se
 * validó, por si la entrevista empezó con una anterior.
 */
export async function completeInterview(id: string, def: InstrumentDef, answers: Answers, notes: Notes): Promise<void> {
  const clean = purge(def, answers, notes);
  await db.transaction('rw', db.interviews, db.drafts, async () => {
    const current = await db.interviews.get(id);
    if (!current) throw new Error('La entrevista ya no existe.');
    const now = new Date().toISOString();
    await db.interviews.put({
      ...current,
      answers: clean.answers,
      notes: clean.notes,
      status: 'completa',
      catalogVersion: def.version,
      completedAt: current.completedAt ?? now,
      updatedAt: now,
    });
    await db.drafts.delete(interviewEditDraftKey(id));
  });
}

export async function deleteInterview(id: string): Promise<void> {
  await db.transaction('rw', db.interviews, db.drafts, async () => {
    await db.interviews.delete(id);
    await db.drafts.delete(interviewEditDraftKey(id));
  });
}
