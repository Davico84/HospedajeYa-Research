import { useId, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import type { Option } from '../utils/options';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: (ids: { inputId: string; describedBy?: string }) => ReactNode;
}

/** Contenedor común: etiqueta, ayuda y mensaje de error. */
export function Field({ label, hint, error, required, children }: FieldProps) {
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="font-semibold text-ink">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {children({ inputId, describedBy })}
      {error && (
        <p id={errorId} role="alert" className="font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass = (error?: string) =>
  `w-full rounded-xl border-2 bg-white px-4 py-3 text-lg text-ink placeholder:text-muted/70
   ${error ? 'border-danger bg-danger-soft' : 'border-line focus:border-brand-700'}`;

interface TextProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  error?: string;
  required?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  onBlur?: () => void;
  rows?: number;
}

export function TextField({ label, value, onChange, hint, error, required, placeholder, autoFocus, onBlur }: TextProps) {
  return (
    <Field label={label} hint={hint} error={error} required={required}>
      {({ inputId, describedBy }) => (
        <input
          id={inputId}
          type="text"
          value={value}
          autoFocus={autoFocus}
          placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className={inputClass(error)}
        />
      )}
    </Field>
  );
}

export function TextAreaField({ label, value, onChange, hint, error, required, placeholder, rows = 3 }: TextProps) {
  return (
    <Field label={label} hint={hint} error={error} required={required}>
      {({ inputId, describedBy }) => (
        <textarea
          id={inputId}
          value={value}
          rows={rows}
          placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass(error)} resize-y`}
        />
      )}
    </Field>
  );
}

/** Fecha y hora local (selector nativo del sistema). Valor `YYYY-MM-DDTHH:mm`. */
export function DateTimeField({ label, value, onChange, hint, error, required, max }: TextProps & { max?: string }) {
  return (
    <Field label={label} hint={hint} error={error} required={required}>
      {({ inputId, describedBy }) => (
        <input
          id={inputId}
          type="datetime-local"
          value={value}
          max={max}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass(error)} min-h-14 sm:max-w-72`}
        />
      )}
    </Field>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  hint,
  error,
  decimal,
  prefix,
}: TextProps & { decimal?: boolean; prefix?: string }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {({ inputId, describedBy }) => (
        <div className="flex items-center gap-2">
          {prefix && <span className="text-lg font-semibold">{prefix}</span>}
          <input
            id={inputId}
            type="text"
            inputMode={decimal ? 'decimal' : 'numeric'}
            pattern={decimal ? '[0-9]*[.,]?[0-9]*' : '[0-9]*'}
            value={value}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value.replace(decimal ? /[^0-9.,]/g : /[^0-9]/g, ''))}
            className={`${inputClass(error)} max-w-40`}
          />
        </div>
      )}
    </Field>
  );
}

const chipClass = (selected: boolean) =>
  `flex min-h-12 items-center gap-2 rounded-xl border-2 px-4 py-2 text-left font-medium
   transition-colors duration-150 motion-reduce:transition-none
   ${selected ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-white text-ink hover:bg-brand-50 active:bg-brand-100'}`;

interface GroupProps {
  label: string;
  hint?: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
  role: 'radiogroup' | 'group';
}

function Group({ label, hint, required, error, children, role }: GroupProps) {
  const id = useId();
  return (
    <div role={role} aria-labelledby={id} aria-invalid={error ? true : undefined} className="flex flex-col gap-2">
      <span id={id} className="font-semibold text-ink">
        {label}
        {required && <span className="text-danger"> *</span>}
      </span>
      {hint && <p className="-mt-1 text-sm text-muted">{hint}</p>}
      {children}
      {error && (
        <p role="alert" className="font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** Opción única con botones grandes. Tocar la opción marcada la desmarca. */
export function ChoiceField({
  label,
  hint,
  options,
  value,
  onChange,
  columns = 2,
  required,
  error,
}: {
  label: string;
  hint?: string;
  options: Option[];
  value: string;
  onChange: (v: string) => void;
  columns?: 2 | 3 | 4 | 5;
  required?: boolean;
  error?: string;
}) {
  const cols = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-4',
    // 5 opciones (escala de frecuencia): 2 columnas en teléfono, 3 en tablet vertical, 5 en horizontal.
    5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
  }[columns];
  return (
    <Group label={label} hint={hint} required={required} error={error} role="radiogroup">
      <div className={`grid gap-2 ${cols}`}>
        {options.map((o) => {
          const selected = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(selected ? '' : o.value)}
              className={chipClass(selected)}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </Group>
  );
}

/** Selección múltiple con casillas grandes. */
export function MultiChoiceField({
  label,
  hint,
  options,
  value,
  onToggle,
}: {
  label: string;
  hint?: string;
  options: Option[];
  value: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <Group label={label} hint={hint} role="group">
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((o) => {
          const selected = value.includes(o.value);
          return (
            <button
              key={o.value}
              type="button"
              role="checkbox"
              aria-checked={selected}
              onClick={() => onToggle(o.value)}
              className={chipClass(selected)}
            >
              <span
                aria-hidden
                className={`flex size-6 shrink-0 items-center justify-center rounded-md border-2
                  ${selected ? 'border-white bg-white text-brand-700' : 'border-line'}`}
              >
                {selected && <Check className="size-5" strokeWidth={3} />}
              </span>
              {o.label}
            </button>
          );
        })}
      </div>
    </Group>
  );
}

/** Meses del año (1..12) como casillas compactas: 4 columnas en teléfono, 6 desde 640 px. */
export function MonthsField({
  label,
  hint,
  months,
  value,
  onToggle,
}: {
  label: string;
  hint?: string;
  months: string[];
  value: number[];
  onToggle: (month: number) => void;
}) {
  return (
    <Group label={label} hint={hint} role="group">
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {months.map((m, i) => {
          const selected = value.includes(i + 1);
          return (
            <button
              key={m}
              type="button"
              role="checkbox"
              aria-checked={selected}
              onClick={() => onToggle(i + 1)}
              className={`${chipClass(selected)} justify-center`}
            >
              {m}
            </button>
          );
        })}
      </div>
    </Group>
  );
}

/** Lista desplegable nativa para filtros: compacta, y Android muestra las opciones completas al abrirla. */
export function SelectField({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Option[];
  value: string;
  onChange: (v: string) => void;
}) {
  const inputId = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={inputId} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <select
        id={inputId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`min-h-12 w-full min-w-0 cursor-pointer truncate rounded-xl border-2 bg-white px-2 py-2 text-base text-ink
          ${value ? 'border-brand-700 font-semibold' : 'border-line'} focus:border-brand-700`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const YES_NO: Option[] = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
];

/** Pregunta Sí/No; tocar de nuevo deja la respuesta vacía. */
export function YesNoField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean | undefined;
  onChange: (v: boolean | undefined) => void;
}) {
  return (
    <ChoiceField
      label={label}
      options={YES_NO}
      columns={4}
      value={value === undefined ? '' : value ? 'si' : 'no'}
      onChange={(v) => onChange(v === '' ? undefined : v === 'si')}
    />
  );
}
