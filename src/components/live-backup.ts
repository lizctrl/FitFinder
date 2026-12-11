import { MAX_BACKUP_BYTES } from '../services/backup';
import { copyLiveWorkout, freezeLiveSetTimer, liveElapsedMs, liveRestRemainingMs, validLiveWorkout, type LiveWorkoutStore } from '../state/live-workout';
import type { LiveWorkout } from '../types/live-workout';

const active = (workout: LiveWorkout) => ['prepared', 'running', 'paused', 'interrupted'].includes(workout.status);
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);

/** A separate draft file: importing it never changes completed-session history. */
export function createLiveBackup(store: LiveWorkoutStore, allowedIds: readonly string[], onChange: () => void): HTMLElement {
  const section = document.createElement('section');
  section.className = 'live-backup';
  section.setAttribute('aria-label', 'Respaldo de la sesión activa');
  section.innerHTML = `<details class="backup-panel"><summary>Protege esta sesión</summary><div class="backup-content">
    <p>Descarga el entrenamiento activo para recuperarlo en otro navegador. Es una copia independiente del respaldo integral de entrenamientos completados.</p>
    <p class="backup-hint">Incluye series, cargas y notas guardadas. Conserva el archivo en un lugar privado. El tiempo queda detenido en la copia hasta que reanudes la sesión restaurada. JSON de hasta 1 MB.</p>
    <div class="backup-actions"><button type="button" class="secondary-button live-backup-export">Descargar sesión activa</button><label class="backup-file-label">Restaurar sesión activa<input class="live-backup-file" type="file" accept=".json,application/json" aria-label="Restaurar sesión activa" /></label></div>
    <p class="backup-status live-backup-status" role="status" aria-live="polite"></p>
    <section class="backup-preview live-backup-preview" hidden><h3 tabindex="-1">Revisa la sesión activa</h3><p class="live-backup-counts"></p><p>La restauración no modifica tu historial ni reemplaza un entrenamiento activo. La sesión queda detenida para que revises sus datos antes de continuar.</p><div class="backup-actions"><button type="button" class="primary-button live-backup-confirm">Confirmar restauración activa</button><button type="button" class="secondary-button live-backup-cancel">Cancelar restauración activa</button></div></section>
    </div></details>`;
  const fileInput = section.querySelector<HTMLInputElement>('.live-backup-file')!;
  const status = section.querySelector<HTMLElement>('.live-backup-status')!;
  const preview = section.querySelector<HTMLElement>('.live-backup-preview')!;
  const counts = section.querySelector<HTMLElement>('.live-backup-counts')!;
  let pending: LiveWorkout | null = null;
  let selection = 0;
  const clear = () => { pending = null; preview.hidden = true; fileInput.value = ''; selection++; };
  const stoppedCopy = (value: LiveWorkout, sampleNow = true): LiveWorkout => {
    const snapshot = copyLiveWorkout(value);
    snapshot.elapsedMs = sampleNow ? liveElapsedMs(value) : value.elapsedMs;
    snapshot.runningSince = null;
    if(sampleNow)freezeLiveSetTimer(snapshot);else if(snapshot.setTimer)snapshot.setTimer.runningSince=null;
    if (snapshot.status === 'running') snapshot.status = 'interrupted';
    if (snapshot.rest) { snapshot.rest.remainingMs = sampleNow ? liveRestRemainingMs(value) : value.rest!.remainingMs; snapshot.rest.startedAt = null; }
    return snapshot;
  };
  section.querySelector('.live-backup-export')!.addEventListener('click', () => {
    const workout = store.data;
    if (!store.readable) { status.textContent = 'No pudimos leer el entrenamiento original. No se creará una copia vacía; sus datos se conservan.'; return; }
    if (!workout || !active(workout)) { status.textContent = 'Prepara o inicia un entrenamiento para descargar su sesión activa. Los entrenamientos completados se incluyen en el respaldo integral.'; return; }
    let url: string | undefined;
    try {
      const exportedAt = new Date().toISOString();
      const text = JSON.stringify({ app: 'fitfinder-live', version: 1, exportedAt, workout: stoppedCopy(workout) }, null, 2);
      if (new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) { status.textContent = 'La sesión supera el límite de 1 MB. No se inició la descarga.'; return; }
      url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const link = document.createElement('a'); link.href = url; link.download = `fitfinder-sesion-activa-${exportedAt.slice(0, 10)}.json`;
      document.body.append(link); link.click(); link.remove();
      const objectUrl = url; window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      status.textContent = 'Descarga de la sesión activa iniciada. Incluye notas y cargas; conserva el archivo en un lugar privado.';
    } catch { if (url) URL.revokeObjectURL(url); status.textContent = 'No pudimos descargar la sesión. El entrenamiento actual se conserva; inténtalo de nuevo.'; }
  });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    pending = null; preview.hidden = true;
    const currentSelection = ++selection;
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) { status.textContent = 'El archivo supera el límite de 1 MB. No se modificó ningún dato.'; return; }
    try {
      const text = await file.text();
      if (currentSelection !== selection) return;
      if (new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) { status.textContent = 'El archivo supera el límite de 1 MB. No se modificó ningún dato.'; return; }
      const value: unknown = JSON.parse(text);
      if (!record(value) || value.app !== 'fitfinder-live' || value.version !== 1 || typeof value.exportedAt !== 'string' ||
        !Number.isFinite(Date.parse(value.exportedAt)) || new Date(value.exportedAt).toISOString() !== value.exportedAt || Date.parse(value.exportedAt) > Date.now() + 300000 ||
        !validLiveWorkout(value.workout, new Set(allowedIds)) || !active(value.workout)) {
        status.textContent = 'Selecciona un respaldo válido de sesión activa de FitFinder. No se modificó ningún dato.'; return;
      }
      pending = stoppedCopy(value.workout, false);
      const total = pending.exercises.reduce((sum, exercise) => sum + exercise.sets.length, 0);
      const completed = pending.exercises.reduce((sum, exercise) => sum + exercise.sets.filter(set => set.completed).length, 0);
      counts.textContent = `${pending.name} · Fecha: ${pending.date} · ${pending.exercises.length} ejercicios · ${completed} de ${total} series completadas. Tiempo registrado: ${Math.floor(pending.elapsedMs / 60000)} min.`;
      preview.hidden = false;
      status.textContent = store.canImport(pending) ? 'Archivo validado. Revisa los datos y confirma para restaurar.' : 'Archivo validado. No puede restaurarse mientras exista un entrenamiento activo o los datos actuales estén protegidos. No se modificó ningún dato.';
      preview.querySelector<HTMLElement>('h3')!.focus();
    } catch {
      if (currentSelection === selection) status.textContent = 'No pudimos leer un respaldo válido de sesión activa. No se modificó ningún dato.';
    }
  });
  section.querySelector('.live-backup-confirm')!.addEventListener('click', () => {
    if (!pending) return;
    if (!store.canImport(pending) || !store.importData(pending)) { status.textContent = 'No se pudo restaurar: el entrenamiento activo o los datos originales están protegidos. No se modificó ningún dato.'; return; }
    clear(); onChange();
    status.textContent = store.warning ? 'Sesión restaurada en esta pestaña, pero no se pudo guardar. Descarga una copia antes de cerrar.' : 'Sesión activa restaurada y guardada. Revisa los valores antes de reanudar.';
    fileInput.focus();
  });
  section.querySelector('.live-backup-cancel')!.addEventListener('click', () => {
    clear(); status.textContent = 'Restauración cancelada. Tus datos no cambiaron.'; fileInput.focus();
  });
  return section;
}
