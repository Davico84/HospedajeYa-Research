import { useDeferredValue, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ChevronRight, Hotel, Plus, Search } from 'lucide-react';
import { Card, EmptyState, LinkButton, PageTitle } from '../components/ui';
import { SelectField } from '../components/fields';
import { InterviewedBadge, StatusBadge } from '../components/StatusBadge';
import { paths } from '../hooks/useHashRoute';
import { db } from '../db/database';
import { getAllEstablishments } from '../db/establishmentRepository';
import { STATUS_OPTIONS, TYPE_OPTIONS, labelOf } from '../catalog/establishment';
import { normalizeText } from '../utils/format';

const ALL = '';
const TYPE_FILTER = [{ value: ALL, label: 'Todos' }, ...TYPE_OPTIONS];
const STATUS_FILTER = [{ value: ALL, label: 'Todos' }, ...STATUS_OPTIONS];
const INTERVIEW_FILTER = [
  { value: ALL, label: 'Todos' },
  { value: 'con', label: 'Con entrevista' },
  { value: 'sin', label: 'Sin entrevista' },
];

export function Establishments() {
  const establishments = useLiveQuery(getAllEstablishments);
  // Entrevistas completas por establecimiento (para el filtro y la insignia).
  const completed = useLiveQuery(async () => {
    const map = new Map<string, number>();
    await db.interviews.where('status').equals('completa').each((i) => map.set(i.establishmentId, (map.get(i.establishmentId) ?? 0) + 1));
    return map;
  });
  const [query, setQuery] = useState('');
  const [type, setType] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [interview, setInterview] = useState(ALL);
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const q = normalizeText(deferredQuery);
    return (establishments ?? []).filter((e) => {
      if (q && !normalizeText(`${e.name} ${e.code}`).includes(q)) return false;
      if (type && e.type !== type) return false;
      if (status && e.status !== status) return false;
      const n = completed?.get(e.id) ?? 0;
      if (interview === 'con' && n === 0) return false;
      if (interview === 'sin' && n > 0) return false;
      return true;
    });
  }, [establishments, completed, deferredQuery, type, status, interview]);

  const total = establishments?.length ?? 0;
  const filtering = !!(query || type || status || interview);

  return (
    <div className="flex flex-col gap-4">
      <PageTitle action={<LinkButton href={paths.establishmentNew} icon={Plus}>Nuevo</LinkButton>}>Establecimientos</PageTitle>

      {establishments === undefined ? (
        <p className="text-lg">Cargando…</p>
      ) : total === 0 ? (
        <EmptyState icon={Hotel} title="Aún no hay establecimientos">
          <p className="text-muted">Registra la ficha de reconocimiento de cada hotel u hospedaje identificado.</p>
          <LinkButton href={paths.establishmentNew} icon={Plus}>
            Registrar el primero
          </LinkButton>
        </EmptyState>
      ) : (
        <>
          <Card className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-semibold">Buscar por nombre o código</span>
              <span className="relative">
                <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ej.: Hostal Sol o EST-004"
                  className="w-full rounded-xl border-2 border-line bg-white py-3 pr-4 pl-11 text-lg focus:border-brand-700"
                />
              </span>
            </label>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <SelectField label="Tipo" options={TYPE_FILTER} value={type} onChange={setType} />
              <SelectField label="Estado" options={STATUS_FILTER} value={status} onChange={setStatus} />
              <SelectField label="Entrevistas" options={INTERVIEW_FILTER} value={interview} onChange={setInterview} />
            </div>
          </Card>

          <p aria-live="polite" className="text-muted">
            {filtering ? `${filtered.length} de ${total} establecimientos` : `${total} ${total === 1 ? 'establecimiento' : 'establecimientos'}`}
          </p>

          {filtered.length === 0 ? (
            <EmptyState icon={Search} title="Ningún establecimiento coincide con la búsqueda" />
          ) : (
            <ul className="flex flex-col gap-3">
              {filtered.map((e) => {
                const n = completed?.get(e.id) ?? 0;
                return (
                  <li key={e.id}>
                    <a
                      href={`#${paths.establishmentDetail(e.id)}`}
                      className="flex items-center gap-3 rounded-2xl border-2 border-line-soft bg-white p-4 no-underline
                        transition-colors duration-150 hover:border-brand-700 active:bg-brand-50 motion-reduce:transition-none"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <p className="truncate text-lg font-bold text-ink">{e.name}</p>
                        <p className="text-muted">
                          {e.code}
                          {e.type && ` · ${e.type === 'otro' ? e.typeOther || 'Otro' : labelOf(TYPE_OPTIONS, e.type)}`}
                          {e.roomCount !== undefined && ` · ${e.roomCount} hab.`}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <StatusBadge status={e.status} />
                          {n > 0 && <InterviewedBadge count={n} />}
                        </div>
                      </div>
                      <ChevronRight aria-hidden className="size-6 shrink-0 text-muted" />
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
