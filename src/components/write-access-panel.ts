import { observeWriteAccess, writeMessage, writeState } from '../services/write-access';
import './write-access-panel.css';

export function createWriteAccessPanel(hasPendingChanges: () => boolean = () => false): void {
  const control = document.createElement('button'); control.type = 'button'; control.className = 'secondary-button write-access-control';
  control.setAttribute('aria-label', 'Gestionar edición entre pestañas'); control.setAttribute('aria-haspopup', 'dialog');
  document.querySelector('.workspace-actions')!.prepend(control);
  const notice = document.createElement('p'); notice.className = 'write-access-notice'; notice.setAttribute('role', 'status');
  document.querySelector('main')!.prepend(notice);
  let open: (() => void) | undefined; let loading = false;
  control.addEventListener('click', async () => {
    if (loading) return;
    loading = true;
    try { open ??= (await import('./write-access-dialog')).createWriteAccessDialog(control, hasPendingChanges); open(); }
    catch { notice.hidden = false; notice.textContent = 'No pudimos abrir las opciones de edición. Revisa la conexión y vuelve a intentarlo. El guardado sigue protegido.'; }
    finally { loading = false; }
  });
  observeWriteAccess(() => {
    const state = writeState(); control.dataset.writeState = state;
    control.textContent = state === 'editing' ? 'Edición activa' : state === 'waiting' ? 'En espera' : state === 'checking' ? 'Edición…' : 'Solo consulta';
    notice.textContent = state === 'editing' ? '' : `${writeMessage()} Abre «Edición» en la barra superior para gestionarlo.`;
    notice.hidden = state === 'editing';
  });
}
