export interface StorageStatus {
  supported: boolean;
  persisted: boolean;
  usageBytes?: number;
  quotaBytes?: number;
}

/** Solicita almacenamiento persistente para que el navegador no borre los datos. */
export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  try {
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function getStorageStatus(): Promise<StorageStatus> {
  if (!navigator.storage?.persisted) return { supported: false, persisted: false };
  try {
    const persisted = await navigator.storage.persisted();
    const est = await navigator.storage.estimate?.();
    return { supported: true, persisted, usageBytes: est?.usage, quotaBytes: est?.quota };
  } catch {
    return { supported: false, persisted: false };
  }
}
