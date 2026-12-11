// Deny writes until the application installs its native-lock ownership gate.
let allowed: () => boolean = () => false;
let accessMessage: () => string = () => 'El guardado está protegido. Solicita edición en esta pestaña.';
export function configureWriteAccess(check: () => boolean, message: () => string): void { allowed = check; accessMessage = message; }
export const canWriteData = (): boolean => allowed();
export const writeAccessMessage = (): string => accessMessage();

export type StorageRead = { ok: true; value: unknown } | { ok: false; raw?: string | null };
export const RESTORE_KEY = 'fitfinder.restore.v1';
const dataKeys = ['fitfinder.favorites.v1', 'fitfinder.routines.v1', 'fitfinder.training.v1'];
type Entry = { key: string; before: string | null; after: string | null };
type Journal = { version: 1; entries: Entry[] };
const parse = (raw: string | null): unknown => raw === null ? null : JSON.parse(raw);

// A durable journal is the commit point. Until materialization finishes, readers
// see ALL committed values through this adapter, never a partially restored set.
function journal(): Journal | null {
  const raw = window.localStorage.getItem(RESTORE_KEY);
  if (raw === null) return null;
  const value = JSON.parse(raw) as Journal;
  if (value?.version !== 1 || !Array.isArray(value.entries) || !value.entries.length || value.entries.length > 3) throw Error('journal');
  const seen = new Set<string>();
  for (const entry of value.entries) {
    if (!entry || !dataKeys.includes(entry.key) || seen.has(entry.key) ||
      ![entry.before, entry.after].every(raw => raw === null || typeof raw === 'string')) throw Error('journal');
    seen.add(entry.key); parse(entry.before); parse(entry.after);
    const current = window.localStorage.getItem(entry.key);
    if (current !== entry.before && current !== entry.after) throw Error('conflict');
  }
  return value;
}
export function recoverStoredTransaction(): boolean {
  if (!canWriteData()) return false;
  try {
    const pending = journal();
    if (!pending) return true;
    for (const entry of pending.entries) {
      if (window.localStorage.getItem(entry.key) === entry.after) continue;
      if (entry.after === null) window.localStorage.removeItem(entry.key);
      else window.localStorage.setItem(entry.key, entry.after);
    }
    window.localStorage.removeItem(RESTORE_KEY);
    return true;
  } catch { return false; }
}
export function hasPendingRestore(): boolean {
  try { return window.localStorage.getItem(RESTORE_KEY) !== null; } catch { return true; }
}
export function readStoredValue(key: string): StorageRead {
  let raw: string | null | undefined;
  try {
    // Keys outside the restored domains (e.g. active Live) stay independent.
    const pending = dataKeys.includes(key) ? journal() : null;
    raw = pending?.entries.find(entry => entry.key === key)?.after;
    if (raw === undefined) raw = window.localStorage.getItem(key);
    return { ok: true, value: parse(raw) };
  } catch { return { ok: false, ...(raw !== undefined && { raw }) }; }
}
export function writeStoredValue(key: string, value: unknown): boolean {
  if (!canWriteData()) return false;
  try {
    if (dataKeys.includes(key) && !recoverStoredTransaction()) return false;
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch { return false; }
}
export function removeStoredValue(key: string): boolean {
  if (!canWriteData()) return false;
  try {
    if (dataKeys.includes(key) && !recoverStoredTransaction()) return false;
    window.localStorage.removeItem(key); return true;
  } catch { return false; }
}
/** No original key is touched before the single durable journal write succeeds. */
export function commitStoredTransaction(changes: { key: string; expected: string | undefined; value: unknown }[]): boolean {
  if (!canWriteData()) return false;
  try {
    if (!recoverStoredTransaction() || !changes.length || new Set(changes.map(change => change.key)).size !== changes.length) return false;
    const entries = changes.map(change => {
      if (!dataKeys.includes(change.key)) throw Error('key');
      const before = window.localStorage.getItem(change.key);
      if (JSON.stringify(parse(before)) !== change.expected) throw Error('conflict');
      return { key: change.key, before, after: JSON.stringify(change.value) };
    });
    window.localStorage.setItem(RESTORE_KEY, JSON.stringify({ version: 1, entries }));
    // Failure here keeps the committed journal, retried explicitly/on startup.
    recoverStoredTransaction();
    return true;
  } catch { return false; }
}
