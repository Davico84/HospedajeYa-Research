import { db } from './database';
import type { Establishment } from '../types/models';
import { uuid } from '../utils/uuid';
import { nextCode } from '../utils/establishmentForm';

export type EstablishmentData = Omit<Establishment, 'id' | 'createdAt' | 'updatedAt'>;

export const NEW_ESTABLISHMENT_DRAFT = 'establishment:new';
export const establishmentDraftKey = (id?: string) => (id ? `establishment:${id}` : NEW_ESTABLISHMENT_DRAFT);

export const getEstablishment = (id: string) => db.establishments.get(id);

export const getAllEstablishments = () => db.establishments.orderBy('updatedAt').reverse().toArray();

export async function suggestEstablishmentCode(): Promise<string> {
  return nextCode('EST', (await db.establishments.orderBy('code').keys()) as string[]);
}

/** El código identifica al establecimiento en informes: no puede repetirse. */
export async function isCodeTaken(code: string, exceptId?: string): Promise<boolean> {
  const same = await db.establishments.where('code').equalsIgnoreCase(code.trim()).toArray();
  return same.some((e) => e.id !== exceptId);
}

export async function createEstablishment(data: EstablishmentData): Promise<Establishment> {
  const now = new Date().toISOString();
  const record: Establishment = { ...data, id: uuid(), createdAt: now, updatedAt: now };
  await db.transaction('rw', db.establishments, db.drafts, async () => {
    await db.establishments.add(record);
    await db.drafts.delete(NEW_ESTABLISHMENT_DRAFT);
  });
  return record;
}

export async function updateEstablishment(id: string, data: EstablishmentData): Promise<void> {
  await db.transaction('rw', db.establishments, db.drafts, async () => {
    const current = await db.establishments.get(id);
    if (!current) throw new Error('El establecimiento ya no existe.');
    await db.establishments.put({ ...current, ...data, id, updatedAt: new Date().toISOString() });
    await db.drafts.delete(establishmentDraftKey(id));
  });
}

export async function countDependents(id: string): Promise<{ interviews: number; observations: number }> {
  const [interviews, observations] = await Promise.all([
    db.interviews.where('establishmentId').equals(id).count(),
    db.observations.where('establishmentId').equals(id).count(),
  ]);
  return { interviews, observations };
}

/** Borra el establecimiento junto con sus entrevistas, observaciones, visitas y borradores (todo o nada). */
export async function deleteEstablishment(id: string): Promise<void> {
  await db.transaction('rw', [db.establishments, db.interviews, db.observations, db.visits, db.drafts], async () => {
    const interviewIds = (await db.interviews.where('establishmentId').equals(id).primaryKeys()) as string[];
    await db.interviews.bulkDelete(interviewIds);
    const observationIds = (await db.observations.where('establishmentId').equals(id).primaryKeys()) as string[];
    await db.observations.bulkDelete(observationIds);
    await db.visits.where('establishmentId').equals(id).delete();
    await db.drafts.bulkDelete([
      establishmentDraftKey(id),
      `observation:new:${id}`,
      ...observationIds.map((o) => `observation:${o}`),
      ...interviewIds.map((i) => `interview:${i}`),
    ]);
    await db.establishments.delete(id);
  });
}

export async function getDraft<T>(key: string): Promise<{ values: T; updatedAt: string } | undefined> {
  const d = await db.drafts.get(key);
  return d && { values: d.values as T, updatedAt: d.updatedAt };
}

export async function saveDraft(key: string, values: unknown): Promise<void> {
  await db.drafts.put({ key, values, updatedAt: new Date().toISOString() });
}

export const deleteDraft = (key: string) => db.drafts.delete(key);
