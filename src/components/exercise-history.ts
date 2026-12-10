import { exerciseHistory } from '../assistant/exercise-history';
import { routineDateLabel } from '../types/routine';
import type { Exercise } from '../types/exercise';
import type { CompletedSet, Session } from '../types/training';

interface RecordValues { sets: number; reps: number; loadKg: number; setDetails?: CompletedSet[] }
interface Correction extends RecordValues { sessionId: string; exerciseId: string }
interface CorrectionResult { ok: boolean; message: string; persisted: boolean }

export function createExerciseHistory(container: HTMLElement, catalogue: readonly Exercise[], onCorrect: (record: Correction) => CorrectionResult) {
  container.innerHTML = `<p class="hub-history-summary" role="status"></p><label class="hub-history-filter">Ejercicio del historial<select></select></label><p class="hub-history-note">Compara las cargas junto con sus series y repeticiones. Los registros del mismo día no indican un orden horario.</p><div class="hub-history-scroll" role="region" aria-label="Registros del ejercicio" tabindex="0"><table><caption tabindex="-1"></caption><thead><tr><th scope="col">Fecha</th><th scope="col">Sesión</th><th scope="col">Series</th><th scope="col">Repeticiones</th><th scope="col">Carga (kg)</th></tr></thead><tbody></tbody></table></div><div class="hub-history-pages"><button type="button" class="secondary-button">Registros más recientes</button><button type="button" class="secondary-button">Registros anteriores</button></div>`;
  const select = container.querySelector('select')!;
  const summary = container.querySelector<HTMLElement>('.hub-history-summary')!;
  const scroll = container.querySelector<HTMLElement>('.hub-history-scroll')!;
  const caption = container.querySelector('caption')!;
  const body = container.querySelector('tbody')!;
  const pages = container.querySelector<HTMLElement>('.hub-history-pages')!;
  const note = container.querySelector<HTMLElement>('.hub-history-note')!;
  const [newer, older] = pages.querySelectorAll<HTMLButtonElement>('button');
  const actionHeader = document.createElement('th'); actionHeader.scope = 'col'; actionHeader.textContent = 'Acciones';
  container.querySelector('thead tr')!.append(actionHeader);
  const editor = document.createElement('form');
  editor.className = 'hub-history-editor'; editor.hidden = true; editor.setAttribute('aria-label', 'Corregir registro');
  editor.innerHTML = `<h3></h3><div class="hub-fields"><label>Series registradas<input name="sets" type="number" min="1" max="50" step="1" required /></label><label>Repeticiones registradas<input name="reps" type="number" min="1" max="100" step="1" required /></label><label>Carga registrada en kg<input name="loadKg" type="number" min="0" max="1000" step="any" required /></label></div><p class="hub-history-detail-warning" hidden>Este registro tiene series individuales. Guardar esta corrección reemplaza su desglose por series iguales con estos valores. Deshacer recupera el desglose original.</p><div class="hub-history-actions"><button type="submit" class="primary-button">Guardar corrección</button><button type="button" class="secondary-button">Cancelar corrección</button></div>`;
  const status = document.createElement('p'); status.setAttribute('role', 'status'); status.tabIndex = -1;
  status.className = 'hub-history-correction-status';
  const undo = document.createElement('button'); undo.type = 'button'; undo.className = 'secondary-button';
  undo.textContent = 'Deshacer última corrección'; undo.hidden = true;
  container.append(editor, status, undo);
  let editing: Correction | undefined;
  let lastCorrection: Correction | undefined;
  const field = (name: string) => editor.elements.namedItem(name) as HTMLInputElement;
  const closeEditor = () => { editing = undefined; editor.hidden = true; };
  function focusRecord(sessionId: string): void {
    const button = [...body.querySelectorAll<HTMLButtonElement>('button')].find(button => button.dataset.sessionId === sessionId);
    (button ?? select).focus();
  }
  editor.querySelector<HTMLButtonElement>('button[type="button"]')!.addEventListener('click', () => {
    const sessionId = editing?.sessionId; closeEditor(); status.textContent = '';
    if (sessionId) focusRecord(sessionId);
  });
  editor.addEventListener('submit', event => {
    event.preventDefault();
    if (!editing) return;
    const previous = { ...editing };
    const { setDetails: _details, ...aggregate } = editing;
    const result = onCorrect({ ...aggregate, sets: Number(field('sets').value), reps: Number(field('reps').value), loadKg: Number(field('loadKg').value) });
    status.textContent = result.message;
    if (result.ok) {
      lastCorrection = previous; closeEditor(); undo.hidden = false;
      const exercise = catalogue.find(exercise => exercise.id === previous.exerciseId);
      const session = sessions.find(session => session.id === previous.sessionId);
      undo.setAttribute('aria-label', `Deshacer última corrección de ${exercise?.name}, ${session ? routineDateLabel(session.date) : ''}`);
      undo.title = undo.getAttribute('aria-label')!;
    }
    status.focus();
  });
  undo.addEventListener('click', () => {
    if (!lastCorrection) return;
    const result = onCorrect(lastCorrection);
    status.textContent = result.ok && result.persisted ? 'Última corrección deshecha.' : result.message;
    if (result.ok) { lastCorrection = undefined; undo.hidden = true; closeEditor(); }
    status.focus();
  });
  let sessions: readonly Session[] = [];
  let offset = 0;
  const pageSize = 10;
  function display(): void {
    const rows = exerciseHistory(sessions, select.value);
    offset = Math.min(offset, Math.max(0, Math.ceil(rows.length / pageSize) - 1) * pageSize);
    const days = new Set(sessions.map(session => session.date)).size;
    const exercise = catalogue.find(exercise => exercise.id === select.value);
    summary.textContent = sessions.length
      ? `${days} ${days === 1 ? 'día' : 'días'} con actividad registrada. ${exercise?.name ?? ''}: ${rows.length} ${rows.length === 1 ? 'registro' : 'registros'}.`
      : 'Registra tu primer entrenamiento para comenzar a ver tu actividad.';
    select.parentElement!.hidden = !rows.length;
    scroll.hidden = !rows.length; note.hidden = !rows.length;
    pages.hidden = rows.length <= pageSize;
    newer.disabled = offset === 0;
    older.disabled = offset + pageSize >= rows.length;
    caption.textContent = `${exercise?.name ?? ''}: registros ${offset + 1} a ${Math.min(offset + pageSize, rows.length)} de ${rows.length}, más recientes primero.`;
    scroll.setAttribute('aria-label', `Registros de ${exercise?.name ?? 'ejercicio'}`);
    body.replaceChildren(...rows.slice(offset, offset + pageSize).map(record => {
      const row = document.createElement('tr');
      const date = document.createElement('th'); date.scope = 'row';
      const time = document.createElement('time'); time.dateTime = record.date; time.textContent = routineDateLabel(record.date); date.append(time);
      row.append(date);
      for (const value of [record.name, record.sets, record.setDetails ? 'Ver series' : record.reps, record.setDetails ? 'Ver series' : record.loadKg]) {
        const cell = document.createElement('td'); cell.textContent = String(value); row.append(cell);
      }
      const actions = document.createElement('td');
      const correct = document.createElement('button'); correct.type = 'button'; correct.className = 'secondary-button';
      correct.textContent = 'Corregir'; correct.dataset.sessionId = record.sessionId;
      correct.setAttribute('aria-label', `Corregir ${exercise?.name}, ${routineDateLabel(record.date)}, ${record.name}`);
      correct.addEventListener('click', () => {
        editing = { sessionId: record.sessionId, exerciseId: select.value, sets: record.sets, reps: record.reps, loadKg: record.loadKg, ...(record.setDetails && { setDetails: record.setDetails.map(set => ({ ...set })) }) };
        editor.querySelector('h3')!.textContent = `${exercise?.name} · ${routineDateLabel(record.date)} · ${record.name}`;
        for (const name of ['sets', 'reps', 'loadKg'] as const) field(name).value = String(record[name]);
        editor.querySelector<HTMLElement>('.hub-history-detail-warning')!.hidden = !record.setDetails;
        editor.hidden = false; status.textContent = ''; field('sets').focus();
      });
      if (record.notes) { const notes = document.createElement('p'); notes.textContent = record.notes; actions.append(notes); }
      if (record.setDetails) {
        const details = document.createElement('details');
        const summary = document.createElement('summary'); summary.textContent = 'Series realizadas'; details.append(summary);
        const list = document.createElement('ol');
        for (const set of record.setDetails) {
          const entry = document.createElement('li'); entry.textContent = `${set.kind === 'warmup' ? 'Calentamiento' : 'Efectiva'}: ${set.reps} rep × ${set.loadKg} kg${set.rpe !== undefined ? ` · RPE ${set.rpe}` : ''}${set.rir !== undefined ? ` · RIR ${set.rir}` : ''}${set.note ? ` · ${set.note}` : ''}`; list.append(entry);
        }
        details.append(list); actions.append(details);
      }
      actions.append(correct); row.append(actions);
      return row;
    }));
  }
  function paginate(direction: number, trigger: HTMLButtonElement): void {
    closeEditor();
    offset += direction * pageSize;
    display();
    if (trigger.disabled) caption.focus();
  }
  newer.addEventListener('click', () => paginate(-1, newer));
  older.addEventListener('click', () => paginate(1, older));
  select.addEventListener('change', () => { closeEditor(); status.textContent = ''; offset = 0; display(); });
  return {
    render(value: readonly Session[]): void {
      sessions = value;
      const exists = (record: Correction) => sessions.some(session => session.id === record.sessionId && session.items.some(item => item.exerciseId === record.exerciseId));
      if (lastCorrection && !exists(lastCorrection)) { lastCorrection = undefined; undo.hidden = true; }
      if (editing && !exists(editing)) closeEditor();
      if (!sessions.length) status.textContent = '';
      const selected = select.value;
      const recorded = new Set(sessions.flatMap(session => session.items.map(item => item.exerciseId)));
      const exercises = catalogue.filter(exercise => recorded.has(exercise.id)).sort((a, b) => a.name.localeCompare(b.name, 'es'));
      select.replaceChildren(...exercises.map(exercise => new Option(exercise.name, exercise.id)));
      if (recorded.has(selected)) select.value = selected;
      else offset = 0;
      display();
    },
  };
}
