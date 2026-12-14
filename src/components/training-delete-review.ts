import type { TrainingStore } from '../state/training';
import { routineDateLabel } from '../types/routine';
/** Explicit irreversible action; this view never creates a hidden recovery copy. */
export function createTrainingDeleteReview(host: HTMLElement, control: HTMLButtonElement, status: HTMLElement, store: TrainingStore, onDeleted: () => void) {
  const root = document.createElement('section'); root.id = 'training-delete-review'; root.hidden = true; root.setAttribute('aria-labelledby', 'training-delete-title');
  root.innerHTML = '<h3 id="training-delete-title" tabindex="-1">Revisa antes de borrar</h3><p class="training-delete-counts"></p><p>Se borrarán el perfil y todas las sesiones de este navegador. No hay papelera ni opción de deshacer este borrado. Conserva un respaldo antes si quieres recuperarlos.</p><p>Tus rutinas, favoritos y archivos descargados no se borran. Live conserva su copia independiente; finalizar una sesión Live puede volver a añadirla al historial.</p><p><a href="#backups">Respaldar antes de borrar</a></p><div class="backup-actions"><button type="button" class="secondary-button training-delete-keep">Conservar perfil y sesiones</button><button type="button" class="secondary-button danger-button training-delete-confirm">Borrar definitivamente perfil y sesiones</button></div>';
  host.append(root); control.setAttribute('aria-controls', root.id); control.setAttribute('aria-expanded', 'false');
  const title = root.querySelector<HTMLElement>('h3')!;
  const snapshot = () => JSON.stringify([store.readable, store.data]);
  let reviewed = '';
  function close(focus = true) { reviewed = ''; root.querySelector('.training-delete-counts')!.textContent = ''; root.hidden = true; control.setAttribute('aria-expanded', 'false'); if (focus) control.focus(); }
  function open() {
    if (!store.readable) root.querySelector('.training-delete-counts')!.textContent = 'El perfil o historial original no se pudo leer completo. No es un historial vacío: no podemos dar un recuento fiable. Descarga los originales en Datos y respaldo antes de considerar su borrado.';
    else {
      const data = store.data, count = data.sessions.length, sets = data.sessions.reduce((n, session) => n + session.items.reduce((n, item) => n + item.sets, 0), 0);
      const dates = data.sessions.map(session => session.date).sort();
      root.querySelector('.training-delete-counts')!.textContent = `${data.preferences ? 'Incluye tu perfil.' : 'No hay perfil guardado en esta visita.'} ${count} ${count === 1 ? 'sesión' : 'sesiones'} y ${sets} ${sets === 1 ? 'serie registrada' : 'series registradas'}.${count ? ` Fechas: ${routineDateLabel(dates[0])} a ${routineDateLabel(dates[dates.length - 1])}.` : ''}${store.hasUnsavedChanges ? ' Hay cambios solo en memoria: también se perderán si se confirma el borrado.' : ''}`;
    }
    reviewed = snapshot(); root.hidden = false; control.setAttribute('aria-expanded', 'true'); title.focus(); title.scrollIntoView({block:'center'});
  }
  root.querySelector('.training-delete-keep')!.addEventListener('click', () => { close(); status.textContent = 'Borrado cancelado. Tus datos no cambiaron.'; });
  root.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); status.textContent = 'Borrado cancelado. Tus datos no cambiaron.'; } });
  root.querySelector('a')!.addEventListener('click', () => { close(false); status.textContent = 'Borrado sin confirmar. Puedes conservar tu respaldo antes de volver.'; });
  root.querySelector('.training-delete-confirm')!.addEventListener('click', () => {
    if (root.hidden) return;
    if (reviewed !== snapshot()) { open(); status.textContent = 'Tus datos cambiaron desde la revisión. Actualizamos el resumen; revísalo antes de confirmar otra vez. No se borró ningún dato.'; return; }
    if (!store.forget()) { status.textContent = store.warning || 'No se pudieron borrar los datos. Se conservan.'; status.focus(); status.scrollIntoView({block:'center'}); return; }
    close(false); onDeleted(); status.textContent = 'Perfil y sesiones borrados. Rutinas, favoritos y Live se conservaron.'; status.focus(); status.scrollIntoView({block:'center'});
  });
  return { open };
}
