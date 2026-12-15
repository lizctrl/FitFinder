import { writeState } from '../services/write-access';
import { createBackupConflicts } from './backup-conflicts';
import { createPendingDataSaves } from './pending-data-saves';
import { recoveryOriginalsText } from '../services/recovery-originals';
import type { TrainingStore } from '../state/training';
import type { FavoritesStore } from '../state/favorites';
import type { RoutinesStore } from '../state/routines';
import { createBackup, parseBackup, newBackupRoutines, previewTrainingImport, MAX_BACKUP_BYTES, type Backup } from '../services/backup';

import { backupFiles, parseBackupFiles } from '../services/backup-parts';
import { restoreBackup } from '../services/restore-backup';
import { canWriteData, writeAccessMessage, recoverStoredTransaction, hasPendingRestore } from '../services/storage';

export function createBackupPanel(container: HTMLElement, favorites: FavoritesStore, routines: RoutinesStore, validIds: string[], onChange: () => void, training: TrainingStore) {
  container.innerHTML = `<details class="backup-panel"><summary><span>Tu progreso, contigo</span><span class="backup-summary-action">Copias de seguridad <span aria-hidden="true">＋</span></span></summary>
    <div class="backup-content"><p>¿Estás entrenando? <a href="#live-workout">Abre Live Workout</a> para proteger una sesión en curso con su propia copia.</p><p>Tu entrenamiento, en una sola copia: favoritos, rutinas, agenda, perfil y sesiones realizadas.</p><p class="backup-hint" id="backup-hint">La copia contiene los datos de esta visita; puede no incluir cambios recientes de otra pestaña. Las series o nombres que aún estás editando no se incluyen. JSON: hasta 16 MB por archivo (máximo 128 partes y 64 MB por conjunto), 100 rutinas y 1000 sesiones. Incluye el perfil si lo guardaste; conserva el archivo en un lugar privado. Para copias grandes, descarga cada parte y selecciónalas todas juntas al restaurar. No incluye búsquedas del asistente. Los planes con biseries necesitan una versión compatible para conservar su enlace; conserva el archivo original.</p>
    <div class="backup-actions"><button type="button" class="secondary-button" id="backup-export">Descargar respaldo ↓</button><label class="backup-file-label" for="backup-file">Seleccionar respaldo<input id="backup-file" aria-describedby="backup-hint backup-status" type="file" multiple accept=".json,application/json" /></label></div>
    <div class="backup-parts" aria-label="Partes del respaldo"></div><p class="backup-recovery" role="status"></p><button type="button" class="secondary-button backup-retry" hidden>Reintentar guardado</button><details><summary>Conservar datos originales para recuperación</summary><p>Descarga las claves originales, incluso si no se pueden leer. Este archivo privado permite revisión técnica; no se importa como respaldo normal. Incluye favoritos, rutinas, perfil e historial, restauración pendiente y sesión Live, incluso cancelada o ilegible. No incluye el caché offline ni el historial opcional del asistente.</p><button type="button" class="secondary-button backup-raw">Descargar originales</button></details><p class="backup-status" id="backup-status" role="status" aria-live="polite"></p>
    <details class="backup-help"><summary>Ayuda para resolver un problema</summary><p>Prepara un informe técnico mínimo sin copiar tus entrenamientos. Podrás revisarlo antes de descargarlo; no se envía automáticamente.</p><button type="button" class="secondary-button backup-diagnostics">Preparar informe técnico</button><p class="backup-diagnostics-status" role="status"></p></details><section class="backup-preview" aria-labelledby="backup-preview-title" hidden><h3 id="backup-preview-title" tabindex="-1">Revisa tu respaldo</h3><p class="backup-counts"></p><p>Se añadirán los favoritos que falten y las rutinas diferentes. Tus datos actuales se conservarán; las rutinas idénticas se omitirán. Las sesiones con el mismo identificador no se reemplazan.</p><p class="backup-training-counts"></p><ul class="backup-routine-names"></ul><div class="backup-actions"><button type="button" id="backup-confirm" class="primary-button">Añadir respaldo</button><button type="button" id="backup-cancel" class="secondary-button">Cancelar</button></div></section></div></details>`;
  const pendingSaves = createPendingDataSaves([{name:'favoritos',store:favorites},{name:'rutinas',store:routines},{name:'perfil e historial',store:training}],onChange);
  container.querySelector('.backup-content')!.prepend(pendingSaves.element);
  const diagnosticsControl = container.querySelector<HTMLButtonElement>('.backup-diagnostics')!;
  const diagnosticsStatus = container.querySelector<HTMLElement>('.backup-diagnostics-status')!;
  let diagnostics: ReturnType<typeof import('./support-diagnostics')['createSupportDiagnostics']> | undefined;
  diagnosticsControl.addEventListener('click', async () => {
    if (diagnosticsControl.disabled) return;
    diagnosticsControl.disabled = true;
    try {
      const { createSupportDiagnostics } = await import('./support-diagnostics');
      diagnostics ??= createSupportDiagnostics(container.querySelector('.backup-help')!, diagnosticsControl, () => ({
        asset: [...document.querySelectorAll<HTMLScriptElement>('script[type="module"][src]')].map(script => script.src.match(/\/(index-[A-Za-z0-9_-]+\.js)(?:[?#]|$)/)?.[1]).find(Boolean),
        editing: writeState(), secure: window.isSecureContext, locks: !!navigator.locks, worker: 'serviceWorker' in navigator,
        collections: [favorites, routines, training].map(store => ({ readable: store?.readable, pending: store?.hasUnsavedChanges })),
      }));
      diagnosticsStatus.textContent = ''; diagnosticsControl.disabled = false; diagnostics.open();
    } catch { diagnosticsStatus.textContent = 'No se pudo preparar el informe. Tus datos no cambiaron; vuelve a intentarlo.'; }
    finally { diagnosticsControl.disabled = false; }
  });
  const urls: string[] = [];
  const download = (text: string, name: string): void => {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = name;
    document.body.append(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const recovery = (): void => {
    const pending = hasPendingRestore();
    container.querySelector<HTMLElement>('.backup-recovery')!.textContent = pending ? 'Hay una restauración pendiente. Conserva el archivo original. Reintenta el guardado; si los datos cambiaron, descarga los originales para revisión.' : '';
    container.querySelector<HTMLButtonElement>('.backup-retry')!.hidden = !pending;
  };
  container.querySelector('.backup-retry')!.addEventListener('click', () => { if (!canWriteData()) { status.textContent = writeAccessMessage(); return; } recoverStoredTransaction(); recovery(); });
  container.querySelector('.backup-raw')!.addEventListener('click', () => {
    try {
      download(recoveryOriginalsText(), 'fitfinder-originales-recuperacion.json');
      status.textContent = 'Descarga de originales iniciada. Incluye la sesión Live y puede contener notas privadas. No se modificó ningún dato; el archivo no se importa como respaldo normal.';
    } catch (error) { status.textContent = error instanceof Error && error.message.startsWith('Los originales cambiaron') ? error.message : 'No se pudo acceder a todos los originales. No se creó una copia parcial. Conserva esta página y tus archivos previos.'; }
  });
  recovery();
  const fileInput = container.querySelector<HTMLInputElement>('#backup-file')!;
  const preview = container.querySelector<HTMLElement>('.backup-preview')!;
  const conflicts = createBackupConflicts();
  preview.querySelector('.backup-training-counts')!.after(conflicts.element);
  const status = container.querySelector<HTMLElement>('.backup-status')!;
  const confirm = container.querySelector<HTMLButtonElement>('#backup-confirm')!;
  let pending: Backup | null = null;
  const currentData = () => JSON.stringify([favorites.list, routines.list, training.data]);
  let reviewedData = '';
  const focusPreview = () => container.querySelector<HTMLHeadingElement>('#backup-preview-title')!.focus();
  let selection = 0;
  const clear = (): void => { pending = null; preview.hidden = true; fileInput.value = ''; };
  const quantity = (count: number, singular: string, plural = `${singular}s`): string => `${count} ${count === 1 ? singular : plural}`;
  const counts = (data: Backup): void => {
    const newFavorites = data.favorites.filter(id => !favorites.has(id)).length;
    const newRoutines = newBackupRoutines(routines.list, data.routines);
    container.querySelector('.backup-counts')!.textContent = `El archivo contiene ${quantity(data.favorites.length, 'favorito')} y ${quantity(data.routines.length, 'rutina')}. Se añadirán ${quantity(newFavorites, 'favorito')} y ${quantity(newRoutines.length, 'rutina')}.`;
    const trainingNote = container.querySelector('.backup-training-counts')!;
    conflicts.update([]);
    if (!data.training) trainingNote.textContent = 'Respaldo anterior: contiene favoritos y rutinas, sin perfil ni sesiones.';
    else {
      const result = previewTrainingImport(training.data, data.training);
      const model=data.training.visualModel;
      let modelNote=container.querySelector<HTMLElement>('.backup-visual-model');if(!modelNote){modelNote=document.createElement('p');modelNote.className='backup-visual-model';trainingNote.after(modelNote);}modelNote.textContent=model?`Modelo visual en el archivo: ${model==='male'?'masculino':model==='female'?'femenino':'sin preferencia'}. Se conserva tu elección actual si ya existe.`:'El archivo no contiene preferencia visual.';
      conflicts.update(result.conflictDetails);
      trainingNote.textContent = `Entrenamiento: ${quantity(data.training.sessions.length, 'sesión', 'sesiones')} en el archivo. Nuevas: ${result.added} · Idénticas: ${result.repeated} · Con diferencias: ${result.conflicts}. Los registros actuales con el mismo identificador se conservarán. ${result.profile === 'added' ? 'Se añadirá el perfil del archivo, incluidas sus preferencias y su marca de precaución si existe.' : result.profile === 'preserved' ? 'Tu perfil actual se conservará.' : 'El archivo no incluye un perfil.'}`;
    }
    container.querySelector('.backup-routine-names')!.replaceChildren(...newRoutines.map(routine => {
      const li = document.createElement('li'); li.textContent = `${routine.name} · ${quantity(routine.items.length + (routine.groups ?? []).reduce((sum, group) => sum + group.items.length, 0), 'ejercicio')}`; return li;
    }));
  };
  fileInput.addEventListener('change', async () => {
    const token = ++selection;
    const files = [...(fileInput.files ?? [])];
    pending = null; preview.hidden = true; status.textContent = ''; fileInput.removeAttribute('aria-invalid');
    if (!files.length) return;
    if (files.reduce((sum, file) => sum + file.size, 0) > 64 * 1024 * 1024 || files.length > 128 || files.some(file => file.size > MAX_BACKUP_BYTES)) { fileInput.setAttribute('aria-invalid', 'true'); status.textContent = 'Selecciona hasta 128 archivos de hasta 16 MB cada uno, hasta 64 MB en total.'; fileInput.value = ''; return; }
    status.textContent = 'Leyendo respaldo…';
    try {
      const texts: string[] = [];
      for (const file of files) { texts.push(await file.text()); if (token !== selection) return; }
      if (token !== selection) return;
      const result = parseBackupFiles(texts, validIds);
      if (!result.ok) { fileInput.setAttribute('aria-invalid', 'true'); status.textContent = result.message; fileInput.value = ''; return; }
      pending = result.data; counts(pending); reviewedData = currentData(); preview.hidden = false; status.textContent = 'Archivo válido. Revisa el resumen antes de añadirlo.';
      container.querySelector<HTMLHeadingElement>('#backup-preview-title')!.focus();
    } catch {
      if (token !== selection) return;
      fileInput.setAttribute('aria-invalid', 'true'); status.textContent = 'No pudimos leer ese archivo. Vuelve a seleccionarlo.'; fileInput.value = '';
    }
  });
  container.querySelector('#backup-cancel')!.addEventListener('click', () => { ++selection; clear(); status.textContent = 'Importación cancelada. Tus datos no cambiaron.'; fileInput.focus(); });
  confirm.addEventListener('click', () => {
    if (!pending) return;
    if (reviewedData !== currentData()) {
      counts(pending); reviewedData = currentData();
      status.textContent = 'Tus datos cambiaron desde la revisión. Actualizamos el resumen; revísalo y pulsa Añadir respaldo otra vez si deseas continuar. No se añadió ningún dato.';
      focusPreview(); return;
    }
    const result = restoreBackup(pending, favorites, routines, training);
    status.textContent = result.message;
    recovery(); pendingSaves.refresh();
    if (!result.ok) return;
    clear(); onChange();
    fileInput.focus();
  });
  container.querySelector('#backup-export')!.addEventListener('click', () => {
    try {
      if (!training.readable || !routines.readable || !favorites.readable) { status.textContent = 'Se bloqueó la copia integral: hay datos guardados que no se pudieron leer completos. Descarga los originales para recuperación; no se exportará una colección vacía por error.'; return; }
      const data = createBackup(favorites.list, routines.list, training.data);
      const validation = parseBackup(JSON.stringify(data), validIds, false);
      if (!validation.ok) { status.textContent = `No se pudo preparar una copia compatible: ${validation.message} Descarga los originales.`; return; }
      const files = backupFiles(data);
      urls.splice(0).forEach(url => URL.revokeObjectURL(url));
      const links = container.querySelector<HTMLElement>('.backup-parts')!; links.replaceChildren();
      if (files.length === 1) download(files[0].text, `fitfinder-respaldo-${data.exportedAt.slice(0, 10)}.json`);
      else files.forEach((file, index) => {
        const link = document.createElement('a'); link.className = 'secondary-button';
        link.href = URL.createObjectURL(new Blob([file.text], { type: 'application/json' })); urls.push(link.href);
        link.download = file.name; link.textContent = `Descargar parte ${index + 1} de ${files.length}`; links.append(link);
      });
      status.textContent = files.length === 1 ? 'Descarga del respaldo integral iniciada. Incluye perfil y sesiones; conserva el archivo en un lugar privado.' : `Respaldo preparado en ${files.length} partes, sin truncar datos. Descarga cada enlace y conserva todos los archivos juntos en un lugar privado.`;
    } catch { status.textContent = 'No pudimos preparar la copia completa. No se truncaron datos; conserva esta visita y descarga los originales para recuperación.'; }
  });
  return { refresh: () => { recovery(); pendingSaves.refresh(); } };
}
