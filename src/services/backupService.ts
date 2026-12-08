import { db } from '../db/database';
import {
  SCHEMA_VERSION,
  type AnswerValue,
  type BackupFile,
  type Establishment,
  type GeoPoint,
  type Interview,
  type Observation,
  type Visit,
} from '../types/models';
import { downloadFile } from '../utils/download';
import { fileStamp } from '../utils/format';
import { UUID_RE } from '../utils/uuid';
import { nextCode } from '../utils/establishmentForm';
import { INSTRUMENTS } from '../catalog';
import { normalizeParking } from '../catalog/establishment';
import { allQuestions, validate } from '../catalog/rules';
import type { Question } from '../catalog/types';

// ---------- Exportación ----------

export async function buildBackup(): Promise<BackupFile> {
  const [establishments, interviews, observations, visits] = await Promise.all([
    db.establishments.toArray(),
    db.interviews.toArray(),
    db.observations.toArray(),
    db.visits.toArray(),
  ]);
  return { app: 'hospedaya-research', schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), establishments, interviews, observations, visits };
}

export async function exportJson(): Promise<BackupFile> {
  const backup = await buildBackup();
  downloadFile(JSON.stringify(backup, null, 2), `hospedaya-respaldo-${fileStamp()}.json`, 'application/json');
  return backup;
}

// ---------- Validación ----------

export class ImportError extends Error {}
class Invalid extends Error {}

const MAX_FILE_BYTES = 20 * 1024 * 1024;
type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const fail = (msg: string): never => {
  throw new Invalid(msg);
};
const reqStr = (o: Obj, k: string, label: string) => (typeof o[k] === 'string' && (o[k] as string).trim() ? (o[k] as string).trim() : fail(`falta ${label}`));
const optStr = (o: Obj, k: string) => (typeof o[k] === 'string' && (o[k] as string).trim() ? (o[k] as string).trim() : undefined);
const optInt = (o: Obj, k: string) => {
  const v = o[k];
  if (v === undefined || v === null || v === '') return undefined;
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 99_999 ? v : fail(`${k} no es un número válido`);
};
const strArr = (o: Obj, k: string) => (Array.isArray(o[k]) ? (o[k] as unknown[]).filter((x): x is string => typeof x === 'string') : []);
const id = (o: Obj, k: string) => (typeof o[k] === 'string' && UUID_RE.test(o[k] as string) ? (o[k] as string) : fail(`${k} no es un identificador válido`));
const isoDate = (o: Obj, k: string) => {
  const v = o[k];
  return typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : fail(`${k} no es una fecha válida`);
};
const optIsoDate = (o: Obj, k: string) => (o[k] === undefined ? undefined : isoDate(o, k));
function oneOf<T extends string>(o: Obj, k: string, values: readonly T[], opt: true): T | undefined;
function oneOf<T extends string>(o: Obj, k: string, values: readonly T[], opt?: false): T;
function oneOf<T extends string>(o: Obj, k: string, values: readonly T[], opt = false): T | undefined {
  const v = o[k];
  if (opt && (v === undefined || v === '')) return undefined;
  return values.includes(v as T) ? (v as T) : fail(`${k} tiene un valor no reconocido`);
}
function optGeo(o: Obj): GeoPoint | undefined {
  const g = o.geo;
  if (!isObj(g)) return undefined;
  const { latitude: lat, longitude: lng, accuracy } = g;
  if (typeof lat !== 'number' || typeof lng !== 'number' || Math.abs(lat) > 90 || Math.abs(lng) > 180) return undefined;
  return { latitude: lat, longitude: lng, accuracy: typeof accuracy === 'number' ? accuracy : 0, capturedAt: optIsoDate(g, 'capturedAt') ?? new Date(0).toISOString() };
}

