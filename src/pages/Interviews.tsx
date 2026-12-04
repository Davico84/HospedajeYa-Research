import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ChevronRight, ClipboardList, Plus, Search } from 'lucide-react';
import { EmptyState, LinkButton, PageTitle } from '../components/ui';
import { SelectField } from '../components/fields';
import { InterviewStatusBadge } from '../components/InterviewBadge';
import { paths } from '../hooks/useHashRoute';
import { db } from '../db/database';
import { INSTRUMENTS, INSTRUMENT_INFO, ROLE_OPTIONS } from '../catalog';
import { blockProgress, visibleIds } from '../catalog/rules';
import { labelOf } from '../catalog/establishment';
import { formatDateTime } from '../utils/format';

const ALL = '';
const INSTRUMENT_FILTER = [
  { value: ALL, label: 'Todos' },
  { value: 'B', label: 'B · Propietario' },
  { value: 'C', label: 'C · Recepción' },
];
const ROLE_FILTER = [{ value: ALL, label: 'Todos' }, ...ROLE_OPTIONS.map((r) => ({ ...r, label: r.value === 'recepcionista' ? 'Recepcionista' : r.label }))];
const STATUS_FILTER = [
  { value: ALL, label: 'Todos' },
  { value: 'borrador', label: 'Borrador' },
  { value: 'completa', label: 'Completa' },
];

export function Interviews() {
  const data = useLiveQuery(async () => {
    const [interviews, establishments] = await Promise.all([db.interviews.toArray(), db.establishments.toArray()]);
    return { interviews, names: new Map(establishments.map((e) => [e.id, `${e.name} (${e.code})`])) };
  });
  const [instrument, setInstrument] = useState(ALL);
  const [role, setRole] = useState(ALL);
  const [status, setStatus] = useState(ALL);

  const list = useMemo(
    () =>
      (data?.interviews ?? [])
        .filter((i) => (!instrument || i.instrument === instrument) && (!role || i.respondentRole === role) && (!status || i.status === status))
        // Borradores primero (son los que hay que retomar), luego lo más reciente.
        .sort((a, b) => (a.status === b.status ? b.updatedAt.localeCompare(a.updatedAt) : a.status === 'borrador' ? -1 : 1)),
    [data, instrument, role, status],
  );

  if (data === undefined) return <p className="text-lg">Cargando…</p>;
  const total = data.interviews.length;

  return (
    <div className="flex flex-col gap-4">
      <PageTitle action={<LinkButton href={paths.interviewNew()} icon={Plus}>Nueva</LinkButton>}>Entrevistas</PageTitle>

      {total === 0 ? (
        <EmptyState icon={ClipboardList} title="Aún no hay entrevistas">
          <p className="text-muted">Inicia una desde aquí o desde el detalle de un establecimiento.</p>
          <LinkButton href={paths.interviewNew()} icon={Plus}>
            Nueva entrevista
          </LinkButton>
        </EmptyState>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2 rounded-2xl border-2 border-line-soft bg-white p-3 sm:gap-3 sm:p-4">
            <SelectField label="Instrumento" options={INSTRUMENT_FILTER} value={instrument} onChange={setInstrument} />
            <SelectField label="Perfil" options={ROLE_FILTER} value={role} onChange={setRole} />
            <SelectField label="Estado" options={STATUS_FILTER} value={status} onChange={setStatus} />
          </div>
          <p aria-live="polite" className="text-muted">
            {list.length === total ? `${total} ${total === 1 ? 'entrevista' : 'entrevistas'}` : `${list.length} de ${total} entrevistas`}
          </p>
          {list.length === 0 ? (
            <EmptyState icon={Search} title="Ninguna entrevista coincide con los filtros" />
          ) : (
            <ul className="flex flex-col gap-3">
              {list.map((i) => {
                const def = INSTRUMENTS[i.instrument];
                const visible = def ? visibleIds(def, i.answers) : undefined;
                const p = def && visible ? def.blocks.map((b) => blockProgress(b, i.answers, visible)) : [];
                const answered = p.reduce((n, x) => n + x.answered, 0);
                const totalQ = p.reduce((n, x) => n + x.total, 0);
                return (
                  <li key={i.id}>
                    <a
                      href={`#${i.status === 'borrador' ? paths.interviewEdit(i.id) : paths.interviewDetail(i.id)}`}
                      className="flex items-center gap-3 rounded-2xl border-2 border-line-soft bg-white p-4 no-underline
                        transition-colors duration-150 hover:border-brand-700 active:bg-brand-50 motion-reduce:transition-none"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <p className="truncate text-lg font-bold text-ink">
                          {i.code} · {data.names.get(i.establishmentId) ?? 'Establecimiento eliminado'}
                        </p>
                        <p className="text-muted">
                          {INSTRUMENT_INFO[i.instrument].short} · {labelOf(ROLE_OPTIONS, i.respondentRole)} · {formatDateTime(i.updatedAt)}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <InterviewStatusBadge status={i.status} />
                          {i.status === 'borrador' && totalQ > 0 && (
                            <span className="text-sm text-muted">
                              {answered} de {totalQ} respondidas · toca para continuar
                            </span>
                          )}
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
