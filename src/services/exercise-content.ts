import { exercises } from '../data/catalog-index';
import { contentLoaders } from '../data/catalog-content';
import type { Exercise, ExerciseContent, ExerciseSummary } from '../types/exercise';

/** Shared requests deduplicate module downloads; failed requests remain retryable. */
export function createExerciseContentLoader(index: readonly ExerciseSummary[], loaders: Record<string, () => Promise<{default: Record<string, ExerciseContent>}>>) {
  const pending = new Map<string, Promise<Exercise>>();
  return (id: string): Promise<Exercise> => {
    const summary = index.find(exercise => exercise.id === id);
    const load = Object.hasOwn(loaders, id) ? loaders[id] : undefined;
    if (!summary || !load) return Promise.reject(new Error('Ejercicio no disponible.'));
    let request = pending.get(id);
    if (!request) {
      request = load().then(module => {
        const content = module.default[id];
        if (!content || !content.description?.trim() || !content.instructions?.length) throw new Error('Ficha incompleta.');
        return {...summary, description: content.description, instructions: [...content.instructions]};
      }).catch(error => { pending.delete(id); throw error; });
      pending.set(id, request);
    }
    return request;
  };
}
export const loadExerciseContent = createExerciseContentLoader(exercises, contentLoaders);
