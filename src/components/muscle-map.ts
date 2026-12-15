import { createVisualModelSelector } from './visual-model-selector';
import { visualModel, VISUAL_MODEL_EVENT } from '../services/visual-model';
import { muscleGroups, type ExerciseSummary, type MuscleGroup } from '../types/exercise';
import { bodyOutline, muscleViews, bodyDetails, getBodyArtwork } from '../data/muscle-map';

export function createMuscleMap(exercises: readonly ExerciseSummary[], onToggle: (group: MuscleGroup) => void) {
  const panel = document.createElement('details');
  panel.className = 'muscle-map';
  panel.innerHTML = `<summary><span>Explora desde el mapa muscular</span><span class="muscle-map-summary-note">Frente y espalda</span></summary>
    <div class="muscle-map-layout">
      <div class="muscle-map-figure">
        <div class="muscle-map-switch" role="group" aria-label="Orientación del mapa">
          <button type="button" data-orientation="front" aria-pressed="true" aria-controls="muscle-map-front">Vista frontal</button>
          <button type="button" data-orientation="back" aria-pressed="false" aria-controls="muscle-map-back">Vista posterior</button>
        </div>
        <div class="muscle-map-drawings"></div>
      </div>
      <div class="muscle-map-controls"><span class="eyebrow muted">ELIGE TU ENFOQUE</span><h3>Un cuerpo.<br>Muchas formas de moverte.</h3>
        <p id="muscle-map-help">Pulsa una región o elige sus grupos en la lista. Puedes combinar varios. En el mapa, usa Tab para recorrer las regiones y Enter o Espacio para seleccionarlas.</p>
        <fieldset><legend>Grupos musculares del catálogo</legend></fieldset>
        <p class="muscle-map-status" role="status" aria-live="polite" aria-atomic="true">Todos los grupos disponibles.</p>
        <p class="muscle-map-caption">Mapa esquemático por grupos. Las formas indican su ubicación general.</p>
      </div>
    </div>`;
  const drawings = panel.querySelector('.muscle-map-drawings')!;
  for (const view of ['front', 'back'] as const) {
    const wrapper = document.createElement('div');
    wrapper.id = 'muscle-map-' + view;
    wrapper.hidden = view !== 'front';
    wrapper.innerHTML = `<svg viewBox="0 0 240 470" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${view === 'front' ? 'Mapa frontal del cuerpo' : 'Mapa posterior del cuerpo'}" class="muscle-map-svg" aria-describedby="muscle-map-help">

      <path d="${bodyOutline}" class="muscle-map-body" />
      ${muscleViews[view].map(region => `<g role="button" tabindex="0" class="muscle-region" data-muscle="${region.group}" aria-label="${region.group}" aria-pressed="false">
        <path d="${region.path}" />${region.mirrored ? `<path d="${region.path}" transform="translate(240 0) scale(-1 1)" />` : ''}
      </g>`).join('')}
      <path d="${bodyDetails[view]}" class="muscle-map-details" aria-hidden="true" />
    </svg>`;
    drawings.append(wrapper);
  }
  panel.querySelector('.muscle-map-layout')!.before(createVisualModelSelector('Mapa de biblioteca'));
  function updateArtwork(): void {
    const artwork=getBodyArtwork(visualModel());
    panel.querySelectorAll<SVGSVGElement>('.muscle-map-drawings svg').forEach((svg,index)=>{
      const view=index===0?'front':'back';
      svg.querySelector('.muscle-map-body')!.setAttribute('d',artwork.outline);
      svg.querySelector('.muscle-map-details')!.setAttribute('d',artwork.details[view]);
      svg.querySelectorAll('.muscle-region').forEach((region,i)=>region.querySelectorAll('path').forEach(path=>path.setAttribute('d',artwork.views[view][i].path)));
      svg.dataset.visualModel=visualModel();
    });
  }
  updateArtwork();window.addEventListener(VISUAL_MODEL_EVENT,updateArtwork);
  const fieldset = panel.querySelector('fieldset')!;
  const checks = muscleGroups.map(group => {
    const label = document.createElement('label');
    label.className = 'muscle-map-choice';
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.value = group;
    check.setAttribute('aria-controls', 'exercise-grid');
    const text = document.createElement('span');
    text.textContent = group;
    const count = document.createElement('small');
    count.textContent = String(exercises.filter(exercise => exercise.muscleGroup === group).length) + ' en catálogo';
    label.append(check, text, count);
    check.addEventListener('change', () => onToggle(group));
    fieldset.append(label);
    return check;
  });
  const regions = panel.querySelectorAll<SVGGElement>('.muscle-region');
  regions.forEach(region => {
    const toggle = () => onToggle(region.dataset.muscle as MuscleGroup);
    region.addEventListener('click', toggle);
    region.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      if (!event.repeat) toggle();
    });
  });
  const switches = panel.querySelectorAll<HTMLButtonElement>('.muscle-map-switch button');
  switches.forEach(button => button.addEventListener('click', () => {
    for (const view of ['front', 'back']) panel.querySelector<HTMLElement>('#muscle-map-' + view)!.hidden = view !== button.dataset.orientation;
    switches.forEach(control => control.setAttribute('aria-pressed', String(control === button)));
  }));
  return {
    panel,
    sync(selected: ReadonlySet<MuscleGroup>): void {
      checks.forEach(check => { check.checked = selected.has(check.value as MuscleGroup); });
      regions.forEach(region => region.setAttribute('aria-pressed', String(selected.has(region.dataset.muscle as MuscleGroup))));
      const message = selected.size ? 'Grupos seleccionados. ' + [...selected].join(', ') + '.' : 'Todos los grupos disponibles.';
      const status = panel.querySelector('.muscle-map-status')!;
      if (status.textContent !== message) status.textContent = message;
    },
  };
}
