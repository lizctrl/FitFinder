import type { TrainingStore } from '../state/training';
import { copyTrainingData, validTrainingData } from '../state/training';
import type { TrainingData } from '../types/training';
import { previewTrainingImport, MAX_BACKUP_BYTES } from '../services/backup';
import { createBackupConflicts } from './backup-conflicts';

/** Standalone training v1 imports: same merge policy, explicit review before mutation. */
export function createTrainingImportReview(host: HTMLElement, input: HTMLInputElement, status: HTMLElement, store: TrainingStore, ids: readonly string[], onImported: () => void) {
  const root = document.createElement('section'); root.hidden = true; root.className = 'hub-import-review'; root.setAttribute('aria-labelledby', 'training-import-title');
  root.innerHTML = '<h3 id="training-import-title" tabindex="-1">Revisa perfil y sesiones</h3><p class="training-import-counts"></p><p class="training-import-profile"></p><p>Se añaden sesiones nuevas y se conserva la versión de esta visita si el identificador ya existe. No se reemplazan correcciones ni se modifica Live, tus rutinas o favoritos.</p><div class="backup-actions"><button type="button" class="primary-button training-import-confirm">Añadir perfil y sesiones</button><button type="button" class="secondary-button training-import-cancel">Cancelar importación</button></div>';
  const conflicts = createBackupConflicts(); root.querySelector('.backup-actions')!.before(conflicts.element); host.append(root);
  const title = root.querySelector<HTMLElement>('h3')!;
  let pending: TrainingData | undefined, reviewed = '', selection = 0;
  const clear = (resetInput = true) => { pending = undefined; root.hidden = true; if (resetInput) input.value = ''; conflicts.update([]); };
  const cancel = () => { selection++; clear(); status.textContent = 'Importación cancelada. Tus datos no cambiaron.'; input.focus(); };
  const review = () => {
    if (!pending) return;
    const current = store.data, result = previewTrainingImport(current, pending);
    root.querySelector('.training-import-counts')!.textContent = `${pending.sessions.length} ${pending.sessions.length === 1 ? 'sesión' : 'sesiones'} en el archivo · Nuevas: ${result.added} · Idénticas: ${result.repeated} · Con diferencias: ${result.conflicts}.`;
    root.querySelector('.training-import-profile')!.textContent = result.profile === 'preserved' ? 'Se conservará tu perfil de esta visita.' : result.profile === 'added' ? 'Se añadirá el perfil del archivo, incluidas preferencias y marca de precaución si existe.' : 'El archivo no incluye un perfil; el de esta visita se conserva.';
    conflicts.update(result.conflictDetails); reviewed = JSON.stringify(current); root.hidden = false; title.focus();
  };
  root.querySelector('.training-import-cancel')!.addEventListener('click', cancel);
  root.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); cancel(); } });
  root.querySelector('.training-import-confirm')!.addEventListener('click', () => {
    if (!pending) return;
    if (reviewed !== JSON.stringify(store.data)) { review(); status.textContent = 'Tus datos cambiaron desde la revisión. Actualizamos el resumen; revísalo y confirma otra vez. No se añadió ningún dato.'; return; }
    if (!store.importData(pending)) { status.textContent = store.warning || 'No se pudo importar. Datos protegidos o límite de 1000 sesiones. Conserva el archivo.'; return; }
    clear(); onImported(); status.textContent = store.warning || 'Datos importados. Perfil y sesiones guardados en este navegador.'; input.focus();
  });
  return { async select(file?: File) {
    const token = ++selection; clear(!file); input.removeAttribute('aria-invalid'); status.textContent = '';
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) { input.value = ''; input.setAttribute('aria-invalid', 'true'); status.textContent = 'El archivo debe ocupar hasta 16 MB. Para historiales mayores usa el respaldo integral por partes.'; return; }
    status.textContent = 'Leyendo perfil y sesiones…';
    try {
      const text = await file.text(); if (token !== selection) return;
      const value: unknown = JSON.parse(text);
      if (!validTrainingData(value, new Set(ids))) { input.value = ''; input.setAttribute('aria-invalid', 'true'); status.textContent = 'No pudimos importar ese archivo. Revisa su formato y contenido.'; return; }
      if (!store.isCurrent()) { input.value = ''; status.textContent = store.warning || 'Los datos están protegidos. No se añadió ningún dato.'; return; }
      if (!store.canImportData(value)) { input.value = ''; status.textContent = 'Se superaría el límite de 1000 sesiones o los datos están protegidos. No se añadió ningún dato.'; return; }
      pending = copyTrainingData(value); review(); status.textContent = 'Archivo válido. Revisa y confirma antes de añadirlo. Todavía no se guardó ningún dato.';
    } catch { if (token !== selection) return; input.value = ''; input.setAttribute('aria-invalid', 'true'); status.textContent = 'No pudimos importar ese archivo. Revisa su formato y contenido.'; }
  } };
}
