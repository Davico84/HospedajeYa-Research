import { CircleCheck, FileClock } from 'lucide-react';
import type { InterviewStatus } from '../types/models';

/** Estado de la entrevista con ícono y texto (nunca solo color). */
export function InterviewStatusBadge({ status }: { status: InterviewStatus }) {
  const done = status === 'completa';
  const Icon = done ? CircleCheck : FileClock;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg border-2 px-2 py-0.5 text-sm font-semibold whitespace-nowrap
        ${done ? 'border-success bg-white text-success' : 'border-warning bg-warning-soft text-warning'}`}
    >
      <Icon aria-hidden className="size-4" strokeWidth={2.5} />
      {done ? 'Completa' : 'Borrador'}
    </span>
  );
}
