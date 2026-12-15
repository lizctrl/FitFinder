import { visualIllustration } from '../services/visual-model';
import { metadataFor } from '../data/exercise-metadata';
import { responsiveIllustration } from './responsive-illustration';
import { createAddToRoutine } from './add-to-routine';
import type { RoutinesStore } from '../state/routines';
import { updateFavoriteButton } from './favorite-button';
import { equipmentSummary, type Exercise } from '../types/exercise';

/** A single native modal provides focus containment, Escape and an inert background. */
export function createExerciseDetail(container: HTMLElement, favorites: {
  has: (id: string) => boolean;
  toggle: (exercise: Exercise) => void;
  warning: () => string;
  onClose: (exerciseId: string, opener: HTMLButtonElement | null) => HTMLButtonElement | null;
}, routines: RoutinesStore, onRoutineChange: () => void) {
  const dialog = document.createElement('dialog');
  dialog.id = 'exercise-detail';
  dialog.className = 'exercise-detail';
  dialog.setAttribute('aria-labelledby', 'detail-title');
  dialog.setAttribute('aria-describedby', 'detail-description');
  dialog.innerHTML = `
    <div class="detail-topbar"><span class="eyebrow">CONOCE EL MOVIMIENTO</span><button type="button" class="detail-close" aria-label="Cerrar detalle del ejercicio" autofocus><span aria-hidden="true">×</span></button></div>
    <div class="detail-content">
      <figure class="detail-figure"><picture class="responsive-illustration"><img width="520" height="310" alt="" /></picture><figcaption>Ilustración del grupo muscular · No representa la técnica del ejercicio.</figcaption></figure>
      <div class="detail-heading"><span class="eyebrow" id="detail-group"></span><h2 id="detail-title"></h2><p id="detail-description"></p></div>
      <dl class="detail-facts"><div><dt>Grupo muscular</dt><dd id="detail-muscle"></dd></div><div><dt>Dificultad</dt><dd id="detail-difficulty"></dd></div><div><dt>Equipamiento</dt><dd id="detail-equipment"></dd></div></dl>
      <div class="detail-quick-actions"><button type="button" class="detail-quick-add primary-button">Añadir a mi rutina <span aria-hidden="true">＋</span></button><button type="button" class="detail-favorite secondary-button"></button></div><p class="detail-save-status" role="status" aria-live="polite"></p>
      <section class="detail-section" aria-labelledby="detail-muscles-title"><h3 id="detail-muscles-title">Músculos principales</h3><ul class="muscle-tags"></ul></section>
      <section class="detail-section" aria-labelledby="detail-steps-title"><h3 id="detail-steps-title">Cómo hacerlo</h3><ol class="detail-steps"></ol></section>
      <p class="detail-footnote">Guía orientativa e ilustración generada con IA, sin revisión profesional acreditada. No sustituye aprender la técnica con un profesional.</p>
    </div>`;
  const addToRoutine = createAddToRoutine(dialog.querySelector('.detail-content')!, routines, onRoutineChange);
  container.append(dialog);
  const closeButton = dialog.querySelector<HTMLButtonElement>('.detail-close')!;
  closeButton.before(dialog.querySelector('.detail-quick-add')!);
  dialog.querySelector('.detail-quick-add')!.addEventListener('click', () => {
    const target = dialog.querySelector<HTMLSelectElement>('#target-routine')!;
    target.scrollIntoView({ block: 'center' });
    target.focus({ preventScroll: true });
  });
  let trigger: HTMLButtonElement | null = null;
  let current: Exercise | null = null;
  const favorite = dialog.querySelector<HTMLButtonElement>('.detail-favorite')!;
  const updateFavorite = (): void => {
    if (!current) return;
    const active = favorites.has(current.id);
    updateFavoriteButton(favorite, current, active);
    favorite.textContent = active ? 'Guardado en favoritos' : 'Guardar en favoritos';
  };
  favorite.addEventListener('click', () => {
    if (!current) return;
    favorites.toggle(current);
    updateFavorite();
    dialog.querySelector('.detail-save-status')!.textContent = favorites.warning() || (favorites.has(current.id) ? 'Ejercicio guardado en favoritos.' : 'Ejercicio eliminado de favoritos.');
  });
  let pointerStartedOutside = false;
  const outside = (event: PointerEvent): boolean => {
    const bounds = dialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
  };
  // Keep Tab at the dialog boundaries, including in embedded browser surfaces.
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter(control => control.getClientRects().length > 0 && getComputedStyle(control).visibility !== 'hidden');
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (!first) { event.preventDefault(); return; }
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });
  closeButton.addEventListener('click', () => dialog.close());
  dialog.querySelector('.routine-view-link')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('pointerdown', event => { pointerStartedOutside = outside(event); });
  dialog.addEventListener('pointerup', event => {
    if (pointerStartedOutside && outside(event)) dialog.close();
    pointerStartedOutside = false;
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('detail-open');
    const replacement = current ? favorites.onClose(current.id, trigger) : null;
    const target = replacement ?? (trigger?.isConnected && !trigger.closest('[hidden]') ? trigger : null);
    target?.focus({ preventScroll: true });
    current = null;
    trigger = null;
  });
  return {
    close(): void { if (dialog.open) dialog.close(); },
    get isOpen(): boolean { return dialog.open; },
    open(exercise: Exercise, opener: HTMLButtonElement): void {
      if (dialog.open) return;
      trigger = opener;
      current = exercise;
      addToRoutine.reset(exercise);
      updateFavorite();
      dialog.querySelector('.detail-save-status')!.textContent = favorites.warning();
      const text = (selector: string, value: string): void => {
        dialog.querySelector(selector)!.textContent = value;
      };
      text('#detail-title', exercise.name);
      text('#detail-group', exercise.muscleGroup);
      text('#detail-description', exercise.description);
      text('#detail-muscle', exercise.muscleGroup);
      text('#detail-difficulty', exercise.difficulty);
      text('#detail-equipment', equipmentSummary(exercise));
      const image = dialog.querySelector<HTMLImageElement>('img')!;
      image.alt = exercise.illustration?.alt ?? 'Ilustración pendiente de este ejercicio.';
      responsiveIllustration(image, exercise.image, '(max-width: 600px) 100vw, 540px');
      image.decoding = 'async';
      const metadata=metadataFor(exercise.id);
      dialog.querySelector('.detail-sources')?.remove();
      if(metadata?.professionalSources.length){const sources=document.createElement('p');sources.className='detail-sources';sources.textContent=`Fuente consultada ${metadata.sourceCheckedAt??''}. Nivel orientativo editorial; revisión profesional pendiente. `;for(const url of metadata.professionalSources){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Consultar ficha de referencia (en línea)';sources.append(a);}dialog.querySelector('figcaption')!.after(sources);}
      if(metadata){const note=dialog.querySelector<HTMLElement>('.detail-metadata');if(note)note.remove();const line=document.createElement('p');line.className='detail-metadata';line.textContent=`${metadata.englishName} · ${metadata.movementPattern} · Contenido provisional, sin revisión profesional acreditada.`;dialog.querySelector('figcaption')!.after(line);}
      const anatomical = exercise.illustration?.kind === 'anatomical';
      dialog.querySelector('.detail-figure')!.classList.toggle('anatomy-figure', anatomical);
      dialog.querySelector('.detail-figure')!.classList.toggle('pending-figure', !exercise.illustration);
      text('.detail-footnote', exercise.illustration?'Guía orientativa e ilustración generada con IA, sin revisión profesional acreditada. No sustituye aprender la técnica con un profesional.':'Guía orientativa basada en la fuente enlazada; revisión profesional e ilustraciones pendientes. No sustituye aprender la técnica con un profesional.');
      text('figcaption', exercise.illustration ? visualIllustration(exercise.image).note + '. ' + (anatomical ? `Ilustración anatómica orientativa de ${exercise.name.toLowerCase()} · Músculos destacados en rojo.` : 'Ilustración del grupo muscular · No representa la técnica del ejercicio.') + (exercise.illustration?.note ? ` ${exercise.illustration.note}` : '') : 'Ilustración pendiente para ambos modelos. Lee los pasos y consulta la fuente de esta variante.');
      const populate = (selector: string, values: string[]): void => {
        dialog.querySelector(selector)!.replaceChildren(...values.map(value => {
          const item = document.createElement('li');
          item.textContent = value;
          return item;
        }));
      };
      populate('.muscle-tags', exercise.primaryMuscles);
      populate('.detail-steps', exercise.instructions);
      dialog.showModal();
      dialog.scrollTop = 0;
      document.body.classList.add('detail-open');
      closeButton.focus({ preventScroll: true });
    },
  };
}
