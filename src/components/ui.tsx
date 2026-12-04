import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

/** Feedback de pulsado: solo color (no cambia tamaño ni mueve el layout), 150 ms. */
const base =
  'inline-flex items-center justify-center gap-2 rounded-xl border-2 font-semibold select-none no-underline ' +
  'transition-colors duration-150 motion-reduce:transition-none disabled:opacity-50';

const variants: Record<Variant, string> = {
  primary: 'bg-brand-700 text-white border-brand-700 hover:bg-brand-600 active:bg-brand-800',
  secondary: 'bg-white text-brand-700 border-brand-700 hover:bg-brand-50 active:bg-brand-100',
  danger: 'bg-white text-danger border-danger hover:bg-danger-soft active:bg-danger-soft',
  ghost: 'bg-transparent text-brand-700 border-transparent hover:bg-brand-50 active:bg-brand-100',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: LucideIcon;
  block?: boolean;
  large?: boolean;
}

export function Button({
  variant = 'primary',
  icon: Icon,
  block,
  large,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${base} ${large ? 'min-h-16 px-6 text-xl' : 'min-h-12 px-4 text-base'}
        ${block ? 'w-full' : ''} ${variants[variant]} ${className}`}
      {...rest}
    >
      {Icon && <Icon aria-hidden className={large ? 'size-7' : 'size-5'} strokeWidth={2.25} />}
      {children}
    </button>
  );
}

/** Enlace con apariencia de botón (navegación por hash). */
export function LinkButton({
  href,
  variant = 'primary',
  icon: Icon,
  block,
  large,
  children,
}: {
  href: string;
  variant?: Variant;
  icon?: LucideIcon;
  block?: boolean;
  large?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={`#${href}`}
      className={`${base} ${large ? 'min-h-16 px-6 text-xl' : 'min-h-12 px-4 text-base'} ${block ? 'w-full' : ''} ${variants[variant]}`}
    >
      {Icon && <Icon aria-hidden className={large ? 'size-7' : 'size-5'} strokeWidth={2.25} />}
      {children}
    </a>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border-2 border-line-soft bg-white p-4 sm:p-6 ${className}`}>{children}</section>;
}

export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex min-h-12 flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold text-ink">{children}</h1>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-white px-4 py-10 text-center">
      <Icon aria-hidden className="size-10 text-muted" />
      <p className="text-lg font-semibold">{title}</p>
      {children}
    </div>
  );
}
