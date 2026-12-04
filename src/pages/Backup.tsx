import { useEffect, useState } from 'react';
import { HardDrive } from 'lucide-react';
import { Button, Card, PageTitle } from '../components/ui';
import { LocalDataNotice } from '../components/LocalDataNotice';
import { useToast } from '../components/Toast';
import { getStorageStatus, requestPersistentStorage, type StorageStatus } from '../services/storageService';

const mb = (b?: number) => (b === undefined ? '?' : `${(b / 1024 / 1024).toFixed(1)} MB`);

export function Backup() {
  const toast = useToast();
  const [storage, setStorage] = useState<StorageStatus>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getStorageStatus().then(setStorage);
  }, []);

  const onPersist = async () => {
    setBusy(true);
    try {
      const ok = await requestPersistentStorage();
      setStorage(await getStorageStatus());
      toast(ok ? 'Almacenamiento persistente activado' : 'El navegador no concedió el permiso', ok ? 'success' : 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <PageTitle>Respaldo y exportación</PageTitle>
      <LocalDataNotice />

      <Card className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">Exportar e importar</h2>
        <p className="text-muted">El respaldo JSON llega con el registro de establecimientos; los CSV, en el incremento de exportación.</p>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <HardDrive aria-hidden className="size-6" /> Almacenamiento
        </h2>
        {!storage ? (
          <p>Consultando…</p>
        ) : !storage.supported ? (
          <p>Este navegador no informa el estado del almacenamiento.</p>
        ) : (
          <>
            <p>
              Persistente:{' '}
              <strong className={storage.persisted ? 'text-success' : 'text-danger'}>
                {storage.persisted ? 'Sí, el navegador no borrará los datos automáticamente' : 'No concedido'}
              </strong>
            </p>
            <p className="text-muted">
              Uso: {mb(storage.usageBytes)} de {mb(storage.quotaBytes)} disponibles
            </p>
            {!storage.persisted && (
              <Button variant="secondary" onClick={() => void onPersist()} disabled={busy}>
                Solicitar almacenamiento persistente
              </Button>
            )}
          </>
        )}
        <p className="text-sm text-muted">
          Borrar los datos del navegador, desinstalar la app o usar otra URL deja la base de datos vacía.
        </p>
      </Card>
    </div>
  );
}
