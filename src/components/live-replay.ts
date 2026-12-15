import { setMeasurement } from '../types/training';
import type { TrainingStore } from '../state/training';
import type { ExerciseSummary } from '../types/exercise';
import type { Session } from '../types/training';
import { routineDateLabel } from '../types/routine';

const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '') => {
  const el = document.createElement(tag); el.textContent = text; return el;
};

/** Read-only preview; preparing is always an explicit, separate action. */
export function createLiveReplay(training: TrainingStore, catalogue: ExerciseSummary[], prepare: (session: Session) => void, initialId?: string) {
  const root = node('details'); root.className = 'live-replay';
  root.append(node('summary', 'Repetir un entrenamiento'));
  const sessions = training.data.sessions.slice().sort((a, b) => b.date.localeCompare(a.date));
  root.append(node('p', 'Retoma lo que hiciste. Revisa y ajusta las cargas antes de comenzar. El registro original se conserva.'));
  if (!sessions.length) {
    root.append(node('p', 'Tus entrenamientos completados aparecerán aquí. También puedes preparar uno desde tu plan o elegir ejercicios.'));
    return root;
  }
  const form = node('form'); form.setAttribute('aria-label', 'Repetir desde el historial');
  const label = node('label', 'Buscar entrenamiento'); const search = node('input');
  search.type = 'search'; search.placeholder = 'Nombre, ejercicio o fecha (AAAA-MM-DD)'; label.append(search);
  const selectLabel = node('label', 'Sesión anterior'); const select = node('select'); selectLabel.append(select);
  const count = node('p'); count.setAttribute('role', 'status');
  const navigation = node('div'); navigation.className = 'live-actions';
  const previous = node('button', 'Sesiones más recientes'); previous.type = 'button';
  const next = node('button', 'Sesiones anteriores'); next.type = 'button';
  for (const button of [previous, next]) button.className = 'secondary-button';
  navigation.append(previous, next);
  const preview = node('section'); preview.className = 'live-replay-preview'; preview.setAttribute('aria-label', 'Vista previa de la sesión');
  const submit = node('button', 'Preparar esta sesión'); submit.className = 'primary-button'; submit.type = 'submit';
  let page = 0; let selected: Session | undefined;
  const names = new Map(catalogue.map(ex => [ex.id, ex.name]));
  function showPreview() {
    selected = sessions.find(session => session.id === select.value);
    preview.replaceChildren(); submit.disabled = !selected;
    if (!selected) return;
    preview.append(node('h3', selected.name), node('p', `${routineDateLabel(selected.date)} · ${selected.items.length} ejercicios`));
    for (const item of selected.items) {
      const detail = node('details'); detail.append(node('summary', `${names.get(item.exerciseId) ?? item.exerciseId} · ${item.sets} series`));
      const sets = item.setDetails ?? Array.from({ length: item.sets }, () => ({ reps: item.reps, loadKg: item.loadKg, kind: 'work' }));
      const list = node('ol');
      for (const set of sets) list.append(node('li', `${set.kind === 'warmup' ? 'Calentamiento' : 'Efectiva'} · ${setMeasurement(set)} × ${new Intl.NumberFormat('es', { maximumFractionDigits: 8 }).format(set.loadKg)} kg`));
      detail.append(list); preview.append(detail);
    }
    preview.append(node('p', 'Se copian ejercicios, repeticiones o segundos, cargas y tipo de serie. Todas quedan pendientes. Esfuerzo, notas y relojes de sesión empiezan de nuevo; descanso inicial: 60 s, ajustable.'));
    if (!selected.items.every(item => item.setDetails)) preview.append(node('p', 'Los registros sin desglose se repiten con sus valores iguales en cada serie; no conservan un tipo de serie individual.'));
  }
  function renderList() {
    const term = search.value.trim().toLocaleLowerCase('es');
    const filtered = sessions.filter(session => `${session.name} ${session.date} ${session.items.map(item => names.get(item.exerciseId)).join(' ')}`.toLocaleLowerCase('es').includes(term));
    const start = page * 20; const slice = filtered.slice(start, start + 20);
    select.replaceChildren();
    for (const session of slice) { const option = node('option', `${routineDateLabel(session.date)} · ${session.name}`); option.value = session.id; select.append(option); }
    navigation.hidden = filtered.length <= 20;
    count.textContent = filtered.length ? `${start + 1}–${start + slice.length} de ${filtered.length} ${filtered.length === 1 ? 'sesión' : 'sesiones'}` : 'No hay sesiones que coincidan. Cambia la búsqueda.';
    select.disabled = !slice.length; previous.disabled = page === 0; next.disabled = start + 20 >= filtered.length;
    showPreview();
  }
  search.addEventListener('input', () => { page = 0; renderList(); });
  previous.addEventListener('click', () => { page--; renderList(); if (previous.disabled) next.focus(); });
  next.addEventListener('click', () => { page++; renderList(); if (next.disabled) previous.focus(); });
  select.addEventListener('change', showPreview);
  form.addEventListener('submit', event => { event.preventDefault(); if (selected) prepare(selected); });
  form.append(label, count, selectLabel, navigation, preview, submit); root.append(form);
  if (initialId) { const index = sessions.findIndex(session => session.id === initialId); if (index >= 0) { page = Math.floor(index / 20); root.open = true; } }
  renderList();
  if (initialId && [...select.options].some(option => option.value === initialId)) { select.value = initialId; showPreview(); select.focus(); }
  return root;
}
