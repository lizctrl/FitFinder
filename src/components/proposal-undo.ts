import type { RoutineItem } from '../types/routine';
/** Ephemeral one-step item undo; names/days and persisted data are never restored here. */
export function createProposalUndo(host: HTMLElement, items: () => RoutineItem[] | null, validContext: () => boolean, restore: (items: RoutineItem[], index: number) => void) {
  const root = document.createElement('section'); root.hidden = true; root.setAttribute('aria-label', 'Último cambio de ejercicios');
  root.innerHTML = '<p role="status" aria-live="polite" tabindex="-1"></p><button type="button" class="secondary-button">Deshacer último cambio de ejercicios</button>';
  host.before(root);
  const status = root.querySelector('p')!; const control = root.querySelector<HTMLButtonElement>('button')!;
  let pending: { before: RoutineItem[]; after: string; index: number } | null = null;
  function clear() { pending = null; root.hidden = true; status.textContent = ''; control.hidden = false; }
  control.addEventListener('click', () => {
    const previous = pending;
    if (!previous) return;
    const current = items();
    if (!current || !validContext() || JSON.stringify(current) !== previous.after) {
      clear(); root.hidden = false; control.hidden = true;
      status.textContent = 'No se deshizo el cambio: la propuesta o sus criterios cambiaron. Revisa los valores o prepara otra propuesta.'; status.focus(); return;
    }
    clear(); restore(structuredClone(previous.before), previous.index);
    root.hidden = false; control.hidden = true; status.textContent = 'Cambio deshecho. Revisa los ejercicios antes de guardar.';
  });
  return { clear, change(index: number, message: string, action: () => void) {
    const current = items(); if (!current) return;
    const before = structuredClone(current); action();
    const after = items(); if (!after) { clear(); return; }
    pending = { before, after: JSON.stringify(after), index };
    status.textContent = `${message} Puedes deshacer este último cambio hasta ajustar otro ejercicio o preparar otra propuesta. Tus planes guardados no cambiaron.`;
    root.hidden = false; control.hidden = false; control.focus(); control.scrollIntoView({ block: 'center' });
  } };
}
