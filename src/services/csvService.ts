import { db } from '../db/database';
import { INSTRUMENTS, ROLE_OPTIONS, CONSENT_OPTIONS } from '../catalog';
import { formatAnswer } from '../catalog/format';
import { PARKING_OPTIONS, STATUS_OPTIONS, TYPE_OPTIONS, WEBSITE_OPTIONS, labelOf, normalizeParking } from '../catalog/establishment';
import { categoryLabel } from '../catalog/observation';
import { outcomeLabel, reasonLabel } from '../catalog/visit';
import { otherKey, type InstrumentDef, type Question } from '../catalog/types';
import { openAnswers } from './statsService';
import type { Establishment, InstrumentId, Interview, Observation, Visit } from '../types/models';
import { downloadFile } from '../utils/download';
import { fileStamp } from '../utils/format';
import { buildZip } from '../utils/zip';

export type CsvSeparator = ';' | ',';
type Cell = string | number | undefined;
type Column<T> = [header: string, get: (row: T) => Cell];

export interface CsvOptions {
  sep: CsvSeparator;
  /**
   * Informes: el establecimiento se identifica solo por su código; se omiten nombre, dirección
   * y coordenadas, que lo identificarían igual.
   */
  codesOnly: boolean;
}

export function csvCell(value: Cell, sep: CsvSeparator): string {
  if (value === undefined || value === '') return '';
  let text: string;
  if (typeof value === 'number') {
    // Con ';' Excel en configuración latina espera coma decimal.
    text = sep === ';' ? String(value).replace('.', ',') : String(value);
  } else {
    text = value;
    // Evita que Excel interprete el texto como fórmula (inyección CSV).
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  }
  if (text.includes(sep) || /["\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
  return text;
}

/** UTF-8 con BOM (tildes y ñ correctas en Excel) y saltos CRLF. */
export function toCsv<T>(columns: Column<T>[], rows: T[], sep: CsvSeparator): string {
  const lines = [columns.map(([h]) => csvCell(h, sep)).join(sep)];
  for (const r of rows) lines.push(columns.map(([, get]) => csvCell(get(r), sep)).join(sep));
  return '﻿' + lines.join('\r\n') + '\r\n';
}

const pad = (n: number) => String(n).padStart(2, '0');
/** Fecha y hora local legible para Excel: 2026-12-04 17:30. */
export function localDateTime(iso: string | undefined): string | undefined {
  if (!iso) return undefined;
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const MULTI_SEP = ' | ';

// ---------- Establecimientos ----------

function establishmentColumns(o: CsvOptions, completedCount: Map<string, number>): Column<Establishment>[] {
  const identifying: Column<Establishment>[] = o.codesOnly
    ? []
    : [
        ['Nombre', (e) => e.name],
        ['Dirección o referencia', (e) => e.location],
        ['Latitud', (e) => e.geo?.latitude],
        ['Longitud', (e) => e.geo?.longitude],
        ['Precisión GPS (m)', (e) => e.geo?.accuracy],
      ];
  return [
    ['Código', (e) => e.code],
    ...identifying,
    ['Tipo', (e) => labelOf(TYPE_OPTIONS, e.type)],
    ['Tipo (otro)', (e) => e.typeOther],
    ['Cochera', (e) => labelOf(PARKING_OPTIONS, normalizeParking(e.parking))],
    ['Sitio web propio', (e) => labelOf(WEBSITE_OPTIONS, e.website)],
    ['Estado', (e) => labelOf(STATUS_OPTIONS, e.status)],
    ['Entrevistas completas', (e) => completedCount.get(e.id) ?? 0],
    ['Observaciones del investigador', (e) => e.observations],
    ['Registrado', (e) => localDateTime(e.createdAt)],
    ['Última modificación', (e) => localDateTime(e.updatedAt)],
  ];
}

// ---------- Entrevistas ----------

/** Una columna por pregunta en el orden del catálogo; "Otro" y nota en columnas aparte; matriz: una por fila. */
function questionColumns(def: InstrumentDef): Column<Interview>[] {
  const cols: Column<Interview>[] = [];
  const head = (q: Question, suffix?: string) => `${q.id}${suffix ? ` ${suffix}` : ''} · ${q.label}`;
  for (const b of def.blocks) {
    for (const q of b.questions) {
      if (q.type === 'matrix') {
        const scale = q.options ?? [];
        for (const r of q.rows ?? []) {
          cols.push([
            `${q.id}.${r.value} · ${q.label} ${r.label}`,
            (i) => {
              const v = i.answers[q.id];
              const x = v && typeof v === 'object' && !Array.isArray(v) ? v[r.value] : undefined;
              return x ? (scale.find((o) => o.value === x)?.label ?? x) : undefined;
            },
          ]);
        }
      } else if (q.type === 'number' || q.type === 'scale') {
        cols.push([head(q), (i) => (typeof i.answers[q.id] === 'number' ? (i.answers[q.id] as number) : undefined)]);
      } else {
        // El texto de "Otro" va en su propia columna, así que aquí solo la etiqueta de la opción.
        const { otherValue: _, ...plain } = q;
        cols.push([head(q), (i) => formatAnswer(plain, i.answers, MULTI_SEP)]);
      }
      if (q.otherValue) {
        cols.push([head(q, '(otro)'), (i) => (typeof i.answers[otherKey(q.id)] === 'string' ? (i.answers[otherKey(q.id)] as string) : undefined)]);
      }
      if (q.note) cols.push([head(q, '(nota)'), (i) => i.notes[q.id]]);
    }
  }
  return cols;
}

function interviewColumns(def: InstrumentDef, o: CsvOptions, est: Map<string, Establishment>): Column<Interview>[] {
  return [
    ['Código entrevista', (i) => i.code],
    ['Código establecimiento', (i) => est.get(i.establishmentId)?.code],
    ...(o.codesOnly ? [] : ([['Establecimiento', (i) => est.get(i.establishmentId)?.name]] as Column<Interview>[])),
    ['Perfil', (i) => labelOf(ROLE_OPTIONS, i.respondentRole)],
    ['Perfil (otro)', (i) => i.respondentRoleOther],
    ['Consentimiento', (i) => labelOf(CONSENT_OPTIONS, i.consent)],
    ['Estado', (i) => (i.status === 'completa' ? 'Completa' : 'Borrador')],
    ['Versión del catálogo', (i) => i.catalogVersion],
    ['Inicio', (i) => localDateTime(i.startedAt)],
    ['Completada', (i) => localDateTime(i.completedAt)],
    ...questionColumns(def),
  ];
}

// ---------- Observaciones ----------

function observationColumns(o: CsvOptions, est: Map<string, Establishment>): Column<Observation>[] {
  return [
    ['Código establecimiento', (x) => est.get(x.establishmentId)?.code],
    ...(o.codesOnly ? [] : ([['Establecimiento', (x) => est.get(x.establishmentId)?.name]] as Column<Observation>[])),
    ['Fecha y hora', (x) => localDateTime(x.observedAt)],
    ['Categoría', (x) => categoryLabel(x.category)],
    ['Categoría (otra)', (x) => x.categoryOther],
    ['Descripción', (x) => x.description],
    ['Evidencia o ejemplo', (x) => x.evidence],
    ['Comentarios', (x) => x.comments],
  ];
}

function visitColumns(o: CsvOptions, est: Map<string, Establishment>): Column<Visit>[] {
  return [
    ['Código establecimiento', (x) => est.get(x.establishmentId)?.code],
    ...(o.codesOnly ? [] : ([['Establecimiento', (x) => est.get(x.establishmentId)?.name]] as Column<Visit>[])),
    ['Fecha y hora', (x) => localDateTime(x.visitedAt)],
    ['Resultado', (x) => outcomeLabel(x.outcome)],
    ['Motivo', (x) => reasonLabel(x)],
    ['Volver', (x) => (x.returnAt ? localDateTime(x.returnAt) : undefined)],
    ['Nota', (x) => x.note],
  ];
}

// ---------- Respuestas abiertas (formato largo) ----------

interface OpenRow {
  establishmentCode: string;
  interviewCode: string;
  instrument: InstrumentId;
  status: string;
  questionId: string;
  question: string;
  source: string;
  text: string;
}

const SOURCE_LABEL = { respuesta: 'Respuesta', otro: 'Otro', nota: 'Nota' } as const;

function openRows(interviews: Interview[], est: Map<string, Establishment>): OpenRow[] {
  const rows: OpenRow[] = [];
  const code = (id: string) => est.get(id)?.code ?? '';
  for (const id of ['B', 'C'] as const) {
    const def = INSTRUMENTS[id];
    if (!def) continue;
    for (const i of interviews.filter((x) => x.instrument === id)) {
      for (const g of openAnswers(def, [i], code)) {
        for (const a of g.answers) {
          rows.push({
            establishmentCode: a.establishmentCode,
            interviewCode: a.interviewCode,
            instrument: id,
            status: i.status === 'completa' ? 'Completa' : 'Borrador',
            questionId: g.q.id,
            question: g.q.label,
            source: SOURCE_LABEL[a.source],
            text: a.text,
          });
        }
      }
    }
  }
  return rows;
}

const OPEN_COLUMNS: Column<OpenRow>[] = [
  ['Código establecimiento', (r) => r.establishmentCode],
  ['Código entrevista', (r) => r.interviewCode],
  ['Instrumento', (r) => r.instrument],
  ['Estado', (r) => r.status],
  ['Pregunta', (r) => r.questionId],
  ['Texto de la pregunta', (r) => r.question],
  ['Origen', (r) => r.source],
  ['Respuesta', (r) => r.text],
];

// ---------- Archivos ----------

export type CsvFileId = 'establecimientos' | 'entrevistas-B' | 'entrevistas-C' | 'observaciones' | 'visitas' | 'respuestas-abiertas';

export interface CsvFile {
  id: CsvFileId;
  name: string;
  rows: number;
  content: string;
}

const byCode = <T extends { establishmentId: string }>(est: Map<string, Establishment>) => (a: T, b: T) =>
  (est.get(a.establishmentId)?.code ?? '').localeCompare(est.get(b.establishmentId)?.code ?? '');

/** Genera los seis CSV a partir de los datos (función pura: se prueba sin IndexedDB). */
export function buildCsvFiles(
  data: { establishments: Establishment[]; interviews: Interview[]; observations: Observation[]; visits?: Visit[] },
  o: CsvOptions,
  stamp = fileStamp(),
): CsvFile[] {
  const est = new Map(data.establishments.map((e) => [e.id, e]));
  const completedCount = new Map<string, number>();
  for (const i of data.interviews) if (i.status === 'completa') completedCount.set(i.establishmentId, (completedCount.get(i.establishmentId) ?? 0) + 1);
  const establishments = [...data.establishments].sort((a, b) => a.code.localeCompare(b.code));
  const interviews = [...data.interviews].sort((a, b) => a.code.localeCompare(b.code));
  const observations = [...data.observations].sort((a, b) => byCode(est)(a, b) || a.observedAt.localeCompare(b.observedAt));
  const visits = [...(data.visits ?? [])].sort((a, b) => byCode(est)(a, b) || a.visitedAt.localeCompare(b.visitedAt));
  const suffix = o.codesOnly ? '_codigos' : '';
  const file = (id: CsvFileId, rows: number, content: string): CsvFile => ({ id, name: `hospedaya_${id}${suffix}_${stamp}.csv`, rows, content });

  const files: CsvFile[] = [file('establecimientos', establishments.length, toCsv(establishmentColumns(o, completedCount), establishments, o.sep))];
  for (const id of ['B', 'C'] as const) {
    const def = INSTRUMENTS[id]!;
    const list = interviews.filter((i) => i.instrument === id);
    files.push(file(`entrevistas-${id}`, list.length, toCsv(interviewColumns(def, o, est), list, o.sep)));
  }
  files.push(file('observaciones', observations.length, toCsv(observationColumns(o, est), observations, o.sep)));
  files.push(file('visitas', visits.length, toCsv(visitColumns(o, est), visits, o.sep)));
  const open = openRows(interviews, est);
  files.push(file('respuestas-abiertas', open.length, toCsv(OPEN_COLUMNS, open, o.sep)));
  return files;
}

async function loadAll() {
  const [establishments, interviews, observations, visits] = await Promise.all([
    db.establishments.toArray(),
    db.interviews.toArray(),
    db.observations.toArray(),
    db.visits.toArray(),
  ]);
  return { establishments, interviews, observations, visits };
}

export async function exportCsv(id: CsvFileId, o: CsvOptions): Promise<CsvFile> {
  const f = buildCsvFiles(await loadAll(), o).find((x) => x.id === id)!;
  downloadFile(f.content, f.name, 'text/csv;charset=utf-8');
  return f;
}

/** Los seis CSV en un solo ZIP: una descarga en vez de seis (en el celular cada una pide permiso). */
export async function exportCsvZip(o: CsvOptions): Promise<CsvFile[]> {
  const stamp = fileStamp();
  const files = buildCsvFiles(await loadAll(), o, stamp);
  const zip = buildZip(files.map((f) => ({ name: f.name.replace(`_${stamp}`, ''), content: f.content })));
  downloadFile(zip as BlobPart, `hospedaya_csv${o.codesOnly ? '_codigos' : ''}_${stamp}.zip`, 'application/zip');
  return files;
}
