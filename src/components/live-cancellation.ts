import type { LiveWorkoutStore } from '../state/live-workout';

/** Temporary review only: no workout changes until explicit confirmation. */
export function createLiveCancellation(store: LiveWorkoutStore, apply: () => void): HTMLElement {
  const root = document.createElement('details'); root.className = 'live-cancel';
  const opener = document.createElement('summary'); opener.textContent = 'Cancelar entrenamiento';
  const note = document.createElement('p'); note.setAttribute('role', 'status');
  const confirm = document.createElement('button'); confirm.type = 'button'; confirm.className = 'secondary-button'; confirm.textContent = 'Confirmar cancelación';
  const keep = document.createElement('button'); keep.type = 'button'; keep.className = 'secondary-button'; keep.textContent = 'Conservar entrenamiento';
  let session = ''; let revision = -1;
  const describe = (changed = false) => {
    const data = store.data; if (!data) return;
    session = data.id; revision = data.revision;
    const total = data.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
    const completed = data.exercises.reduce((sum, ex) => sum + ex.sets.filter(set => set.completed).length, 0);
    note.textContent = `${changed ? 'La sesión cambió. Revisa de nuevo antes de confirmar. ' : ''}${data.name}: ${completed} ${completed === 1 ? 'serie completada' : 'series completadas'} y ${total - completed} pendientes. Cancelar no guarda ninguna en el historial. Se conserva esta copia local para recuperarla sin iniciar el reloj, hasta preparar o repetir otra sesión. No cambia tus rutinas ni los entrenamientos guardados.${data.setTimer ? ' Aplica o descarta el cronómetro antes de cancelar.' : ''}`;
    confirm.disabled = !!data.setTimer;
  };
  root.addEventListener('toggle', () => { if (root.open) describe(); });
  confirm.addEventListener('click', () => {
    const data = store.data;
    if (!data || data.id !== session || data.revision !== revision) { describe(true); keep.focus(); return; }
    apply();
  });
  const close = () => { root.open = false; opener.focus(); opener.scrollIntoView({ block: 'center' }); };
  keep.addEventListener('click', close);
  root.addEventListener('keydown', event => { if (event.key === 'Escape' && root.open) { event.preventDefault(); event.stopPropagation(); close(); } });
  root.append(opener, note, confirm, keep); return root;
}
