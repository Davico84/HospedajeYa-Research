import { Smartphone } from 'lucide-react';

/** Aviso fijo del brief (§11): los datos solo existen en este dispositivo. */
export function LocalDataNotice() {
  return (
    <p className="flex items-start gap-2 rounded-xl border-2 border-line-soft bg-white p-3 text-sm text-muted">
      <Smartphone aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-700" />
      <span>
        La información se guarda <strong className="text-ink">solo en este dispositivo</strong>, sin internet ni nube.
        Descarga un respaldo JSON al final de cada jornada.
      </span>
    </p>
  );
}
