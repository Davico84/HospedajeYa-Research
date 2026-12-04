import { CircleCheck, CircleDashed, CircleSlash, Eye } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { EstablishmentStatus } from '../types/models';
import { STATUS_OPTIONS, labelOf } from '../catalog/establishment';

// Ícono + texto: el estado nunca depende solo del color.
const STYLE: Record<EstablishmentStatus, { icon: LucideIcon; className: string }> = {
  identificado: { icon: CircleDashed, className: 'border-line text-ink bg-white' },
  visitado: { icon: Eye, className: 'border-brand-700 text-brand-700 bg-brand-50' },
  no_participa: { icon: CircleSlash, className: 'border-warning text-warning bg-warning-soft' },
  cerrado: { icon: CircleSlash, className: 'border-muted text-muted bg-surface' },
};

export function StatusBadge({ status }: { status: EstablishmentStatus }) {
  const { icon: Icon, className } = STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-lg border-2 px-2 py-0.5 text-sm font-semibold whitespace-nowrap ${className}`}>
      <Icon aria-hidden className="size-4" strokeWidth={2.5} />
      {labelOf(STATUS_OPTIONS, status)}
    </span>
  );
}

export function InterviewedBadge({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-lg border-2 border-success bg-white px-2 py-0.5 text-sm font-semibold whitespace-nowrap text-success">
      <CircleCheck aria-hidden className="size-4" strokeWidth={2.5} />
      {count === 1 ? '1 entrevista' : `${count} entrevistas`}
    </span>
  );
}
