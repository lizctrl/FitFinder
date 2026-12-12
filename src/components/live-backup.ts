import { MAX_BACKUP_BYTES } from '../services/backup';
import { liveBackupLimitLabel, parseLiveBackup, serializeLiveBackup } from '../services/live-backup';
import type { LiveWorkoutStore } from '../state/live-workout';
import type { LiveWorkout } from '../types/live-workout';

/** A separate draft file: importing it never changes completed-session history. */
export function createLiveBackup(store: LiveWorkoutStore, allowedIds: readonly string[], onChange: () => void): HTMLElement {
  const section = document.createElement('section');
  section.className = 'live-backup';
  section.setAttribute('aria-label', 'Respaldo de la sesión en curso o cancelada');
  section.innerHTML = `<details class="backup-panel"><summary>Protege esta sesión</summary><div class="backup-content">
    <p>Descarga tu sesión en curso o cancelada para conservarla antes de preparar otra o recuperarla en otro navegador. Es una copia independiente del respaldo integral de entrenamientos completados.</p>
    <p class="backup-hint">Incluye series, cargas y notas guardadas. Conserva el archivo en un lugar privado. El tiempo queda detenido en la copia hasta que reanudes la sesión restaurada. JSON de hasta ${liveBackupLimitLabel}.</p>
    <div class="backup-actions"><button type="button" class="secondary-button live-backup-export">Descargar sesión</button><label class="backup-file-label">Restaurar sesión<input class="live-backup-file" type="file" accept=".json,application/json" aria-label="Restaurar sesión" /></label></div>
    <p class="backup-status live-backup-status" role="status" aria-live="polite"></p>
    <section class="backup-preview live-backup-preview" hidden><h3 tabindex="-1">Revisa la sesión</h3><p class="live-backup-counts"></p><p class="live-backup-target"></p><p>La restauración no modifica tu historial ni reemplaza un entrenamiento activo. Una sesión en curso queda detenida; una cancelada conserva ese estado hasta que decidas recuperarla.</p><div class="backup-actions"><button type="button" class="primary-button live-backup-confirm">Confirmar restauración</button><button type="button" class="secondary-button live-backup-cancel">Cancelar restauración</button></div></section>
    </div></details>`;
  const fileInput = section.querySelector<HTMLInputElement>('.live-backup-file')!;
  const status = section.querySelector<HTMLElement>('.live-backup-status')!;
  const preview = section.querySelector<HTMLElement>('.live-backup-preview')!;
  const counts = section.querySelector<HTMLElement>('.live-backup-counts')!;
  let pending: LiveWorkout | null = null;
  let selection = 0;
  let target = '';
  const targetKey = () => { const value = store.data; return JSON.stringify(value ? [value.id, value.revision, value.status] : null); };
  const allowed = new Set(allowedIds);
  const clear = () => { pending = null; preview.hidden = true; fileInput.value = ''; selection++; };
  section.querySelector('.live-backup-export')!.addEventListener('click', () => {
    const workout = store.data;
    if (!store.readable) { status.textContent = 'No pudimos leer el entrenamiento original. No se creará una copia vacía; sus datos se conservan.'; return; }
    if (!workout) { status.textContent = 'Prepara un entrenamiento para descargar una sesión. Los entrenamientos completados se incluyen en el respaldo integral.'; return; }
    let url: string | undefined;
    try {
      const exportedAt = new Date().toISOString();
      const text = serializeLiveBackup(workout, allowed, Date.parse(exportedAt));
      url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const link = document.createElement('a'); link.href = url; link.download = `fitfinder-sesion-${workout.status === 'cancelled' ? 'cancelada' : 'activa'}-${exportedAt.slice(0, 10)}.json`;
      document.body.append(link); link.click(); link.remove();
      const objectUrl = url; window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      status.textContent = 'Descarga de la sesión iniciada. Conserva estado, series, notas y cargas; guarda el archivo en un lugar privado.';
    } catch (error) { if (url) URL.revokeObjectURL(url); status.textContent = error instanceof Error ? error.message : 'No pudimos descargar la sesión. El entrenamiento actual se conserva; inténtalo de nuevo.'; }
  });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    pending = null; preview.hidden = true;
    const currentSelection = ++selection;
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) { status.textContent = `El archivo supera el límite de ${liveBackupLimitLabel}. No se modificó ningún dato.`; return; }
    try {
      const text = await file.text();
      if (currentSelection !== selection) return;
      pending = parseLiveBackup(text, allowed);
      target = targetKey();
      const current = store.data;
      section.querySelector('.live-backup-target')!.textContent = current?.status === 'cancelled' ? `Se reemplazará la copia cancelada «${current.name}». Descárgala antes si quieres conservarla.` : 'Tu historial, rutinas y favoritos no cambian.';
      const total = pending.exercises.reduce((sum, exercise) => sum + exercise.sets.length, 0);
      const completed = pending.exercises.reduce((sum, exercise) => sum + exercise.sets.filter(set => set.completed).length, 0);
      counts.textContent = `${pending.name} · Estado: ${pending.status === 'cancelled' ? 'cancelada; no se guarda en el historial ni se reanuda automáticamente' : 'en curso; se restaura detenida'} · Fecha: ${pending.date} · Ejercicios: ${pending.exercises.length} · ${completed} de ${total} series completadas. Tiempo registrado: ${Math.floor(pending.elapsedMs / 60000)} min ${Math.floor(pending.elapsedMs / 1000) % 60} s.`;
      preview.hidden = false;
      status.textContent = store.canImport(pending) ? 'Archivo validado. Revisa los datos y confirma para restaurar.' : 'Archivo validado. No puede restaurarse mientras exista un entrenamiento activo o los datos actuales estén protegidos. No se modificó ningún dato.';
      preview.querySelector<HTMLElement>('h3')!.focus();
    } catch {
      if (currentSelection === selection) status.textContent = 'No pudimos leer un respaldo válido de sesión en curso o cancelada. No se modificó ningún dato.';
    }
  });
  section.querySelector('.live-backup-confirm')!.addEventListener('click', () => {
    if (!pending) return;
    if (target !== targetKey()) { clear(); status.textContent = 'La sesión local cambió. Selecciona de nuevo el archivo para revisar antes de restaurar. No se modificó ningún dato.'; fileInput.focus(); return; }
    if (!store.canImport(pending) || !store.importData(pending)) { status.textContent = 'No se pudo restaurar: el entrenamiento activo o los datos originales están protegidos. No se modificó ningún dato.'; return; }
    clear(); onChange();
    status.textContent = store.warning ? 'Sesión restaurada en esta pestaña, pero no se pudo guardar. Descarga una copia antes de cerrar.' : store.data?.status === 'cancelled' ? 'Sesión cancelada restaurada y guardada. Puedes recuperarla sin iniciar el reloj.' : 'Sesión en curso restaurada y guardada. Revisa los valores antes de reanudar.';
    fileInput.focus();
  });
  section.querySelector('.live-backup-cancel')!.addEventListener('click', () => {
    clear(); status.textContent = 'Restauración cancelada. Tus datos no cambiaron.'; fileInput.focus();
  });
  return section;
}
