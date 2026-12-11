import { setMeasurement } from '../types/training';
import type { LiveSet } from '../types/live-workout';

/** Confirmation is temporary UI state; cancelling never mutates the workout. */
export function createLiveSetRemoval(readSet: () => LiveSet | undefined, index: number, exercise: string, remove: () => void, disabledReason = ''): HTMLElement {
  const root = document.createElement('div'); root.className = 'live-set-removal';
  const opener = document.createElement('button'); opener.type = 'button'; opener.className = 'secondary-button'; opener.textContent = 'Quitar serie'; opener.disabled = !!disabledReason;
  const panel = document.createElement('section'); panel.hidden = true; panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', `Confirmar eliminación de serie ${index + 1} de ${exercise}`);
  const note = document.createElement('p'); let snapshot = '';
  const describe = (changed = false) => {
    const set = readSet(); if (!set) return false;
    snapshot = JSON.stringify(set);
    note.textContent = `${changed ? 'Los valores cambiaron. Revisa de nuevo antes de confirmar. ' : ''}Serie ${index + 1} de ${exercise}: ${setMeasurement(set)} · ${new Intl.NumberFormat('es', { maximumFractionDigits: 8 }).format(set.loadKg)} kg · ${set.completed ? 'completada' : 'pendiente'}. Se quitarán sus valores y notas de esta sesión. No cambia el historial ya guardado. Podrás deshacer antes de otro cambio en la sesión o recargar.`;
    return true;
  };
  const confirm = document.createElement('button'); confirm.type = 'button'; confirm.className = 'secondary-button'; confirm.textContent = 'Confirmar quitar serie'; confirm.addEventListener('click', () => { if (JSON.stringify(readSet()) !== snapshot) { describe(true); cancel.focus(); cancel.scrollIntoView({ block: 'center' }); return; } remove(); });
  const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'secondary-button'; cancel.textContent = 'Conservar serie';
  const close = () => { panel.hidden = true; opener.hidden = false; opener.focus(); opener.scrollIntoView({ block: 'center' }); };
  cancel.addEventListener('click', close);
  opener.addEventListener('click', () => { if (!describe()) return; opener.hidden = true; panel.hidden = false; cancel.focus(); cancel.scrollIntoView({ block: 'center' }); });
  panel.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); } });
  panel.append(note, confirm, cancel); root.append(opener, panel);
  if (disabledReason) { const reason = document.createElement('p'); reason.textContent = disabledReason; root.append(reason); }
  return root;
}
