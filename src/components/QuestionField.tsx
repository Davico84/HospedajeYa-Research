import { useState } from 'react';
import { AlertCircle, MessageSquarePlus } from 'lucide-react';
import { ChoiceField, MonthsField, MultiChoiceField, NumberField, TextAreaField, TextField, YesNoField } from './fields';
import type { AnswerValue } from '../types/models';
import { otherKey, type Question } from '../catalog/types';
import { optionsOf, toggleOption, type Answers } from '../catalog/rules';
import { FREQUENCY } from '../catalog/options';
import { MONTHS } from '../catalog/establishment';

interface Props {
  q: Question;
  answers: Answers;
  note: string;
  error?: string;
  onAnswer: (id: string, v: AnswerValue | undefined) => void;
  onNote: (id: string, text: string) => void;
}

const SCALE = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: String(n) }));

/** Dibuja una pregunta del catálogo según su tipo, con "Otro (especificar)" y nota opcional. */
export function QuestionField({ q, answers, note, error, onAnswer, onNote }: Props) {
  const [noteOpen, setNoteOpen] = useState(false);
  const v = answers[q.id];
  const label = q.required ? `${q.label} *` : q.label;
  const str = typeof v === 'string' ? v : '';
  const list = Array.isArray(v) ? v : [];
  const set = (x: AnswerValue | undefined) => onAnswer(q.id, x === '' ? undefined : x);

  let control;
  switch (q.type) {
    case 'single':
      control = <ChoiceField label={label} hint={q.help} options={optionsOf(q, answers)} value={str} onChange={set} />;
      break;
    case 'frequency':
      control = <ChoiceField label={label} hint={q.help} options={FREQUENCY} value={str} onChange={set} columns={5} />;
      break;
    case 'multi':
      control = (
        <MultiChoiceField
          label={label}
          hint={q.help}
          options={optionsOf(q, answers)}
          value={list}
          onToggle={(opt) => {
            const next = toggleOption(q, v, opt);
            set(next.length ? next : undefined);
          }}
        />
      );
      break;
    case 'scale':
      control = (
        <div className="flex flex-col gap-1">
          <ChoiceField
            label={label}
            hint={q.help}
            options={SCALE}
            value={typeof v === 'number' ? String(v) : ''}
            onChange={(x) => set(x ? Number(x) : undefined)}
            columns={5}
          />
          {q.scaleLabels && (
            <p className="flex justify-between text-sm text-muted">
              <span>1 = {q.scaleLabels[0]}</span>
              <span>5 = {q.scaleLabels[1]}</span>
            </p>
          )}
        </div>
      );
      break;
    case 'yesno':
      control = <YesNoField label={label} value={typeof v === 'boolean' ? v : undefined} onChange={set} />;
      break;
    case 'text':
      control = <TextField label={label} hint={q.help} value={str} onChange={set} />;
      break;
    case 'longtext':
      control = <TextAreaField label={label} hint={q.help} value={str} onChange={set} rows={4} />;
      break;
    case 'number':
      control = (
        <NumberField
          label={label}
          hint={q.help}
          value={typeof v === 'number' ? String(v) : ''}
          onChange={(x) => set(x === '' ? undefined : Number.parseInt(x, 10))}
        />
      );
      break;
    case 'months':
      control = (
        <MonthsField
          label={label}
          hint={q.help}
          months={MONTHS}
          value={list.map(Number)}
          onToggle={(m) => {
            const k = String(m);
            const next = list.includes(k) ? list.filter((x) => x !== k) : [...list, k];
            set(next.length ? next : undefined);
          }}
        />
      );
      break;
    case 'matrix': {
      const rowsValue = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
      control = (
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 font-semibold text-ink">{label}</legend>
          {q.help && <p className="-mt-1 text-sm text-muted">{q.help}</p>}
          {(q.rows ?? []).map((r) => (
            <ChoiceField
              key={r.value}
              label={r.label}
              options={q.options ?? []}
              value={rowsValue[r.value] ?? ''}
              columns={q.options && q.options.length <= 3 ? 3 : 2}
              onChange={(x) => {
                const { [r.value]: _, ...rest } = rowsValue;
                const next = x ? { ...rest, [r.value]: x } : rest;
                set(Object.keys(next).length ? next : undefined);
              }}
            />
          ))}
        </fieldset>
      );
      break;
    }
  }

  const otherSelected = !!q.otherValue && (str === q.otherValue || list.includes(q.otherValue));
  const otherValue = answers[otherKey(q.id)];
  const showNote = !!q.note && (noteOpen || !!note);

  return (
    <div
      data-question={q.id}
      className={`flex flex-col gap-3 ${error ? '-mx-2 rounded-xl border-2 border-danger bg-danger-soft/60 p-2 sm:-mx-3 sm:p-3' : ''}`}
    >
      {control}
      {otherSelected && (
        <TextField
          label="Especifica «Otro»"
          value={typeof otherValue === 'string' ? otherValue : ''}
          onChange={(x) => onAnswer(otherKey(q.id), x || undefined)}
        />
      )}
      {q.note &&
        (showNote ? (
          <TextAreaField label={`${q.note} (opcional)`} value={note} onChange={(x) => onNote(q.id, x)} rows={2} />
        ) : (
          <button
            type="button"
            onClick={() => setNoteOpen(true)}
            className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg px-1 font-semibold text-brand-700 hover:underline"
          >
            <MessageSquarePlus aria-hidden className="size-5" /> {q.note}
          </button>
        ))}
      {error && (
        <p role="alert" className="flex items-center gap-1.5 font-semibold text-danger">
          <AlertCircle aria-hidden className="size-5" /> {error}
        </p>
      )}
    </div>
  );
}
