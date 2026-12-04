const dateTimeFmt = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
const dateFmt = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });

export const formatDateTime = (iso: string) => dateTimeFmt.format(new Date(iso));
export const formatDate = (iso: string) => dateFmt.format(new Date(iso));

export function formatSoles(n: number | undefined): string {
  if (n === undefined) return '';
  return `S/ ${n.toLocaleString('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

/** Fecha local en formato YYYY-MM-DD (para filtros y nombres de archivo). */
export function localDateKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function fileStamp(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${localDateKey(d)}_${p(d.getHours())}${p(d.getMinutes())}`;
}

/** Normaliza para búsquedas y comparación: minúsculas, sin tildes ni espacios extra. */
export function normalizeText(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

/** "1 entrevista", "3 entrevistas". */
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
