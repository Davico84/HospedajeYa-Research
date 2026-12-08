import { useEffect, useState, type ReactNode } from 'react';
import { AlertTriangle, ArrowLeft, Save, Trash2 } from 'lucide-react';
import { Button, Card, PageTitle } from '../components/ui';
import { ChoiceField, TextAreaField, TextField } from '../components/fields';
import { GeoField } from '../components/GeoField';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { useDraftAutosave } from '../hooks/useDraftAutosave';
import { navigate, paths } from '../hooks/useHashRoute';
import { PARKING_OPTIONS, STATUS_OPTIONS, TYPE_OPTIONS, WEBSITE_OPTIONS } from '../catalog/establishment';
import {
  createEstablishment,
  deleteDraft,
  establishmentDraftKey,
  getDraft,
  getEstablishment,
  isCodeTaken,
  suggestEstablishmentCode,
  updateEstablishment,
} from '../db/establishmentRepository';
import {
  emptyEstablishmentForm,
  establishmentToForm,
  formToEstablishmentData,
  validateEstablishmentForm,
  type EstablishmentFormValues,
  type FormErrors,
} from '../utils/establishmentForm';
import { formatDateTime } from '../utils/format';

type LoadState = { status: 'loading' } | { status: 'notFound' } | { status: 'ready'; draftSavedAt?: string };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="flex flex-col gap-5">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </Card>
  );
}

