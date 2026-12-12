import './pending-data-saves.css';
interface PendingStore {
  readonly hasUnsavedChanges: boolean;
  readonly warning: string;
  retrySave(): boolean;
}

/** One explicit retry per domain: never claim a joint transaction. */
export function createPendingDataSaves(groups: { name: string; store: PendingStore }[], onChange: () => void) {
  const root = document.createElement('section'); root.setAttribute('aria-label', 'Guardados pendientes de esta visita'); root.className = 'backup-pending-saves';
  const title = document.createElement('h3'); title.textContent = 'Conserva los cambios de esta visita';
  const note = document.createElement('p'); note.textContent = 'Estas copias siguen solo en memoria. Reintenta cada guardado o descarga un respaldo antes de cerrar. Reintentar no crea otra sesión ni importa datos; cada colección se comprueba por separado.';
  const status = document.createElement('p'); status.setAttribute('role', 'status'); status.tabIndex = -1;
  const rows = groups.map(({ name, store }) => {
    const row = document.createElement('div'); row.className = 'backup-actions';
    const button = document.createElement('button'); button.type = 'button'; button.className = 'secondary-button'; button.textContent = `Reintentar ${name}`;
    button.addEventListener('click', () => {
      const saved = store.retrySave();
      onChange();
      status.textContent = saved ? `${name}: cambios guardados en este navegador.` : `${name}: ${store.warning || 'No se pudo guardar. Conserva esta visita y descarga un respaldo.'}`;
      refresh(); status.focus(); status.scrollIntoView({ block: 'center' });
    });
    row.append(button); return { row, store };
  });
  root.append(title, note, ...rows.map(value => value.row), status);
  function refresh(clearFeedback = false) {
    if (clearFeedback) status.textContent = '';
    const pending = rows.some(({ store }) => store.hasUnsavedChanges);
    note.hidden = !pending; title.textContent = pending ? 'Conserva los cambios de esta visita' : 'Resultado del guardado';
    for (const { row, store } of rows) row.hidden = !store.hasUnsavedChanges;
    // Keep feedback visible after the last successful retry until the next external refresh.
    root.hidden = !pending && !status.textContent;
  }
  refresh(); return { element: root, refresh: () => refresh(true) };
}
