import { isTimedExercise } from '../types/training';
import { responsiveIllustration } from './responsive-illustration';
import { findExercises } from '../assistant/orchestrator';
import { equipmentLabel, muscleGroups, equipmentOptions, difficulties, type ExerciseSummary } from '../types/exercise';
import { weekdays } from '../types/routine';
import type { RoutinesStore } from '../state/routines';
import { canWriteData, writeAccessMessage, removeStoredValue, readStoredValue, writeStoredValue } from '../services/storage';

const historyKey = 'fitfinder.assistant-history.v1';
export function createAssistantPanel(container: HTMLElement, exercises: ExerciseSummary[], store: RoutinesStore, onChange: () => void) {
  container.innerHTML = `<details class="assistant-panel"><summary><span class="assistant-sigil" aria-hidden="true">✦</span> Buscador guiado</summary>
    <div class="assistant-intro"><span class="assistant-mode">Tu guía de movimiento</span><p>Elige tu enfoque. Encuentra movimientos y llévalos a tu plan.</p></div>
    <form class="assistant-search"><label>¿Qué quieres encontrar?<input name="query" maxlength="300" placeholder="Ej. glúteos sin equipo" /></label>
      <div class="assistant-suggestions" role="group" aria-label="Ideas para empezar"></div>
      <details class="assistant-refine"><summary>Ajustar equipo, grupo muscular y dificultad</summary><div class="assistant-filters"></div></details><button class="primary-button" type="submit">Encontrar ejercicios <span aria-hidden="true">↗</span></button></form>
    <p class="assistant-status" role="status" aria-live="polite"></p>
    <form class="assistant-plan" hidden><fieldset><legend>02 / ELIGE TUS MOVIMIENTOS</legend><div class="assistant-results"></div><p class="assistant-selection-status" role="status" aria-live="polite">Marca los ejercicios que quieras añadir.</p></fieldset>
      <h2 class="assistant-plan-heading">03 / ORGANIZA TU SELECCIÓN</h2><div class="assistant-destination"><label>Rutina<select name="routine" required></select></label>
      <label>Día<select name="day" required></select></label><label>Nombre del grupo<input name="name" maxlength="60" required placeholder="Ej. Glúteos" /></label></div>
      <p>Se creará un grupo con 3 series por ejercicio: 12 repeticiones, o 30 s en planchas. Son valores iniciales editables, no una prescripción personalizada.</p>
      <button class="secondary-button" type="submit">Confirmar y crear grupo</button></form>
    <div class="assistant-privacy"><label><input type="checkbox" class="assistant-consent" /> Guardar mis últimas 10 búsquedas en este navegador</label>
      <button type="button" class="text-button assistant-forget">Borrar historial</button><ul class="assistant-history"></ul></div>
    <p class="assistant-explanation">Las propuestas usan reglas y datos del catálogo. Elige los movimientos según tu experiencia. Este asistente no evalúa lesiones ni prescribe rehabilitación.</p></details>`;
  const search = container.querySelector<HTMLFormElement>('.assistant-search')!;
  const plan = container.querySelector<HTMLFormElement>('.assistant-plan')!;
  const status = container.querySelector<HTMLElement>('.assistant-status')!;
  const results = container.querySelector<HTMLElement>('.assistant-results')!;
  const consent = container.querySelector<HTMLInputElement>('.assistant-consent')!;
  const historyList = container.querySelector<HTMLUListElement>('.assistant-history')!;
  const routine = plan.elements.namedItem('routine') as HTMLSelectElement;
  const day = plan.elements.namedItem('day') as HTMLSelectElement;
  day.append(new Option('Elige un día', ''), ...weekdays.map(value => new Option(value, value)));
  for (const [name, label, values] of [['muscle', 'Grupo muscular', muscleGroups], ['equipment', 'Equipo', equipmentOptions], ['difficulty', 'Dificultad', difficulties]] as const) {
    const field = document.createElement('label');
    field.textContent = label;
    const select = document.createElement('select');
    select.name = name;
    select.append(new Option('Cualquiera', ''), ...values.map(value => new Option(name==='equipment'?equipmentLabel(value):value, value)));
    field.append(select);
    search.querySelector('.assistant-filters')!.append(field);
  }
  for (const query of ['Glúteos sin equipo', 'Core principiante', 'Espalda con mancuernas']) {
    const suggestion = document.createElement('button');
    suggestion.type = 'button';
    suggestion.className = 'secondary-button';
    suggestion.textContent = query;
    suggestion.addEventListener('click', () => {
      search.querySelector<HTMLInputElement>('input[name="query"]')!.value = query;
      search.querySelectorAll('select').forEach(select => { select.value = ''; });
      search.requestSubmit();
    });
    search.querySelector('.assistant-suggestions')!.append(suggestion);
  }
  const selectionStatus = container.querySelector<HTMLElement>('.assistant-selection-status')!;
  results.addEventListener('change', () => {
    const count = results.querySelectorAll('input:checked').length;
    selectionStatus.textContent = count
      ? `${count} ${count === 1 ? 'ejercicio seleccionado' : 'ejercicios seleccionados'}.`
      : 'Marca los ejercicios que quieras añadir.';
  });
  let history: string[] = [];
  const stored = readStoredValue(historyKey);
  if (stored.ok && Array.isArray(stored.value)) {
    history = stored.value.filter((value): value is string => typeof value === 'string' && value.length <= 300).slice(-10);
    consent.checked = true;
  }
  function renderHistory(): void {
    historyList.replaceChildren(...history.map(value => {
      const li = document.createElement('li');
      li.textContent = value;
      return li;
    }));
  }
  let historySnapshot = stored.ok ? JSON.stringify(stored.value) : undefined;
  const historyCurrent = (): boolean => {
    if (!canWriteData()) { status.textContent = writeAccessMessage(); return false; }
    const latest = readStoredValue(historyKey);
    if (latest.ok && JSON.stringify(latest.value) === historySnapshot) return true;
    status.textContent = 'El historial del asistente cambió o no se puede leer. Recarga antes de guardarlo o borrarlo.'; return false;
  };
  const saveHistory = (): boolean => {
    const saved = writeStoredValue(historyKey, history);
    if (saved) historySnapshot = JSON.stringify(history);
    return saved;
  };
  function forget(): void {
    if (!historyCurrent()) return;
    if (!removeStoredValue(historyKey)) { status.textContent = 'No se pudo borrar el historial guardado.'; return; }
    historySnapshot = 'null';
    history = [];
    renderHistory();

  }
  consent.addEventListener('change', () => {
    if (!consent.checked) forget();
    else if (historyCurrent() && !saveHistory()) status.textContent = 'No se pudo guardar tu preferencia en este navegador.';
  });
  container.querySelector('.assistant-forget')!.addEventListener('click', () => { consent.checked = false; forget(); });
  renderHistory();
  let matchedIds = new Set<string>();
  function refresh(): void {
    const selected = routine.value;
    routine.replaceChildren(new Option('Elige una rutina', ''), ...store.list.map(value => new Option(value.name, value.id)));
    if (store.list.some(value => value.id === selected)) routine.value = selected;
    const submit = plan.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    submit.disabled = !store.list.length;
    submit.textContent = store.list.length ? 'Confirmar y crear grupo' : 'Crea primero una rutina en Rutinas';
  }
  container.querySelector('details')!.addEventListener('toggle', refresh);
  search.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(search);
    const query = String(fields.get('query') ?? '');
    const response = findExercises({ query, muscle: String(fields.get('muscle')), equipment: String(fields.get('equipment')), difficulty: String(fields.get('difficulty')) }, exercises);
    status.textContent = response.message;
    matchedIds = new Set(response.matches.map(value => value.exerciseId));
    plan.hidden = response.status !== 'ready';
    selectionStatus.textContent = 'Marca los ejercicios que quieras añadir.';
    results.replaceChildren(...response.matches.map(match => {
      const exercise = exercises.find(value => value.id === match.exerciseId)!;
      const label = document.createElement('label');
      label.className = 'assistant-result';
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.name = 'exercise';
      check.value = exercise.id;
      const image = document.createElement('img');
      image.className = 'assistant-result-image';
      image.alt = '';
      image.width = 64;
      image.height = 64;
      image.loading = 'lazy';
      const text = document.createElement('span');
      text.className = 'assistant-result-copy';
      const title = document.createElement('strong');
      title.textContent = exercise.name;
      text.append(title);
      const reason = document.createElement('small');
      reason.textContent = match.reason;
      text.append(reason);
      label.append(check, responsiveIllustration(image, exercise.image, '64px'), text);
      return label;
    }));
    refresh();
    if (consent.checked && query.trim()) {
      if (!historyCurrent()) return;
      history = [...history, query.trim()].slice(-10);
      if (!saveHistory()) status.textContent += ' La búsqueda no se pudo guardar.';
      renderHistory();
    }
  });
  plan.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(plan);
    const ids = data.getAll('exercise').map(String);
    if (!ids.length || ids.some(id => !matchedIds.has(id))) { status.textContent = 'Marca al menos un ejercicio de las propuestas.'; return; }
    const result = store.saveGroup(routine.value, day.value, String(data.get('name')));
    if (!result.ok || !result.groupId) { status.textContent = result.message; return; }
    for (const id of ids) store.add(routine.value, id, 3, isTimedExercise(id)?0:12, result.groupId, isTimedExercise(id)?30:undefined);
    plan.hidden = true;
    matchedIds.clear();
    onChange();
    status.textContent = store.warning || 'Grupo creado. Puedes revisar y ajustar tus ejercicios en Rutinas.';
    status.tabIndex = -1;
    status.focus();
  });
  return { refresh };
}
