import type { Session } from '../types/training';
import type { ExerciseSummary } from '../types/exercise';
import { compareSessions } from '../assistant/session-comparison';
import { diarySessions } from '../assistant/session-diary';
import { routineDateLabel } from '../types/routine';
import './session-comparison.css';

const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') => { const el = document.createElement(tag); el.textContent = text; el.className = className; return el; };
const number = (n: number) => new Intl.NumberFormat('es', { maximumFractionDigits: 8 }).format(Object.is(n, -0) ? 0 : n);
const delta = (n: number | null) => n === null ? '—' : `${n > 0 ? '+' : ''}${number(n)}`;
function table(title: string, rows: { name: string; a: number | null; b: number | null; delta: number | null }[]) {
  const region = node('div', '', 'session-compare-table'); region.setAttribute('role', 'region'); region.setAttribute('aria-label', title); region.tabIndex = 0;
  const table = node('table'); table.append(node('caption', title));
  const head = node('thead'), header = node('tr');
  for (const title of ['Métrica', 'Sesión A', 'Sesión B', 'B − A']) { const th = node('th', title); th.scope = 'col'; header.append(th); }
  head.append(header); const body = node('tbody');
  for (const row of rows) { const tr = node('tr'), th = node('th', row.name); th.scope = 'row'; tr.append(th, node('td', row.a === null ? '—' : number(row.a)), node('td', row.b === null ? '—' : number(row.b)), node('td', delta(row.delta))); body.append(tr); }
  table.append(head, body); region.append(table); return region;
}
export function createSessionComparison(host: HTMLElement, catalogue: ExerciseSummary[], onClose: (id?: string) => void) {
  host.className = 'session-compare'; host.hidden = true;
  const title = node('h3', 'Comparar sesiones'); title.tabIndex = -1;
  const intro = node('p', 'Elige una sesión B y confirma. Las diferencias muestran B − A, sin asumir un orden horario ni recomendar aumentos.');
  const base = node('p', '', 'session-compare-base');
  const form = node('form'); form.setAttribute('aria-label', 'Elegir sesión para comparar');
  const searchLabel = node('label', 'Buscar sesión B'); const search = node('input'); search.type = 'search'; search.placeholder = 'Nombre, ejercicio o fecha (AAAA-MM-DD)'; searchLabel.append(search);
  const selectLabel = node('label', 'Sesión B'); const select = node('select'); select.required = true; selectLabel.append(select);
  const counts = node('p'); counts.setAttribute('role', 'status');
  const navigation = node('div', '', 'session-compare-actions');
  const newer = node('button', 'Opciones más recientes', 'secondary-button'), older = node('button', 'Opciones anteriores', 'secondary-button'); newer.type = older.type = 'button'; navigation.append(newer, older);
  const submit = node('button', 'Comparar sesiones', 'primary-button'); submit.type = 'submit';
  form.append(searchLabel, counts, selectLabel, navigation, submit);
  const status = node('p'); status.setAttribute('role', 'status');
  const result = node('div', '', 'session-compare-result');
  const close = node('button', 'Cerrar comparación', 'secondary-button'); close.type = 'button';
  host.append(title, intro, base, form, status, result, close);
  const names = new Map(catalogue.map(ex => [ex.id, ex.name]));
  let sessions: readonly Session[] = [], firstId: string | undefined, secondId: string | undefined, offset = 0;
  function options() {
    const previous = select.value;
    const candidates = diarySessions(sessions, catalogue, search.value).filter(session => session.id !== firstId);
    offset = Math.min(offset, Math.max(0, Math.ceil(candidates.length / 20) - 1) * 20);
    select.replaceChildren(); const empty = node('option', 'Elige una sesión'); empty.value = ''; select.append(empty);
    for (const session of candidates.slice(offset, offset + 20)) { const option = node('option', `${routineDateLabel(session.date)} · ${session.name}`); option.value = session.id; select.append(option); }
    if ([...select.options].some(option => option.value === previous)) select.value = previous;
    counts.textContent = candidates.length ? `${offset + 1}–${Math.min(offset + 20, candidates.length)} de ${candidates.length} ${candidates.length === 1 ? 'opción' : 'opciones'}. Confirma para cambiar la comparación.` : sessions.length < 2 ? 'Necesitas dos sesiones registradas para comparar.' : 'No hay otra sesión con esta búsqueda.';
    navigation.hidden = candidates.length <= 20; newer.disabled = offset === 0; older.disabled = offset + 20 >= candidates.length;
    select.disabled = submit.disabled = !candidates.length;
  }
  function report() {
    result.replaceChildren(); const a = sessions.find(session => session.id === firstId), b = sessions.find(session => session.id === secondId);
    base.textContent = a ? `Sesión A · ${routineDateLabel(a.date)} · ${a.name}` : 'La sesión A ya no está disponible. Cierra y vuelve a elegir una sesión del diario.';
    if (!a || !b) { status.textContent = secondId ? 'La selección ya no está disponible; elige otra sesión.' : ''; return; }
    const comparison = compareSessions(a, b); if (!comparison) return;
    status.textContent = `Comparando ${a.name} (A) y ${b.name} (B). Diferencias descriptivas; más volumen o carga no implica un entrenamiento mejor.`;
    const cards = node('div', '', 'session-compare-pair'); const max = Math.max(comparison.totalsA.volumeKg, comparison.totalsB.volumeKg);
    for (const [label, session, totals] of [['A', a, comparison.totalsA], ['B', b, comparison.totalsB]] as const) {
      const card = node('section'); card.append(node('span', `SESIÓN ${label}`), Object.assign(node('h4', session.name), { tabIndex: -1 }), node('p', routineDateLabel(session.date)), node('strong', `${number(totals.volumeKg)} kg·rep`));
      const track = node('div', '', 'session-compare-bar'); track.setAttribute('aria-hidden', 'true'); const bar = node('span'); bar.style.width = `${max ? totals.volumeKg / max * 100 : 0}%`; track.append(bar); card.append(track); cards.append(card);
    }
    result.append(cards, node('p', 'Escala de volumen relativa a estas dos sesiones. Incluye calentamientos; no es una medida de esfuerzo ni un récord personal.'));
    const totalLabels = { holdSeconds:'Isometría (segundos)', exercises: 'Ejercicios', sets: 'Series', reps: 'Repeticiones', volumeKg: 'Volumen (kg·rep)', minutes: 'Minutos registrados' };
    result.append(table('Totales de las dos sesiones', (Object.keys(totalLabels) as (keyof typeof totalLabels)[]).map(key => ({ name: totalLabels[key], a: comparison.totalsA[key], b: comparison.totalsB[key], delta: comparison.difference[key] }))));
    result.append(node('p', 'Las duraciones se comparan en los minutos registrados. Las series distintas, los calentamientos y los ejercicios presentes pueden cambiar el volumen total.'));
    result.append(node('p', 'La carga máxima registrada incluye calentamientos y no representa un récord de series efectivas.'));
    for (const exercise of comparison.exercises) {
      const detail = node('details'); const name = names.get(exercise.exerciseId) ?? exercise.exerciseId;
      detail.append(node('summary', `${name} · ${exercise.a && exercise.b ? 'En ambas sesiones' : exercise.a ? 'Solo en A' : 'Solo en B'}`));
      let built = false;
      detail.addEventListener('toggle', () => { if (!detail.open || built) return; built = true;
        const labels = { holdSeconds:'Isometría (segundos)', sets: 'Series', reps: 'Repeticiones', volumeKg: 'Volumen (kg·rep)', maxLoadKg: 'Carga máxima registrada (kg)' };
        detail.append(table(`Comparación de ${name}`, (Object.keys(labels) as (keyof typeof labels)[]).map(key => ({ name: labels[key], a: exercise.a?.[key] ?? null, b: exercise.b?.[key] ?? null, delta: exercise.difference?.[key] ?? null }))));
        if (!exercise.difference) detail.append(node('p', exercise.measurementChanged?'No se calcula diferencia: los registros usan segundos o modalidades de conteo distintas. No se convierte el registro anterior.':'No se calcula diferencia: este ejercicio no está en las dos sesiones. La ausencia no se considera cero.'));
        if (exercise.legacy) detail.append(node('p', 'Hay un registro sin desglose: se utilizan sus series, repeticiones y carga agregadas. No se infiere el tipo de serie.'));
      }); result.append(detail);
    }
  }
  form.addEventListener('submit', event => { event.preventDefault(); if (!select.value || select.value === firstId) return; secondId = select.value; report(); result.querySelector<HTMLElement>('h4')?.focus(); });
  search.addEventListener('input', () => { offset = 0; options(); });
  newer.addEventListener('click', () => { offset -= 20; options(); if (newer.disabled) select.focus(); });
  older.addEventListener('click', () => { offset += 20; options(); if (older.disabled) select.focus(); });
  close.addEventListener('click', () => { host.hidden = true; result.replaceChildren(); onClose(firstId); firstId = secondId = undefined; });
  return {
    open(id: string) { firstId = id; secondId = undefined; search.value = ''; offset = 0; select.value = ''; host.hidden = false; options(); report(); title.focus(); host.scrollIntoView({ block: 'start', behavior: 'instant' }); },
    render(value: readonly Session[]) { sessions = value; if (!host.hidden) { options(); report(); } },
  };
}
