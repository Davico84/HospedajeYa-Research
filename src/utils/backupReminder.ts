// Solo se guarda la fecha del último respaldo (metadato), nunca datos de entrevistas.
const KEY = 'hospedaya_research.lastJsonExport';

export const markBackupDone = () => localStorage.setItem(KEY, new Date().toISOString());
export const getLastBackup = (): string | null => localStorage.getItem(KEY);
