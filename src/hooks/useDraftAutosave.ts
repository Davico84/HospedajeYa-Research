import { useCallback, useEffect, useRef } from 'react';
import { saveDraft } from '../db/establishmentRepository';

/**
 * Guarda el formulario en IndexedDB (tabla drafts) 500 ms después de cada cambio y al ocultar
 * la app, para no perder datos si se cierra la pestaña o se apaga el equipo.
 * `stop()` evita que un guardado pendiente recree el borrador después de guardar el registro.
 */
export function useDraftAutosave(key: string, values: unknown, dirty: boolean) {
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef({ values, dirty, enabled: true });
  latest.current.values = values;
  latest.current.dirty = dirty;

  const flush = useCallback(() => {
    window.clearTimeout(timer.current);
    const { values: v, dirty: d, enabled } = latest.current;
    if (enabled && d) void saveDraft(key, v).catch(() => {});
  }, [key]);

  useEffect(() => {
    if (!dirty) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, 500);
    return () => window.clearTimeout(timer.current);
  }, [values, dirty, flush]);

  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && flush();
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [flush]);

  return {
    stop: () => {
      latest.current.enabled = false;
      window.clearTimeout(timer.current);
    },
    resume: () => {
      latest.current.enabled = true;
    },
  };
}
