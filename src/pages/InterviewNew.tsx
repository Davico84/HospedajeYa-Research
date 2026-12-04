import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Hotel, Info, Play, ShieldCheck } from 'lucide-react';
import { Button, Card, EmptyState, LinkButton, PageTitle } from '../components/ui';
import { ChoiceField, SelectField, TextField } from '../components/fields';
import { useToast } from '../components/Toast';
import { navigate, paths } from '../hooks/useHashRoute';
import { getAllEstablishments } from '../db/establishmentRepository';
import { createInterview } from '../db/interviewRepository';
import { CONSENT_OPTIONS, INSTRUMENTS, INSTRUMENT_INFO, ROLE_OPTIONS, suggestedInstrument } from '../catalog';
import type { Consent, InstrumentId, RespondentRole } from '../types/models';

/** Paso previo a la entrevista: establecimiento, perfil, instrumento y consentimiento. */
export function InterviewNew({ establishmentId }: { establishmentId?: string }) {
  const toast = useToast();
  const establishments = useLiveQuery(getAllEstablishments);
  const [estId, setEstId] = useState(establishmentId ?? '');
  const [role, setRole] = useState<RespondentRole | ''>('');
  const [roleOther, setRoleOther] = useState('');
  const [instrument, setInstrument] = useState<InstrumentId | ''>('');
  const [consent, setConsent] = useState<Consent | 'no' | ''>('');
  const [busy, setBusy] = useState(false);

  if (establishments === undefined) return <p className="text-lg">Cargando…</p>;
  if (establishments.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <PageTitle>Nueva entrevista</PageTitle>
        <EmptyState icon={Hotel} title="Primero registra un establecimiento">
          <p className="text-muted">Cada entrevista se asocia a un establecimiento.</p>
          <LinkButton href={paths.establishmentNew}>Nuevo establecimiento</LinkButton>
        </EmptyState>
      </div>
    );
  }

  const suggested = suggestedInstrument(role);
  const available = (Object.keys(INSTRUMENTS) as InstrumentId[]).map((id) => ({ value: id, label: INSTRUMENT_INFO[id].title }));
  const chosen = instrument || (suggested && INSTRUMENTS[suggested] ? suggested : '');
  const suggestedMissing = !!suggested && !INSTRUMENTS[suggested];
  const ready = !!estId && !!role && (role !== 'otro' || roleOther.trim()) && !!chosen && (consent === 'si' || consent === 'anonimo');

  const start = async () => {
    if (!ready) return;
    setBusy(true);
    try {
      const def = INSTRUMENTS[chosen]!;
      const created = await createInterview({
        establishmentId: estId,
        respondentRole: role,
        respondentRoleOther: role === 'otro' ? roleOther.trim() : undefined,
        instrument: chosen,
        consent: consent as Consent,
        catalogVersion: def.version,
      });
      navigate(paths.interviewEdit(created.id), { replace: true });
    } catch (e) {
      setBusy(false);
      toast(e instanceof Error ? e.message : 'No se pudo crear la entrevista', 'error');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <PageTitle>Nueva entrevista</PageTitle>

      <Card className="flex flex-col gap-5">
        <SelectField
          label="Establecimiento"
          options={[{ value: '', label: 'Elige un establecimiento' }, ...establishments.map((e) => ({ value: e.id, label: `${e.code} · ${e.name}` }))]}
          value={estId}
          onChange={setEstId}
        />
        <ChoiceField
          label="Perfil del entrevistado"
          options={ROLE_OPTIONS}
          value={role}
          onChange={(v) => {
            setRole(v as RespondentRole | '');
            setInstrument('');
          }}
        />
        {role === 'otro' && <TextField label="¿Qué cargo o relación tiene?" value={roleOther} onChange={setRoleOther} />}
        {role && (
          <ChoiceField
            label="Instrumento"
            hint={suggested && INSTRUMENTS[suggested] ? 'Sugerido según el perfil; puedes cambiarlo.' : undefined}
            options={available}
            value={chosen}
            onChange={(v) => setInstrument(v as InstrumentId | '')}
            columns={2}
          />
        )}
        {suggestedMissing && (
          <p className="flex items-start gap-2 rounded-xl border-2 border-warning bg-warning-soft p-3 font-medium">
            <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-warning" />
            La entrevista a propietarios y administradores (Instrumento B) llega en el próximo incremento.
          </p>
        )}
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <ShieldCheck aria-hidden className="size-6 text-brand-700" /> Consentimiento
        </h2>
        <p className="text-sm font-semibold text-muted">Lee en voz alta antes de empezar:</p>
        <blockquote className="-mt-2 rounded-xl border-2 border-brand-100 bg-brand-50 p-4 text-ink">
          «Estamos haciendo un estudio para conocer cómo trabajan los hospedajes de La Florida. Es de uso interno y en esta
          visita no vendemos nada. No anotaremos su nombre ni datos de sus huéspedes. Puede no responder cualquier pregunta y
          terminar cuando quiera. ¿Acepta participar?»
        </blockquote>
        <ChoiceField label="Respuesta del entrevistado" options={CONSENT_OPTIONS} value={consent} onChange={(v) => setConsent(v as Consent | 'no' | '')} columns={3} />
        {consent === 'no' && (
          <p className="rounded-xl border-2 border-line bg-surface p-3">
            No se registra la entrevista. Si observaste algo útil, puedes anotarlo como observación de campo del establecimiento.
          </p>
        )}
      </Card>

      <Button large block icon={Play} disabled={!ready || busy} onClick={() => void start()}>
        {busy ? 'Creando…' : 'Comenzar entrevista'}
      </Button>
      {chosen && <p className="-mt-2 text-center text-sm text-muted">Duración estimada: {INSTRUMENT_INFO[chosen].duration}. Se guarda sola mientras respondes.</p>}
    </div>
  );
}
