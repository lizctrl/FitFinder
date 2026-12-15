import { setMeasurement } from '../types/training';
import { createSessionComparison } from './session-comparison';
import { createSessionDetailsEditor } from './session-details-editor';
import type { Session, SessionDetails } from '../types/training';
import type { ExerciseSummary } from '../types/exercise';
import { diarySessions, sessionDigest } from '../assistant/session-diary';
import { isRoutineDate, routineDateLabel } from '../types/routine';
import './session-diary.css';

const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') => {
  const el = document.createElement(tag); el.textContent = text; el.className = className; return el;
};
const number = (value: number) => new Intl.NumberFormat('es', { maximumFractionDigits: 8 }).format(value);
export function createSessionDiary(host: HTMLElement, catalogue: ExerciseSummary[], history: (id: string, sessionId: string) => void, repeat: (id: string) => void, correct: (id: string, values: SessionDetails, expected: Session) => { ok: boolean; message: string; persisted: boolean }) {
  const form = node('form', '', 'diary-filters'); form.setAttribute('aria-label', 'Filtrar diario');
  const field = (title: string, type: string) => { const label = node('label', title); const input = node('input'); input.type = type; label.append(input); form.append(label); return input; };
  const query = field('Buscar en el diario', 'search'); query.placeholder = 'Nombre, ejercicio o grupo muscular';
  const from = field('Desde', 'date'); const to = field('Hasta', 'date');
  const submit = node('button', 'Aplicar filtros', 'secondary-button'); submit.type = 'submit';
  const clear = node('button', 'Limpiar filtros', 'secondary-button'); clear.type = 'button'; form.append(submit, clear);
  const status = node('p', '', 'diary-status'); status.setAttribute('role', 'status');
  const warning = node('p', '', 'diary-warning'); warning.setAttribute('role', 'status');
  const list = node('div', '', 'diary-list');
  const pagination = node('div', '', 'diary-pagination');
  const newer = node('button', 'Sesiones más recientes', 'secondary-button'); const older = node('button', 'Sesiones anteriores', 'secondary-button');
  newer.type = older.type = 'button'; pagination.append(newer, older);
  const editorHost = node('div'); const editStatus = node('p'); editStatus.className = 'session-edit-status'; editStatus.setAttribute('role', 'status'); editStatus.tabIndex = -1;
  const backup = node('a', 'Respaldar los cambios de esta visita', 'secondary-button'); backup.href = '#backups'; backup.hidden = true;
  const undo = node('button', 'Deshacer cambios de sesión', 'secondary-button'); undo.type = 'button'; undo.hidden = true;
  host.replaceChildren(form, warning, editStatus, backup, undo, editorHost, status, list, pagination);
  const comparisonHost = node('div'); status.before(comparisonHost);
  const comparison = createSessionComparison(comparisonHost, catalogue, id => {
    const trigger = [...list.querySelectorAll<HTMLButtonElement>('[data-compare-session]')].find(button => button.dataset.compareSession === id);
    (trigger?.getClientRects().length ? trigger : query).focus();
  });
  let lastChange: { previous: Session; expected: Session } | undefined;
  const editor = createSessionDetailsEditor(editorHost, (values, previous) => {
    const result = correct(previous.id, values, previous); editStatus.textContent = result.message;
    if (result.ok) {
      const expected = sessions.find(session => session.id === previous.id)!;
      lastChange = { previous, expected: structuredClone(expected) }; editor.close(); undo.hidden = false; undo.disabled = false; backup.hidden = result.persisted; display();
    }
    editStatus.focus();
  }, () => {
    const id = editor.activeId; editor.close(); undo.disabled = false; editStatus.textContent = 'Cambios de sesión cancelados. El registro se conserva.'; display();
    ([...list.querySelectorAll<HTMLButtonElement>('[data-edit-session]')].find(button => button.dataset.editSession === id) ?? query).focus();
  });
  undo.addEventListener('click', () => {
    if (!lastChange) return;
    const { previous, expected } = lastChange;
    const result = correct(previous.id, previous, expected); editStatus.textContent = result.ok && result.persisted ? 'Cambios de sesión deshechos.' : result.message;
    if (result.ok) { lastChange = undefined; undo.hidden = true; backup.hidden = result.persisted; display(); }
    editStatus.focus();
  });
  let sessions: readonly Session[] = []; let offset = 0; let selected: string | undefined;
  let filters = { query: '', from: '', to: '' };
  const names = new Map(catalogue.map(ex => [ex.id, ex.name]));
  function display() {
    const rows = diarySessions(sessions, catalogue, filters.query, filters.from, filters.to);
    offset = Math.min(offset, Math.max(0, Math.ceil(rows.length / 10) - 1) * 10);
    status.textContent = rows.length ? `${offset + 1}–${Math.min(offset + 10, rows.length)} de ${rows.length} ${rows.length === 1 ? 'sesión' : 'sesiones'}. Fechas sin orden horario dentro del mismo día.` : sessions.length ? 'No hay sesiones con estos filtros.' : 'Tu diario empieza con tu primer entrenamiento registrado.';
    pagination.hidden = rows.length <= 10; newer.disabled = offset === 0; older.disabled = offset + 10 >= rows.length;
    list.replaceChildren();
    for (const session of rows.slice(offset, offset + 10)) {
      const card = node('article', '', 'diary-session'); card.dataset.session = session.id;
      const time = node('time', routineDateLabel(session.date)); time.dateTime = session.date;
      const title = node('h3', session.name); const digest = sessionDigest(session);
      card.append(time, title, node('p', `${digest.exercises} ${digest.exercises === 1 ? 'ejercicio' : 'ejercicios'} · ${digest.sets} series · ${digest.reps} repeticiones${digest.holdSeconds?` · ${digest.holdSeconds} s de isometría`:''}`, 'diary-stats'), node('p', `${number(digest.volumeKg)} kg·rep de volumen · ${session.durationSeconds !== undefined ? `${Math.floor(session.durationSeconds / 60)} min ${session.durationSeconds % 60} s activos` : `${session.minutes} min registrados`}`, 'diary-stats'));
      const edit = node('button', 'Corregir datos de sesión', 'secondary-button'); edit.type = 'button'; edit.dataset.editSession = session.id; edit.disabled = !!editor.activeId;
      edit.setAttribute('aria-label', `Corregir datos de ${session.name}, ${routineDateLabel(session.date)}`);
      edit.addEventListener('click', () => { undo.disabled = true; editStatus.textContent = ''; editor.open(session); for (const button of list.querySelectorAll<HTMLButtonElement>('[data-edit-session]')) button.disabled = true; });
      card.append(edit);
      const details = node('details'); details.open = selected === session.id;
      details.append(node('summary', `Ver sesión · ${session.name}`));
      details.addEventListener('toggle', () => { if (details.open) { selected = session.id; populate(); } else if (selected === session.id) selected = undefined; });
      function populate() {
      if (details.dataset.loaded) return; details.dataset.loaded = 'true';
      if (session.notes) details.append(node('p', session.notes, 'diary-note'));
      for (const item of session.items) {
        const exercise = node('section', '', 'diary-exercise'); exercise.append(node('h4', names.get(item.exerciseId) ?? item.exerciseId));
        const sets = node('ol');
        if (item.setDetails) for (const set of item.setDetails) sets.append(node('li', `${set.kind === 'warmup' ? 'Calentamiento' : 'Efectiva'} · ${setMeasurement(set)} × ${number(set.loadKg)} kg${set.rpe !== undefined ? ` · RPE ${number(set.rpe)}` : ''}${set.rir !== undefined ? ` · RIR ${set.rir}` : ''}${set.note ? ` · ${set.note}` : ''}`));
        else exercise.append(node('p', `${item.sets} × ${item.reps} repeticiones · ${number(item.loadKg)} kg por serie. Registro sin desglose individual.`));
        if (item.setDetails) exercise.append(sets);
        if (item.notes) exercise.append(node('p', item.notes, 'diary-note'));
        const correct = node('button', `Historial y corrección · ${names.get(item.exerciseId) ?? item.exerciseId}`, 'secondary-button'); correct.type = 'button'; correct.addEventListener('click', () => history(item.exerciseId, session.id)); exercise.append(correct); details.append(exercise);
      }
      const compare = node('button', 'Comparar con otra sesión', 'secondary-button'); compare.type = 'button'; compare.dataset.compareSession = session.id; compare.addEventListener('click', () => comparison.open(session.id)); details.append(compare);
      const replay = node('button', 'Revisar para repetir', 'primary-button'); replay.type = 'button'; replay.addEventListener('click', () => repeat(session.id)); details.append(replay);
      details.append(node('p', 'Volumen: repeticiones × carga de cada serie, incluidos calentamientos. La fecha no indica una hora de realización.', 'diary-footnote'));
      }
      if (details.open) populate();
      card.append(details); list.append(card);
    }
  }
  form.addEventListener('submit', event => {
    event.preventDefault(); from.setCustomValidity(''); to.setCustomValidity('');
    if ((from.value && !isRoutineDate(from.value)) || (to.value && !isRoutineDate(to.value)) || (from.value && to.value && from.value > to.value)) { to.setCustomValidity('El final debe ser una fecha válida igual o posterior al inicio.'); to.reportValidity(); return; }
    filters = { query: query.value, from: from.value, to: to.value }; offset = 0; selected = undefined; display();
  });
  from.addEventListener('input', () => to.setCustomValidity('')); to.addEventListener('input', () => to.setCustomValidity(''));
  clear.addEventListener('click', () => { form.reset(); to.setCustomValidity(''); filters = { query: '', from: '', to: '' }; offset = 0; selected = undefined; display(); query.focus(); });
  newer.addEventListener('click', () => { offset -= 10; selected = undefined; display(); if (newer.disabled) { status.tabIndex = -1; status.focus(); } });
  older.addEventListener('click', () => { offset += 10; selected = undefined; display(); if (older.disabled) { status.tabIndex = -1; status.focus(); } });
  return { render(value: readonly Session[], message = '') { sessions = value; warning.textContent = message; comparison.render(value); if (editor.activeId && !sessions.some(session => session.id === editor.activeId)) { editor.close(); undo.disabled = false; } if (lastChange && !sessions.some(session => session.id === lastChange!.previous.id)) { lastChange = undefined; undo.hidden = true; } if (!sessions.length) { backup.hidden = true; editStatus.textContent = ''; } display(); } };
}
