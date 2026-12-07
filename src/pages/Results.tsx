import { useMemo, useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BarChart3, ChevronDown, MessageSquareText } from 'lucide-react';
import { EmptyState, PageTitle } from '../components/ui';
import { BarList, StatCard, StatShell } from '../components/StatCard';
import { db } from '../db/database';
import { INSTRUMENTS, INSTRUMENT_INFO } from '../catalog';
import {
  BOOKING_CHANNEL_OPTIONS,
  MONTHS,
  PARKING_OPTIONS,
  RECEPTION_OPTIONS,
  ROOM_TYPE_OPTIONS,
  TOOL_OPTIONS,
  TYPE_OPTIONS,
  WEBSITE_OPTIONS,
} from '../catalog/establishment';
import type { InstrumentDef } from '../catalog/types';
import { completed, fieldDistribution, isClosed, openAnswers, questionStat } from '../services/statsService';
import type { Establishment, InstrumentId, Interview } from '../types/models';

type View = 'resumen' | 'preguntas' | 'abiertas';
type Source = 'A' | InstrumentId;

const VIEWS: { value: View; label: string }[] = [
  { value: 'resumen', label: 'Resumen' },
  { value: 'preguntas', label: 'Preguntas' },
  { value: 'abiertas', label: 'Abiertas' },
];

/** Indicadores que pide el catálogo (sección «Resultados»), en ese orden. */
const SUMMARY: { title: string; items: string[] }[] = [
  { title: 'Cómo registran las reservas', items: ['B:b2.1', 'C:c1b', 'A:tools'] },
  { title: 'Problemas', items: ['B:b9.1', 'B:b9.2', 'C:c10', 'C:c11'] },
  { title: 'Frecuencia de incidentes', items: ['B:b2.5', 'B:b2.11', 'B:b5.11', 'B:b6.7'] },
  { title: 'Pagos', items: ['B:b5.1'] },
  { title: 'Comprobantes', items: ['B:b5.12', 'B:b5.13', 'B:b5.14', 'C:c5b'] },
  { title: 'Cambios de configuración y de habitación', items: ['B:b3.1', 'B:b3.5'] },
  { title: 'Visibilidad de la información', items: ['B:b7.1'] },
  { title: 'Interés y presupuesto', items: ['B:b9.7', 'B:b9.9', 'B:b9.10'] },
  { title: 'Prueba del sistema', items: ['B:b9.11'] },
];

const SHORT: Record<InstrumentId, string> = { B: 'B · Propietario o administrador', C: 'C · Recepción' };

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid gap-1 rounded-xl border-2 border-line-soft bg-white p-1"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`min-h-11 rounded-lg px-2 font-semibold transition-colors duration-150 motion-reduce:transition-none
              ${active ? 'bg-brand-700 text-white' : 'text-ink hover:bg-brand-50 active:bg-brand-100'}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Fold({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <details className="group rounded-2xl border-2 border-line-soft bg-white">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-bold text-ink hover:bg-brand-50 [&::-webkit-details-marker]:hidden">
        <span>
          {title} <span className="font-normal text-muted">· {count} preguntas</span>
        </span>
        <ChevronDown aria-hidden className="size-5 shrink-0 transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="flex flex-col gap-3 border-t-2 border-line-soft bg-surface p-3 sm:p-4">{children}</div>
    </details>
  );
}

function fichaStats(establishments: Establishment[]) {
  const months = MONTHS.map((m, i) => ({ value: String(i + 1), label: m }));
  return [
    { title: 'Tipo de establecimiento', dist: fieldDistribution(establishments, (e) => e.type, TYPE_OPTIONS, false) },
    { title: 'Tipos de habitaciones', dist: fieldDistribution(establishments, (e) => e.roomTypes, ROOM_TYPE_OPTIONS, true), sort: true },
    { title: '¿Cuenta con recepción permanente?', dist: fieldDistribution(establishments, (e) => e.permanentReception, RECEPTION_OPTIONS, false) },
    { title: '¿Tiene cochera?', dist: fieldDistribution(establishments, (e) => e.parking, PARKING_OPTIONS, false) },
    { title: '¿Por dónde aceptan reservas?', dist: fieldDistribution(establishments, (e) => e.bookingChannels, BOOKING_CHANNEL_OPTIONS, true), sort: true },
    { title: '¿Tiene sitio web propio?', dist: fieldDistribution(establishments, (e) => e.website, WEBSITE_OPTIONS, false) },
    { title: 'Herramientas para administrar el establecimiento', dist: fieldDistribution(establishments, (e) => e.toolsUsed, TOOL_OPTIONS, true), sort: true },
    { title: 'Meses de mayor demanda', dist: fieldDistribution(establishments, (e) => e.peakMonths.map(String), months, true) },
  ];
}

