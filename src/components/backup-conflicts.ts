import type { previewTrainingImport } from '../services/backup';
import { routineDateLabel } from '../types/routine';
type Conflict = ReturnType<typeof previewTrainingImport>['conflictDetails'][number];
const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '') => { const element = document.createElement(tag); element.textContent = text; return element; };
/** Read-only, bounded preview. The restore service always keeps current sessions. */
export function createBackupConflicts() {
  const root = node('details'); root.className = 'backup-conflicts'; root.hidden = true;
  const summary = node('summary', 'Revisar sesiones con diferencias');
  const note = node('p', 'Estas sesiones comparten identificador pero tienen contenido diferente. Se conservará la versión de esta visita; la del archivo no la reemplazará. Esto no indica cuál es más reciente. Conserva ambos respaldos si necesitas revisarlos.');
  const status = node('p'); status.setAttribute('role', 'status');
  const list = node('ul'); list.setAttribute('aria-label', 'Sesiones con diferencias');
  const controls = node('div'); controls.className = 'backup-actions';
  const previous = node('button', 'Diferencias anteriores'), next = node('button', 'Más diferencias');
  for (const button of [previous, next]) { button.type = 'button'; button.className = 'secondary-button'; }
  controls.append(previous, next); root.append(summary, note, status, list, controls);
  let rows: readonly Conflict[] = [], offset = 0;
  function render() {
    list.replaceChildren();
    for (const row of rows.slice(offset, offset + 10)) {
      const item = node('li');
      item.append(node('h4', row.current.name), node('p', `En esta visita: ${row.current.name} · ${routineDateLabel(row.current.date)} · ${row.current.minutes} min · ${row.current.items.length} ${row.current.items.length === 1 ? 'ejercicio' : 'ejercicios'}.`), node('p', `En el archivo: ${row.incoming.name} · ${routineDateLabel(row.incoming.date)} · ${row.incoming.minutes} min · ${row.incoming.items.length} ${row.incoming.items.length === 1 ? 'ejercicio' : 'ejercicios'}.`));
      const fields: string[] = [];
      if (row.current.name !== row.incoming.name) fields.push('nombre');
      if (row.current.date !== row.incoming.date) fields.push('fecha');
      if (row.current.minutes !== row.incoming.minutes || row.current.durationSeconds !== row.incoming.durationSeconds) fields.push('duración');
      if (row.current.notes !== row.incoming.notes) fields.push('notas de sesión');
      if (row.current.source !== row.incoming.source) fields.push('procedencia');
      if (JSON.stringify(row.current.items) !== JSON.stringify(row.incoming.items)) fields.push('ejercicios, series o sus valores y notas');
      item.append(node('p', `Diferencias: ${fields.join('; ')}. Se conserva la versión de esta visita.`)); list.append(item);
    }
    status.textContent = rows.length ? `${offset + 1}–${Math.min(offset + 10, rows.length)} de ${rows.length} ${rows.length === 1 ? 'sesión' : 'sesiones'} con diferencias.` : '';
    previous.disabled = offset === 0; next.disabled = offset + 10 >= rows.length;
  }
  previous.addEventListener('click', () => { offset = Math.max(0, offset - 10); render(); });
  next.addEventListener('click', () => { offset = Math.min(Math.max(0, rows.length - 1), offset + 10); render(); });
  return { element: root, update(values: readonly Conflict[]) { rows = values; offset = 0; root.hidden = !rows.length; root.open = false; render(); } };
}
