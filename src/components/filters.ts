import { illustrationSource } from './responsive-illustration';
import { equipmentLabel, difficulties, equipmentOptions, muscleGroups, type ExerciseSummary } from '../types/exercise';

function options(items: readonly string[]): string {
  return items.map(item => `<option value="${item}">${equipmentLabel(item)}</option>`).join('');
}
export function filtersMarkup(exercises: readonly ExerciseSummary[] = []): string {
  return `<section class="filter-panel" aria-label="Buscar y filtrar ejercicios">
    <div class="search-field"><i data-lucide="search" aria-hidden="true"></i><label class="sr-only" for="search">Buscar por nombre</label><input id="search" type="search" placeholder="Busca un ejercicio" autocomplete="off" maxlength="100" aria-keyshortcuts="Control+k Meta+k" aria-describedby="search-shortcut-hint" /><kbd aria-hidden="true">⌘ / Ctrl K</kbd><span id="search-shortcut-hint" class="sr-only">Atajo: Control más K, o Comando más K en Mac, cuando no estás editando un campo.</span></div>
    <details class="advanced-filters"><summary><i data-lucide="sliders-horizontal" aria-hidden="true"></i><span id="filter-toggle-label">Filtros</span></summary>
      <div class="filter-selects">
        <div class="select-field"><label for="muscle">Grupo muscular</label><select id="muscle"><option value="">Todos los músculos</option>${options(muscleGroups)}</select></div>
        <div class="select-field"><label for="difficulty">Dificultad</label><select id="difficulty"><option value="">Todos los niveles</option>${options(difficulties)}</select></div>
        <div class="select-field"><label for="equipment">Equipamiento</label><select id="equipment"><option value="">Todo el equipamiento</option>${options(equipmentOptions)}</select></div>
      </div>
      <p class="filter-equipment-note">El filtro muestra ejercicios que usan ese equipo. Revisa el material completo en la ficha.</p>
    </details>
  </section>
  <div class="categories" role="group" aria-label="Categorías musculares">
    <button type="button" class="category active" data-group="" aria-label="Todos" aria-pressed="true"><span class="category-all"><i data-lucide="layout-grid" aria-hidden="true"></i></span><span>Todos</span></button>
    ${muscleGroups.map(group => {
      const illustration = exercises.find(exercise => exercise.muscleGroup === group);
      return `<button type="button" class="category" data-group="${group}" aria-label="${group}" aria-pressed="false">${illustration ? `<picture class="responsive-illustration">${illustrationSource(illustration.image, '70px')}<img class="category-illustration" src="${illustration.image}" alt="" width="70" height="46" loading="lazy" /></picture>` : ''}<span>${group}</span></button>`;
    }).join('')}
  </div>`;
}
