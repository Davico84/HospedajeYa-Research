import Dexie, { type EntityTable } from 'dexie';
import type { Establishment, FormDraft, Interview, Observation } from '../types/models';

export const DB_NAME = 'hospedaya_research';

export const db = new Dexie(DB_NAME) as Dexie & {
  establishments: EntityTable<Establishment, 'id'>;
  interviews: EntityTable<Interview, 'id'>;
  observations: EntityTable<Observation, 'id'>;
  drafts: EntityTable<FormDraft, 'key'>;
};

// Solo se indexan los campos usados para ordenar o filtrar; el resto se guarda igual.
db.version(1).stores({
  establishments: 'id, code, name, status, updatedAt',
  interviews: 'id, establishmentId, instrument, status, updatedAt',
  observations: 'id, establishmentId, category, observedAt',
  drafts: 'key',
});

// v2 (ficha v4, 2026-12-08): la cochera pasa a Sí / No / No se pudo saber.
db.version(2)
  .stores({})
  .upgrade((tx) =>
    tx
      .table('establishments')
      .toCollection()
      .modify((e: { parking?: string }) => {
        if (e.parking === 'incluida' || e.parking === 'cobro') e.parking = 'si';
      }),
  );