export function Results() {
  const data = useLiveQuery(async () => {
    const [establishments, interviews] = await Promise.all([db.establishments.toArray(), db.interviews.toArray()]);
    return { establishments, interviews };
  });
  const [view, setView] = useState<View>('resumen');
  const [source, setSource] = useState<Source>('B');

  const done = useMemo(() => {
    const all: Interview[] = data?.interviews ?? [];
    return { B: completed(all, 'B'), C: completed(all, 'C') };
  }, [data]);

  if (data === undefined) return <p className="text-lg">Cargando…</p>;
  const { establishments } = data;

  if (establishments.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <PageTitle>Resultados</PageTitle>
        <EmptyState icon={BarChart3} title="Sin datos todavía">
          Aquí aparecerán las estadísticas y las respuestas abiertas cuando registres establecimientos y completes entrevistas.
        </EmptyState>
      </div>
    );
  }

  const codes = new Map(establishments.map((e) => [e.id, e.code]));
  const estCode = (id: string) => codes.get(id) ?? 'Sin establecimiento';
  const total = done.B.length + done.C.length;
  const ficha = fichaStats(establishments);

  const statOf = (id: InstrumentId, qid: string) => {
    const def = INSTRUMENTS[id];
    const q = def?.blocks.flatMap((b) => b.questions).find((x) => x.id === qid);
    return def && q ? questionStat(def, q, done[id]) : undefined;
  };

  const sourceOptions = (withFicha: boolean) => [
    ...(withFicha ? [{ value: 'A' as Source, label: `Ficha (${establishments.length})` }] : []),
    { value: 'B' as Source, label: `B (${done.B.length})` },
    { value: 'C' as Source, label: `C (${done.C.length})` },
  ];
  const openSource: InstrumentId = source === 'A' ? 'B' : source;
  const def: InstrumentDef | undefined = source === 'A' ? undefined : INSTRUMENTS[source];

  return (
    <div className="flex flex-col gap-4">
      <PageTitle>Resultados</PageTitle>
      <p className="-mt-2 text-muted">
        {total === 0
          ? 'Todavía no hay entrevistas completas: por ahora solo hay datos de las fichas.'
          : `Basado en ${total} ${total === 1 ? 'entrevista completa' : 'entrevistas completas'} (B: ${done.B.length}, C: ${done.C.length}) y ${establishments.length} ${establishments.length === 1 ? 'ficha' : 'fichas'}. Los borradores no se cuentan.`}
        {total > 0 && total < 5 && ' Con tan pocas entrevistas, los porcentajes son solo orientativos.'}
      </p>

      <Segmented label="Vista" options={VIEWS} value={view} onChange={setView} />

      {view === 'resumen' &&
        SUMMARY.map((s) => (
          <Section key={s.title} title={s.title}>
            {s.items.map((item) => {
              if (item === 'A:tools') {
                const f = ficha.find((x) => x.title.startsWith('Herramientas'))!;
                return (
                  <StatShell key={item} title={f.title} tag="Ficha del establecimiento">
                    <BarList dist={f.dist} sort />
                  </StatShell>
                );
              }
              const [inst, qid] = item.split(':') as [InstrumentId, string];
              const stat = statOf(inst, qid);
              return stat && <StatCard key={item} stat={stat} tag={`${SHORT[inst]} · ${qid}`} />;
            })}
          </Section>
        ))}

      {view === 'preguntas' && (
        <>
          <Segmented label="Instrumento" options={sourceOptions(true)} value={source} onChange={setSource} />
          {source === 'A' ? (
            <div className="flex flex-col gap-3">
              {ficha.map((f) => (
                <StatShell key={f.title} title={f.title} tag="Ficha del establecimiento">
                  <BarList dist={f.dist} sort={f.sort} />
                </StatShell>
              ))}
            </div>
          ) : (
            def && (
              <div className="flex flex-col gap-3">
                <p className="text-muted">{INSTRUMENT_INFO[def.id].title}. Toca un bloque para ver sus preguntas.</p>
                {def.blocks.map((b) => {
                  const qs = b.questions.filter(isClosed);
                  if (qs.length === 0) return null;
                  return (
                    <Fold key={b.id} title={b.title} count={qs.length}>
                      {qs.map((q) => {
                        const stat = questionStat(def, q, done[def.id]);
                        return stat && <StatCard key={q.id} stat={stat} />;
                      })}
                    </Fold>
                  );
                })}
              </div>
            )
          )}
        </>
      )}

      {view === 'abiertas' && (
        <OpenAnswersView
          def={INSTRUMENTS[openSource]}
          interviews={done[openSource]}
          estCode={estCode}
          selector={<Segmented label="Instrumento" options={sourceOptions(false)} value={openSource} onChange={setSource} />}
        />
      )}
    </div>
  );
}

function OpenAnswersView({
  def,
  interviews,
  estCode,
  selector,
}: {
  def?: InstrumentDef;
  interviews: Interview[];
  estCode: (id: string) => string;
  selector: ReactNode;
}) {
  const groups = def ? openAnswers(def, interviews, estCode) : [];
  return (
    <>
      {selector}
      {groups.length === 0 ? (
        <EmptyState icon={MessageSquareText} title="Sin respuestas abiertas en entrevistas completas" />
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-muted">
            Textos libres, lo escrito en «Otro» y las notas del investigador. Se identifican por código, sin nombres.
          </p>
          {groups.map((g) => (
            <StatShell key={g.q.id} title={g.q.label} tag={`${g.q.id} · ${g.blockTitle}`}>
              <ul className="flex flex-col divide-y divide-line-soft">
                {g.answers.map((a, k) => (
                  <li key={k} className="flex flex-col gap-1 py-2.5 first:pt-0 last:pb-0">
                    <span className="text-sm font-semibold text-muted">
                      {a.establishmentCode} · {a.interviewCode}
                      {a.source === 'otro' && ' · Otro'}
                      {a.source === 'nota' && ' · Nota'}
                    </span>
                    <span className="break-words whitespace-pre-line text-ink">{a.text}</span>
                  </li>
                ))}
              </ul>
            </StatShell>
          ))}
        </div>
      )}
    </>
  );
}
