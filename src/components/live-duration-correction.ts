import type { LiveWorkoutStore } from '../state/live-workout';

/** Explicit correction of the session clock, independent of per-set measurements. */
export function createLiveDurationCorrection(store: LiveWorkoutStore, perform: (change: () => boolean, message: string) => void): HTMLElement {
  const root = document.createElement('details'); root.className = 'live-duration-correction';
  const summary = document.createElement('summary'); summary.textContent = 'Corregir tiempo de entrenamiento';
  const note = document.createElement('p'); note.id = 'live-duration-help'; note.textContent = 'Si olvidaste pausar, indica el tiempo activo que realmente hiciste: de 0 a 300 minutos, con un máximo total de cinco horas. No cambia la fecha, las series, sus segundos ni el descanso. Aplicar no guarda todavía en el historial. Los minutos del historial se redondean y tienen un mínimo de uno; los segundos exactos se conservan.';
  const status = document.createElement('p'); status.id = 'live-duration-status'; status.setAttribute('role', 'status');
  const fields = document.createElement('div'); fields.className = 'live-duration-fields';
  const paused = store.data?.status === 'paused' || store.data?.status === 'interrupted';
  const create = (name: string, max: number, key: string) => {
    const label = document.createElement('label'); label.textContent = name;
    const input = document.createElement('input'); input.type = 'number'; input.min = '0'; input.max = String(max); input.step = '1'; input.required = true; input.inputMode = 'numeric'; input.disabled = !paused; input.dataset.liveFocus = key; input.setAttribute('aria-describedby', 'live-duration-help live-duration-status');
    label.append(input); fields.append(label); return input;
  };
  const minutes = create('Minutos de tiempo activo', 300, 'duration-minutes');
  const seconds = create('Segundos adicionales', 59, 'duration-seconds');
  const reset = () => { const total = Math.floor(store.elapsedMs() / 1000); minutes.value = String(Math.floor(total / 60)); seconds.value = String(total % 60); delete root.dataset.pending; minutes.removeAttribute('aria-invalid'); seconds.removeAttribute('aria-invalid'); status.textContent = ''; };
  reset(); root.open = store.elapsedMs() > 18000000;
  const action = (name: string, run: () => void) => { const button = document.createElement('button'); button.type = 'button'; button.className = 'secondary-button'; button.textContent = name; button.addEventListener('click', run); return button; };
  const pause = action('Pausar para corregir el tiempo', () => perform(() => store.pause(), 'Entrenamiento pausado. Ahora puedes corregir el tiempo activo.')); pause.hidden = paused;
  const apply = action('Aplicar tiempo corregido', () => {
    const invalid = [minutes, seconds].find(input => !input.checkValidity());
    const total = Number(minutes.value) * 60 + Number(seconds.value);
    if (invalid || total > 18000) { const target = invalid ?? seconds; target.setAttribute('aria-invalid', 'true'); status.textContent = 'Usa minutos y segundos enteros. El total no puede superar cinco horas (300 min y 0 s).'; target.focus(); target.reportValidity(); return; }
    perform(() => store.correctElapsedSeconds(total), 'Tiempo activo corregido. Las series se conservan; revisa el resumen antes de guardar.');
  }); apply.disabled = !paused;
  const cancel = action('Conservar tiempo actual', () => { reset(); root.open = false; summary.focus(); });
  for (const input of [minutes, seconds]) input.addEventListener('input', () => { root.dataset.pending = 'true'; input.removeAttribute('aria-invalid'); status.textContent = 'Tiempo sin aplicar. Pulsa Aplicar tiempo corregido o Conservar tiempo actual.'; });
  root.addEventListener('keydown', event => { if (event.key === 'Enter' && event.target instanceof HTMLInputElement) { event.preventDefault(); apply.click(); } if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); cancel.click(); } });
  root.append(summary, note);
  if (store.elapsedMs() > 18000000) { const limit = document.createElement('p'); limit.textContent = 'Si entrenaste realmente más de cinco horas, conserva el respaldo de la sesión activa: ese registro supera el límite actual. No reduzcas un tiempo real para hacerlo caber.'; root.append(limit); }
  root.append(pause, fields, apply, cancel, status); return root;
}
