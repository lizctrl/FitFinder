import { recordContext } from '../assistant/record-context';
import { routineDateLabel } from '../types/routine';
import type { Session } from '../types/training';

export function createRecordReference(row: HTMLElement, exerciseId: string, name: string, sessions: () => readonly Session[], date: () => string, allowed: readonly string[]) {
  const panel = document.createElement('div'); panel.className = 'hub-record-reference';
  const caption = document.createElement('p');
  const copy = document.createElement('button'); copy.type = 'button'; copy.className = 'secondary-button'; copy.textContent = 'Usar últimos valores'; copy.setAttribute('aria-label', `Usar últimos valores de ${name}`);
  const undo = document.createElement('button'); undo.type = 'button'; undo.className = 'secondary-button'; undo.textContent = 'Deshacer copia'; undo.hidden = true; undo.setAttribute('aria-label', `Deshacer copia de ${name}`);
  const details = document.createElement('details'); const summary = document.createElement('summary'); summary.textContent = 'Últimas sesiones';
  const list = document.createElement('ul'); details.append(summary, list);
  const status = document.createElement('p'); status.setAttribute('role', 'status');
  const actions = document.createElement('div'); actions.className = 'hub-reference-actions'; actions.append(copy, undo);
  panel.append(caption, details, actions, status); row.append(panel);
  const fields = ['sets', 'reps', 'loadKg'].map(key => row.querySelector<HTMLInputElement>(`input[name="${key}"]`)!);
  let previous: string[] | undefined;
  function invalidate() { previous = undefined; undo.hidden = true; status.textContent = ''; }
  fields.forEach(input => input.addEventListener('input', invalidate));
  function refresh() {
    const records = recordContext(sessions(), exerciseId, date(), allowed);
    caption.textContent = records.length ? `Tu última vez · ${routineDateLabel(records[0].date)} · ${records[0].sets} × ${records[0].reps} · ${records[0].loadKg} kg${records[0].detailed ? ' · valores de la última serie efectiva' : ''}` : 'Sin registros anteriores a esta fecha para este ejercicio.';
    copy.disabled = !records.length;
    details.hidden = !records.length;
    list.replaceChildren(...records.map(record => { const li = document.createElement('li'); li.textContent = `${routineDateLabel(record.date)} · ${record.name} · ${record.sets} series × ${record.reps} repeticiones · ${record.loadKg} kg${record.detailed ? ' · carga/repeticiones de la última serie efectiva; series efectivas totales' : ''}`; return li; }));
  }
  copy.addEventListener('click', () => {
    const latest = recordContext(sessions(), exerciseId, date(), allowed)[0];
    if (!latest) { refresh(); return; }
    previous = fields.map(input => input.value);
    [latest.sets, latest.reps, latest.loadKg].forEach((value, index) => { fields[index].value = String(value); });
    undo.hidden = false;
    status.textContent = 'Valores copiados. Revisa lo que realizaste y marca el ejercicio si lo completaste. Todavía no se ha guardado.';
  });
  undo.addEventListener('click', () => {
    if (!previous) return;
    previous.forEach((value, index) => { fields[index].value = value; });
    previous = undefined; copy.focus(); undo.hidden = true;
    status.textContent = 'Copia deshecha. Recuperaste los valores del formulario.';
  });
  refresh();
  return { refresh, invalidate };
}
