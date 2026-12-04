import type { ReactNode } from 'react';
import type { Distribution, QuestionStat } from '../services/statsService';

const pctFmt = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 });

/**
 * Barras horizontales de una sola serie: el número y el porcentaje van en texto junto a cada
 * barra, así que el color nunca es la única forma de leer el dato.
 */
export function BarList({ dist, sort }: { dist: Distribution; sort?: boolean }) {
  if (dist.base === 0) {
    return <p className="text-muted">{dist.notKnown > 0 ? `Solo respuestas «No sabe» (${dist.notKnown}).` : 'Sin respuestas todavía.'}</p>;
  }
  // Opciones sin orden propio: de más a menos mencionada, y las no mencionadas en una sola línea.
  const bars = sort ? [...dist.bars].filter((b) => b.count > 0).sort((a, b) => b.count - a.count) : dist.bars;
  const unmentioned = sort ? dist.bars.filter((b) => b.count === 0) : [];
  return (
    <div className="flex flex-col gap-2.5">
      <ul className="flex flex-col gap-2.5">
        {bars.map((b) => (
          <li key={b.value} className={b.count === 0 ? 'text-muted' : 'text-ink'}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 break-words">{b.label}</span>
              <span className="shrink-0 font-semibold tabular-nums">
                {b.count} <span className="font-normal text-muted">· {pctFmt.format(b.pct)} %</span>
              </span>
            </div>
            <div aria-hidden className="mt-1 h-2.5 overflow-hidden rounded-full bg-line-soft/60">
              {b.count > 0 && <div className="h-full rounded-full bg-brand-700" style={{ width: `${Math.max(b.pct, 2)}%` }} />}
            </div>
          </li>
        ))}
      </ul>
      {unmentioned.length > 0 && <p className="text-sm text-muted">Sin menciones: {unmentioned.map((b) => b.label).join(', ')}.</p>}
      <p className="text-sm text-muted">
        Base: {dist.base} {dist.base === 1 ? 'respuesta' : 'respuestas'}
        {dist.notKnown > 0 && ` · No sabe: ${dist.notKnown} (no cuenta en el %)`}
        {dist.multi && ' · Podían marcar varias: los % suman más de 100'}
      </p>
    </div>
  );
}

export function StatShell({ title, tag, children }: { title: string; tag?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border-2 border-line-soft bg-white p-4 sm:p-5">
      <header className="flex flex-col gap-1">
        {tag && <span className="text-sm font-semibold text-brand-700">{tag}</span>}
        <h3 className="text-lg font-bold text-ink">{title}</h3>
      </header>
      {children}
    </section>
  );
}

const ORDERED = new Set(['single', 'frequency', 'scale', 'yesno', 'months']);

export function StatCard({ stat, tag }: { stat: QuestionStat; tag?: string }) {
  const { q } = stat;
  return (
    <StatShell title={q.label} tag={tag ?? q.id}>
      {stat.kind === 'distribution' && <BarList dist={stat.dist} sort={!ORDERED.has(q.type)} />}
      {stat.kind === 'matrix' && (
        <div className="flex flex-col gap-4">
          {stat.rows.map((r) => (
            <div key={r.label} className="flex flex-col gap-2">
              <h4 className="font-semibold text-ink">{r.label}</h4>
              <BarList dist={r.dist} />
            </div>
          ))}
        </div>
      )}
      {stat.kind === 'number' &&
        (stat.n === 0 ? (
          <p className="text-muted">Sin respuestas todavía.</p>
        ) : (
          <div className="flex flex-col gap-2">
          <dl className="grid grid-cols-3 gap-2 text-center">
            {[
              ['Mínimo', stat.min],
              ['Mediana', stat.median],
              ['Máximo', stat.max],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-surface p-3">
                <dt className="text-sm text-muted">{k}</dt>
                <dd className="text-2xl font-bold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm text-muted">Base: {stat.n}</p>
          </div>
        ))}
    </StatShell>
  );
}
