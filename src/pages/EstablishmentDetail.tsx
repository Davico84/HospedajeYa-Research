import { useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, ChevronRight, ClipboardList, ClipboardPlus, DoorClosed, DoorOpen, ExternalLink, Eye, History, NotebookPen, Pencil, Trash2 } from 'lucide-react';
import { Button, Card, LinkButton, PageTitle } from '../components/ui';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../components/Toast';
import { navigate, paths } from '../hooks/useHashRoute';
import { db } from '../db/database';
import { deleteEstablishment, getEstablishment } from '../db/establishmentRepository';
import { PARKING_OPTIONS, TYPE_OPTIONS, WEBSITE_OPTIONS, labelOf, normalizeParking } from '../catalog/establishment';
import { categoryLabel } from '../catalog/observation';
import { outcomeLabel, reasonLabel } from '../catalog/visit';
import { formatCoords, googleMapsUrl } from '../utils/geo';
import { formatDateTime, plural } from '../utils/format';

const withOther = (main: string, other?: string) => (other ? `${main} (${other})` : main);

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-0.5 border-b border-line-soft py-3 last:border-0 sm:grid-cols-[14rem_1fr] sm:gap-4">
      <dt className="font-semibold text-muted">{label}</dt>
      <dd className="break-words text-ink">{children || <span className="text-muted">Sin dato</span>}</dd>
    </div>
  );
}

const INSTRUMENT_LABEL = { B: 'Entrevista a propietario/administrador', C: 'Entrevista a recepcionista/operario' };

