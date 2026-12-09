import { exerciseHistory } from '../assistant/exercise-history';
import { routineDateLabel } from '../types/routine';
import type { Exercise } from '../types/exercise';
import type { Session } from '../types/training';

export function createExerciseHistory(container: HTMLElement, catalogue: readonly Exercise[]) {
  container.innerHTML = `<p class="hub-history-summary" role="status"></p><label class="hub-history-filter">Ejercicio del historial<select></select></label><p class="hub-history-note">Compara las cargas junto con sus series y repeticiones. Los registros del mismo día no indican un orden horario.</p><div class="hub-history-scroll" role="region" aria-label="Registros del ejercicio" tabindex="0"><table><caption tabindex="-1"></caption><thead><tr><th scope="col">Fecha</th><th scope="col">Sesión</th><th scope="col">Series</th><th scope="col">Repeticiones</th><th scope="col">Carga (kg)</th></tr></thead><tbody></tbody></table></div><div class="hub-history-pages"><button type="button" class="secondary-button">Registros más recientes</button><button type="button" class="secondary-button">Registros anteriores</button></div>`;
  const select = container.querySelector('select')!;
  const summary = container.querySelector<HTMLElement>('.hub-history-summary')!;
  const scroll = container.querySelector<HTMLElement>('.hub-history-scroll')!;
  const caption = container.querySelector('caption')!;
  const body = container.querySelector('tbody')!;
  const pages = container.querySelector<HTMLElement>('.hub-history-pages')!;
  const note = container.querySelector<HTMLElement>('.hub-history-note')!;
  const [newer, older] = pages.querySelectorAll<HTMLButtonElement>('button');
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
      for (const value of [record.name, record.sets, record.reps, record.loadKg]) {
        const cell = document.createElement('td'); cell.textContent = String(value); row.append(cell);
      }
      return row;
    }));
  }
  function paginate(direction: number, trigger: HTMLButtonElement): void {
    offset += direction * pageSize;
    display();
    if (trigger.disabled) caption.focus();
  }
  newer.addEventListener('click', () => paginate(-1, newer));
  older.addEventListener('click', () => paginate(1, older));
  select.addEventListener('change', () => { offset = 0; display(); });
  return {
    render(value: readonly Session[]): void {
      sessions = value;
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
