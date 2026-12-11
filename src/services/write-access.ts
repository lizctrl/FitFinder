import { configureWriteAccess, recoverStoredTransaction } from './storage';
export const WRITE_LOCK = 'fitfinder-data-writer-v1';
export type WriteState = 'checking' | 'editing' | 'readonly' | 'waiting' | 'unavailable';
const messages: Record<WriteState, string> = {
  checking: 'Comprobando qué pestaña puede editar…',
  editing: 'Edición activa en esta pestaña. Las demás pueden consultar y respaldar.',
  readonly: 'Solo consulta: otra pestaña puede tener la edición. No se aplicó ningún cambio. Usa Edición para solicitarla; respalda tu visita antes de recargar.',
  waiting: 'Esperando edición. Libérala en la pestaña editora o ciérrala. Puedes cancelar la espera; tus campos se conservan.',
  unavailable: 'No se pudo obtener la protección entre pestañas. El guardado está bloqueado; puedes consultar y respaldar. Usa un navegador con Web Locks en un contexto seguro.',
};
let state: WriteState = 'checking';
let held = false;
let release: (() => void) | undefined;
let controller: AbortController | undefined;
let generation = 0;
let initialized = false;
const listeners = new Set<() => void>();
const update = (next: WriteState) => { state = next; listeners.forEach(listener => listener()); };
export const writeState = () => state;
export const writeMessage = () => messages[state];
export function observeWriteAccess(listener: () => void): void { listeners.add(listener); listener(); }
export function cancelWriteRequest(): void {
  if (held) return;
  generation++; controller?.abort(); controller = undefined;
  if (state !== 'unavailable') update('readonly');
}
export function releaseWriteAccess(): void {
  // Revoke synchronous mutation rights BEFORE resolving the native lock task.
  held = false; generation++; const finish = release; release = undefined;
  controller?.abort(); controller = undefined;
  try { update('readonly'); } finally { finish?.(); }
}
export function requestWriteAccess(wait = true): void {
  if (held || controller || state === 'unavailable') return;
  const token = ++generation;
  const pending = new AbortController(); controller = pending;
  update(wait ? 'waiting' : 'checking');
  // A bounded initial wait tolerates release of the previous document on
  // reload. Only WAITING requests time out; an acquired lock never expires.
  const timer = wait ? undefined : window.setTimeout(() => pending.abort(), 1000);
  const options: LockOptions = { mode: 'exclusive', signal: pending.signal };
  try {
    void navigator.locks.request(WRITE_LOCK, options, async lock => {
      if (!lock || token !== generation || pending.signal.aborted) return;
      window.clearTimeout(timer);
      held = true; controller = undefined;
      const lifetime = new Promise<void>(resolve => { release = resolve; });
      recoverStoredTransaction(); update('editing');
      await lifetime;
    }).catch(() => { if (token === generation) { held = false; const finish = release; release = undefined; finish?.(); update(!wait && pending.signal.aborted ? 'readonly' : 'unavailable'); } }).finally(() => {
      window.clearTimeout(timer);
      if (token === generation) { controller = undefined; if (!held && state !== 'unavailable') update('readonly'); }
    });
  } catch { window.clearTimeout(timer); controller = undefined; update('unavailable'); }
}
export function initializeWriteAccess(): void {
  if (initialized) return;
  initialized = true;
  configureWriteAccess(() => held, writeMessage);
  try { if (!window.isSecureContext || !navigator.locks?.request) { update('unavailable'); return; } }
  catch { update('unavailable'); return; }
  window.addEventListener('pagehide', releaseWriteAccess);
  window.addEventListener('pageshow', event => { if (event.persisted) requestWriteAccess(false); });
  requestWriteAccess(false);
}

export function writeAccessReady(): Promise<void> {
  if (state !== 'checking') return Promise.resolve();
  return new Promise(resolve => {
    const ready = () => { if (state !== 'checking') { listeners.delete(ready); resolve(); } };
    listeners.add(ready); ready();
  });
}
