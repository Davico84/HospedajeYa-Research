import { db } from './database';
import type { Observation } from '../types/models';
import { uuid } from '../utils/uuid';

export type ObservationData = Omit<Observation, 'id' | 'createdAt' | 'updatedAt'>;

/** Borrador del formulario: uno por establecimiento para una observación nueva, uno por observación al editar. */
export const observationDraftKey = (o: { id?: string; establishmentId: string }) =>
  o.id ? `observation:${o.id}` : `observation:new:${o.establishmentId}`;

export const getObservation = (id: string) => db.observations.get(id);

export async function createObservation(data: ObservationData): Promise<Observation> {
  return db.transaction('rw', [db.observations, db.establishments, db.drafts], async () => {
    if (!(await db.establishments.get(data.establishmentId))) throw new Error('El establecimiento ya no existe.');
    const now = new Date().toISOString();
    const record: Observation = { ...data, id: uuid(), createdAt: now, updatedAt: now };
    await db.observations.add(record);
    await db.drafts.delete(observationDraftKey({ establishmentId: data.establishmentId }));
    // Observar en el lugar implica haberlo visitado, igual que al entrevistar.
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

export async function updateObservation(id: string, data: ObservationData): Promise<void> {
  await db.transaction('rw', [db.observations, db.drafts], async () => {
    const current = await db.observations.get(id);
    if (!current) throw new Error('La observación ya no existe.');
    await db.observations.put({ ...current, ...data, id, updatedAt: new Date().toISOString() });
    await db.drafts.delete(observationDraftKey({ id, establishmentId: data.establishmentId }));
  });
}

export async function deleteObservation(id: string): Promise<void> {
  await db.transaction('rw', [db.observations, db.drafts], async () => {
    await db.observations.delete(id);
    await db.drafts.delete(`observation:${id}`);
  });
}
