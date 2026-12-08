import { useLiveQuery } from 'dexie-react-hooks';
import { AlertTriangle, CalendarClock, ChevronRight, ClipboardList, DatabaseBackup, Eye, FileClock, Hotel, MapPinCheck, Play, Plus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Card, LinkButton, PageTitle } from '../components/ui';
import { LocalDataNotice } from '../components/LocalDataNotice';
import { db } from '../db/database';
import { paths } from '../hooks/useHashRoute';
import { StatusBadge } from '../components/StatusBadge';
import { ROLE_OPTIONS } from '../catalog';
import { STATUS_OPTIONS } from '../catalog/establishment';
import { outcomeLabel, pendingReturns } from '../catalog/visit';
import type { Interview } from '../types/models';
import { getLastBackup } from '../utils/backupReminder';
import { formatDateTime } from '../utils/format';

function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number | undefined }) {
  return (
    <Card className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <Icon aria-hidden className="size-7 shrink-0 text-brand-700 sm:size-8" />
      <div className="min-w-0">
        <p className="text-3xl font-bold tabular-nums">{value ?? '…'}</p>
        <p className="text-muted">{label}</p>
      </div>
    </Card>
  );
}

export function Home() {
  const data = useLiveQuery(async () => {
    const [establishments, interviews, observations, visits] = await Promise.all([
      db.establishments.toArray(),
      db.interviews.toArray(),
      db.observations.count(),
      db.visits.toArray(),
    ]);
    const done = interviews.filter((i) => i.status === 'completa');
    const drafts = interviews.filter((i) => i.status === 'borrador').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const withComplete = new Set(done.map((i) => i.establishmentId));
    const names = new Map(establishments.map((e) => [e.id, e.name]));
    const latest = [...establishments, ...visits].reduce<string | undefined>((m, e) => (!m || e.updatedAt > m ? e.updatedAt : m), undefined);
    const byId = new Map(establishments.map((e) => [e.id, e]));
    const returns = pendingReturns(visits, interviews, establishments).map((r) => ({ ...r, establishment: byId.get(r.establishmentId)! }));
    return {
      establishments: establishments.length,
      completed: done.length,
      drafts: drafts.length,
      observations,
      // Visitados que todavía no tienen ninguna entrevista completa (design.md, inconsistencia 7).
      visitedPending: establishments.filter((e) => e.status === 'visitado' && !withComplete.has(e.id)).length,
      byStatus: STATUS_OPTIONS.map((o) => ({ status: o.value, count: establishments.filter((e) => e.status === o.value).length })),
      byRole: ROLE_OPTIONS.map((o) => ({ label: o.label, count: done.filter((i) => i.respondentRole === o.value).length })),
      byInstrument: { B: done.filter((i) => i.instrument === 'B').length, C: done.filter((i) => i.instrument === 'C').length },
      lastDraft: drafts[0] as Interview | undefined,
      lastDraftName: drafts[0] ? names.get(drafts[0].establishmentId) : undefined,
      lastChange: latest,
      returns,
    };
  });
  const lastBackup = getLastBackup();
  const now = new Date().toISOString();
  // Aviso si hay cambios posteriores al último respaldo descargado.
  const needsBackup = !!data?.lastChange && (!lastBackup || lastBackup < data.lastChange);

  return (
    <div className="flex flex-col gap-4">
      <PageTitle>Avance de la investigación</PageTitle>

      {needsBackup && (
        <div className="flex flex-col gap-3 rounded-xl border-2 border-warning bg-warning-soft p-4">
          <p className="flex items-start gap-2 font-medium">
            <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0 text-warning" />
            {lastBackup
              ? `Hay cambios posteriores al último respaldo (${formatDateTime(lastBackup)}).`
              : 'Aún no has descargado un respaldo de los datos.'}
          </p>
          <LinkButton href={paths.backup} variant="secondary" icon={DatabaseBackup}>
            Ir a Respaldo
          </LinkButton>
        </div>
      )}

      {data?.lastDraft && (
        <LinkButton href={paths.interviewEdit(data.lastDraft.id)} variant="secondary" icon={Play} block>
          Continuar borrador {data.lastDraft.code}
          {data.lastDraftName ? ` · ${data.lastDraftName}` : ''}
        </LinkButton>
      )}

      {data && data.returns.length > 0 && (
        <Card className="flex flex-col gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <CalendarClock aria-hidden className="size-6 text-brand-700" /> Por visitar
          </h2>
          <ul className="flex flex-col">
            {data.returns.map(({ establishment: e, visit: v }) => {
              const late = !!v.returnAt && v.returnAt < now;
              return (
                <li key={e.id} className="border-b border-line-soft last:border-0">
                  <a href={`#${paths.establishmentDetail(e.id)}`} className="flex min-h-12 items-center gap-3 py-2 no-underline hover:bg-brand-50">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-ink">
                        {e.name} · {e.code}
                      </p>
                      <p className={`text-sm ${late ? 'font-semibold text-danger' : 'text-muted'}`}>
                        {v.returnAt ? `${late ? 'Vencida: ' : ''}${formatDateTime(v.returnAt)}` : 'Sin fecha'} · {outcomeLabel(v.outcome)}
                      </p>
                    </div>
                    <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
                  </a>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat icon={Hotel} label="Establecimientos registrados" value={data?.establishments} />
        <Stat icon={MapPinCheck} label="Visitados sin entrevista completa" value={data?.visitedPending} />
        <Stat icon={ClipboardList} label="Entrevistas completas" value={data?.completed} />
        <Stat icon={FileClock} label="Entrevistas en borrador" value={data?.drafts} />
        <Stat icon={Eye} label="Observaciones de campo" value={data?.observations} />
      </div>

      {data && data.establishments > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Card className="flex flex-col gap-2">
            <h2 className="text-lg font-bold">Establecimientos por estado</h2>
            <ul className="flex flex-col">
              {data.byStatus.map((s) => (
                <li key={s.status} className="flex min-h-11 items-center justify-between gap-3 border-b border-line-soft last:border-0">
                  <StatusBadge status={s.status} />
                  <span className="text-lg font-bold tabular-nums">{s.count}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="flex flex-col gap-2">
            <h2 className="text-lg font-bold">Entrevistas completas por perfil</h2>
            <ul className="flex flex-col">
              {data.byRole.map((r) => (
                <li key={r.label} className="flex min-h-11 items-center justify-between gap-3 border-b border-line-soft last:border-0">
                  <span>{r.label}</span>
                  <span className="text-lg font-bold tabular-nums">{r.count}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted">
              Instrumento B: {data.byInstrument.B} · Instrumento C: {data.byInstrument.C}
            </p>
          </Card>
        </div>
      )}

      <LinkButton href={paths.establishmentNew} icon={Plus} large block>
        Nuevo establecimiento
      </LinkButton>

      <LocalDataNotice />
    </div>
  );
}