/** Ficha de reconocimiento (Instrumento A). Sin `id` crea un establecimiento; con `id` lo edita. */
export function EstablishmentForm({ id }: { id?: string }) {
  const toast = useToast();
  const draftKey = establishmentDraftKey(id);
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [values, setValues] = useState<EstablishmentFormValues>(() => emptyEstablishmentForm(''));
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const autosave = useDraftAutosave(draftKey, values, dirty);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [original, draft] = await Promise.all([
        id ? getEstablishment(id) : undefined,
        getDraft<EstablishmentFormValues>(draftKey),
      ]);
      if (cancelled) return;
      if (id && !original) return setLoad({ status: 'notFound' });
      const base = original ? establishmentToForm(original) : emptyEstablishmentForm(await suggestEstablishmentCode());
      if (cancelled) return;
      // El borrador se combina con la base por si el formulario ganó campos nuevos.
      setValues(draft ? { ...base, ...draft.values } : base);
      setDirty(!!draft);
      setLoad({ status: 'ready', draftSavedAt: draft?.updatedAt });
    })().catch(() => !cancelled && setLoad({ status: 'notFound' }));
    return () => {
      cancelled = true;
    };
  }, [id, draftKey]);

  const set =
    <K extends keyof EstablishmentFormValues>(key: K) =>
    (v: EstablishmentFormValues[K]) => {
      setValues((prev) => ({ ...prev, [key]: v }));
      setDirty(true);
      if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest);
    };

  const handleSave = async () => {
    const errs = validateEstablishmentForm(values);
    if (!errs.code && (await isCodeTaken(values.code, id))) errs.code = 'Ese código ya lo usa otro establecimiento.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      window.scrollTo(0, 0);
      toast('Revisa los campos marcados en rojo', 'error');
      return;
    }
    setSaving(true);
    autosave.stop();
    try {
      const data = formToEstablishmentData(values);
      const savedId = id ? (await updateEstablishment(id, data), id) : (await createEstablishment(data)).id;
      toast(id ? 'Cambios guardados' : 'Establecimiento registrado');
      navigate(paths.establishmentDetail(savedId), { replace: true });
    } catch (e) {
      autosave.resume();
      setSaving(false);
      toast(`No se pudo guardar: ${e instanceof Error ? e.message : 'error desconocido'}`, 'error');
    }
  };

  const handleDiscard = async () => {
    autosave.stop();
    await deleteDraft(draftKey);
    setConfirmDiscard(false);
    toast(id ? 'Cambios descartados' : 'Borrador descartado');
    navigate(id ? paths.establishmentDetail(id) : paths.establishments, { replace: true });
  };

  if (load.status === 'loading') return <p className="text-lg">Cargando…</p>;
  if (load.status === 'notFound') {
    return (
      <Card>
        <p className="mb-4 text-lg font-semibold">No se encontró el establecimiento.</p>
        <Button onClick={() => navigate(paths.establishments)}>Ir a establecimientos</Button>
      </Card>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSave();
      }}
      noValidate
      className="flex flex-col gap-4"
    >
      <PageTitle
        action={
          dirty && (
            <Button variant="ghost" icon={Trash2} onClick={() => setConfirmDiscard(true)}>
              {id ? 'Descartar cambios' : 'Descartar'}
            </Button>
          )
        }
      >
        {id ? 'Editar ficha' : 'Nuevo establecimiento'}
      </PageTitle>

      {load.draftSavedAt && (
        <p className="flex items-start gap-2 rounded-xl border-2 border-warning bg-warning-soft p-3 font-medium">
          <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0 text-warning" />
          Se recuperó un borrador sin guardar ({formatDateTime(load.draftSavedAt)})
        </p>
      )}

      <Section title="Identificación">
        <TextField label="Nombre del establecimiento" required value={values.name} onChange={set('name')} error={errors.name} />
        <TextField
          label="Código"
          hint="Identifica al establecimiento en los informes sin usar su nombre."
          required
          value={values.code}
          onChange={set('code')}
          error={errors.code}
        />
        <ChoiceField label="Tipo de establecimiento" options={TYPE_OPTIONS} value={values.type} onChange={(v) => set('type')(v as EstablishmentFormValues['type'])} columns={4} />
        {values.type === 'otro' && <TextField label="¿Qué tipo?" value={values.typeOther} onChange={set('typeOther')} />}
        <ChoiceField
          label="Estado de la investigación"
          options={STATUS_OPTIONS}
          value={values.status}
          onChange={(v) => v && set('status')(v as EstablishmentFormValues['status'])}
        />
      </Section>

      <Section title="Ubicación">
        <TextField label="Dirección o referencia" value={values.location} onChange={set('location')} placeholder="Ej.: Av. Principal, frente a la plaza" />
        <GeoField value={values.geo} onChange={set('geo')} />
      </Section>

      <Section title="Lo que se ve desde fuera">
        <p className="-mt-2 text-muted">El resto se pregunta en la entrevista.</p>
        <ChoiceField
          label="¿Tiene cochera?"
          options={PARKING_OPTIONS}
          value={values.parking}
          onChange={(v) => set('parking')(v as EstablishmentFormValues['parking'])}
          columns={3}
        />
        <ChoiceField
          label="¿Tiene sitio web propio?"
          hint="Puedes revisarlo en internet antes de la visita."
          options={WEBSITE_OPTIONS}
          value={values.website}
          onChange={(v) => set('website')(v as EstablishmentFormValues['website'])}
          columns={3}
        />
      </Section>

      <Section title="Observaciones del investigador">
        <TextAreaField label="Observaciones" value={values.observations} onChange={set('observations')} rows={4} />
      </Section>

      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 -mx-4 border-t-2 border-line-soft bg-surface/95 px-4 py-3 sm:-mx-6 sm:px-6">
        <div className="grid grid-cols-[1fr_2fr] gap-2">
          <Button
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => navigate(id ? paths.establishmentDetail(id) : paths.establishments)}
          >
            Volver
          </Button>
          <Button type="submit" icon={Save} disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar'}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDiscard}
        title={id ? '¿Descartar los cambios?' : '¿Descartar este registro?'}
        confirmLabel="Descartar"
        danger
        onConfirm={() => void handleDiscard()}
        onCancel={() => setConfirmDiscard(false)}
      >
        {id
          ? 'Se perderán los cambios sin guardar. La ficha guardada no se modifica.'
          : 'Se borrarán los datos ingresados que aún no se han guardado.'}
      </ConfirmDialog>
    </form>
  );
}