export function parseEstablishment(o: Obj): Establishment {
  return {
    id: id(o, 'id'),
    code: reqStr(o, 'code', 'el código').toUpperCase(),
    name: reqStr(o, 'name', 'el nombre'),
    location: optStr(o, 'location') ?? '',
    geo: optGeo(o),
    type: oneOf(o, 'type', ['hotel', 'hostal', 'hospedaje', 'otro'] as const, true),
    typeOther: optStr(o, 'typeOther'),
    roomCount: optInt(o, 'roomCount'),
    roomTypes: strArr(o, 'roomTypes'),
    roomTypesOther: optStr(o, 'roomTypesOther'),
    staffCount: optInt(o, 'staffCount'),
    permanentReception: oneOf(o, 'permanentReception', ['si_24h', 'solo_dia', 'no', 'no_sabe'] as const, true),
    bookingChannels: strArr(o, 'bookingChannels'),
    website: oneOf(o, 'website', ['si', 'no', 'no_sabe'] as const, true),
    parking: normalizeParking(oneOf(o, 'parking', ['si', 'no', 'incluida', 'cobro', 'no_sabe'] as const, true)),
    parkingSpots: optInt(o, 'parkingSpots'),
    toolsUsed: strArr(o, 'toolsUsed'),
    toolsOther: optStr(o, 'toolsOther'),
    peakMonths: (Array.isArray(o.peakMonths) ? o.peakMonths : []).filter((m): m is number => Number.isInteger(m) && m >= 1 && m <= 12),
    seasonNote: optStr(o, 'seasonNote'),
    status: oneOf(o, 'status', ['identificado', 'visitado', 'no_participa', 'cerrado'] as const),
    observations: typeof o.observations === 'string' ? o.observations : '',
    createdAt: isoDate(o, 'createdAt'),
    updatedAt: isoDate(o, 'updatedAt'),
  };
}

const isAnswer = (v: unknown): v is AnswerValue =>
  v === null ||
  ['string', 'number', 'boolean'].includes(typeof v) ||
  (Array.isArray(v) && v.every((x) => typeof x === 'string')) ||
  (isObj(v) && Object.values(v).every((x) => typeof x === 'string'));

/** ¿El valor tiene la forma que espera el tipo de pregunta? */
function fitsType(q: Question, v: AnswerValue): boolean {
  if (v === null) return true;
  switch (q.type) {
    case 'single':
    case 'frequency':
    case 'text':
    case 'longtext':
      return typeof v === 'string';
    case 'multi':
    case 'months':
      return Array.isArray(v);
    case 'scale':
      return typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 5;
    case 'number':
      return typeof v === 'number' && Number.isFinite(v);
    case 'yesno':
      return typeof v === 'boolean';
    case 'matrix':
      return isObj(v);
  }
}

/**
 * Valida la entrevista contra el catálogo de su instrumento: versión no más nueva que la de la
 * app, respuestas con el tipo correcto y, si es de la versión actual y está completa, sin
 * obligatorias pendientes. Las claves desconocidas (preguntas de versiones anteriores) se conservan.
 */
function checkAgainstCatalog(i: Interview): void {
  const def = INSTRUMENTS[i.instrument];
  if (!def) return;
  if (i.catalogVersion > def.version) fail(`se hizo con una versión más nueva del cuestionario (v${i.catalogVersion}); actualiza la app`);
  const questions = new Map(allQuestions(def).map((q) => [q.id, q]));
  for (const [key, v] of Object.entries(i.answers)) {
    if (key.endsWith('.otro')) {
      if (typeof v !== 'string') fail(`el texto «Otro» de ${key.slice(0, -5)} no es texto`);
      continue;
    }
    const q = questions.get(key);
    if (q && !fitsType(q, v)) fail(`la respuesta de ${key} no corresponde al tipo de pregunta`);
  }
  if (i.status === 'completa' && i.catalogVersion === def.version) {
    const missing = Object.keys(validate(def, i.answers));
    if (missing.length > 0) fail(`está completa pero le faltan respuestas válidas (${missing.join(', ')})`);
  }
}

export function parseInterview(o: Obj): Interview {
  const interview = parseInterviewShape(o);
  checkAgainstCatalog(interview);
  return interview;
}

function parseInterviewShape(o: Obj): Interview {
  const answers = isObj(o.answers) ? o.answers : fail('faltan las respuestas');
  const notes = isObj(o.notes) ? o.notes : {};
  return {
    id: id(o, 'id'),
    code: reqStr(o, 'code', 'el código'),
    establishmentId: id(o, 'establishmentId'),
    respondentRole: oneOf(o, 'respondentRole', ['propietario', 'administrador', 'recepcionista', 'otro'] as const),
    respondentRoleOther: optStr(o, 'respondentRoleOther'),
    instrument: oneOf(o, 'instrument', ['B', 'C'] as const),
    consent: oneOf(o, 'consent', ['si', 'anonimo'] as const),
    catalogVersion: typeof o.catalogVersion === 'number' ? o.catalogVersion : fail('falta la versión del catálogo'),
    answers: Object.fromEntries(Object.entries(answers).filter(([, v]) => isAnswer(v))) as Record<string, AnswerValue>,
    notes: Object.fromEntries(Object.entries(notes).filter(([, v]) => typeof v === 'string')) as Record<string, string>,
    status: oneOf(o, 'status', ['borrador', 'completa'] as const),
    startedAt: isoDate(o, 'startedAt'),
    completedAt: optIsoDate(o, 'completedAt'),
    updatedAt: isoDate(o, 'updatedAt'),
  };
}

