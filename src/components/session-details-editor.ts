import type { Session, SessionDetails } from '../types/training';
import { localDate } from '../state/training';

export function createSessionDetailsEditor(host: HTMLElement, save: (values: SessionDetails, expected: Session) => void, cancel: () => void) {
  const form = document.createElement('form'); form.className = 'session-details-editor';
  form.setAttribute('aria-label', 'Corregir datos de la sesión'); form.hidden = true;
  form.innerHTML = `<h3>Corregir datos de la sesión</h3><p>Las series, cargas y el plan original se conservan. La fecha y duración corregidas actualizan tu actividad registrada.</p>
    <label>Nombre de la sesión<input name="name" maxlength="60" required /></label>
    <label>Fecha realizada<input name="date" type="date" required /></label>
    <label>Duración registrada en minutos<input name="minutes" type="number" min="1" max="300" step="1" required inputmode="numeric" /></label>
    <p class="session-seconds-hint"></p>
    <label>Notas de la sesión<textarea name="notes" maxlength="2000" rows="4"></textarea></label>
    <div class="session-edit-actions"><button class="primary-button" type="submit">Guardar datos de la sesión</button><button class="secondary-button" type="button">Cancelar cambios de la sesión</button></div>`;
  host.append(form);
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  const notes = form.elements.namedItem('notes') as HTMLTextAreaElement;
  let snapshot: Session | undefined;
  field('date').max = localDate();
  for (const control of [field('name'), field('date')]) control.addEventListener('input', () => control.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault(); if (!snapshot) return;
    const name = field('name').value.trim(); field('name').setCustomValidity(name ? '' : 'Escribe un nombre para esta sesión.'); field('date').max = localDate();
    if (!form.reportValidity()) return;
    const minutes = Number(field('minutes').value);
    save({ name, date: field('date').value, minutes, ...(notes.value ? { notes: notes.value } : {}),
      ...(snapshot.durationSeconds !== undefined ? { durationSeconds: minutes === snapshot.minutes ? snapshot.durationSeconds : minutes * 60 } : {}) }, structuredClone(snapshot));
  });
  form.querySelector<HTMLButtonElement>('button[type=button]')!.addEventListener('click', cancel);
  return {
    get activeId() { return snapshot?.id; },
    open(session: Session) {
      snapshot = structuredClone(session); form.reset();
      field('name').setCustomValidity(''); field('date').setCustomValidity(''); field('date').max = localDate();
      field('name').value = session.name; field('date').value = session.date; field('minutes').value = String(session.minutes); notes.value = session.notes ?? '';
      form.querySelector('.session-seconds-hint')!.textContent = session.durationSeconds !== undefined ? 'Si mantienes los minutos, conservamos los segundos exactos del registro. Si los cambias, se guarda esa cantidad de minutos completos.' : 'Este registro conserva la duración en minutos; no añadimos segundos de precisión que no tenía.';
      form.hidden = false; field('name').focus(); form.scrollIntoView({ block: 'center', behavior: 'instant' });
    },
    close() { snapshot = undefined; form.hidden = true; },
  };
}
