import { useEffect, useRef, useState } from 'react';
import { Crosshair, ExternalLink, LocateFixed, MapPin, X } from 'lucide-react';
import { Button } from './ui';
import type { GeoPoint } from '../types/models';
import { formatCoords, googleMapsUrl } from '../utils/geo';
import { formatDateTime } from '../utils/format';

/** Precisión suficiente para ubicar un local: se detiene sola al alcanzarla. */
const GOOD_ACCURACY_M = 20;
/** Sin datos móviles el primer fix del GPS puede tardar; se corta a los 2 minutos. */
const MAX_WAIT_MS = 120_000;

type Status = { kind: 'idle' } | { kind: 'locating'; best?: GeoPoint } | { kind: 'error'; message: string };

function errorMessage(err: GeolocationPositionError): string {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return 'Permiso de ubicación denegado. Actívalo en Ajustes › Aplicaciones › Chrome › Permisos › Ubicación, y vuelve a intentar.';
    case err.POSITION_UNAVAILABLE:
      return 'No hay señal GPS. Sal a la puerta o a un lugar con cielo abierto y vuelve a intentar.';
    default:
      return 'El GPS tardó demasiado. Intenta de nuevo al aire libre.';
  }
}

const toPoint = (p: GeolocationPosition): GeoPoint => ({
  latitude: Math.round(p.coords.latitude * 1e6) / 1e6,
  longitude: Math.round(p.coords.longitude * 1e6) / 1e6,
  accuracy: Math.round(p.coords.accuracy),
  capturedAt: new Date(p.timestamp).toISOString(),
});

/**
 * Captura de coordenadas con el GPS del equipo. No usa internet ni servicios externos;
 * conserva la lectura más precisa recibida.
 */
export function GeoField({ value, onChange }: { value: GeoPoint | undefined; onChange: (g: GeoPoint | undefined) => void }) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const watchId = useRef<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const best = useRef<GeoPoint | undefined>(undefined);

  const stop = () => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    window.clearTimeout(timer.current);
  };

  useEffect(() => stop, []);

  const finish = () => {
    stop();
    if (best.current) {
      onChange(best.current);
      setStatus({ kind: 'idle' });
    } else {
      setStatus({ kind: 'error', message: 'No se obtuvo señal GPS. Intenta de nuevo al aire libre.' });
    }
  };

  const start = () => {
    if (!('geolocation' in navigator) || !window.isSecureContext) {
      setStatus({
        kind: 'error',
        message: 'El GPS solo funciona con la app instalada o abierta por HTTPS.',
      });
      return;
    }
    stop();
    best.current = undefined;
    setStatus({ kind: 'locating' });
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        const p = toPoint(pos);
        if (!best.current || p.accuracy < best.current.accuracy) best.current = p;
        setStatus({ kind: 'locating', best: best.current });
        if (best.current.accuracy <= GOOD_ACCURACY_M) finish();
      },
      (err) => {
        // Si ya hay una lectura útil, se usa; si no, se informa el error.
        if (best.current) finish();
        else {
          stop();
          setStatus({ kind: 'error', message: errorMessage(err) });
        }
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: MAX_WAIT_MS },
    );
    timer.current = window.setTimeout(finish, MAX_WAIT_MS);
  };

  const cancel = () => {
    stop();
    setStatus({ kind: 'idle' });
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="font-semibold text-ink">Ubicación GPS</span>
      <p className="-mt-1 text-sm text-muted">
        Funciona sin datos móviles. Captúrala en la puerta del local, con cielo abierto.
      </p>

      {value && status.kind !== 'locating' && (
        <div className="flex flex-col gap-3 rounded-xl border-2 border-line-soft bg-surface p-3">
          <p className="flex items-start gap-2">
            <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-700" />
            <span>
              <span className="font-semibold tabular-nums">{formatCoords(value)}</span>
              <span className="block text-sm text-muted">
                Precisión ±{value.accuracy} m · {formatDateTime(value.capturedAt)}
              </span>
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={googleMapsUrl(value)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl px-3 font-semibold text-brand-700 underline"
            >
              <ExternalLink aria-hidden className="size-5" /> Abrir en Google Maps
            </a>
            <Button variant="secondary" icon={Crosshair} onClick={start}>
              Volver a capturar
            </Button>
            <Button variant="ghost" icon={X} onClick={() => onChange(undefined)}>
              Quitar
            </Button>
          </div>
        </div>
      )}

      {!value && status.kind !== 'locating' && (
        <Button variant="secondary" icon={LocateFixed} onClick={start} className="self-start">
          Capturar ubicación GPS
        </Button>
      )}

      {status.kind === 'locating' && (
        <div role="status" className="flex flex-col gap-3 rounded-xl border-2 border-brand-700 bg-brand-50 p-3">
          <p className="font-semibold">
            {status.best
              ? `Señal recibida: precisión ±${status.best.accuracy} m. Mejorando…`
              : 'Buscando señal GPS… sin datos móviles puede tardar hasta 2 minutos.'}
          </p>
          <div className="flex flex-wrap gap-2">
            {status.best && (
              <Button icon={MapPin} onClick={finish}>
                Usar esta ubicación
              </Button>
            )}
            <Button variant="secondary" onClick={cancel}>
              Cancelar
            </Button>
          </div>
        </div>
      )}

      {status.kind === 'error' && (
        <p role="alert" className="rounded-xl border-2 border-danger bg-danger-soft p-3 font-medium text-danger">
          {status.message}
        </p>
      )}
    </div>
  );
}