export function parseObservation(o: Obj): Observation {
  return {
    id: id(o, 'id'),
    establishmentId: id(o, 'establishmentId'),
    category: oneOf(o, 'category', ['reservas', 'habitaciones', 'tarifas', 'pagos', 'recepcion', 'limpieza', 'reportes', 'tecnologia', 'otros'] as const),
    categoryOther: optStr(o, 'categoryOther'),
    description: reqStr(o, 'description', 'la descripción'),
    evidence: optStr(o, 'evidence'),
    comments: optStr(o, 'comments'),
    observedAt: isoDate(o, 'observedAt'),
    createdAt: isoDate(o, 'createdAt'),
    updatedAt: isoDate(o, 'updatedAt'),
  };
}

export function parseVisit(o: Obj): Visit {
  const outcome = oneOf(o, 'outcome', ['no_estaba', 'volver', 'no_participa'] as const);
  const refused = outcome === 'no_participa';
  return {
    id: id(o, 'id'),
    establishmentId: id(o, 'establishmentId'),
    visitedAt: isoDate(o, 'visitedAt'),
    outcome,
    reason: refused ? oneOf(o, 'reason', ['no_da_info', 'sin_tiempo', 'desconfia', 'tiene_sistema', 'otro'] as const, true) : undefined,
    reasonOther: refused ? optStr(o, 'reasonOther') : undefined,
    returnAt: refused ? undefined : optIsoDate(o, 'returnAt'),
    note: optStr(o, 'note'),
    createdAt: isoDate(o, 'createdAt'),
    updatedAt: isoDate(o, 'updatedAt'),
  };
}

// ---------- Análisis e importación ----------

export type Kind = 'establishments' | 'interviews' | 'observations' | 'visits';
export const KIND_LABEL: Record<Kind, [string, string]> = {
  establishments: ['establecimiento', 'establecimientos'],
  interviews: ['entrevista', 'entrevistas'],
  observations: ['observación', 'observaciones'],
  visits: ['visita', 'visitas'],
};

export interface InvalidRecord {
  kind: Kind;
  index: number;
  label: string;
  reason: string;
}

export interface KindAnalysis<T> {
  valid: T[];
  /** Ids que ya existen en este dispositivo. */
  existing: Set<string>;
}

export interface ImportAnalysis {
  fileName: string;
  establishments: KindAnalysis<Establishment>;
  interviews: KindAnalysis<Interview>;
  observations: KindAnalysis<Observation>;
  visits: KindAnalysis<Visit>;
  invalid: InvalidRecord[];
}

export type ImportMode = 'onlyNew' | 'replaceExisting';

/** Si un id aparece repetido en el archivo, se queda la versión modificada más recientemente. */
function dedupe<T extends { id: string; updatedAt: string }>(items: T[]): T[] {
  const map = new Map<string, T>();
  for (const it of items) {
    const prev = map.get(it.id);
    if (!prev || it.updatedAt > prev.updatedAt) map.set(it.id, it);
  }
  return [...map.values()];
}

function parseList<T>(kind: Kind, raw: unknown, parse: (o: Obj) => T, invalid: InvalidRecord[]): T[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) throw new ImportError(`El archivo no tiene una lista válida de ${KIND_LABEL[kind][1]}.`);
  const out: T[] = [];
  raw.forEach((item, index) => {
    const label = isObj(item) && typeof item.name === 'string' ? item.name : isObj(item) && typeof item.code === 'string' ? item.code : `${KIND_LABEL[kind][0]} n.º ${index + 1}`;
    try {
      if (!isObj(item)) fail('no es un registro');
      out.push(parse(item as Obj));
    } catch (e) {
      if (!(e instanceof Invalid)) throw e;
      invalid.push({ kind, index, label, reason: e.message });
    }
  });
  return out;
}

