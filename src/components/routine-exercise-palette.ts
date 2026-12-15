import { responsiveIllustration } from './responsive-illustration';
import { filterExercises } from '../filter-exercises';
import type { ExerciseSummary } from '../types/exercise';

export function createRoutineExercisePalette(exercises: ExerciseSummary[], board: HTMLElement) {
  const panel = document.createElement('aside');
  panel.className = 'routine-palette';
  panel.setAttribute('aria-labelledby', 'routine-palette-title');
  panel.innerHTML = `
    <h2 id="routine-palette-title">Ejercicios disponibles</h2>
    <p>Arrastra un ejercicio a su destino o selecciónalo y pulsa Añadir.</p>
    <label for="routine-exercise-search" class="sr-only">Buscar ejercicio para la rutina</label>
    <input id="routine-exercise-search" type="search" placeholder="Buscar ejercicio…" />
    <p class="routine-palette-selection" role="status">Ningún ejercicio seleccionado.</p>
    <ul class="routine-palette-list"></ul>
    <p class="routine-palette-empty" hidden>No encontramos ejercicios.</p>`;
  const search = panel.querySelector<HTMLInputElement>('input')!;
  const selection = panel.querySelector<HTMLParagraphElement>('.routine-palette-selection')!;
  const list = panel.querySelector<HTMLUListElement>('ul')!;
  const empty = panel.querySelector<HTMLParagraphElement>('.routine-palette-empty')!;
  let selected: ExerciseSummary | undefined;
  let dragged: ExerciseSummary | undefined;

  function updateSelection(): void {
    selection.textContent = selected ? `Seleccionado: ${selected.name}` : 'Ningún ejercicio seleccionado.';
    list.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.exercise === selected?.id));
    });
    board.querySelectorAll<HTMLButtonElement>('.routine-drop-add').forEach(button => {
      button.disabled = !selected;
      button.setAttribute('aria-label', selected
        ? `Añadir ${selected.name} a ${button.dataset.destination}`
        : `Añadir ejercicio a ${button.dataset.destination}`);
    });
  }

  function clearDrag(): void {
    dragged = undefined;
    board.querySelectorAll('.routine-drop-active').forEach(target => target.classList.remove('routine-drop-active'));
  }

  function render(): void {
    const matches = filterExercises(exercises, { query: search.value, muscleGroup: '', difficulty: '', equipment: '' });
    empty.hidden = matches.length > 0;
    list.replaceChildren(...matches.map(exercise => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.draggable = true;
      button.dataset.exercise = exercise.id;
      const thumbnail = document.createElement('img');
      thumbnail.alt = '';
      thumbnail.loading = 'lazy';
      thumbnail.draggable = false;
      const label = document.createElement('span');
      label.textContent = exercise.name;
      const muscle = document.createElement('small');
      muscle.textContent = exercise.muscleGroup;
      label.append(muscle);
      const grip = document.createElement('span');
      grip.textContent = '⠿';
      grip.className = 'routine-palette-grip';
      grip.setAttribute('aria-hidden', 'true');
      button.append(responsiveIllustration(thumbnail, exercise.image, '64px'), label, grip);
      button.addEventListener('click', () => {
        selected = selected === exercise ? undefined : exercise;
        updateSelection();
      });
      button.addEventListener('dragstart', event => {
        if (!event.dataTransfer) return;
        dragged = exercise;
        event.dataTransfer.setData('text/plain', exercise.id);
        event.dataTransfer.effectAllowed = 'copy';
      });
      button.addEventListener('dragend', clearDrag);
      item.append(button);
      return item;
    }));
    updateSelection();
  }

  search.addEventListener('input', render);
  render();

  function addTarget(target: HTMLElement, destination: string, onAdd: (exercise: ExerciseSummary) => void): HTMLElement {
    const zone = document.createElement('div');
    zone.className = 'routine-drop-zone';
    const hint = document.createElement('span');
    hint.textContent = 'Suelta un ejercicio aquí';
    const button = document.createElement('button');
    button.className = 'secondary-button routine-drop-add';
    button.type = 'button';
    button.textContent = 'Añadir';
    button.dataset.destination = destination;
    button.addEventListener('click', () => { if (selected) onAdd(selected); });
    zone.append(hint, button);

    target.addEventListener('dragover', event => {
      if (!dragged || !event.dataTransfer) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      zone.classList.add('routine-drop-active');
    });
    target.addEventListener('dragleave', event => {
      if (!(event.relatedTarget instanceof Node) || !target.contains(event.relatedTarget)) zone.classList.remove('routine-drop-active');
    });
    target.addEventListener('drop', event => {
      if (!dragged) return;
      event.preventDefault();
      const exercise = dragged;
      clearDrag();
      onAdd(exercise);
    });
    return zone;
  }

  return { panel, addTarget, updateSelection };
}
