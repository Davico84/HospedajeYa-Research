import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, Save, ShieldAlert, Trash2 } from 'lucide-react';
import { Button, Card, PageTitle } from '../components/ui';
import { ChoiceField, DateTimeField, TextAreaField, TextField } from '../components/fields';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { useDraftAutosave } from '../hooks/useDraftAutosave';
import { navigate, paths } from '../hooks/useHashRoute';
import { OBSERVATION_CATEGORIES } from '../catalog/observation';
import { deleteDraft, getDraft, getEstablishment } from '../db/establishmentRepository';
import {
  createObservation,
  deleteObservation,
  getObservation,
  observationDraftKey,
  updateObservation,
} from '../db/observationRepository';
import type { Establishment, ObservationCategory } from '../types/models';
import { formatDateTime } from '../utils/format';

interface Values {
  observedAt: string; // YYYY-MM-DDTHH:mm, hora local
  category: ObservationCategory | '';
  categoryOther: string;
  description: string;
  evidence: string;
  comments: string;
}
type Errors = Partial<Record<keyof Values, string>>;

const pad = (n: number) => String(n).padStart(2, '0');
/** ISO → valor de <input type="datetime-local"> en la hora del equipo. */
function toLocalInput(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const empty = (): Values => ({
  observedAt: toLocalInput(new Date().toISOString()),
  category: '',
  categoryOther: '',
  description: '',
  evidence: '',
  comments: '',
});

function validate(v: Values): Errors {
  const e: Errors = {};
  const at = new Date(v.observedAt);
  if (!v.observedAt || Number.isNaN(at.getTime())) e.observedAt = 'Indica la fecha y hora.';
  // Un margen de 5 minutos cubre relojes un poco adelantados.
  else if (at.getTime() > Date.now() + 5 * 60_000) e.observedAt = 'La fecha no puede ser futura.';
  if (!v.category) e.category = 'Elige una categoría.';
  if (!v.description.trim()) e.description = 'Describe lo observado.';
  return e;
}

type Load =
  | { status: 'loading' }
  | { status: 'notFound' }
  | { status: 'ready'; establishment: Establishment; draftSavedAt?: string };

/**
 * Observación de campo (Instrumento D), en una sola pantalla. Con `establishmentId` crea una;
 * con `id` la edita. Se autoguarda como borrador hasta pulsar Guardar.
 */
export function ObservationForm({ id, establishmentId }: { id?: string; establishmentId?: string }) {
  const toast = useToast();
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const [estId, setEstId] = useState(establishmentId ?? '');
  const [values, setValues] = useState<Values>(empty);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<'discard' | 'delete' | null>(null);
  const draftKey = observationDraftKey({ id, establishmentId: estId });
  const autosave = useDraftAutosave(draftKey, values, dirty && !!estId);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const original = id ? await getObservation(id) : undefined;
      const eid = original?.establishmentId ?? establishmentId;
      const establishment = eid ? await getEstablishment(eid) : undefined;
      if (cancelled) return;
      if ((id && !original) || !establishment) return setLoad({ status: 'notFound' });
      const draft = await getDraft<Values>(observationDraftKey({ id, establishmentId: establishment.id }));
      if (cancelled) return;
      const base: Values = original
        ? {
            observedAt: toLocalInput(original.observedAt),
            category: original.category,
            categoryOther: original.categoryOther ?? '',
            description: original.description,
            evidence: original.evidence ?? '',
            comments: original.comments ?? '',
          }
        : empty();
      setEstId(establishment.id);
      setValues(draft ? { ...base, ...draft.values } : base);
      setDirty(!!draft);
      setLoad({ status: 'ready', establishment, draftSavedAt: draft?.updatedAt });
    })().catch(() => !cancelled && setLoad({ status: 'notFound' }));
    return () => {
      cancelled = true;
    };
  }, [id, establishmentId]);

  const set =
    <K extends keyof Values>(key: K) =>
    (v: Values[K]) => {
      setValues((prev) => ({ ...prev, [key]: v }));
      setDirty(true);
      if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest);
    };

  const back = () => navigate(paths.establishmentDetail(estId));

  const handleSave = async () => {
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast('Revisa los campos marcados en rojo', 'error');
      return;
    }
    setSaving(true);
    autosave.stop();
    const opt = (s: string) => s.trim() || undefined;
    const data = {
      establishmentId: estId,
      observedAt: new Date(values.observedAt).toISOString(),
      category: values.category as ObservationCategory,
      categoryOther: values.category === 'otros' ? opt(values.categoryOther) : undefined,
      description: values.description.trim(),
      evidence: opt(values.evidence),
      comments: opt(values.comments),
    };
    try {
      if (id) await updateObservation(id, data);
      else await createObservation(data);
      toast(id ? 'Observación actualizada' : 'Observación registrada');
      navigate(paths.establishmentDetail(estId), { replace: true });
    } catch (e) {
      autosave.resume();
      setSaving(false);
      toast(`No se pudo guardar: ${e instanceof Error ? e.message : 'error desconocido'}`, 'error');
    }
  };

  const handleDiscard = async () => {
    autosave.stop();
    await deleteDraft(draftKey);
    setConfirm(null);
    toast(id ? 'Cambios descartados' : 'Borrador descartado');
    navigate(paths.establishmentDetail(estId), { replace: true });
  };

  const handleDelete = async () => {
    if (!id) return;
    autosave.stop();
    try {
      await deleteObservation(id);
      toast('Observación eliminada');
      navigate(paths.establishmentDetail(estId), { replace: true });
    } catch {
      autosave.resume();
      setConfirm(null);
      toast('No se pudo eliminar', 'error');
    }
  };

  if (load.status === 'loading') return <p className="text-lg">Cargando…</p>;
  if (load.status === 'notFound') {
    return (
      <Card>
        <p className="mb-4 text-lg font-semibold">{id ? 'No se encontró la observación.' : 'No se encontró el establecimiento.'}</p>
        <Button onClick={() => navigate(paths.establishments)}>Ir a establecimientos</Button>
      </Card>
    );
  }
  const e = load.establishment;

  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        void handleSave();
      }}
      noValidate
      className="flex flex-col gap-4"
    >
      <PageTitle
        action={
          dirty && (
            <Button variant="ghost" icon={Trash2} onClick={() => setConfirm('discard')}>
              {id ? 'Descartar cambios' : 'Descartar'}
            </Button>
          )
        }
      >
        {id ? 'Editar observación' : 'Nueva observación'}
      </PageTitle>
      <p className="-mt-3 font-semibold text-muted">
        {e.name} · {e.code}
      </p>

      {load.draftSavedAt && (
        <p className="flex items-start gap-2 rounded-xl border-2 border-warning bg-warning-soft p-3 font-medium">
          <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0 text-warning" />
          Se recuperó un borrador sin guardar ({formatDateTime(load.draftSavedAt)})
        </p>
      )}

      <p role="note" className="flex items-start gap-2 rounded-xl border-2 border-brand-100 bg-brand-50 p-3 font-semibold text-ink">
        <ShieldAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-700" />
        No registres nombres, documentos ni datos de huéspedes.
      </p>

      <Card className="flex flex-col gap-5">
        <DateTimeField
          label="Fecha y hora"
          required
          value={values.observedAt}
          max={toLocalInput(new Date().toISOString())}
          onChange={set('observedAt')}
          error={errors.observedAt}
        />
        <ChoiceField
          label="Categoría"
          required
          options={OBSERVATION_CATEGORIES}
          value={values.category}
          onChange={(v) => set('category')(v as Values['category'])}
          columns={4}
          error={errors.category}
        />
        {values.category === 'otros' && <TextField label="¿Qué otra categoría?" value={values.categoryOther} onChange={set('categoryOther')} />}
        <TextAreaField
          label="Descripción"
          required
          hint="Qué viste o escuchaste, tal como ocurrió."
          value={values.description}
          onChange={set('description')}
          error={errors.description}
          rows={4}
        />
        <TextAreaField
          label="Evidencia o ejemplo (opcional)"
          hint="Solo texto. Ej.: «el cuaderno de reservas tenía dos ingresos para la hab. 5 el mismo día»."
          value={values.evidence}
          onChange={set('evidence')}
          rows={3}
        />
        <TextAreaField label="Comentarios (opcional)" value={values.comments} onChange={set('comments')} rows={3} />
      </Card>

      {id && (
        <Button variant="danger" icon={Trash2} onClick={() => setConfirm('delete')}>
          Eliminar observación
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
        open={confirm === 'discard'}
        title={id ? '¿Descartar los cambios?' : '¿Descartar esta observación?'}
        confirmLabel="Descartar"
        danger
        onConfirm={() => void handleDiscard()}
        onCancel={() => setConfirm(null)}
      >
        {id ? 'Se perderán los cambios sin guardar. La observación guardada no se modifica.' : 'Se borrará lo escrito que aún no se ha guardado.'}
      </ConfirmDialog>
      <ConfirmDialog
        open={confirm === 'delete'}
        title="¿Eliminar esta observación?"
        confirmLabel="Eliminar"
        danger
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirm(null)}
      >
        No se puede deshacer.
      </ConfirmDialog>
    </form>
  );
}