export async function analyzeImportFile(file: File): Promise<ImportAnalysis> {
  if (file.size > MAX_FILE_BYTES) throw new ImportError('El archivo supera los 20 MB.');
  let json: unknown;
  try {
    json = JSON.parse(await file.text());
  } catch {
    throw new ImportError('El archivo no es un JSON válido.');
  }
  if (!isObj(json) || json.app !== 'hospedaya-research') throw new ImportError('El archivo no es un respaldo de HospedaYa Research.');
  if (typeof json.schemaVersion !== 'number' || json.schemaVersion > SCHEMA_VERSION) {
    throw new ImportError('El respaldo es de una versión más nueva de la app. Actualiza la app e intenta de nuevo.');
  }

  const invalid: InvalidRecord[] = [];
  const establishments = dedupe(parseList('establishments', json.establishments, parseEstablishment, invalid));
  const interviews = dedupe(parseList('interviews', json.interviews, parseInterview, invalid));
  const observations = dedupe(parseList('observations', json.observations, parseObservation, invalid));
  // Los respaldos v1 no traen visitas.
  const visits = dedupe(parseList('visits', json.visits, parseVisit, invalid));

  // Integridad: cada entrevista u observación debe apuntar a un establecimiento del archivo o del dispositivo.
  const knownEst = new Set([...establishments.map((e) => e.id), ...((await db.establishments.toCollection().primaryKeys()) as string[])]);
  const keepLinked = <T extends { id: string; establishmentId: string; code?: string }>(kind: Kind, items: T[]) =>
    items.filter((it, index) => {
      if (knownEst.has(it.establishmentId)) return true;
      invalid.push({ kind, index, label: it.code ?? it.id, reason: 'su establecimiento no está en el archivo ni en este dispositivo' });
      return false;
    });
  const linkedInterviews = keepLinked('interviews', interviews);
  const linkedObservations = keepLinked('observations', observations);
  const linkedVisits = keepLinked('visits', visits);

  const existing = async (table: Kind, ids: string[]) =>
    new Set((await db.table(table).bulkGet(ids)).filter(Boolean).map((r: { id: string }) => r.id));

  return {
    fileName: file.name,
    establishments: { valid: establishments, existing: await existing('establishments', establishments.map((e) => e.id)) },
    interviews: { valid: linkedInterviews, existing: await existing('interviews', linkedInterviews.map((i) => i.id)) },
    observations: { valid: linkedObservations, existing: await existing('observations', linkedObservations.map((o) => o.id)) },
    visits: { valid: linkedVisits, existing: await existing('visits', linkedVisits.map((v) => v.id)) },
    invalid,
  };
}

export const toWrite = <T extends { id: string }>(k: KindAnalysis<T>, mode: ImportMode) =>
  mode === 'onlyNew' ? k.valid.filter((r) => !k.existing.has(r.id)) : k.valid;

export interface ImportResult {
  establishments: number;
  interviews: number;
  observations: number;
  visits: number;
  /** Códigos de establecimiento cambiados porque otro equipo ya los usaba. */
  recoded: number;
}

/** Escribe todo en una sola transacción: si algo falla, no se importa nada. */
export async function applyImport(a: ImportAnalysis, mode: ImportMode): Promise<ImportResult> {
  const establishments = toWrite(a.establishments, mode).map((e) => ({ ...e }));
  const interviews = toWrite(a.interviews, mode);
  const observations = toWrite(a.observations, mode);
  const visits = toWrite(a.visits, mode);
  let recoded = 0;

  await db.transaction('rw', [db.establishments, db.interviews, db.observations, db.visits], async () => {
    // Dos dispositivos pueden haber usado el mismo código (EST-001): se reasigna para que siga siendo único.
    const current = await db.establishments.toArray();
    const writeIds = new Set(establishments.map((e) => e.id));
    const taken = new Map(current.filter((e) => !writeIds.has(e.id)).map((e) => [e.code.toUpperCase(), e.id]));
    for (const e of establishments) {
      if (taken.has(e.code.toUpperCase())) {
        e.code = nextCode('EST', [...taken.keys()]);
        recoded++;
      }
      taken.set(e.code.toUpperCase(), e.id);
    }
    await db.establishments.bulkPut(establishments);
    await db.interviews.bulkPut(interviews);
    await db.observations.bulkPut(observations);
    await db.visits.bulkPut(visits);
  });

  return { establishments: establishments.length, interviews: interviews.length, observations: observations.length, visits: visits.length, recoded };
}
