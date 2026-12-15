import { createVisualModelSelector } from './visual-model-selector';
import { visualModel, VISUAL_MODEL_EVENT } from '../services/visual-model';
import { equipmentLabel, equipmentSummary, usesEquipment, muscleGroups, equipmentOptions, type ExerciseSummary, type MuscleGroup, type Equipment } from '../types/exercise';
import { bodyOutline, muscleViews, bodyDetails, getBodyArtwork } from '../data/muscle-map';
import { buildBodyAnalytics, type BodySelection, type BodyPeriod } from '../assistant/body-analytics';
import { localDate } from '../state/training';
import { routineDateLabel } from '../types/routine';
import type { Session } from '../types/training';

export interface BodyActions {
  navigate(target: 'catalog' | 'assistant' | 'routines', group: MuscleGroup, equipment: Equipment | '', exerciseId?: string): void;
  detail(exercise: ExerciseSummary, opener: HTMLButtonElement): void;
  history(exerciseId?: string): void;
  progress(): void;
}
const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') => { const value = document.createElement(tag); value.textContent = text; value.className = className; return value; };
const number = (value: number, digits = 1) => value.toLocaleString('es-CR', value !== 0 && Math.abs(value) < .01 ? { maximumSignificantDigits: 6 } : { maximumFractionDigits: digits });

