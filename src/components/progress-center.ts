import { loadModes, loadModeLabel, type LoadMode } from '../assistant/progress-analytics';
import type { MuscleGroup } from '../types/exercise';
import { buildProgressAnalytics, type ProgressAnalytics, type ProgressPeriod, type ExerciseProgress } from '../assistant/progress-analytics';
import { localDate } from '../state/training';
import { routineDateLabel } from '../types/routine';
import type { ExerciseSummary } from '../types/exercise';
import type { Session } from '../types/training';

const number = (value: number, digits = 0) => new Intl.NumberFormat('es', digits === 2 ? { maximumSignificantDigits: 15 } : value !== 0 && Math.abs(value) < .01 ? { maximumSignificantDigits: 6 } : { maximumFractionDigits: digits }).format(value);
const shortDate = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;
const dayNumber = (date: string) => new Date(`${date}T12:00:00Z`).getTime() / 86_400_000;
const shiftDate = (date: string, days: number) => { const value = new Date(`${date}T12:00:00Z`); value.setUTCDate(value.getUTCDate() + days); return value.toISOString().slice(0, 10); };
function element<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') {
  const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node;
}
function button(text: string, action: () => void, className = 'secondary-button') {
  const node = element('button', text, className); node.type = 'button'; node.addEventListener('click', action); return node;
}
function empty(text: string) { return element('p', text, 'ff-progress-empty'); }
function dataTable(title: string, headings: string[], rows: (string | number)[][]) {
  const details = element('details'); details.append(element('summary', 'Ver datos de ' + title));
  let built = false;
  details.addEventListener('toggle', () => {
    if (!details.open || built) return; built = true;
    const wrap = element('div', '', 'ff-progress-table-wrap'); wrap.tabIndex = 0; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', title);
    const table = element('table'); table.append(element('caption', title));
    const head = element('thead'); const header = element('tr');
    for (const heading of headings) { const cell = element('th', heading); cell.scope = 'col'; header.append(cell); }
    head.append(header); table.append(head);
    const body = element('tbody');
    for (const row of rows) { const tr = element('tr'); row.forEach((value, index) => { const cell = index ? element('td', String(value)) : element('th', String(value)); if (cell instanceof HTMLTableCellElement && !index) cell.scope = 'row'; tr.append(cell); }); body.append(tr); }
    table.append(body); wrap.append(table); details.append(wrap);
  });
  return details;
}
function svgNode(tag: string, attributes: Record<string, string>, text?: string) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  if (text) node.textContent = text; return node;
}

