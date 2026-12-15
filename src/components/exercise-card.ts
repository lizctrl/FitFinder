import { metadataFor } from '../data/exercise-metadata';
import { illustrationSource } from './responsive-illustration';
import { favoriteButton } from './favorite-button';
import { equipmentLabel, type ExerciseSummary } from '../types/exercise';

export function exerciseCard(exercise: ExerciseSummary, index: number, onOpen: (exercise: ExerciseSummary, trigger: HTMLButtonElement) => void, isFavorite: boolean, onToggle: () => void): HTMLElement {
  const card = document.createElement('article');
  card.className = 'exercise-card';
  const anatomical = exercise.illustration?.kind === 'anatomical';
  // On narrow screens the contained 3:2 drawing is at most 320 CSS px wide after vertical padding.
  // This template contains only the trusted, local catalog; search input is never inserted here.
  card.innerHTML = `
    <div class="card-image${anatomical ? ' anatomy-image' : ''}">
      <picture class="responsive-illustration">${illustrationSource(exercise.image, '(max-width: 480px) 320px, (max-width: 900px) 50vw, (max-width: 1200px) 50vw, (min-width: 1500px) 25vw, 33vw')}<img src="${exercise.image}" alt="" decoding="async" loading="lazy" width="${anatomical ? 1536 : 480}" height="${anatomical ? 1024 : 320}" /></picture>
      <span class="image-label">${anatomical ? 'Anatomía' : 'Ilustración'} · ${String(index + 1).padStart(2, '0')}</span>
      <span class="equipment-label">${equipmentLabel(exercise.equipment)}</span>
    </div>
    <div class="card-body">
      <div class="card-meta"><span>${exercise.muscleGroup}</span><span class="level"><span class="level-dot ${exercise.difficulty.toLowerCase()}"></span>${exercise.difficulty}${metadataFor(exercise.id)?.difficultyBasis==='editorial'?' · orientativo':''}</span></div>
      <h3>${exercise.name}</h3>
      <div class="card-footer"><i data-lucide="focus" aria-hidden="true"></i><span>${exercise.primaryMuscles.join(' · ')}</span></div>
    </div>`;
  card.querySelector<HTMLImageElement>('img')!.alt = exercise.illustration?.alt ?? '';
  const openButton = document.createElement('button');
  openButton.type = 'button';
  openButton.dataset.detailId = exercise.id;
  openButton.className = 'card-detail-button';
  openButton.textContent = 'Ver detalle';
  openButton.setAttribute('aria-label', `Ver detalle de ${exercise.name}`);
  openButton.setAttribute('aria-haspopup', 'dialog');
  openButton.setAttribute('aria-controls', 'exercise-detail');
  openButton.addEventListener('click', () => onOpen(exercise, openButton));
  const addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.className = 'card-add-button';
  addButton.dataset.addExerciseId = exercise.id;
  addButton.textContent = '＋ Añadir';
  addButton.setAttribute('aria-label', `Añadir ${exercise.name} a una rutina`);
  addButton.setAttribute('aria-haspopup', 'dialog');
  addButton.setAttribute('aria-controls', 'exercise-detail');
  addButton.addEventListener('click', () => {
    onOpen(exercise, addButton);
    const target = document.querySelector<HTMLSelectElement>('#target-routine');
    target?.scrollIntoView({ block: 'center' });
    target?.focus({ preventScroll: true });
  });
  const actions = document.createElement('div');
  actions.className = 'card-actions';
  actions.append(openButton, addButton);
  card.querySelector('.card-body')!.append(actions);
  card.querySelector('.card-image')!.append(favoriteButton(exercise, isFavorite, onToggle));
  return card;
}
