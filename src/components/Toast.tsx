import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

type Kind = 'success' | 'error';
interface ToastState {
  id: number;
  kind: Kind;
  message: string;
}

const ToastContext = createContext<(message: string, kind?: Kind) => void>(() => {});

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback((message: string, kind: Kind = 'success') => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), kind, message });
    timer.current = window.setTimeout(() => setToast(null), kind === 'error' ? 6000 : 3500);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        role={toast?.kind === 'error' ? 'alert' : 'status'}
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3"
      >
        {toast && (
          <button
            key={toast.id}
            type="button"
            onClick={() => setToast(null)}
            className={`pointer-events-auto flex max-w-xl items-center gap-3 rounded-xl border-2 px-5 py-4 text-left text-lg font-semibold shadow-lg
              ${toast.kind === 'success' ? 'border-success bg-success text-white' : 'border-danger bg-danger text-white'}`}
          >
            {toast.kind === 'success' ? (
              <CheckCircle2 aria-hidden className="size-7 shrink-0" />
            ) : (
              <AlertTriangle aria-hidden className="size-7 shrink-0" />
            )}
            {toast.message}
          </button>
        )}
      </div>
    </ToastContext.Provider>
  );
}
