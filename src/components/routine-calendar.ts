import type { Session } from '../types/training';
import type { RoutinesStore } from '../state/routines';
import { routineDateLabel } from '../types/routine';

export function createRoutineCalendar(store: RoutinesStore, onChoose: (routineId: string, groupId: string) => void, sessions: () => readonly Session[] = () => []) {
  const panel = document.createElement('section');
  panel.className = 'routine-calendar';
  panel.setAttribute('aria-label', 'Agenda mensual');
  panel.innerHTML = `<div class="routine-calendar-header"><div><span class="eyebrow muted">TU MES EN MOVIMIENTO</span><h2>Agenda mensual</h2></div><div class="routine-calendar-controls"><button type="button" class="secondary-button" aria-label="Mes anterior">←</button><label>Mes de la agenda<input type="month" min="0001-01" max="9999-12" required /></label><button type="button" class="secondary-button" aria-label="Mes siguiente">→</button></div></div><p class="routine-calendar-count" role="status"></p><div class="routine-calendar-days"></div><p class="routine-calendar-hint">Asigna una fecha en Crear grupo o Editar grupo. Los grupos sin fecha siguen disponibles en su rutina.</p>`;
  const month = panel.querySelector<HTMLInputElement>('input')!;
  const now = new Date();
  month.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const days = panel.querySelector<HTMLDivElement>('.routine-calendar-days')!;
  const count = panel.querySelector<HTMLElement>('.routine-calendar-count')!;
  const [previous, next] = panel.querySelectorAll<HTMLButtonElement>('button');
  function render(): void {
    days.replaceChildren();
    if (!/^\d{4}-\d{2}$/.test(month.value) || !month.validity.valid) {
      count.textContent = 'Elige un mes válido para consultar la agenda.';
      return;
    }
    previous.disabled = month.value === '0001-01';
    next.disabled = month.value === '9999-12';
    const entries = store.list.filter(routine => !routine.isTemplate).flatMap(routine =>
      (routine.groups ?? []).filter(group => group.scheduledDate?.startsWith(`${month.value}-`))
        .map(group => ({ routine, group, date: group.scheduledDate! })))
      .sort((a, b) => a.date.localeCompare(b.date) || a.routine.name.localeCompare(b.routine.name, 'es') || a.group.name.localeCompare(b.group.name, 'es'));
    count.textContent = `${entries.length} ${entries.length === 1 ? 'grupo programado' : 'grupos programados'} en este mes.`;
    if (!entries.length) {
      const empty = document.createElement('p');
      empty.textContent = 'Todavía no hay entrenamientos con fecha en este mes.';
      days.append(empty);
    }
    let lastDate = '';
    let list: HTMLUListElement;
    for (const { routine, group, date } of entries) {
      if (date !== lastDate) {
        const section = document.createElement('section');
        const heading = document.createElement('h3');
        heading.textContent = `${group.day} · ${routineDateLabel(date)}`;
        list = document.createElement('ul');
        section.append(heading, list); days.append(section); lastDate = date;
      }
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'routine-calendar-entry';
      const title = document.createElement('strong'); title.textContent = group.name;
      const detail = document.createElement('span');
      detail.textContent = `${routine.name} · ${group.items.length} ${group.items.length === 1 ? 'ejercicio' : 'ejercicios'}`;
      button.setAttribute('aria-label', `Abrir ${group.name} de ${routine.name}, ${routineDateLabel(date)}`);
      const completed = sessions().filter(session => session.source === `${routine.id}/${group.id}` && session.date === date).length;
      if (completed) detail.textContent += ` · ${completed} ${completed === 1 ? 'sesión realizada' : 'sesiones realizadas'}`;
      button.append(title, detail);
      button.addEventListener('click', () => onChoose(routine.id, group.id));
      item.append(button); list!.append(item);
    }
  }
  function shift(delta: number): void {
    if (!month.validity.valid || !month.value) return;
    const [year, number] = month.value.split('-').map(Number);
    const index = year * 12 + number - 1 + delta;
    const newYear = Math.floor(index / 12);
    if (newYear < 1 || newYear > 9999) return;
    month.value = `${String(newYear).padStart(4, '0')}-${String(index % 12 + 1).padStart(2, '0')}`;
    render();
  }
  previous.addEventListener('click', () => shift(-1));
  next.addEventListener('click', () => shift(1));
  month.addEventListener('change', render);
  return { panel, render };
}
