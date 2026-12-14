import { cancelWriteRequest, observeWriteAccess, releaseWriteAccess, requestWriteAccess, writeMessage, writeState } from '../services/write-access';

export function createWriteAccessDialog(control: HTMLButtonElement, hasPendingChanges: () => boolean = () => false): () => void {
  const dialog = document.createElement('dialog'); dialog.className = 'write-access-dialog'; dialog.setAttribute('aria-labelledby', 'write-access-title');
  dialog.innerHTML = `<h2 id="write-access-title">Edición entre pestañas</h2><p class="write-access-status" role="status"></p>
    <p>Una sola pestaña puede guardar. Las demás permiten consultar y respaldar. Liberar edición conserva tus datos y campos; no transfiere los cambios que solo estén en memoria.</p>
    <div class="write-access-actions"><button type="button" class="primary-button" data-write-request>Solicitar edición</button><button type="button" class="secondary-button" data-write-cancel>Cancelar espera</button><button type="button" class="secondary-button" data-write-release>Liberar edición</button><a class="secondary-button" href="#backups">Respaldar datos de esta visita</a></div>
    <details><summary>Cargar datos actuales</summary><p>Recargar descarta los campos sin confirmar y los cambios solo en memoria. Respalda tu visita antes; esos campos no entran en el respaldo. Ningún cambio se mezcla automáticamente con otra pestaña.</p><button type="button" class="secondary-button" data-write-reload>Confirmar recarga</button></details>
    <section data-write-pending hidden aria-labelledby="write-pending-title"><h3 id="write-pending-title" tabindex="-1">Conserva los cambios pendientes</h3><p>Hay cambios aceptados que no se guardaron en el navegador. Recargar los perderá. Conserva esta visita para reintentar o descargar un respaldo; los campos sin confirmar no se incluyen. La sesión Live tiene su propia copia.</p><div class="write-access-actions"><button type="button" class="secondary-button" data-write-keep>Conservar esta visita</button><a class="secondary-button" href="#backups">Ir a Datos y respaldo</a><a class="secondary-button" href="#live-workout">Proteger sesión Live</a><button type="button" class="secondary-button" data-write-discard>Descartar pendientes y recargar</button></div></section>
    <button type="button" class="secondary-button" data-write-close>Cerrar</button>`;
  document.body.append(dialog);
  const request = dialog.querySelector<HTMLButtonElement>('[data-write-request]')!;
  const cancel = dialog.querySelector<HTMLButtonElement>('[data-write-cancel]')!;
  const release = dialog.querySelector<HTMLButtonElement>('[data-write-release]')!;
  const close = dialog.querySelector<HTMLButtonElement>('[data-write-close]')!;
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => control.focus({ preventScroll: true }));
  request.addEventListener('click', () => requestWriteAccess());
  cancel.addEventListener('click', cancelWriteRequest);
  release.addEventListener('click', releaseWriteAccess);
  for (const link of dialog.querySelectorAll('a')) link.addEventListener('click', () => dialog.close());
  const pending = dialog.querySelector<HTMLElement>('[data-write-pending]')!;
  const reload = dialog.querySelector<HTMLButtonElement>('[data-write-reload]')!;
  reload.addEventListener('click', () => {
    if (!hasPendingChanges()) { location.reload(); return; }
    pending.hidden = false; dialog.querySelector<HTMLElement>('#write-pending-title')!.focus();
  });
  dialog.querySelector('[data-write-keep]')!.addEventListener('click', () => { pending.hidden = true; reload.focus(); });
  dialog.querySelector('[data-write-discard]')!.addEventListener('click', () => location.reload());
  dialog.addEventListener('close', () => { pending.hidden = true; });
  observeWriteAccess(() => {
    const state = writeState(); const focused = document.activeElement;
    dialog.querySelector('.write-access-status')!.textContent = writeMessage();
    request.hidden = state === 'editing' || state === 'waiting' || state === 'checking' || state === 'unavailable';
    cancel.hidden = state !== 'waiting'; release.hidden = state !== 'editing';
    if (dialog.open && focused instanceof HTMLElement && focused.hidden) (state === 'waiting' ? cancel : state === 'editing' ? release : !request.hidden ? request : close).focus();
  });
  return () => { if (!dialog.open) { dialog.showModal(); close.focus(); } };
}
