import { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw } from 'lucide-react';
import { Button } from './ui';
import { useToast } from './Toast';

/**
 * Registro del Service Worker. Cuando hay una versión nueva se muestra un aviso y
 * el usuario decide cuándo actualizar (no se recarga durante una entrevista).
 */
export function UpdatePrompt() {
  const toast = useToast();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // Buscar actualizaciones cada hora mientras la app esté abierta y haya conexión.
      if (registration) setInterval(() => navigator.onLine && registration.update(), 60 * 60 * 1000);
    },
  });

  useEffect(() => {
    if (offlineReady) {
      toast('Lista para usarse sin conexión');
      setOfflineReady(false);
    }
  }, [offlineReady, setOfflineReady, toast]);

  if (!needRefresh) return null;
  return (
    <div className="border-b-2 border-ink bg-highlight px-4 py-3 text-ink">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
        <p className="font-semibold">Hay una nueva versión. Guarda la entrevista en curso antes de actualizar.</p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setNeedRefresh(false)}>
            Después
          </Button>
          <Button icon={RefreshCw} onClick={() => void updateServiceWorker(true)}>
            Actualizar
          </Button>
        </div>
      </div>
    </div>
  );
}