export function createBodyIntelligence(container: HTMLElement, catalogue: readonly ExerciseSummary[], actions: BodyActions) {
  container.className = 'body-intelligence'; container.setAttribute('aria-labelledby', 'body-title');
  container.innerHTML = `<header class="body-heading"><div><span class="eyebrow muted">FITFINDER BODY INTELLIGENCE</span><h2 id="body-title" tabindex="-1">Tu cuerpo. Tu movimiento.</h2><p>Explora tu anatomía y descubre cómo se distribuye el trabajo que registras.</p></div></header>
    <div class="body-modes" role="group" aria-label="Modo del mapa muscular"></div>
    <div class="body-time"><div class="body-periods" role="group" aria-label="Período de actividad muscular"></div>
    <form class="body-custom" hidden><label>Desde<input name="start" type="date" required /></label><label>Hasta<input name="end" type="date" required /></label><button class="secondary-button" type="submit">Aplicar intervalo</button></form></div>
    <p class="body-range" role="status"></p><p class="body-warning" id="body-warning" role="status"></p>
    <div class="body-layout"><figure class="body-figure"><div class="body-orientation" role="group" aria-label="Orientación de Body Intelligence"></div><div class="body-drawings"></div><figcaption>Atlas original por regiones. La selección tiene un contorno blanco.</figcaption><div class="body-legend"></div></figure>
    <div class="body-insight"><div class="body-region-list" role="group" aria-label="Grupos de Body Intelligence"></div><h3 class="body-region-title"></h3><p class="body-anatomy"></p><div class="body-stats"></div><p class="body-observation"></p>
      <label>Equipamiento para explorar<select class="body-equipment"></select></label><ul class="body-exercises"></ul><div class="body-links"></div></div></div>
    <details class="body-method"><summary>Cómo interpretamos el mapa</summary><p>Las series se asignan una sola vez al grupo principal de cada ejercicio, igual que en Progress. Los nombres anatómicos son descriptivos: el mapa no reparte series entre músculos secundarios. Una sesión puede aparecer en varias regiones; sus recuentos no se suman entre sí. Volumen = series × repeticiones × kg registrados; carga cero no estima el peso corporal. Menos registros no significa menos entrenamiento real. Los colores no miden fatiga, recuperación ni riesgo de lesión.</p></details>`;
  let sessions: readonly Session[] = []; let warning = '';
  let selection: BodySelection = { period: '30' };
  let mode: 'explore' | 'activity' | 'distribution' = 'explore';
  let group: MuscleGroup = 'Piernas'; let orientation: 'front' | 'back' = 'front';
  const body = container.querySelector('.body-drawings')!;
  const button = (text: string, action: () => void, className = 'secondary-button') => { const value = node('button', text, className); value.type = 'button'; value.addEventListener('click', action); return value; };
  const modeControls = (['Explorar', 'Actividad muscular', 'Distribución de entrenamiento'] as const).map((label, index) => {
    const value = button(label, () => { mode = (['explore', 'activity', 'distribution'] as const)[index]; render(); }, '');
    container.querySelector('.body-modes')!.append(value); return value;
  });
  const periodControls = (['7', '30', '90', 'all', 'custom'] as BodyPeriod[]).map((period, index) => {
    const value = button(['7 días', '30 días', '90 días', 'Todo', 'Personalizado'][index], () => { selection = period === 'custom' ? { period, start: from.value, end: until.value } : { period }; render(); }, ''); value.dataset.period = period;
    container.querySelector('.body-periods')!.append(value); return value;
  });
  const custom = container.querySelector<HTMLFormElement>('.body-custom')!;
  const from = custom.elements.namedItem('start') as HTMLInputElement; const until = custom.elements.namedItem('end') as HTMLInputElement;
  from.value = localDate(); until.value = localDate();
  custom.addEventListener('submit', event => { event.preventDefault(); selection = { period: 'custom', start: from.value, end: until.value }; render(); });
  const views = (['front', 'back'] as const).map(view => {
    const control = button(view === 'front' ? 'Vista frontal' : 'Vista posterior', () => { orientation = view; sync(); }, ''); control.dataset.orientation = view;
    container.querySelector('.body-orientation')!.append(control);
    const wrapper = node('div'); wrapper.dataset.view = view;
    wrapper.innerHTML = `<svg viewBox="0 0 240 470" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${view === 'front' ? 'Anatomía frontal' : 'Anatomía posterior'}"><path d="${bodyOutline}" class="muscle-map-body"/>${muscleViews[view].map(region => `<g role="button" tabindex="0" class="muscle-region" data-muscle="${region.group}" aria-label="${region.group}" aria-pressed="false"><path d="${region.path}"/>${region.mirrored ? `<path d="${region.path}" transform="translate(240 0) scale(-1 1)"/>` : ''}</g>`).join('')}<path d="${bodyDetails[view]}" class="muscle-map-details" aria-hidden="true"/></svg>`;
    wrapper.querySelectorAll<SVGGElement>('.muscle-region').forEach(region => {
      const activate = () => select(region.dataset.muscle as MuscleGroup, false);
      region.addEventListener('click', activate); region.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (!event.repeat) activate(); } });
    }); body.append(wrapper); return control;
  });
  container.querySelector('.body-layout')!.before(createVisualModelSelector('Body Intelligence'));
  function updateArtwork(): void {
    const artwork=getBodyArtwork(visualModel());
    container.querySelectorAll<SVGSVGElement>('.body-drawings svg').forEach((svg,index)=>{
      const view=index===0?'front':'back';
      svg.querySelector('.muscle-map-body')!.setAttribute('d',artwork.outline);
      svg.querySelector('.muscle-map-details')!.setAttribute('d',artwork.details[view]);
      svg.querySelectorAll('.muscle-region').forEach((region,i)=>region.querySelectorAll('path').forEach(path=>path.setAttribute('d',artwork.views[view][i].path)));
      svg.dataset.visualModel=visualModel();
    });
  }
  updateArtwork();window.addEventListener(VISUAL_MODEL_EVENT,updateArtwork);
  const groups = muscleGroups.map(value => {
    const control = button('', () => select(value), ''); control.append(node('span', value), node('strong')); control.dataset.group = value;
    container.querySelector('.body-region-list')!.append(control); return control;
  });
  const equipment = container.querySelector<HTMLSelectElement>('.body-equipment')!;
  equipment.append(new Option('Todo el equipamiento', ''), ...equipmentOptions.map(value => new Option(equipmentLabel(value), value)));
  equipment.addEventListener('change', render);
  const title = container.querySelector<HTMLElement>('.body-region-title')!;
  const observation = container.querySelector<HTMLElement>('.body-observation')!; observation.setAttribute('role', 'status');
  let data = buildBodyAnalytics(sessions, catalogue, selection, localDate());
  function select(value: MuscleGroup, adjustOrientation = true) {
    group = value;
    if (adjustOrientation && !muscleViews[orientation].some(region => region.group === value)) orientation = orientation === 'front' ? 'back' : 'front';
    render();
  }
  function sync() {
    container.dataset.mode = mode;
    modeControls.forEach((control, index) => control.setAttribute('aria-pressed', String((['explore', 'activity', 'distribution'] as const)[index] === mode)));
    periodControls.forEach(control => control.setAttribute('aria-pressed', String(control.dataset.period === selection.period)));
    container.querySelector<HTMLElement>('.body-time')!.hidden = mode === 'explore'; custom.hidden = selection.period !== 'custom';
    views.forEach(control => control.setAttribute('aria-pressed', String(control.dataset.orientation === orientation)));
    body.querySelectorAll<HTMLElement>('[data-view]').forEach(wrapper => { wrapper.hidden = wrapper.dataset.view !== orientation; });
    const max = Math.max(0, ...data.regions.map(region => region.sets));
    body.querySelectorAll<SVGGElement>('.muscle-region').forEach(region => {
      const value = data.regions.find(value => value.group === region.dataset.muscle)!;
      const intensity = mode === 'distribution' ? value.share : max ? value.sets / max : 0;
      region.dataset.level = String(mode === 'explore' ? 0 : Math.ceil(intensity * 4));
      region.setAttribute('aria-pressed', String(value.group === group));
      region.setAttribute('aria-label', mode === 'explore' ? value.group : `${value.group}: ${mode === 'activity' ? `${value.sets} series` : `${number(value.share * 100)} % de las series`}`);
    });
    groups.forEach(control => {
      const value = data.regions.find(region => region.group === control.dataset.group)!;
      control.setAttribute('aria-pressed', String(value.group === group));
      control.querySelector('strong')!.textContent = mode === 'explore' ? `${catalogue.filter(exercise => exercise.muscleGroup === value.group).length} ejercicios` : mode === 'activity' ? `${value.sets} series` : `${number(value.share * 100)} %`;
    });
    const legend = container.querySelector('.body-legend')!;
    legend.textContent = mode === 'explore' ? 'Selecciona una región o usa la lista de grupos.' : mode === 'activity' ? 'Escala relativa: sin series → grupo con más series. Consulta las cifras en la lista.' : 'Escala del porcentaje de series: 0 · hasta 25 · hasta 50 · hasta 75 · hasta 100 %.';
  }
  function render() {
    data = buildBodyAnalytics(sessions, catalogue, selection, localDate()); sync();
    from.max = until.max = localDate();
    for (const field of [from, until]) { field.setAttribute('aria-describedby', 'body-warning'); field.setAttribute('aria-invalid', String(selection.period === 'custom' && !!data.error)); }
    const status = container.querySelector<HTMLElement>('.body-range')!;
    status.textContent = mode === 'explore' ? 'Siete grupos para encontrar tu enfoque.' : `${routineDateLabel(data.range.start)} — ${routineDateLabel(data.range.end)} · ${data.summary.sessions} ${data.summary.sessions === 1 ? 'sesión registrada' : 'sesiones registradas'} · ${data.summary.sets} series`;
    container.querySelector('.body-warning')!.textContent = data.error || warning || (data.quality.excludedSessions || data.quality.excludedItems ? 'Se excluyeron registros no válidos del análisis.' : '');
    title.textContent = group;
    const available = catalogue.filter(exercise => exercise.muscleGroup === group);
    container.querySelector('.body-anatomy')!.textContent = `En el catálogo: ${[...new Set(available.flatMap(exercise => exercise.primaryMuscles))].join(', ')}. Clasificación principal: ${group}.`;
    const region = data.regions.find(value => value.group === group)!;
    const stats = container.querySelector<HTMLElement>('.body-stats')!; stats.hidden = mode === 'explore';
    stats.replaceChildren(...[[number(region.sets), 'Series registradas'], [number(region.sessions), 'Sesiones con este grupo'], [number(region.volumeKg), 'Volumen kg·rep']].map(([value, label]) => { const item = node('p'); item.append(node('strong', value), node('span', label)); return item; }));
    const ranked = [...data.regions].sort((a, b) => b.sets - a.sets);
    const missing = ranked.filter(value => !value.sets).map(value => value.group);
    const least = [...ranked].reverse()[0];
    observation.textContent = mode === 'explore' ? 'Abre un movimiento para conocer su técnica o llevarlo a tus grupos.' : !data.summary.sessions ? 'Aún no hay actividad registrada en este período. El mapa permanece neutro hasta que registres sesiones.' : `${region.sets ? `${number(region.share * 100)} % de las series registradas · ${region.activeDays} días con este grupo.` : 'Sin series registradas para este grupo en el período.'} Mayor registro: ${ranked.filter(value => value.sets === ranked[0].sets).map(value => value.group).join(', ')}. ${missing.length ? `Sin registros: ${missing.join(', ')}.` : `Menor registro: ${ranked.filter(value => value.sets === least.sets).map(value => value.group).join(', ')}.`} La ausencia de registros no indica ausencia real de entrenamiento.`;
    const list = container.querySelector('.body-exercises')!;
    const matches = available.filter(exercise => !equipment.value || usesEquipment(exercise, equipment.value)).sort((a, b) => (region.exercises.find(value => value.id === b.id)?.records ?? 0) - (region.exercises.find(value => value.id === a.id)?.records ?? 0));
    list.replaceChildren(...matches.map(exercise => {
      const item = node('li'); const record = region.exercises.find(value => value.id === exercise.id);
      item.append(node('strong', exercise.name), node('small', `${equipmentSummary(exercise)} · ${exercise.difficulty}${mode !== 'explore' ? ` · ${record?.records ?? 0} registros en el período` : ''}`));
      const links = node('div', '', 'body-links');
      const detail = button('Ver ejercicio', () => actions.detail(exercise, detail)); detail.dataset.bodyDetail = exercise.id; detail.setAttribute('aria-label', `Ver ejercicio: ${exercise.name}`);
      const organize = button('Llevar a mis grupos', () => actions.navigate('routines', group, equipment.value as Equipment | '', exercise.id)); organize.setAttribute('aria-label', `Organizar ${exercise.name} en mis grupos`);
      links.append(detail, organize);
      if (record) { const history = button('Ver historial', () => actions.history(exercise.id)); history.setAttribute('aria-label', `Ver historial de ${exercise.name}`); links.append(history); }
      item.append(links); return item;
    }));
    if (!matches.length) list.append(node('li', 'Sin ejercicios de este grupo para el equipamiento elegido. Prueba otra opción.', 'body-empty'));
    const links = container.querySelector('.body-insight > .body-links')!;
    links.replaceChildren(button('Ver en biblioteca ↗', () => actions.navigate('catalog', group, equipment.value as Equipment | '')), button('Buscar con el asistente ↗', () => actions.navigate('assistant', group, equipment.value as Equipment | '')), button('Ver Progress ↓', actions.progress));
  }
  render();
  return {
    render(values: readonly Session[], message = '') { sessions = values; warning = message; render(); },
    select(value: MuscleGroup, period?: BodyPeriod) { if (period) selection = { period }; mode = 'activity'; select(value); const heading = container.querySelector<HTMLElement>('#body-title')!; heading.scrollIntoView({ block: 'start' }); heading.focus({ preventScroll: true }); },
  };
}
