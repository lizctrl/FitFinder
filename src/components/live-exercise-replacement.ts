import { equipmentSummary, type ExerciseSummary } from '../types/exercise';
import { setMeasurement } from '../types/training';
import { previewLiveReplacement, type LiveWorkoutStore } from '../state/live-workout';

export function createLiveExerciseReplacement(store: LiveWorkoutStore, exercise: ExerciseSummary, alternatives: ExerciseSummary[], apply: (id: string) => void, detail: (exercise: ExerciseSummary, opener: HTMLButtonElement) => void): HTMLElement {
  const root = document.createElement('section'); root.className = 'live-replacement';
  const label = document.createElement('label'); label.textContent = 'Alternativa del mismo grupo muscular';
  const select = document.createElement('select'); select.setAttribute('aria-label', 'Alternativa del mismo grupo muscular');
  for (const alternative of alternatives) { const option = document.createElement('option'); option.value = alternative.id; option.textContent = `${alternative.name} · ${equipmentSummary(alternative)}`; select.append(option); } label.append(select);
  const make = (name: string, run: () => void) => { const button = document.createElement('button'); button.type = 'button'; button.className = 'secondary-button'; button.textContent = name; button.addEventListener('click', run); return button; };
  const status = document.createElement('p'); status.setAttribute('role', 'status');
  const panel = document.createElement('section'); panel.hidden = true; panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', `Revisar sustitución de ${exercise.name}`);
  let revision = -1; let sessionId = ''; let target = '';
  const cancel = make('Conservar ejercicio actual', () => { panel.hidden = true; opener.hidden = false; opener.focus(); opener.scrollIntoView({ block: 'center' }); });
  const opener = make('Sustituir ejercicio', () => {
    const invalid = [...(root.closest('.live-exercise')?.querySelectorAll<HTMLInputElement>('input') ?? [])].find(input => !input.closest('[data-countdown-config]') && (!input.checkValidity() || input.getAttribute('aria-invalid') === 'true'));
    if (invalid) { status.textContent = 'Revisa los campos del ejercicio antes de sustituirlo.'; invalid.focus(); invalid.scrollIntoView({ block: 'center' }); return; }
    const data = store.data; const current = data?.exercises.find(ex => ex.exerciseId === exercise.id); const alternative = alternatives.find(ex => ex.id === select.value);
    if (!data || !current || !alternative) return;
    revision = data.revision; sessionId = data.id; target = alternative.id;
    const proposal = previewLiveReplacement(current, alternative.id);
    const heading = document.createElement('h3'); heading.textContent = `${exercise.name} → ${alternative.name}`;
    const material = document.createElement('p'); material.textContent = `Material de la alternativa: ${equipmentSummary(alternative)}.`;
    const note = document.createElement('p'); note.textContent = `Se conservan ${proposal.sets.length} series, su tipo y el descanso de ${proposal.restSeconds} s. La carga se reinicia a 0 kg y el conteo por lado queda sin especificar. Se limpian esfuerzo y notas del ejercicio anterior; revisa los nuevos valores antes de comenzar. No cambia tu rutina guardada ni el historial.`;
    const list = document.createElement('ol'); for (const set of proposal.sets) { const item = document.createElement('li'); item.textContent = `${set.kind === 'warmup' ? 'Calentamiento' : 'Efectiva'} · ${setMeasurement(set)} · 0 kg · pendiente`; list.append(item); }
    const scope = document.createElement('p'); scope.textContent = 'La lista usa el grupo principal del catálogo; no evalúa si la alternativa es adecuada para ti. Podrás deshacer antes de otro cambio en la sesión o recargar.';
    const confirm = make('Confirmar sustitución', () => {
      const latest = store.data;
      if (!latest || latest.id !== sessionId || latest.revision !== revision || select.value !== target) { panel.hidden = true; opener.hidden = false; status.textContent = 'La sesión cambió. Vuelve a revisar la sustitución antes de confirmar.'; opener.focus(); return; }
      apply(target);
    });
    panel.replaceChildren(heading, material, note, list, scope, confirm, cancel); status.textContent = ''; opener.hidden = true; panel.hidden = false; cancel.focus(); cancel.scrollIntoView({ block: 'center' });
  });
  const view = make('Ver técnica de la alternativa', () => { const alternative = alternatives.find(ex => ex.id === select.value); if (alternative) detail(alternative, view); });
  select.addEventListener('change', () => { panel.hidden = true; opener.hidden = false; status.textContent = ''; });
  root.addEventListener('keydown', event => { if (event.key === 'Escape' && !panel.hidden) { event.preventDefault(); event.stopPropagation(); cancel.click(); } });
  opener.disabled = store.data?.setTimer?.exerciseId === exercise.id;
  root.append(label, view, opener, panel, status);
  if (opener.disabled) { const reason = document.createElement('p'); reason.textContent = 'Aplica o descarta el cronómetro antes de sustituir este ejercicio.'; root.append(reason); }
  return root;
}
