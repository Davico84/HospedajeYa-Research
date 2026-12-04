import type { CSSProperties } from 'react';
import { AlertTriangle, Check, Lock, type LucideIcon } from 'lucide-react';

export interface SectionTab {
  /** Nombre corto: visible desde 640 px, o siempre si hay 4 pestañas o menos. */
  short: string;
  /** Nombre completo (tooltip, nombre accesible y encabezado). */
  title: string;
  icon: LucideIcon;
  answered: number;
  total: number;
  hasError: boolean;
  /** Pestaña bloqueada (p. ej. validación comercial antes de recorrer lo anterior). */
  disabled?: boolean;
  disabledHint?: string;
}

interface Props {
  tabs: SectionTab[];
  current: number;
  onSelect: (index: number) => void;
}

/**
 * Pestañas de sección en grilla: siempre caben (sin scroll horizontal) desde 375 px.
 * El estado se indica con ícono además de color, y el tooltip solo complementa: en pantallas
 * táctiles no hay hover, por eso el nombre completo también está en el encabezado de la sección.
 */
export function SectionTabs({ tabs, current, onSelect }: Props) {
  return (
    <nav aria-label="Secciones del formulario" className="mb-4">
      {/* Hasta 6 pestañas en una fila; con más (instrumento B: 9) dos filas en teléfono y tablet. */}
      <ol
        className="grid grid-cols-[repeat(var(--cols),minmax(0,1fr))] gap-x-1.5 gap-y-3 sm:gap-x-2 lg:grid-cols-[repeat(var(--cols-lg),minmax(0,1fr))]"
        style={{ '--cols': tabs.length <= 6 ? tabs.length : Math.ceil(tabs.length / 2), '--cols-lg': tabs.length } as CSSProperties}
      >
        {tabs.map((t, i) => {
          const active = i === current;
          const complete = t.total > 0 && t.answered === t.total;
          const locked = !!t.disabled && !active;
          const status = locked ? `, bloqueada: ${t.disabledHint ?? ''}` : t.hasError ? ', con errores' : complete ? ', completa' : '';
          // Los tooltips de los extremos se alinean al borde para no salirse de la pantalla.
          const tipPos = i === 0 ? 'left-0' : i === tabs.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2';
          return (
            <li key={t.title} className="group relative">
              <button
                type="button"
                // Bloqueada sigue siendo enfocable (aria-disabled) para que el lector y el tooltip expliquen por qué.
                onClick={() => onSelect(i)}
                aria-disabled={locked || undefined}
                aria-current={active ? 'step' : undefined}
                aria-label={`${i + 1}. ${t.title}: ${t.answered} de ${t.total} respondidas${status}`}
                className={`relative flex min-h-16 w-full flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 pt-2 pb-1.5
                  transition-colors duration-150 motion-reduce:transition-none
                  ${t.hasError ? 'border-danger' : active ? 'border-brand-700' : locked ? 'border-dashed border-line' : 'border-line'}
                  ${active ? 'bg-brand-700 text-white' : locked ? 'bg-surface text-muted' : 'bg-white text-ink hover:bg-brand-50 active:bg-brand-100'}`}
              >
                <t.icon aria-hidden className="size-6" strokeWidth={2.25} />
                <span aria-hidden className={`${tabs.length <= 4 ? 'block' : 'hidden sm:block'} max-w-full truncate text-xs font-semibold md:text-sm`}>
                  {t.short}
                </span>
                {/* Avance de la sección */}
                <span
                  aria-hidden
                  className={`mt-0.5 h-1.5 w-4/5 overflow-hidden rounded-full ${active ? 'bg-white/30' : 'bg-line-soft'}`}
                >
                  <span
                    className={`block h-full rounded-full ${active ? 'bg-white' : complete ? 'bg-success' : 'bg-brand-700'}`}
                    style={{ width: `${(t.answered / t.total) * 100}%` }}
                  />
                </span>
                {(locked || t.hasError || complete) && (
                  <span
                    aria-hidden
                    className={`absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border-2 border-white text-white
                      ${locked ? 'bg-muted' : t.hasError ? 'bg-danger' : 'bg-success'}`}
                  >
                    {locked ? <Lock className="size-3.5" strokeWidth={3} /> : t.hasError ? <AlertTriangle className="size-3.5" strokeWidth={3} /> : <Check className="size-3.5" strokeWidth={3} />}
                  </span>
                )}
              </button>
              <span
                role="tooltip"
                className={`pointer-events-none invisible absolute top-full z-20 mt-2 w-max max-w-56 rounded-lg bg-ink px-3 py-2 text-sm text-white opacity-0 shadow-lg
                  transition-opacity duration-150 motion-reduce:transition-none
                  group-hover:visible group-hover:opacity-100 group-has-[:focus-visible]:visible group-has-[:focus-visible]:opacity-100 ${tipPos}`}
              >
                <span className="block font-semibold">{t.title}</span>
                {t.answered} de {t.total} respondidas
                {t.hasError && <span className="block font-semibold text-highlight">Tiene campos por corregir</span>}
                {locked && t.disabledHint && <span className="block font-semibold text-highlight">{t.disabledHint}</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
