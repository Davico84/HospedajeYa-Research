import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, Check, CloudCheck, LogOut, Pencil, Trash2 } from 'lucide-react';
import { Button, Card, PageTitle } from '../components/ui';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { QuestionField } from '../components/QuestionField';
import { SectionTabs } from '../components/SectionTabs';
import { useToast } from '../components/Toast';
import { useDraftAutosave } from '../hooks/useDraftAutosave';
import { navigate, paths } from '../hooks/useHashRoute';
import { db } from '../db/database';
import { deleteDraft, getDraft } from '../db/establishmentRepository';
import { completeInterview, getInterview, interviewEditDraftKey, saveInterviewProgress } from '../db/interviewRepository';
import { INSTRUMENTS } from '../catalog';
import { blockProgress, hasValue, validate, visibleIds, type Answers, type Notes } from '../catalog/rules';
import { MONTHS, ROOM_TYPE_OPTIONS, labelsOf } from '../catalog/establishment';
import type { InstrumentDef } from '../catalog/types';
import type { AnswerValue, Establishment, Interview } from '../types/models';
import { formatDateTime } from '../utils/format';

type Load =
  | { status: 'loading' }
  | { status: 'notFound'; message: string }
  | { status: 'ready'; interview: Interview; establishment: Establishment; def: InstrumentDef; draftAt?: string };

interface Values {
  answers: Answers;
  notes: Notes;
}

