import { db } from './database';
import type { Visit } from '../types/models';
import { uuid } from '../utils/uuid';

export type VisitData = Omit<Visit, 'id' | 'createdAt' | 'updatedAt'>;

export const getVisit = (id: string) => db.visits.get(id);

/** Aplica el resultado al estado: no quiere participar → No participa; otro → al menos Visitado. */
async function applyStatus(establishmentId: string, outcome: Visit['outcome'], now: string) {
  await db.establishments
    .where('id')
    .equals(establishmentId)
    .modify((e) => {
      const next = outcome === 'no_participa' ? 'no_participa' : e.status === 'identificado' ? 'visitado' : e.status;
      if (next !== e.status) {
        e.status = next;
        e.updatedAt = now;
      }
    });
}

export async function createVisit(data: VisitData): Promise<Visit> {
  return db.transaction('rw', [db.visits, db.establishments], async () => {
    if (!(await db.establishments.get(data.establishmentId))) throw new Error('El establecimiento ya no existe.');
    const now = new Date().toISOString();
    const record: Visit = { ...data, id: uuid(), createdAt: now, updatedAt: now };
    await db.visits.add(record);
    await applyStatus(data.establishmentId, data.outcome, now);
    return record;
  });
}

export async function updateVisit(id: string, data: VisitData): Promise<void> {
  await db.transaction('rw', [db.visits, db.establishments], async () => {
    const current = await db.visits.get(id);
    if (!current) throw new Error('La visita ya no existe.');
    const now = new Date().toISOString();
    await db.visits.put({ ...current, ...data, id, updatedAt: now });
    if (data.outcome !== current.outcome) await applyStatus(data.establishmentId, data.outcome, now);
  });
}

export const deleteVisit = (id: string) => db.visits.delete(id);
