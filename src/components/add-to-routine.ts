import { createRepSideControl } from './rep-side-control';
import { isUnilateralExercise, type RepSide, isTimedExercise } from '../types/training';
import type { ExerciseSummary } from '../types/exercise';
import type { RoutinesStore } from '../state/routines';

/** Inline form inside the exercise dialog avoids stacking modals. */
export function createAddToRoutine(container: HTMLElement, store: RoutinesStore, onChange: () => void) {
  const section = document.createElement('section'); section.className = 'add-to-routine';
  section.setAttribute('aria-labelledby', 'add-routine-title');
  section.innerHTML = `<h3 id="add-routine-title">Tu próximo entrenamiento</h3>
    <form><label for="target-routine">Rutina</label><select id="target-routine" required></select>
    <div class="new-routine-field target-group-field" hidden><label for="target-group">Grupo de ejercicios</label><select id="target-group"></select></div>
    <div class="new-routine-field"><label for="new-routine-name">Nombre de la nueva rutina</label><input id="new-routine-name" maxlength="60" placeholder="Ej. Mi sesión de fuerza" /></div>
    <div class="add-prescription"><label for="add-sets">Series<input id="add-sets" type="number" min="1" max="50" step="1" value="3" required /></label><label for="add-reps">Repeticiones<input id="add-reps" type="number" min="1" max="100" step="1" value="12" required /></label></div>
    <button type="submit" class="primary-button">Agregar a mi rutina <span aria-hidden="true">＋</span></button></form>
    <p class="add-routine-status" role="status" aria-live="polite"></p><a class="routine-view-link" href="#routines">Ver mis rutinas ↗</a>`;
  container.append(section);
  const select = section.querySelector<HTMLSelectElement>('select')!;
  const group = section.querySelector<HTMLSelectElement>('#target-group')!;
  const groupField = section.querySelector<HTMLDivElement>('.target-group-field')!;
  const name = section.querySelector<HTMLInputElement>('#new-routine-name')!;
  const newField = section.querySelector<HTMLDivElement>('.new-routine-field:not(.target-group-field)')!;
  const sets = section.querySelector<HTMLInputElement>('#add-sets')!;
  const reps = section.querySelector<HTMLInputElement>('#add-reps')!;
  const status = section.querySelector<HTMLParagraphElement>('.add-routine-status')!;
  let current: ExerciseSummary | null = null;let repSide:RepSide|undefined;let sideControl:HTMLElement|undefined;
  const updateDestination = (selectedGroup = ''): void => {
    newField.hidden = select.value !== 'new';
    name.required = select.value === 'new';
    const groups = store.list.find(routine => routine.id === select.value)?.groups ?? [];
    group.replaceChildren(new Option('Sin grupo', ''), ...groups.map(entry => new Option(`${entry.day} · ${entry.name}`, entry.id)));
    group.value = groups.some(entry => entry.id === selectedGroup) ? selectedGroup : '';
    groupField.hidden = !groups.length;
  };
  function populate(selected?: string): void {
    select.replaceChildren(...store.list.map(routine => new Option(routine.name, routine.id)), new Option('＋ Crear una nueva rutina', 'new'));
    if (selected && [...select.options].some(option => option.value === selected)) select.value = selected;
    updateDestination(group.value);
  }
  select.addEventListener('change', () => { updateDestination(); status.textContent = ''; });
  section.querySelector('form')!.addEventListener('submit', event => {
    event.preventDefault(); if (!current) return;
    let id = select.value;
    if (id === 'new') {
      const result = store.create(name.value);
      if (!result.ok || !result.routineId) { status.textContent = result.message; return; }
      id = result.routineId; populate(id); name.value = '';
    }
    const result = store.add(id, current.id, sets.valueAsNumber, isTimedExercise(current.id)?0:reps.valueAsNumber, group.value || undefined, isTimedExercise(current.id)?reps.valueAsNumber:undefined,repSide);
    status.textContent = `${result.message}${store.warning ? ` ${store.warning}` : ''}`;
    onChange();
  });
  return {
    reset(exercise: ExerciseSummary): void {
      repSide=undefined;sideControl?.remove();if(isUnilateralExercise(exercise.id)){sideControl=createRepSideControl(undefined,value=>{repSide=value;});section.querySelector('.add-prescription')?.append(sideControl);}current = exercise; populate(select.value); name.value = ''; sets.value = '3'; reps.value = isTimedExercise(exercise.id)?'30':'12'; reps.max=isTimedExercise(exercise.id)?'3600':'100'; reps.parentElement!.firstChild!.textContent=isTimedExercise(exercise.id)?'Duración por serie (segundos)':'Repeticiones'; status.textContent = store.warning;
    },
  };
}
