import { useEffect, useState } from 'react';
import { ArrowLeft, Save, ShieldAlert, Trash2 } from 'lucide-react';
import { Button, Card, PageTitle } from '../components/ui';
import { ChoiceField, DateTimeField, TextAreaField, TextField } from '../components/fields';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { navigate, paths } from '../hooks/useHashRoute';
import { REFUSAL_REASONS, VISIT_OUTCOMES } from '../catalog/visit';
import { getEstablishment } from '../db/establishmentRepository';
import { createVisit, deleteVisit, getVisit, updateVisit } from '../db/visitRepository';
import type { Establishment, RefusalReason, VisitOutcome } from '../types/models';

interface Values {
  visitedAt: string; // YYYY-MM-DDTHH:mm, hora local
  outcome: VisitOutcome | '';
  reason: RefusalReason | '';
  reasonOther: string;
  returnAt: string;
  note: string;
}
type Errors = Partial<Record<keyof Values, string>>;

const pad = (n: number) => String(n).padStart(2, '0');
/** ISO → valor de <input type="datetime-local"> en la hora del equipo. */
function toLocalInput(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const empty = (): Values => ({ visitedAt: toLocalInput(new Date().toISOString()), outcome: '', reason: '', reasonOther: '', returnAt: '', note: '' });

function validate(v: Values): Errors {
  const e: Errors = {};
  const at = new Date(v.visitedAt);
  if (!v.visitedAt || Number.isNaN(at.getTime())) e.visitedAt = 'Indica la fecha y hora.';
  else if (at.getTime() > Date.now() + 5 * 60_000) e.visitedAt = 'La fecha no puede ser futura.';
  if (!v.outcome) e.outcome = 'Elige qué pasó.';
  if (v.outcome === 'no_participa' && !v.reason) e.reason = 'Elige el motivo.';
  if (v.outcome && v.outcome !== 'no_participa' && v.returnAt) {
    const back = new Date(v.returnAt);
    if (Number.isNaN(back.getTime())) e.returnAt = 'Fecha no válida.';
    else if (!e.visitedAt && back.getTime() < at.getTime()) e.returnAt = 'Debe ser después de la visita.';
  }
  return e;
}

type Load = { status: 'loading' } | { status: 'notFound' } | { status: 'ready'; establishment: Establishment };

/** Visita sin entrevista: el dueño no estaba, pidió volver o no quiso participar. */
export function VisitForm({ id, establishmentId }: { id?: string; establishmentId?: string }) {
  const toast = useToast();
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const original = id ? await getVisit(id) : undefined;
      const eid = original?.establishmentId ?? establishmentId;
      const establishment = eid ? await getEstablishment(eid) : undefined;
      if (cancelled) return;
      if ((id && !original) || !establishment) return setLoad({ status: 'notFound' });
      if (original) {
        setValues({
          visitedAt: toLocalInput(original.visitedAt),
          outcome: original.outcome,
          reason: original.reason ?? '',
          reasonOther: original.reasonOther ?? '',
          returnAt: original.returnAt ? toLocalInput(original.returnAt) : '',
          note: original.note ?? '',
        });
      }
      setLoad({ status: 'ready', establishment });
    })().catch(() => !cancelled && setLoad({ status: 'notFound' }));
    return () => {
      cancelled = true;
    };
  }, [id, establishmentId]);

  const set =
    <K extends keyof Values>(key: K) =>
    (v: Values[K]) => {
      setValues((prev) => ({ ...prev, [key]: v }));
      if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest);
    };

  if (load.status === 'loading') return <p className="text-lg">Cargando…</p>;
  if (load.status === 'notFound') {
    return (
      <Card>
        <p className="mb-4 text-lg font-semibold">{id ? 'No se encontró la visita.' : 'No se encontró el establecimiento.'}</p>
        <Button onClick={() => navigate(paths.establishments)}>Ir a establecimientos</Button>
      </Card>
    );
  }
  const e = load.establishment;
  const back = () => navigate(paths.establishmentDetail(e.id), { replace: true });
  const refused = values.outcome === 'no_participa';

  const handleSave = async () => {
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast('Revisa los campos marcados en rojo', 'error');
      return;
    }
    setSaving(true);
    const opt = (s: string) => s.trim() || undefined;
    const data = {
      establishmentId: e.id,
      visitedAt: new Date(values.visitedAt).toISOString(),
      outcome: values.outcome as VisitOutcome,
      reason: refused ? (values.reason as RefusalReason) : undefined,
      reasonOther: refused && values.reason === 'otro' ? opt(values.reasonOther) : undefined,
      returnAt: !refused && values.returnAt ? new Date(values.returnAt).toISOString() : undefined,
      note: opt(values.note),
    };
    try {
      if (id) await updateVisit(id, data);
      else await createVisit(data);
      toast(id ? 'Visita actualizada' : refused ? 'Visita registrada: no participa' : 'Visita registrada');
      back();
    } catch (err) {
      setSaving(false);
      toast(`No se pudo guardar: ${err instanceof Error ? err.message : 'error desconocido'}`, 'error');
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      await deleteVisit(id);
      toast('Visita eliminada');
      back();
    } catch {
      setConfirmDelete(false);
      toast('No se pudo eliminar', 'error');
    }
  };

  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        void handleSave();
      }}
      noValidate
      className="flex flex-col gap-4"
    >
      <PageTitle>{id ? 'Editar visita' : 'Registrar visita'}</PageTitle>
      <p className="-mt-3 font-semibold text-muted">
        {e.name} · {e.code}
      </p>
      <p className="-mt-2 text-muted">Para cuando no hubo entrevista. Si la hubo, la entrevista ya cuenta como visita.</p>

      <Card className="flex flex-col gap-5">
        <DateTimeField
          label="Fecha y hora de la visita"
          required
          value={values.visitedAt}
          max={toLocalInput(new Date().toISOString())}
          onChange={set('visitedAt')}
          error={errors.visitedAt}
        />
        <ChoiceField
          label="¿Qué pasó?"
          required
          options={VISIT_OUTCOMES}
          value={values.outcome}
          onChange={(v) => set('outcome')(v as Values['outcome'])}
          columns={3}
          error={errors.outcome}
        />
        {refused && (
          <>
            <ChoiceField
              label="Motivo"
              required
              hint="Lo que dijo o lo que se notó."
              options={REFUSAL_REASONS}
              value={values.reason}
              onChange={(v) => set('reason')(v as Values['reason'])}
              columns={2}
              error={errors.reason}
            />
            {values.reason === 'otro' && <TextField label="¿Qué otro motivo?" value={values.reasonOther} onChange={set('reasonOther')} />}
          </>
        )}
        {values.outcome && !refused && (
          <DateTimeField
            label="¿Cuándo volver? (opcional)"
            hint="La hora que te sugirieron. Aparece en «Por visitar» en el inicio."
            value={values.returnAt}
            onChange={set('returnAt')}
            error={errors.returnAt}
          />
        )}
        <TextAreaField
          label="Nota (opcional)"
          hint="Ej.: «atendió la hija, el dueño llega en la tarde»."
          value={values.note}
          onChange={set('note')}
          rows={3}
        />
        <p role="note" className="flex items-start gap-2 text-sm font-semibold text-muted">
          <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          No registres nombres ni teléfonos de personas.
        </p>
      </Card>

      {refused && e.status !== 'no_participa' && (
        <p className="rounded-xl border-2 border-line bg-surface p-3">Al guardar, el establecimiento pasará a «No participa».</p>
      )}

      {id && (
        <Button variant="danger" icon={Trash2} onClick={() => setConfirmDelete(true)}>
          Eliminar visita
        </Button>
      )}

      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 -mx-4 border-t-2 border-line-soft bg-surface/95 px-4 py-3 sm:-mx-6 sm:px-6">
        <div className="grid grid-cols-[1fr_2fr] gap-2">
          <Button variant="secondary" icon={ArrowLeft} onClick={back}>
            Volver
          </Button>
          <Button type="submit" icon={Save} disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar'}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="¿Eliminar esta visita?"
        confirmLabel="Eliminar"
        danger
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmDelete(false)}
      >
        No se puede deshacer. El estado del establecimiento no cambia: corrígelo en la ficha si hace falta.
      </ConfirmDialog>
    </form>
  );
}
