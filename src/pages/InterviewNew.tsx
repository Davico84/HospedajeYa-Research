import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { DoorOpen, Hotel, Info, MessageCircle, Play, ShieldCheck } from 'lucide-react';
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
          <MessageCircle aria-hidden className="size-6 text-brand-700" /> Presentación
        </h2>
        <details className="rounded-xl border-2 border-line-soft p-3">
          <summary className="min-h-11 cursor-pointer font-semibold">Si te recibe otra persona (recepción o familiar)</summary>
          <blockquote className="mt-2 rounded-xl border-2 border-brand-100 bg-brand-50 p-4 text-ink">
            «Buenas, soy [tu nombre], de aquí de La Florida. Estoy conversando con los dueños de hospedajes de la zona para entender
            cómo manejan sus reservas. ¿A qué hora suelo encontrar al dueño o dueña? Vuelvo cuando le convenga.»
          </blockquote>
          <p className="mt-2 text-sm text-muted">Pide la hora, no que lo llamen. Luego registra la visita con «Volver otro día».</p>
        </details>
        <p className="text-sm font-semibold text-muted">Al dueño o administrador:</p>
        <blockquote className="-mt-2 rounded-xl border-2 border-brand-100 bg-brand-50 p-4 text-ink">
          «Soy [tu nombre], de aquí de La Florida. Soy ingeniero de sistemas y estoy desarrollando una herramienta para administrar
          hospedajes. Antes de terminarla quiero aprender de quienes ya trabajan en esto, porque usted conoce el negocio mejor que
          yo. ¿Me regala unos 15 minutos para preguntarle cómo maneja sus reservas y pagos? Hoy no le vendo nada, y si le
          interesa, puede formar parte de la prueba gratis cuando esté lista.»
        </blockquote>
        <p className="-mt-2 text-sm text-muted">
          Si no puede ahora: «No se preocupe, ¿a qué hora le queda mejor? Paso mañana.» Evita decir «encuesta» o «estudio».
        </p>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <ShieldCheck aria-hidden className="size-6 text-brand-700" /> Consentimiento
        </h2>
        <p className="text-sm font-semibold text-muted">Cuando acepte conversar, antes de la primera pregunta:</p>
        <blockquote className="-mt-2 rounded-xl border-2 border-brand-100 bg-brand-50 p-4 text-ink">
          «No anoto su nombre ni datos de sus huéspedes. Si alguna pregunta no quiere responderla, la saltamos. ¿Empezamos?»
        </blockquote>
        <ChoiceField label="Respuesta del entrevistado" options={CONSENT_OPTIONS} value={consent} onChange={(v) => setConsent(v as Consent | 'no' | '')} columns={3} />
        {consent === 'no' && (
          <div className="flex flex-col gap-3 rounded-xl border-2 border-line bg-surface p-3">
            <p>No se registra la entrevista. Registra la visita para saber si volver o anotar el motivo del rechazo.</p>
            {estId ? (
              <LinkButton href={paths.visitNew(estId)} icon={DoorOpen} variant="secondary" block>
                Registrar visita
              </LinkButton>
            ) : (
              <p className="text-sm text-muted">Elige arriba el establecimiento para registrar la visita.</p>
            )}
          </div>
        )}
      </Card>

      <Button large block icon={Play} disabled={!ready || busy} onClick={() => void start()}>
        {busy ? 'Creando…' : 'Comenzar entrevista'}
      </Button>
      {chosen && <p className="-mt-2 text-center text-sm text-muted">Duración estimada: {INSTRUMENT_INFO[chosen].duration}. Se guarda sola mientras respondes.</p>}
    </div>
  );
}
