import { useLiveQuery } from 'dexie-react-hooks';
import { ClipboardList, Eye, FileClock, Hotel } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Card, PageTitle } from '../components/ui';
import { LocalDataNotice } from '../components/LocalDataNotice';
import { db } from '../db/database';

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
  const counts = useLiveQuery(async () => ({
    establishments: await db.establishments.count(),
    completed: await db.interviews.where('status').equals('completa').count(),
    drafts: await db.interviews.where('status').equals('borrador').count(),
    observations: await db.observations.count(),
  }));

  return (
    <div className="flex flex-col gap-4">
      <PageTitle>Avance de la investigación</PageTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat icon={Hotel} label="Establecimientos registrados" value={counts?.establishments} />
        <Stat icon={ClipboardList} label="Entrevistas completas" value={counts?.completed} />
        <Stat icon={FileClock} label="Entrevistas en borrador" value={counts?.drafts} />
        <Stat icon={Eye} label="Observaciones de campo" value={counts?.observations} />
      </div>
      <LocalDataNotice />
    </div>
  );
}
