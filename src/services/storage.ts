export type StorageRead = { ok: true; value: unknown } | { ok: false; raw?: string | null };

// Access is inside try/catch: even the localStorage getter can throw.
export function readStoredValue(key: string): StorageRead {
  let raw: string | null | undefined;
  try {
    raw = window.localStorage.getItem(key);
    return { ok: true, value: raw === null ? null : JSON.parse(raw) as unknown };
  } catch {
    return { ok: false, ...(raw !== undefined && { raw }) };
  }
}
export function writeStoredValue(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
