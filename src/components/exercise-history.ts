import { isUnilateralExercise, setMeasurement } from '../types/training';
import { exerciseHistory } from '../assistant/exercise-history';
import { routineDateLabel } from '../types/routine';
import type { ExerciseSummary } from '../types/exercise';
import { copySessionItem, type CompletedSet, type SessionItem, type Session } from '../types/training';

interface RecordValues { sets: number; reps: number; loadKg: number; setDetails?: CompletedSet[] }
interface Correction extends RecordValues { sessionId: string; exerciseId: string; mode?: 'series' | 'aggregate'; expected?: SessionItem }
interface CorrectionResult { ok: boolean; message: string; persisted: boolean }

export function createExerciseHistory(container: HTMLElement, catalogue: readonly ExerciseSummary[], onCorrect: (record: Correction) => CorrectionResult) {
  container.innerHTML = `<p class="hub-history-summary" role="status"></p><label class="hub-history-filter">Ejercicio del historial<select></select></label><p class="hub-history-note">Compara las cargas junto con sus series y repeticiones. Los registros del mismo día no indican un orden horario.</p><div class="hub-history-scroll" role="region" aria-label="Registros del ejercicio" tabindex="0"><table><caption tabindex="-1"></caption><thead><tr><th scope="col">Fecha</th><th scope="col">Sesión</th><th scope="col">Series</th><th scope="col">Repeticiones</th><th scope="col">Carga (kg)</th></tr></thead><tbody></tbody></table></div><div class="hub-history-pages"><button type="button" class="secondary-button">Registros más recientes</button><button type="button" class="secondary-button">Registros anteriores</button></div>`;
  const select = container.querySelector('select')!; select.setAttribute('aria-label', 'Ejercicio del historial');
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
  const backupLink = document.createElement('a'); backupLink.href = '#backups'; backupLink.textContent = 'Respaldar los cambios de esta visita'; backupLink.className = 'secondary-button'; backupLink.hidden = true;
  const seriesHost = document.createElement('section'); seriesHost.className = 'series-record-host'; seriesHost.hidden = true;
  container.append(editor, seriesHost, status, backupLink, undo);
  let editing: Correction | undefined;
  let lastCorrection: { previous: Correction; expected: SessionItem } | undefined;
  let seriesEditor: ReturnType<typeof import('./series-record-editor')['createSeriesRecordEditor']> | undefined;
  let openRequest = 0;
  const field = (name: string) => editor.elements.namedItem(name) as HTMLInputElement;
  const closeEditor = () => { openRequest++; editing = undefined; editor.hidden = true; seriesHost.hidden = true; undo.disabled = false; };
  function focusRecord(sessionId: string): void {
    const button = [...body.querySelectorAll<HTMLButtonElement>('button')].find(button => button.dataset.sessionId === sessionId);
    (button ?? select).focus();
  }
  editor.querySelector<HTMLButtonElement>('button[type="button"]')!.addEventListener('click', () => {
    const sessionId = editing?.sessionId; closeEditor(); status.textContent = '';
    if (sessionId) focusRecord(sessionId);
  });
  function snapshot(sessionId: string, exerciseId: string) {
    const item = sessions.find(session => session.id === sessionId)?.items.find(item => item.exerciseId === exerciseId);
    return item ? copySessionItem(item) : undefined;
  }
  function corrected(previous: Correction, result: CorrectionResult) {
    status.textContent = result.message;
    if (result.ok) backupLink.hidden = result.persisted;
    if (result.ok) {
      const expected = snapshot(previous.sessionId, previous.exerciseId)!;
      lastCorrection = { previous: { ...previous, mode: 'aggregate', expected: undefined }, expected };
      closeEditor(); undo.hidden = false;
      const exercise = catalogue.find(exercise => exercise.id === previous.exerciseId);
      const session = sessions.find(session => session.id === previous.sessionId);
      undo.setAttribute('aria-label', `Deshacer última corrección de ${exercise?.name}, ${session ? routineDateLabel(session.date) : ''}`);
      undo.title = undo.getAttribute('aria-label')!;
    }
    status.focus();
  }
  editor.addEventListener('submit', event => {
    event.preventDefault();
    if (!editing) return;
    const previous = { ...editing };
    const { setDetails: _details, ...aggregate } = editing;
    corrected(previous, onCorrect({ ...aggregate, mode: 'aggregate', sets: Number(field('sets').value), reps: Number(field('reps').value), loadKg: Number(field('loadKg').value) }));
  });
  undo.addEventListener('click', () => {
    if (!lastCorrection) return;
    const result = onCorrect({ ...lastCorrection.previous, expected: lastCorrection.expected });
    status.textContent = result.ok && result.persisted ? 'Última corrección deshecha.' : result.message;
    if (result.ok) backupLink.hidden = result.persisted;
    if (result.ok) { lastCorrection = undefined; undo.hidden = true; closeEditor(); }
    status.focus();
  });
  async function openSeries(record: Correction, heading: string) {
    closeEditor(); editing = record; undo.disabled = true;
    const ticket = ++openRequest;
    seriesHost.hidden = false; status.textContent = 'Preparando el editor de series…';
    try {
      if (!seriesEditor) {
        const { createSeriesRecordEditor } = await import('./series-record-editor');
        if (ticket !== openRequest) return;
        seriesEditor = createSeriesRecordEditor(seriesHost, details => {
          if (!editing) return;
          const previous = { ...editing };
          corrected(previous, onCorrect({ ...editing, mode: 'series', sets: details.length, reps: details[0].reps, loadKg: Math.max(...details.map(set => set.loadKg)), setDetails: details }));
        }, () => { const id = editing?.sessionId; closeEditor(); status.textContent = 'Cambios de series cancelados. El registro se conserva.'; if (id) focusRecord(id); });
      }
      if (ticket !== openRequest) return;
      status.textContent = ''; seriesEditor.open(record.setDetails??Array.from({length:record.sets},()=>({reps:record.reps,loadKg:record.loadKg,kind:'work' as const})), heading, record.exerciseId);
    } catch { if (ticket === openRequest) { closeEditor(); status.textContent = 'No pudimos abrir el editor de series. Revisa tu conexión o prepara la app sin conexión e inténtalo de nuevo.'; status.focus(); } }
  }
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
        closeEditor(); undo.disabled = true;
        editing = { sessionId: record.sessionId, exerciseId: select.value, sets: record.sets, reps: record.reps, loadKg: record.loadKg, expected: snapshot(record.sessionId, select.value), ...(record.setDetails && { setDetails: record.setDetails.map(set => ({ ...set })) }) };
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
          const entry = document.createElement('li'); entry.textContent = `${set.kind === 'warmup' ? 'Calentamiento' : 'Efectiva'}: ${setMeasurement(set)} × ${set.loadKg} kg${set.rpe !== undefined ? ` · RPE ${set.rpe}` : ''}${set.rir !== undefined ? ` · RIR ${set.rir}` : ''}${set.note ? ` · ${set.note}` : ''}`; list.append(entry);
        }
        details.append(list); actions.append(details);
      }
      if (record.setDetails || isUnilateralExercise(select.value)) {
        const series = document.createElement('button'); series.type = 'button'; series.className = 'primary-button'; series.textContent = 'Corregir series'; series.dataset.sessionId = record.sessionId;
        series.setAttribute('aria-label', `Corregir series de ${exercise?.name}, ${routineDateLabel(record.date)}, ${record.name}`);
        series.addEventListener('click', () => { void openSeries({ sessionId: record.sessionId, exerciseId: select.value, sets: record.sets, reps: record.reps, loadKg: record.loadKg, mode: 'series', expected: snapshot(record.sessionId, select.value), ...(record.setDetails&&{setDetails: record.setDetails.map(set => ({ ...set }))}) }, `${exercise?.name} · ${routineDateLabel(record.date)} · ${record.name}`); });
        const uniform = document.createElement('details'); uniform.className = 'history-uniform'; const title = document.createElement('summary'); title.textContent = 'Editar con valores iguales'; uniform.append(title, correct); actions.append(series); if(!record.setDetails?.some(set=>set.durationSeconds!==undefined||set.repSide!==undefined))actions.append(uniform);
      } else actions.append(correct);
      row.append(actions);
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
    openRecord(sessionId: string): void {
      const rows = exerciseHistory(sessions, select.value); const index = rows.findIndex(row => row.sessionId === sessionId);
      if (index < 0) return;
      closeEditor(); offset = Math.floor(index / pageSize) * pageSize; display(); focusRecord(sessionId);
    },
    render(value: readonly Session[]): void {
      sessions = value;
      const exists = (record: Correction) => sessions.some(session => session.id === record.sessionId && session.items.some(item => item.exerciseId === record.exerciseId));
      if (lastCorrection && !exists(lastCorrection.previous)) { lastCorrection = undefined; undo.hidden = true; }
      if (editing && !exists(editing)) closeEditor();
      if (!sessions.length) { status.textContent = ''; backupLink.hidden = true; }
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