/** No chart dependencies, tracking, or extra persistent state. Rebuilt from current sessions. */
export function createProgressCenter(container: HTMLElement, catalogue: readonly ExerciseSummary[], onHistory: (exerciseId?: string) => void, onBody?: (group: MuscleGroup, period: ProgressPeriod) => void) {
  container.className = 'ff-progress'; container.id = 'fitfinder-progress'; container.setAttribute('aria-labelledby', 'ff-progress-title');
  container.innerHTML = `<header class="ff-progress-header"><div><span class="eyebrow">FITFINDER / PROGRESS</span><h2 id="ff-progress-title" tabindex="-1">Tu esfuerzo,<br /><em>en perspectiva.</em></h2><p>Tus sesiones cuentan una historia. Descubre la tuya.</p></div><div class="ff-progress-periods" role="group" aria-label="Período de progreso"></div></header><p class="ff-progress-range" role="status"></p><div class="ff-progress-content"></div>`;
  const periods = container.querySelector<HTMLElement>('.ff-progress-periods')!;
  const range = container.querySelector<HTMLElement>('.ff-progress-range')!;
  const content = container.querySelector<HTMLElement>('.ff-progress-content')!;
  let period: ProgressPeriod = '30';
  let sessions: readonly Session[] = [];
  let storageWarning = '';
  let selectedExercise = '';let loadMode:LoadMode='unspecified';
  let loadOffset = 0; let recordOffset = 0; let volumeOffset = 0; let heatmapOffset = 0;
  let selectedDay = '';
  let comparisonMetric: 'sessions' | 'sets' | 'volumeKg' = 'sessions';
  let data: ProgressAnalytics;
  const selectedPoints = new Map<string, string>();
  let narrowLayout = container.clientWidth < 600;
  new ResizeObserver(entries => { const width = entries[0].contentRect.width; if (width > 0 && (width < 600) !== narrowLayout) { narrowLayout = width < 600; const active = document.activeElement as HTMLElement | null; render(active?.dataset.progressFocus); } }).observe(container);
  for (const [value, label] of [['7', '7 días'], ['30', '30 días'], ['90', '90 días'], ['all', 'Todo']] as const) {
    const control = button(label, () => { period = value; loadOffset = recordOffset = volumeOffset = heatmapOffset = 0; selectedDay = ''; render(); }, 'ff-progress-period');
    control.dataset.period = value; control.setAttribute('aria-pressed', String(value === period)); periods.append(control);
  }
  function card(title: string, subtitle: string, wide = false) {
    const node = element('section', '', 'ff-progress-card'); if (wide) node.dataset.span = 'wide';
    node.append(element('h3', title)); if (subtitle) node.append(element('p', subtitle, 'ff-progress-note')); return node;
  }
  function pageControls(key: string, offset: number, length: number, size: number, setOffset: (offset: number) => void) {
    const controls = element('div', '', 'ff-progress-pagination');
    const older = button('Anteriores', () => { setOffset(offset + size); render(key + '-older'); });
    older.setAttribute('aria-label', `${key}: datos anteriores`); older.dataset.progressFocus = key + '-older'; older.disabled = offset + size >= length;
    const newer = button('Más recientes', () => { setOffset(Math.max(0, offset - size)); render(key + '-newer'); });
    newer.setAttribute('aria-label', `${key}: datos más recientes`); newer.dataset.progressFocus = key + '-newer'; newer.disabled = offset === 0;
    controls.append(older, newer); controls.hidden = length <= size; return controls;
  }
  function chartLine(target: HTMLElement, title: string, points: { date: string; value: number; context?: string }[], unit: string, step = false) {
    if (!points.length) { target.append(empty('Todavía no hay registros para este gráfico en el período elegido.')); return; }
    const figure = element('div', '', 'ff-progress-chart');
    const chartWidth = narrowLayout ? 300 : 640; const left = 50; const right = chartWidth - 24;
    const svg = svgNode('svg', { viewBox: `0 0 ${chartWidth} 220`, 'aria-hidden': 'true', focusable: 'false' });
    const max = (Math.max(0, ...points.map(point => point.value)) || 1);
    const first = dayNumber(points[0].date); const span = Math.max(1, dayNumber(points[points.length - 1].date) - first);
    const coords = points.map(point => ({ x: points.length === 1 ? chartWidth / 2 : left + (dayNumber(point.date) - first) / span * (right - left), y: 175 - point.value / max * 145 }));
    for (const fraction of [0, .5, 1]) {
      const y = 175 - fraction * 145;
      svg.append(svgNode('line', { x1: String(left), x2: String(right), y1: String(y), y2: String(y), stroke: 'var(--color-line)' }));
      svg.append(svgNode('text', { x: String(left - 10), y: String(y + 4), 'text-anchor': 'end', class: 'ff-progress-axis', style: `font-size:${narrowLayout ? 14 : 11}px` }, number(max * fraction, 1)));
    }
    const axisDate = (date: string) => points[0].date.slice(0, 4) === points[points.length - 1].date.slice(0, 4) ? shortDate(date) : `${shortDate(date)}/${date.slice(0, 4)}`;
    svg.append(svgNode('text', { x: String(points.length === 1 ? chartWidth / 2 : left), y: '205', 'text-anchor': points.length === 1 ? 'middle' : 'start', class: 'ff-progress-axis', style: `font-size:${narrowLayout ? 14 : 11}px` }, axisDate(points[0].date)));
    if (points.length > 1) svg.append(svgNode('text', { x: String(right), y: '205', 'text-anchor': 'end', class: 'ff-progress-axis', style: `font-size:${narrowLayout ? 14 : 11}px` }, axisDate(points[points.length - 1].date)));
    let path = '';
    coords.forEach((point, index) => { path += index ? (step ? ` H${point.x} V${point.y}` : ` L${point.x},${point.y}`) : `M${point.x},${point.y}`; });
    if (points.length > 1) svg.append(svgNode('path', { d: path, class: 'ff-progress-line' }));
    const dots = coords.map(point => svgNode('circle', { cx: String(point.x), cy: String(point.y), r: '3', fill: 'var(--color-accent)' })); svg.append(...dots);
    const label = element('label', 'Explorar ' + title);
    const slider = element('input'); slider.type = 'range'; slider.min = '0'; slider.max = String(points.length - 1); slider.step = '1'; slider.value = String(points.length - 1); slider.disabled = points.length === 1;
    slider.dataset.progressFocus = 'chart-' + title;
    label.append(slider);
    const detail = element('p', '', 'ff-progress-detail'); detail.setAttribute('role', 'status');
    function select(index: number) {
      const point = points[index]; slider.value = String(index);
      selectedPoints.set(title, point.date);
      const text = `${routineDateLabel(point.date)} · ${number(point.value, 2)} ${unit}${point.context ? ` · ${point.context}` : ''}`;
      slider.setAttribute('aria-valuetext', text); detail.textContent = text;
      dots.forEach((dot, position) => { dot.setAttribute('r', position === index ? '6' : '3'); dot.setAttribute('stroke', position === index ? 'var(--color-text)' : 'none'); dot.setAttribute('stroke-width', '2'); });
    }
    slider.addEventListener('input', () => select(Number(slider.value)));
    svg.addEventListener('click', event => {
      const mouse = event as MouseEvent; const rect = svg.getBoundingClientRect(); const x = (mouse.clientX - rect.left) / rect.width * chartWidth;
      const index = coords.reduce((best, point, index) => Math.abs(point.x - x) < Math.abs(coords[best].x - x) ? index : best, 0); select(index);
    });
    const previousPoint = points.findIndex(point => point.date === selectedPoints.get(title));
    select(previousPoint >= 0 ? previousPoint : points.length - 1); figure.append(svg); target.append(figure, label, detail);
    target.append(dataTable(title, ['Fecha', unit, 'Detalle'], points.map(point => [routineDateLabel(point.date), number(point.value, 2), point.context ?? 'Registro diario'])));
  }
  function render(focusKey?: string) {
    data = buildProgressAnalytics(sessions, catalogue, period, localDate(),loadMode);
    const exerciseOptions = data.exercises.slice().sort((a, b) => a.name.localeCompare(b.name, 'es'));
    if (!exerciseOptions.some(exercise => exercise.id === selectedExercise)) selectedExercise = data.exercises.slice().sort((a, b) => b.records - a.records || b.volumeKg - a.volumeKg)[0]?.id ?? '';
    const exercise = exerciseOptions.find(exercise => exercise.id === selectedExercise);
    for (const control of periods.querySelectorAll<HTMLButtonElement>('button')) control.setAttribute('aria-pressed', String(control.dataset.period === period));
    range.textContent = `${routineDateLabel(data.range.start)} — ${routineDateLabel(data.range.end)} · Solo entrenamientos registrados.`;
    content.replaceChildren();
    if (storageWarning) { const warning = element('p', storageWarning, 'save-warning'); warning.setAttribute('role', 'status'); content.append(warning); }
    const hero = element('div', '', 'ff-progress-hero');
    const heroCopy = element('div'); heroCopy.append(element('span', data.summary.sessions ? 'CADA SESIÓN DEJA HUELLA' : 'TU HISTORIA EMPIEZA CONTIGO', 'eyebrow'));
    const headline = element('p', '', 'ff-progress-hero-number'); headline.append(element('strong', number(data.summary.sessions)), document.createTextNode(data.summary.sessions === 1 ? ' entrenamiento registrado' : ' entrenamientos registrados'));
    heroCopy.append(headline, element('p', data.summary.sessions ? `${number(data.summary.activeDays)} días de actividad · ${number(data.summary.minutes)} minutos que hiciste tuyos.` : 'Registra lo que completes y vuelve para descubrir tu evolución. No añadimos datos de ejemplo.'));
    hero.append(heroCopy);
    const actions = element('div', '', 'ff-progress-actions');
    actions.append(button('Ver historial y corregir ↗', () => onHistory(selectedExercise)), Object.assign(element('a', 'Preparar mi próxima sesión ↗', 'secondary-button'), { href: '#routines' })); hero.append(actions); content.append(hero);
    const stats = element('div', '', 'ff-progress-stats');
    for (const [key, label, value, unit] of [['sessions', 'Entrenamientos', data.summary.sessions, 'sesiones'], ['activeDays', 'Días activos', data.summary.activeDays, 'días'], ['sets', 'Series realizadas', data.summary.sets, 'series'], ['volumeKg', 'Volumen con carga', data.summary.volumeKg, 'kg·rep']] as const) {
      const tile = element('div', '', 'ff-progress-stat'); tile.dataset.metric = key;
      tile.append(element('span', label), element('strong', number(value, key === 'volumeKg' ? 2 : 0)), element('small', unit));
      const comparison = data.comparison?.[key];
      tile.append(element('p', comparison ? `${comparison.delta > 0 ? '+' : ''}${number(comparison.delta, 2)} frente al período anterior` : 'En todo tu historial'));
      stats.append(tile);
    }
    content.append(stats);
    const modeField=element('label','Modalidad de carga y récords','ff-progress-load-mode');const modeSelect=element('select');modeSelect.setAttribute('aria-label','Modalidad de carga y récords');modeSelect.dataset.progressFocus='load-mode';modeSelect.append(...loadModes.map(mode=>new Option(loadModeLabel(mode),mode)));modeSelect.value=loadMode;
    modeSelect.addEventListener('change',()=>{loadMode=modeSelect.value as LoadMode;loadOffset=recordOffset=0;selectedPoints.clear();render('load-mode');});modeField.append(modeSelect);content.append(modeField,element('p',`Cargas y récords: ${loadModeLabel(loadMode)}. Los totales de actividad incluyen todas las modalidades. No convertimos registros anteriores ni duplicamos la carga en kg.`,'ff-progress-mode-note'));

    const methodology = element('details', '', 'ff-progress-methodology'); methodology.append(element('summary', 'Cómo leemos tus datos'));
    methodology.append(element('p', 'Repeticiones acumuladas = suma de las repeticiones realizadas. Volumen con carga = suma de repeticiones × kg de cada serie completada; 0 kg no estima el peso corporal. La distribución usa solo el grupo principal del catálogo. Las mejores cargas no son una estimación de fuerza ni de 1RM. La agenda no se cuenta como actividad completada.'));
    methodology.append(element('p', `${number(data.summary.loadedSets)} series con carga positiva · ${number(data.summary.zeroLoadSets)} series con 0 kg · ${number(data.summary.reps)} repeticiones acumuladas · ${number(data.summary.holdSeconds)} s de isometría. Los segundos registrados no generan repeticiones, volumen ni récords de carga. Los registros anteriores no se convierten. El conteo por cada lado suma ambos lados; izquierdo/derecho suma solo ese lado. La gráfica y los récords de carga se separan por la modalidad seleccionada. Cada modalidad tiene su propia base histórica; no equivale a fuerza estimada ni a una comparación entre lados.`));
    if (data.quality.excludedSessions || data.quality.excludedItems) methodology.append(element('p', `Datos omitidos de todo el historial recibido, incluso fuera del filtro: ${data.quality.excludedSessions} sesiones y ${data.quality.excludedItems} ejercicios inválidos o desconocidos. No se modificaron los datos guardados.`));
    content.append(methodology);
    const grid = element('div', '', 'ff-progress-grid'); content.append(grid);
    if (!data.summary.sessions) {
      const state = card('Un nuevo punto de partida', 'No hay entrenamientos registrados en este período. Prueba otro filtro o registra tu próxima sesión.', true);
      grid.append(state);
      if (data.previous?.summary.sessions) renderComparison(grid);
      if(focusKey==='load-mode')modeSelect.focus({preventScroll:true}); return;
    }
    renderLoad(grid, exercise, exerciseOptions);
    renderVolume(grid);
    renderComparison(grid);
    renderMuscles(grid);
    renderActivity(grid);
    renderRecords(grid, exercise);
    renderRanking(grid);
    if (focusKey) {
      const target = [...content.querySelectorAll<HTMLElement>('[data-progress-focus]')].find(control => control.dataset.progressFocus === focusKey);
      if (target instanceof HTMLButtonElement && target.disabled) {
        const heading = target.closest('section')?.querySelector('h3');
        if (heading) { heading.tabIndex = -1; heading.focus(); }
      }
      else target?.focus({ preventScroll: true });
    }
  }
  function renderLoad(grid: HTMLElement, exercise: ExerciseProgress | undefined, options: ExerciseProgress[]) {
    const node = card('Tu carga, en el tiempo', 'Máxima carga efectiva registrada por día. En sesiones con desglose se excluyen calentamientos. Cada punto conserva su fecha real.', true);
    const label = element('label', 'Ejercicio de progreso'); const select = element('select');
    select.dataset.progressFocus = 'exercise'; select.disabled = !options.length;
    select.append(...(options.length ? options.map(exercise => new Option(exercise.name, exercise.id)) : [new Option('Sin registros en este período', '')])); select.value = selectedExercise;
    select.addEventListener('change', () => { selectedExercise = select.value; loadOffset = recordOffset = 0; render('exercise'); }); label.append(select); node.append(label);
    node.append(element('p',loadModeLabel(loadMode),'ff-progress-note'));
    const all = exercise?.loadSeries ?? []; loadOffset = Math.min(loadOffset, Math.max(0, Math.ceil(all.length / 20) - 1) * 20);
    const end = all.length - loadOffset; const points = all.slice(Math.max(0, end - 20), end);
    node.append(element('p', exercise ? `${exercise.name} · ${exercise.records} registros totales del ejercicio en el período${all.length > 20 ? ' · Ventana de hasta 20 fechas, consulta las anteriores.' : ''}` : 'Elige un período con sesiones realizadas.', 'ff-progress-note'));
    chartLine(node, 'carga por ejercicio', points.map(point => ({ date: point.date, value: point.maxLoadKg, context: `${point.records} ${point.records === 1 ? 'registro compatible' : 'registros compatibles'} ese día` })), 'kg');
    node.append(pageControls('Carga', loadOffset, all.length, 20, value => { loadOffset = value; })); grid.append(node);
  }
  function renderVolume(grid: HTMLElement) {
    const node = card('El trabajo se acumula', 'Volumen con carga por semana · kg·rep. Las semanas de los extremos pueden ser parciales.', true);
    const startWeek = (date: string) => shiftDate(date, -(new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7);
    const firstWeek = startWeek(data.range.start); const lastWeek = startWeek(data.range.end);
    const length = Math.floor((dayNumber(lastWeek) - dayNumber(firstWeek)) / 7) + 1;
    volumeOffset = Math.min(volumeOffset, Math.max(0, Math.ceil(length / 12) - 1) * 12);
    const end = shiftDate(lastWeek, -volumeOffset * 7);
    const count = Math.min(12, length - volumeOffset);
    const weeks = Array.from({ length: count }, (_, index) => {
      const date = shiftDate(end, -(count - 1 - index) * 7); const value = data.weekly.find(week => week.date === date);
      return { date, value: value?.volumeKg ?? 0, sessions: value?.sessions ?? 0 };
    });
    const max = (Math.max(0, ...weeks.map(week => week.value)) || 1); const bars = element('div', '', 'ff-progress-bars');
    const detail = element('p', '', 'ff-progress-detail'); detail.setAttribute('role', 'status');
    for (const week of weeks) {
      const control = button('', () => { for (const button of bars.querySelectorAll('button')) button.setAttribute('aria-pressed', 'false'); control.setAttribute('aria-pressed', 'true'); detail.textContent = `Semana del ${routineDateLabel(week.date)} · ${number(week.value, 2)} kg·rep · ${week.sessions} ${week.sessions === 1 ? 'entrenamiento' : 'entrenamientos'} dentro del período.`; }, 'ff-progress-bar');
      control.setAttribute('aria-label', `Semana del ${routineDateLabel(week.date)}: ${number(week.value, 2)} kg·rep`); control.setAttribute('aria-pressed', 'false');
      const bar = element('span'); bar.dataset.bar = ''; if (!week.value) bar.style.minHeight = '0'; bar.style.setProperty('--bar-size', `${week.value / max * 160}px`); control.style.setProperty('--bar-size', `${week.value / max * 160}px`);
      control.append(element('strong', number(week.value, 2)), bar, element('span', shortDate(week.date))); bars.append(control);
    }
    if (!data.summary.sessions) node.append(empty('Cuando registres sesiones, verás aquí tu volumen semanal.'));
    else node.append(bars);
    detail.textContent = weeks.length ? `${shortDate(weeks[0].date)} a ${shortDate(weeks[weeks.length - 1].date)} · Toca una semana para ver sus datos.` : '';
    node.append(detail, dataTable('volumen semanal visible', ['Semana del', 'Volumen (kg·rep)', 'Entrenamientos'], weeks.map(week => [routineDateLabel(week.date), number(week.value, 2), week.sessions])), pageControls('Volumen', volumeOffset, length, 12, value => { volumeOffset = value; })); grid.append(node);
  }
  function renderComparison(grid: HTMLElement) {
    const node = card('Tu ritmo, frente a ti', 'Períodos consecutivos de igual duración. La comparación no mide calidad del entrenamiento.');
    if (!data.previous) { node.append(empty('Elige 7, 30 o 90 días para comparar con el período anterior.')); grid.append(node); return; }
    const label = element('label', 'Métrica de comparación'); const select = element('select'); select.dataset.progressFocus = 'comparison';
    for (const [value, title] of [['sessions', 'Entrenamientos'], ['sets', 'Series realizadas'], ['volumeKg', 'Volumen con carga (kg·rep)']]) select.append(new Option(title, value));
    select.value = comparisonMetric; select.addEventListener('change', () => { comparisonMetric = select.value as typeof comparisonMetric; render('comparison'); }); label.append(select); node.append(label);
    const metric = data.comparison![comparisonMetric]; const max = (Math.max(0, metric.current, metric.previous) || 1);
    const bars = element('div', '', 'ff-progress-bars ff-progress-comparison');
    for (const [label, value] of [['Anterior', metric.previous], ['Actual', metric.current]] as const) {
      const column = element('div', '', 'ff-progress-bar'); column.dataset.series = label === 'Anterior' ? 'previous' : 'current'; column.style.setProperty('--bar-size', `${value / max * 160}px`);
      const fill = element('span'); fill.dataset.bar = ''; if (!value) fill.style.minHeight = '0'; fill.style.setProperty('--bar-size', `${value / max * 160}px`);
      column.append(element('strong', number(value, 2)), fill, element('span', label)); bars.append(column);
    }
    node.append(bars, element('p', `${metric.delta > 0 ? '+' : ''}${number(metric.delta, 2)} ${comparisonMetric === 'volumeKg' ? 'kg·rep' : comparisonMetric === 'sets' ? 'series' : 'entrenamientos'}${metric.percent === null ? ' · Sin base anterior para calcular porcentaje.' : ` · ${metric.percent > 0 ? '+' : ''}${number(metric.percent, 1)} %`}`, 'ff-progress-detail'));
    node.append(element('p', `Anterior: ${routineDateLabel(data.previous.start)} a ${routineDateLabel(data.previous.end)}. Actual: ${routineDateLabel(data.range.start)} a ${routineDateLabel(data.range.end)}.`, 'ff-progress-note'));
    node.append(dataTable('comparación de períodos', ['Período', 'Entrenamientos', 'Días activos', 'Series', 'Repeticiones', 'Volumen (kg·rep)', 'Isometría (s)'], [['Anterior', data.previous.summary.sessions, data.previous.summary.activeDays, data.previous.summary.sets, data.previous.summary.reps, number(data.previous.summary.volumeKg, 2),data.previous.summary.holdSeconds], ['Actual', data.summary.sessions, data.summary.activeDays, data.summary.sets, data.summary.reps, number(data.summary.volumeKg, 2),data.summary.holdSeconds]])); grid.append(node);
  }
  function renderMuscles(grid: HTMLElement) {
    const node = card('Dónde pones tu energía', 'Distribución de series por grupo principal. No representa activación ni recuperación muscular.');
    let selectedBodyGroup: MuscleGroup = 'Piernas';
    const list = element('div', '', 'ff-progress-muscles'); const detail = element('p', 'Selecciona un grupo para leer su reparto.', 'ff-progress-detail'); detail.setAttribute('role', 'status');
    for (const muscle of data.muscles) {
      const control = button('', () => { selectedBodyGroup = muscle.group; for (const button of list.querySelectorAll('button')) button.setAttribute('aria-pressed', 'false'); control.setAttribute('aria-pressed', 'true'); detail.textContent = `${muscle.group}: ${muscle.sets} series · ${number(muscle.share * 100, 1)} % de las series registradas.`; }, 'ff-progress-muscle');
      control.setAttribute('aria-pressed', 'false'); control.setAttribute('aria-label', `${muscle.group}: ${muscle.sets} series`);
      control.append(element('span', muscle.group), element('strong', `${muscle.sets} · ${number(muscle.share * 100, 0)} %`));
      const fill = element('span'); fill.dataset.muscleFill = ''; fill.style.setProperty('--bar-size', `${muscle.share * 100}%`); control.append(fill); list.append(control);
    }
    node.append(list, detail, dataTable('distribución muscular', ['Grupo principal', 'Series', 'Porcentaje'], data.muscles.map(muscle => [muscle.group, muscle.sets, number(muscle.share * 100, 2) + ' %']))); grid.append(node);
    if (onBody) node.append(button('Ver mapa muscular ↗', () => onBody(selectedBodyGroup, data.period)));
  }
  function renderActivity(grid: HTMLElement) {
    const node = card('La constancia deja huella', 'Cada casilla representa sesiones guardadas, no toda tu actividad física.', true);
    const summary = element('p', `${data.streak.currentDays} ${data.streak.currentDays === 1 ? "día" : "días"} de racha actual · ${data.streak.longestDays} ${data.streak.longestDays === 1 ? "día" : "días"} de mayor racha en este período. La racha actual puede terminar hoy o ayer.`, 'ff-progress-detail'); node.append(summary);
    const monthly = data.monthly.slice(-6);
    node.append(element('p', `Frecuencia: ${number(data.summary.sessions / Math.max(1, data.range.days) * 7, 1)} sesiones por 7 días del período · ${number(data.summary.reps)} repeticiones acumuladas · ${number(data.summary.holdSeconds)} s de isometría. Los segundos registrados no generan repeticiones, volumen ni récords de carga. Los registros anteriores no se convierten. El conteo por cada lado suma ambos lados; izquierdo/derecho suma solo ese lado. La gráfica y los récords de carga se separan por la modalidad seleccionada. Cada modalidad tiene su propia base histórica; no equivale a fuerza estimada ni a una comparación entre lados.`, 'ff-progress-note'));
    if (monthly.length) node.append(dataTable('frecuencia mensual', ['Mes', 'Entrenamientos', 'Días activos'], data.monthly.map(month => [month.month, month.sessions, month.activeDays])));
    const totalDays = data.range.days; heatmapOffset = Math.min(heatmapOffset, Math.max(0, Math.ceil(totalDays / 84) - 1) * 84);
    const windowEnd = shiftDate(data.range.end, -heatmapOffset);
    const visibleDays = Math.min(84, totalDays - heatmapOffset);
    const activity = new Map(data.activity.map(day => [day.date, day]));
    const days = Array.from({ length: visibleDays }, (_, index) => { const date = shiftDate(windowEnd, index + 1 - visibleDays); return activity.get(date) ?? { date, sessions: 0, sets: 0, volumeKg: 0 }; });
    node.append(element('p', 'Ventana de hasta 84 días. Usa los controles o una fecha para recorrer todo el período seleccionado.', 'ff-progress-note'));
    if (!days.length) { node.append(empty('No hay fechas para mostrar.')); grid.append(node); return; }
    if (!days.some(day => day.date === selectedDay)) selectedDay = days[days.length - 1].date;
    node.append(element('p', `${routineDateLabel(days[0].date)} a ${routineDateLabel(days[days.length - 1].date)} · Filas: lunes a domingo.`, 'ff-progress-note'));
    const heatmap = element('div', '', 'ff-progress-heatmap'); heatmap.setAttribute('role', 'group'); heatmap.setAttribute('aria-label', 'Calendario de actividad');
    const pad = (new Date(`${days[0].date}T12:00:00Z`).getUTCDay() + 6) % 7;
    for (let index = 0; index < pad; index++) { const blank = element('span'); blank.setAttribute('aria-hidden', 'true'); heatmap.append(blank); }
    const dayDetail = element('p', '', 'ff-progress-detail'); dayDetail.setAttribute('role', 'status'); dayDetail.id = 'ff-progress-day-detail';
    const label = element('label', 'Consultar día de actividad'); const date = element('input'); date.type = 'date'; date.min = data.range.start; date.max = data.range.end; date.value = selectedDay; date.dataset.progressFocus = 'calendar-date'; date.setAttribute('aria-describedby', dayDetail.id); label.append(date);
    const controls: HTMLButtonElement[] = [];
    function select(index: number, focus = false) {
      const day = days[index]; selectedDay = day.date; date.value = day.date;
      controls.forEach((control, position) => { control.tabIndex = position === index ? 0 : -1; control.setAttribute('aria-pressed', String(position === index)); });
      dayDetail.textContent = `${routineDateLabel(day.date)} · ${day.sessions} ${day.sessions === 1 ? 'entrenamiento' : 'entrenamientos'} · ${day.sets} ${day.sets === 1 ? 'serie' : 'series'} · ${number(day.volumeKg, 2)} kg·rep.`;
      if (focus) controls[index].focus();
    }
    for (const [index, day] of days.entries()) {
      const control = button('', () => select(index), 'ff-progress-day'); control.dataset.level = String(Math.min(4, day.sessions));
      control.setAttribute('aria-label', `${routineDateLabel(day.date)}: ${day.sessions} ${day.sessions === 1 ? 'entrenamiento' : 'entrenamientos'}`); control.title = `${day.date} · ${day.sessions} sesiones`;
      control.append(element('span', String(day.sessions), 'sr-only'));
      control.addEventListener('keydown', event => {
        const delta = event.key === 'ArrowRight' ? 7 : event.key === 'ArrowLeft' ? -7 : event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
        if (delta || event.key === 'Home' || event.key === 'End') { event.preventDefault(); select(event.key === 'Home' ? 0 : event.key === 'End' ? days.length - 1 : Math.max(0, Math.min(days.length - 1, index + delta)), true); }
      });
      controls.push(control); heatmap.append(control);
    }
    select(days.findIndex(day => day.date === selectedDay));
    date.addEventListener('change', () => {
      if (!date.value || !date.validity.valid || date.value < data.range.start || date.value > data.range.end) { date.setAttribute('aria-invalid', 'true'); dayDetail.textContent = 'Elige una fecha dentro del período seleccionado.'; return; }
      const index = days.findIndex(day => day.date === date.value);
      if (index >= 0) { date.removeAttribute('aria-invalid'); select(index); }
      else { selectedDay = date.value; heatmapOffset = Math.floor((dayNumber(data.range.end) - dayNumber(selectedDay)) / 84) * 84; render('calendar-date'); }
    });
    const calendarScroll = element('div', '', 'ff-progress-table-wrap'); calendarScroll.tabIndex = 0; calendarScroll.setAttribute('role', 'region'); calendarScroll.setAttribute('aria-label', 'Calendario de actividad desplazable'); calendarScroll.append(heatmap);
    const legend = element('div', '', 'ff-progress-legend');
    for (const level of [0, 1, 2, 3, 4]) { const item = element('span'); const swatch = element('i', '', 'ff-progress-swatch'); swatch.dataset.level = String(level); swatch.setAttribute('aria-hidden', 'true'); item.append(swatch, document.createTextNode(level === 0 ? 'Sin registro' : level === 4 ? '4 o más' : String(level))); legend.append(item); }
    node.append(calendarScroll, legend, element('p', 'Sesiones por día. Usa las flechas del teclado para explorar o el selector de fecha.', 'ff-progress-note'), label, dayDetail, pageControls('Calendario', heatmapOffset, totalDays, 84, value => { heatmapOffset = value; })); grid.append(node);
  }
  function renderRecords(grid: HTMLElement, exercise: ExerciseProgress | undefined) {
    const node = card('Marcas que cuentan', 'Nuevas máximas cargas positivas registradas para el ejercicio elegido. No son una estimación de fuerza.', true);
    if (exercise?.personalRecordBaselineKg) node.append(element('p', `Máxima carga anterior al período: ${number(exercise.personalRecordBaselineKg, 2)} kg.`, 'ff-progress-note'));
    node.append(element('p',loadModeLabel(loadMode),'ff-progress-note'));
    const all = exercise?.personalRecords ?? []; recordOffset = Math.min(recordOffset, Math.max(0, Math.ceil(all.length / 20) - 1) * 20);
    const end = all.length - recordOffset; const visible = all.slice(Math.max(0, end - 20), end);
    if (all.length > 20) node.append(element('p', 'Ventana de hasta 20 marcas. Consulta las anteriores con los controles.', 'ff-progress-note'));
    chartLine(node, 'marcas personales de carga', visible.map(record => ({ date: record.date, value: record.loadKg, context: `${record.sets} series × ${record.reps} repeticiones${loadMode==='each'?' por cada lado':loadMode==='left'?' izquierdas':loadMode==='right'?' derechas':''}` })), 'kg', true);
    node.append(pageControls('Marcas', recordOffset, all.length, 20, value => { recordOffset = value; }));
    const records = element('ul', '', 'ff-progress-records');
    for (const record of data.personalRecords.slice().reverse().slice(0, 6)) {
      const item = element('li'); item.append(element('strong', `${record.exerciseName} · ${number(record.loadKg, 2)} kg`), element('span', `${routineDateLabel(record.date)} · ${record.sets} × ${record.reps} · ${loadModeLabel(loadMode)}`)); records.append(item);
    }
    if (records.childElementCount) { node.append(element('h4', 'Últimas seis marcas · Todos los ejercicios'), records); } grid.append(node);
  }
  function renderRanking(grid: HTMLElement) {
    const node = card('Los que más van contigo', 'Ejercicios por apariciones en sesiones realizadas. Una aparición no equivale a una serie.');
    const list = element('ol', '', 'ff-progress-ranking');
    for (const exercise of data.exercises.slice().sort((a, b) => b.records - a.records || b.sets - a.sets || a.name.localeCompare(b.name, 'es')).slice(0, 5)) {
      const item = element('li'); const control = button('', () => { selectedExercise = exercise.id; loadOffset = recordOffset = 0; render('exercise'); const target = content.querySelector<HTMLElement>('[data-progress-focus="exercise"]'); target?.closest('section')?.scrollIntoView({ block: 'start', behavior: 'auto' }); }, 'ff-progress-ranking-entry');
      control.append(element('strong', exercise.name), element('span', `${exercise.records} registros · ${exercise.sets} series`)); item.append(control); list.append(item);
    }
    node.append(list.childElementCount ? list : empty('Tus ejercicios más registrados aparecerán aquí.')); grid.append(node);
  }
  return { render(value: readonly Session[], warning = ''): void { sessions = value; storageWarning = warning; render(); } };
}