export function EstablishmentDetail({ id }: { id: string }) {
  const toast = useToast();
  const data = useLiveQuery(async () => {
    const e = await getEstablishment(id);
    const [interviews, observations, visits] = await Promise.all([
      db.interviews.where('establishmentId').equals(id).toArray(),
      db.observations.where('establishmentId').equals(id).toArray(),
      db.visits.where('establishmentId').equals(id).toArray(),
    ]);
    return { e, interviews, observations, visits };
  }, [id]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (data === undefined) return <p className="text-lg">Cargando…</p>;
  const { e, interviews, observations, visits } = data;
  if (!e) {
    return (
      <Card>
        <p className="mb-4 text-lg font-semibold">No se encontró el establecimiento.</p>
        <Button onClick={() => navigate(paths.establishments)}>Ir a establecimientos</Button>
      </Card>
    );
  }

  // Historial cronológico de la investigación en este establecimiento (lo más reciente primero).
  const history = [
    ...interviews.map((i) => ({
      key: i.id,
      href: paths.interviewDetail(i.id) as string | undefined,
      at: i.updatedAt,
      icon: ClipboardList,
      title: `${INSTRUMENT_LABEL[i.instrument]} · ${i.code}`,
      detail: i.status === 'completa' ? 'Completa' : 'Borrador',
    })),
    ...observations.map((o) => ({
      key: o.id,
      href: paths.observationEdit(o.id) as string | undefined,
      at: o.observedAt,
      icon: Eye,
      title: `Observación · ${categoryLabel(o.category, o.categoryOther)}`,
      detail: o.description.length > 120 ? `${o.description.slice(0, 120)}…` : o.description,
    })),
    ...visits.map((v) => ({
      key: v.id,
      href: paths.visitEdit(v.id) as string | undefined,
      at: v.visitedAt,
      icon: v.outcome === 'no_participa' ? DoorClosed : DoorOpen,
      title: `Visita · ${outcomeLabel(v.outcome)}`,
      detail: [
        reasonLabel(v),
        v.returnAt && `volver ${formatDateTime(v.returnAt)}`,
        v.note && (v.note.length > 80 ? `${v.note.slice(0, 80)}…` : v.note),
      ]
        .filter(Boolean)
        .join(' · ') || 'Sin nota',
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteEstablishment(id);
      toast('Establecimiento eliminado');
      navigate(paths.establishments, { replace: true });
    } catch {
      setDeleting(false);
      toast('No se pudo eliminar', 'error');
    }
  };

  const type = e.type && (e.type === 'otro' ? withOther('Otro', e.typeOther) : labelOf(TYPE_OPTIONS, e.type));

  return (
    <div className="flex flex-col gap-4">
      <PageTitle action={<LinkButton href={paths.establishmentEdit(id)} icon={Pencil}>Editar ficha</LinkButton>}>
        {e.name}
      </PageTitle>
      <div className="-mt-3 flex flex-wrap items-center gap-2">
        <span className="font-semibold text-muted">{e.code}</span>
        <StatusBadge status={e.status} />
      </div>

      <Card>
        <h2 className="mb-1 text-xl font-bold">Ficha de reconocimiento</h2>
        <dl>
          <Row label="Tipo">{type}</Row>
          <Row label="Ubicación">{e.location}</Row>
          <Row label="GPS">
            {e.geo && (
              <span className="flex flex-col gap-1">
                <span>
                  {formatCoords(e.geo)} (±{e.geo.accuracy} m)
                </span>
                <a href={googleMapsUrl(e.geo)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700">
                  <ExternalLink aria-hidden className="size-4" /> Abrir en Google Maps (requiere internet)
                </a>
              </span>
            )}
          </Row>
          <Row label="Cochera">{labelOf(PARKING_OPTIONS, normalizeParking(e.parking))}</Row>
          <Row label="Sitio web propio">{labelOf(WEBSITE_OPTIONS, e.website)}</Row>
          <Row label="Observaciones">{e.observations && <span className="whitespace-pre-line">{e.observations}</span>}</Row>
          <Row label="Registrado">{formatDateTime(e.createdAt)}</Row>
          <Row label="Última modificación">{formatDateTime(e.updatedAt)}</Row>
        </dl>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <History aria-hidden className="size-6" /> Historial de investigación
        </h2>
        <div className="grid gap-2 sm:grid-cols-3">
          <LinkButton href={paths.interviewNew(id)} icon={ClipboardPlus} block>
            Nueva entrevista
          </LinkButton>
          <LinkButton href={paths.visitNew(id)} icon={DoorOpen} variant="secondary" block>
            Registrar visita
          </LinkButton>
          <LinkButton href={paths.observationNew(id)} icon={NotebookPen} variant="secondary" block>
            Nueva observación
          </LinkButton>
        </div>
        {history.length === 0 ? (
          <p className="text-muted">Todavía no hay entrevistas, visitas ni observaciones de este establecimiento.</p>
        ) : (
          <ul className="flex flex-col">
            {history.map((h) => {
              const body = (
                <>
                  <h.icon aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-700" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink">{h.title}</p>
                    <p className="text-sm text-muted">
                      {formatDateTime(h.at)} · {h.detail}
                    </p>
                  </div>
                  {h.href && <ChevronRight aria-hidden className="size-5 shrink-0 self-center text-muted" />}
                </>
              );
              return (
                <li key={h.key} className="border-b border-line-soft last:border-0">
                  {h.href ? (
                    <a href={`#${h.href}`} className="flex min-h-12 gap-3 py-3 no-underline hover:bg-brand-50">
                      {body}
                    </a>
                  ) : (
                    <div className="flex gap-3 py-3">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <LinkButton href={paths.establishments} variant="secondary" icon={ArrowLeft}>
          Volver a la lista
        </LinkButton>
        <Button variant="danger" icon={Trash2} onClick={() => setConfirmDelete(true)}>
          Eliminar establecimiento
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="¿Eliminar este establecimiento?"
        confirmLabel="Eliminar"
        danger
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmDelete(false)}
      >
        Se eliminará «{e.name}»
        {interviews.length + observations.length + visits.length > 0
          ? ` junto con ${plural(interviews.length, 'entrevista')}, ${plural(visits.length, 'visita')} y ${observations.length === 1 ? '1 observación' : `${observations.length} observaciones`}`
          : ''}
        . No se puede deshacer: descarga antes un respaldo JSON si tienes dudas.
      </ConfirmDialog>
    </div>
  );
}
