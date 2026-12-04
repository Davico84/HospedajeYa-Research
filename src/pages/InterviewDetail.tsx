import { useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Pencil, Play, Trash2 } from 'lucide-react';
import { Button, Card, LinkButton, PageTitle } from '../components/ui';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { InterviewStatusBadge } from '../components/InterviewBadge';
import { useToast } from '../components/Toast';
import { navigate, paths } from '../hooks/useHashRoute';
import { db } from '../db/database';
import { deleteInterview } from '../db/interviewRepository';
import { INSTRUMENTS, INSTRUMENT_INFO, ROLE_OPTIONS, CONSENT_OPTIONS } from '../catalog';
import { formatAnswer } from '../catalog/format';
import { blockProgress, visibleIds } from '../catalog/rules';
import { labelOf } from '../catalog/establishment';
import { formatDateTime } from '../utils/format';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-0.5 border-b border-line-soft py-3 last:border-0 sm:grid-cols-[minmax(12rem,40%)_1fr] sm:gap-4">
      <dt className="font-semibold text-muted">{label}</dt>
      <dd className="break-words text-ink">{children || <span className="text-muted">Sin respuesta</span>}</dd>
    </div>
  );
}

export function InterviewDetail({ id }: { id: string }) {
  const toast = useToast();
  const data = useLiveQuery(async () => {
    const interview = await db.interviews.get(id);
    const establishment = interview && (await db.establishments.get(interview.establishmentId));
    return { interview, establishment };
  }, [id]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (data === undefined) return <p className="text-lg">Cargando…</p>;
  const { interview: i, establishment: e } = data;
  if (!i) {
    return (
      <Card>
        <p className="mb-4 text-lg font-semibold">No se encontró la entrevista.</p>
        <Button onClick={() => navigate(paths.interviews)}>Ir a entrevistas</Button>
      </Card>
    );
  }
  const def = INSTRUMENTS[i.instrument];
  const visible = def ? visibleIds(def, i.answers) : new Set<string>();
  const role = i.respondentRole === 'otro' ? `Otro (${i.respondentRoleOther ?? ''})` : labelOf(ROLE_OPTIONS, i.respondentRole);

  const handleDelete = async () => {
    await deleteInterview(id);
    toast('Entrevista eliminada');
    navigate(e ? paths.establishmentDetail(e.id) : paths.interviews, { replace: true });
  };

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        action={
          <LinkButton href={paths.interviewEdit(id)} icon={i.status === 'borrador' ? Play : Pencil}>
            {i.status === 'borrador' ? 'Continuar' : 'Editar respuestas'}
          </LinkButton>
        }
      >
        {i.code}
      </PageTitle>
      <div className="-mt-3 flex flex-wrap items-center gap-2">
        <span className="text-muted">{INSTRUMENT_INFO[i.instrument].title}</span>
        <InterviewStatusBadge status={i.status} />
      </div>

      <Card>
        <dl>
          <Row label="Establecimiento">
            {e && (
              <a href={`#${paths.establishmentDetail(e.id)}`} className="font-semibold text-brand-700">
                {e.name} ({e.code})
              </a>
            )}
          </Row>
          <Row label="Perfil">{role}</Row>
          <Row label="Consentimiento">{labelOf(CONSENT_OPTIONS, i.consent)}</Row>
          <Row label="Iniciada">{formatDateTime(i.startedAt)}</Row>
          {i.completedAt && <Row label="Completada">{formatDateTime(i.completedAt)}</Row>}
          <Row label="Última modificación">{formatDateTime(i.updatedAt)}</Row>
        </dl>
      </Card>

      {def ? (
        def.blocks.map((b) => {
          const p = blockProgress(b, i.answers, visible);
          return (
            <Card key={b.id}>
              <h2 className="mb-1 flex flex-wrap items-baseline justify-between gap-2 text-xl font-bold">
                {b.title}
                <span className="text-sm font-normal text-muted">
                  {p.answered} de {p.total} respondidas
                </span>
              </h2>
              <dl>
                {b.questions
                  .filter((q) => visible.has(q.id))
                  .map((q) => (
                    <Row key={q.id} label={q.label}>
                      {formatAnswer(q, i.answers)}
                      {i.notes[q.id] && <span className="mt-1 block text-sm whitespace-pre-line text-muted">Nota: {i.notes[q.id]}</span>}
                    </Row>
                  ))}
              </dl>
            </Card>
          );
        })
      ) : (
        <Card>
          <p>Este instrumento aún no está disponible en esta versión de la app; las respuestas se conservan.</p>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <LinkButton href={paths.interviews} variant="secondary" icon={ArrowLeft}>
          Volver a entrevistas
        </LinkButton>
        <Button variant="danger" icon={Trash2} onClick={() => setConfirmDelete(true)}>
          Eliminar entrevista
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="¿Eliminar esta entrevista?"
        confirmLabel="Eliminar"
        danger
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmDelete(false)}
      >
        Se eliminará {i.code} con todas sus respuestas. No se puede deshacer.
      </ConfirmDialog>
    </div>
  );
}
