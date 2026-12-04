import { useLiveQuery } from 'dexie-react-hooks';
import { AlertTriangle, ClipboardList, DatabaseBackup, Eye, FileClock, Hotel, Plus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Card, LinkButton, PageTitle } from '../components/ui';
import { LocalDataNotice } from '../components/LocalDataNotice';
import { db } from '../db/database';
import { paths } from '../hooks/useHashRoute';
import { getLastBackup } from '../utils/backupReminder';
import { formatDateTime } from '../utils/format';

function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number | undefined }) {
  return (
    <Card className="flex items-center gap-3">
      <Icon aria-hidden className="size-8 shrink-0 text-brand-700" />
      <div>
        <p className="text-3xl font-bold tabular-nums">{value ?? '…'}</p>
        <p className="text-muted">{label}</p>
      </div>
    </Card>
  );
}

export function Home() {
  const data = useLiveQuery(async () => {
    const latest = await db.establishments.orderBy('updatedAt').last();
    return {
      establishments: await db.establishments.count(),
      completed: await db.interviews.where('status').equals('completa').count(),
      drafts: await db.interviews.where('status').equals('borrador').count(),
      observations: await db.observations.count(),
      lastChange: latest?.updatedAt,
    };
  });
  const lastBackup = getLastBackup();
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

      <div className="grid gap-3 sm:grid-cols-2">
        <Stat icon={Hotel} label="Establecimientos registrados" value={data?.establishments} />
        <Stat icon={ClipboardList} label="Entrevistas completas" value={data?.completed} />
        <Stat icon={FileClock} label="Entrevistas en borrador" value={data?.drafts} />
        <Stat icon={Eye} label="Observaciones de campo" value={data?.observations} />
      </div>

      <LinkButton href={paths.establishmentNew} icon={Plus} large block>
        Nuevo establecimiento
      </LinkButton>

      <LocalDataNotice />
    </div>
  );
}