const timeFmt = new Intl.DateTimeFormat('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

/**
 * Formulario de una entrevista. En borrador, cada cambio se guarda en la propia entrevista.
 * Si ya está completa, los cambios van a un borrador aparte y solo se aplican con "Guardar cambios".
 */
export function InterviewForm({ id }: { id: string }) {
  const toast = useToast();
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const [values, setValues] = useState<Values>({ answers: {}, notes: {} });
  const [dirty, setDirty] = useState(false);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedAt, setSavedAt] = useState<Date>();
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  /** Bloques recorridos en esta sesión (habilitan el bloque comercial final). */
  const [visited, setVisited] = useState<Set<number>>(() => new Set([0]));

  const isDraft = load.status === 'ready' && load.interview.status === 'borrador';
  const autosave = useDraftAutosave(interviewEditDraftKey(id), values, dirty, {
    save: isDraft ? (v) => saveInterviewProgress(id, (v as Values).answers, (v as Values).notes) : undefined,
    onSaved: () => setSavedAt(new Date()),
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const interview = await getInterview(id);
      if (!interview) return setLoad({ status: 'notFound', message: 'No se encontró la entrevista.' });
      const def = INSTRUMENTS[interview.instrument];
      if (!def) return setLoad({ status: 'notFound', message: 'Este instrumento aún no está disponible en esta versión.' });
      const establishment = await db.establishments.get(interview.establishmentId);
      if (!establishment) return setLoad({ status: 'notFound', message: 'El establecimiento de esta entrevista ya no existe.' });
      const draft = interview.status === 'completa' ? await getDraft<Values>(interviewEditDraftKey(id)) : undefined;
      if (cancelled) return;
      const initial = draft?.values ?? { answers: interview.answers, notes: interview.notes };
      setValues(initial);
      // Al retomar, cuentan como recorridos los bloques que ya tienen alguna respuesta.
      setVisited(new Set([0, ...def.blocks.flatMap((b, i) => (b.questions.some((q) => hasValue(initial.answers[q.id])) ? [i] : []))]));
      setDirty(!!draft);
      setLoad({ status: 'ready', interview, establishment, def, draftAt: draft?.updatedAt });
    })().catch(() => !cancelled && setLoad({ status: 'notFound', message: 'No se pudo abrir la entrevista.' }));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const def = load.status === 'ready' ? load.def : undefined;
  const visible = useMemo(() => (def ? visibleIds(def, values.answers) : new Set<string>()), [def, values.answers]);

  if (load.status === 'loading') return <p className="text-lg">Cargando…</p>;
  if (load.status === 'notFound') {
    return (
      <Card>
        <p className="mb-4 text-lg font-semibold">{load.message}</p>
        <Button onClick={() => navigate(paths.interviews)}>Ir a entrevistas</Button>
      </Card>
    );
  }

  const { interview, establishment } = load;
  const d = load.def;
  const block = d.blocks[step]!;
  const isLast = step === d.blocks.length - 1;
  const progress = d.blocks.map((b) => blockProgress(b, values.answers, visible));
  const answeredTotal = progress.reduce((n, p) => n + p.answered, 0);
  const visibleTotal = progress.reduce((n, p) => n + p.total, 0);

  const onAnswer = (qid: string, v: AnswerValue | undefined) => {
    setValues((prev) => {
      const answers = { ...prev.answers };
      if (v === undefined) delete answers[qid];
      else answers[qid] = v;
      return { ...prev, answers };
    });
    setDirty(true);
    if (errors[qid]) setErrors(({ [qid]: _, ...rest }) => rest);
  };
  const onNote = (qid: string, text: string) => {
    setValues((prev) => ({ ...prev, notes: { ...prev.notes, [qid]: text } }));
    setDirty(true);
  };

  const missingBeforeFinal = (i: number) =>
    d.blocks[i]?.final && interview.status !== 'completa' ? d.blocks.slice(0, i).filter((_, j) => !visited.has(j) && j !== step) : [];
  const lockHint = 'Se habilita al recorrer los bloques anteriores';

  const goTo = (i: number) => {
    const missing = missingBeforeFinal(i);
    if (missing.length > 0) {
      toast(`Primero recorre: ${missing.map((b) => b.short).join(', ')}`, 'error');
      return;
    }
    setVisited((prev) => new Set(prev).add(i).add(step));
    setStep(i);
    window.scrollTo(0, 0);
  };

  const complete = async () => {
    const errs = validate(d, values.answers);
    setErrors(errs);
    const ids = Object.keys(errs);
    if (ids.length > 0) {
      const first = d.blocks.findIndex((b) => b.questions.some((q) => ids.includes(q.id)));
      setStep(first);
      requestAnimationFrame(() => document.querySelector(`[data-question="${ids[0]}"]`)?.scrollIntoView({ block: 'center' }));
      toast(`Faltan ${ids.length} ${ids.length === 1 ? 'respuesta obligatoria' : 'respuestas obligatorias'}`, 'error');
      return;
    }
    setSaving(true);
    autosave.stop();
    try {
      await completeInterview(id, d, values.answers, values.notes);
      toast(interview.status === 'completa' ? 'Cambios guardados' : 'Entrevista completada');
      navigate(paths.interviewDetail(id), { replace: true });
    } catch (e) {
      autosave.resume();
      setSaving(false);
      toast(`No se pudo guardar: ${e instanceof Error ? e.message : 'error desconocido'}`, 'error');
    }
  };

  const discardEdit = async () => {
    autosave.stop();
    await deleteDraft(interviewEditDraftKey(id));
    toast('Cambios descartados');
    navigate(paths.interviewDetail(id), { replace: true });
  };

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        action={
          interview.status === 'completa' && dirty ? (
            <Button variant="ghost" icon={Trash2} onClick={() => setConfirmDiscard(true)}>
              Descartar cambios
            </Button>
          ) : (
            <Button variant="ghost" icon={LogOut} onClick={() => navigate(paths.interviewDetail(id))}>
              {isDraft ? 'Continuar después' : 'Salir'}
            </Button>
          )
        }
      >
        {interview.code}
      </PageTitle>
      <p className="-mt-3 text-muted">
        {d.title} · <strong className="text-ink">{establishment.name}</strong> ({establishment.code})
      </p>

      {load.draftAt && (
        <p className="flex items-start gap-2 rounded-xl border-2 border-warning bg-warning-soft p-3 font-medium">
          <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0 text-warning" />
          Se recuperaron cambios sin guardar ({formatDateTime(load.draftAt)}). Pulsa «Guardar cambios» para aplicarlos.
        </p>
      )}

      <SectionTabs
        current={step}
        onSelect={goTo}
        tabs={d.blocks.map((b, i) => ({
          short: b.short,
          title: b.title,
          icon: b.icon,
          answered: progress[i]!.answered,
          total: progress[i]!.total,
          hasError: b.questions.some((q) => errors[q.id]),
          disabled: missingBeforeFinal(i).length > 0,
          disabledHint: lockHint,
        }))}
      />

      <div className="flex flex-col gap-1.5">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={visibleTotal}
          aria-valuenow={answeredTotal}
          aria-label="Avance de la entrevista"
          className="h-2 overflow-hidden rounded-full bg-line-soft"
        >
          <div className="h-full rounded-full bg-brand-700" style={{ width: `${visibleTotal ? (answeredTotal / visibleTotal) * 100 : 0}%` }} />
        </div>
        <p className="flex flex-wrap justify-between gap-x-3 text-sm text-muted">
          <span>
            Bloque {step + 1} de {d.blocks.length} · {answeredTotal} de {visibleTotal} preguntas respondidas
          </span>
          <span aria-live="polite" className="inline-flex items-center gap-1">
            {savedAt && (
              <>
                <CloudCheck aria-hidden className="size-4 text-success" />
                {isDraft ? 'Guardado' : 'Cambios guardados como borrador'} {timeFmt.format(savedAt)}
              </>
            )}
          </span>
        </p>
      </div>

      <Card className="flex flex-col gap-6">
        <h2 className="text-xl font-bold">{block.title}</h2>
        {block.establishmentSummary && (
          <div className="flex flex-col gap-2 rounded-xl border-2 border-line-soft bg-surface p-4">
            <p className="text-sm font-semibold text-muted">Datos de la ficha (no se vuelven a preguntar)</p>
            <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
              <dt className="font-semibold">Habitaciones</dt>
              <dd>
                {establishment.roomCount ?? 'Sin dato'}
                {establishment.roomTypes.length > 0 && ` (${labelsOf(ROOM_TYPE_OPTIONS, establishment.roomTypes)})`}
              </dd>
              <dt className="font-semibold">Trabajadores</dt>
              <dd>{establishment.staffCount ?? 'Sin dato'}</dd>
              <dt className="font-semibold">Meses de mayor demanda</dt>
              <dd>
                {establishment.peakMonths.length > 0 ? establishment.peakMonths.map((m) => MONTHS[m - 1]).join(', ') : 'Sin dato'}
                {establishment.seasonNote && ` · ${establishment.seasonNote}`}
              </dd>
            </dl>
            <a
              href={`#${paths.establishmentEdit(establishment.id)}`}
              className="inline-flex min-h-11 items-center gap-1.5 self-start font-semibold text-brand-700"
            >
              <Pencil aria-hidden className="size-4" /> Corregir la ficha (la entrevista queda guardada)
            </a>
          </div>
        )}
        {block.questions
          .filter((q) => visible.has(q.id))
          .map((q) => (
            <QuestionField
              key={q.id}
              q={q}
              answers={values.answers}
              note={values.notes[q.id] ?? ''}
              error={errors[q.id]}
              onAnswer={onAnswer}
              onNote={onNote}
            />
          ))}
      </Card>

      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 -mx-4 border-t-2 border-line-soft bg-surface/95 px-4 py-3 sm:-mx-6 sm:px-6">
        <div className="grid grid-cols-[1fr_2fr] gap-2">
          <Button variant="secondary" icon={ArrowLeft} disabled={step === 0} onClick={() => goTo(step - 1)}>
            <span className="max-sm:sr-only">Anterior</span>
          </Button>
          {isLast ? (
            <Button icon={Check} disabled={saving} onClick={() => void complete()}>
              {saving ? 'Guardando…' : interview.status === 'completa' ? 'Guardar cambios' : <>Completar<span className="max-sm:hidden"> entrevista</span></>}
            </Button>
          ) : (
            <Button onClick={() => goTo(step + 1)}>
              Siguiente
              <ArrowRight aria-hidden className="size-5" strokeWidth={2.25} />
            </Button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDiscard}
        title="¿Descartar los cambios?"
        confirmLabel="Descartar"
        danger
        onConfirm={() => void discardEdit()}
        onCancel={() => setConfirmDiscard(false)}
      >
        Se perderán los cambios sin guardar. La entrevista completa no se modifica.
      </ConfirmDialog>
    </div>
  );
}
