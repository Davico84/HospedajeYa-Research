import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { FileJson, HardDrive, Upload } from 'lucide-react';
import { Button, Card, PageTitle } from '../components/ui';
import { ChoiceField } from '../components/fields';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { LocalDataNotice } from '../components/LocalDataNotice';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import {
  ImportError,
  KIND_LABEL,
  analyzeImportFile,
  applyImport,
  exportJson,
  toWrite,
  type ImportAnalysis,
  type ImportMode,
  type Kind,
} from '../services/backupService';
import { getStorageStatus, requestPersistentStorage, type StorageStatus } from '../services/storageService';
import { getLastBackup, markBackupDone } from '../utils/backupReminder';
import { formatDateTime } from '../utils/format';

const mb = (b?: number) => (b === undefined ? '?' : `${(b / 1024 / 1024).toFixed(1)} MB`);
const KINDS: Kind[] = ['establishments', 'interviews', 'observations'];
const count = (kind: Kind, n: number) => `${n} ${KIND_LABEL[kind][n === 1 ? 0 : 1]}`;

export function Backup() {
  const toast = useToast();
  const totals = useLiveQuery(async () => ({
    establishments: await db.establishments.count(),
    interviews: await db.interviews.count(),
    observations: await db.observations.count(),
  }));
  const fileInput = useRef<HTMLInputElement>(null);
  const analysisBox = useRef<HTMLDivElement>(null);
  const [storage, setStorage] = useState<StorageStatus>();
  const [lastBackup, setLastBackup] = useState(getLastBackup);
  const [analysis, setAnalysis] = useState<ImportAnalysis | null>(null);
  const [mode, setMode] = useState<ImportMode>('onlyNew');
  const [confirmImport, setConfirmImport] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getStorageStatus().then(setStorage);
  }, []);

  useEffect(() => {
    if (analysis) analysisBox.current?.scrollIntoView({ block: 'nearest' });
  }, [analysis]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Ocurrió un error inesperado', 'error');
    } finally {
      setBusy(false);
    }
  };

  const empty = !totals || totals.establishments + totals.interviews + totals.observations === 0;

  const onJson = () =>
    run(async () => {
      const b = await exportJson();
      markBackupDone();
      setLastBackup(getLastBackup());
      toast(`Respaldo descargado: ${count('establishments', b.establishments.length)}, ${count('interviews', b.interviews.length)}`);
    });

  const onFile = (file: File | undefined) =>
    run(async () => {
      if (fileInput.current) fileInput.current.value = '';
      if (!file) return;
      try {
        setMode('onlyNew');
        setAnalysis(await analyzeImportFile(file));
      } catch (e) {
        throw e instanceof ImportError ? e : new Error('No se pudo leer el archivo.');
      }
    });

  const onConfirmImport = () =>
    run(async () => {
      if (!analysis) return;
      const r = await applyImport(analysis, mode);
      setConfirmImport(false);
      setAnalysis(null);
      const n = r.establishments + r.interviews + r.observations;
      toast(
        n === 0
          ? 'No había registros nuevos que importar'
          : `Importado: ${KINDS.map((k) => count(k, r[k])).join(', ')}${r.recoded ? ` · ${r.recoded} código(s) reasignado(s)` : ''}`,
      );
    });

  const plan = analysis && KINDS.map((k) => ({ kind: k, a: analysis[k], write: toWrite(analysis[k] as never, mode).length }));
  const anyExisting = plan?.some((p) => p.a.existing.size > 0);
  const totalWrite = plan?.reduce((n, p) => n + p.write, 0) ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <PageTitle>Respaldo y exportación</PageTitle>
      <LocalDataNotice />

      <Card className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Respaldo completo (JSON)</h2>
        <p>
          En este dispositivo:{' '}
          {totals ? KINDS.map((k) => count(k, totals[k])).join(', ') : '…'}.
          <br />
          {lastBackup ? `Último respaldo: ${formatDateTime(lastBackup)}.` : 'Aún no se ha descargado un respaldo.'}
        </p>
        <Button icon={FileJson} block large onClick={() => void onJson()} disabled={busy || empty}>
          Descargar respaldo JSON
        </Button>
        <p className="-mt-2 text-sm text-muted">
          Contiene todo y sirve para recuperar los datos o juntarlos desde varios equipos. Guárdalo fuera del dispositivo (correo, Drive, USB).
        </p>
        <p className="text-sm text-muted">La exportación a CSV para Excel llega en un próximo incremento.</p>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Restaurar respaldo</h2>
        <p>Antes de importar se valida el archivo y se pide confirmación. Los registros se identifican por su UUID: reimportar no duplica.</p>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          id="import-file"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
        <Button variant="secondary" icon={Upload} block onClick={() => fileInput.current?.click()} disabled={busy}>
          Elegir archivo de respaldo
        </Button>

        {analysis && plan && (
          <div ref={analysisBox} className="flex flex-col gap-4 rounded-xl border-2 border-brand-700 p-4">
            <p className="font-semibold break-all">Archivo: {analysis.fileName}</p>
            <ul className="flex flex-col gap-1">
              {plan.map(({ kind, a }) => (
                <li key={kind}>
                  {KIND_LABEL[kind][1][0]!.toUpperCase() + KIND_LABEL[kind][1].slice(1)}: <strong>{a.valid.length - a.existing.size}</strong> nuevos
                  {a.existing.size > 0 && <>, <strong>{a.existing.size}</strong> ya existen</>}
                </li>
              ))}
              {analysis.invalid.length > 0 && (
                <li className="font-semibold text-danger">Registros inválidos (se omitirán): {analysis.invalid.length}</li>
              )}
            </ul>
            {analysis.invalid.length > 0 && (
              <details>
                <summary className="min-h-11 cursor-pointer font-semibold">Ver registros inválidos</summary>
                <ul className="mt-2 list-disc pl-5 text-sm">
                  {analysis.invalid.slice(0, 50).map((i) => (
                    <li key={`${i.kind}-${i.index}`}>
                      {KIND_LABEL[i.kind][0]} «{i.label}»: {i.reason}
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {anyExisting && (
              <ChoiceField
                label="¿Qué hacer con los registros que ya existen?"
                options={[
                  { value: 'onlyNew', label: 'Conservar los de este dispositivo' },
                  { value: 'replaceExisting', label: 'Reemplazarlos con los del archivo' },
                ]}
                value={mode}
                onChange={(v) => v && setMode(v as ImportMode)}
              />
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <Button variant="secondary" onClick={() => setAnalysis(null)} disabled={busy}>
                Cancelar
              </Button>
              <Button onClick={() => setConfirmImport(true)} disabled={busy || totalWrite === 0}>
                {totalWrite === 0 ? 'Nada que importar' : `Importar ${totalWrite}`}
              </Button>
            </div>
          </div>
        )}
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
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    const ok = await requestPersistentStorage();
                    setStorage(await getStorageStatus());
                    toast(ok ? 'Almacenamiento persistente activado' : 'El navegador no concedió el permiso', ok ? 'success' : 'error');
                  })
                }
              >
                Solicitar almacenamiento persistente
              </Button>
            )}
          </>
        )}
        <p className="text-sm text-muted">Borrar los datos del navegador, desinstalar la app o usar otra URL deja la base de datos vacía.</p>
      </Card>

      <ConfirmDialog
        open={confirmImport}
        title="¿Confirmar importación?"
        confirmLabel="Importar"
        busy={busy}
        onConfirm={() => void onConfirmImport()}
        onCancel={() => setConfirmImport(false)}
      >
        Se escribirán {totalWrite} registros
        {mode === 'replaceExisting' && anyExisting ? ', reemplazando los que ya existen' : ''}. Recomendación: descarga antes un respaldo actual.
      </ConfirmDialog>
    </div>
  );
}
