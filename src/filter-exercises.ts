import { exerciseSearchTerms, metadataFor } from './data/exercise-metadata';
import { usesEquipment } from './types/exercise';
import type { ExerciseSummary, ExerciseFilters } from './types/exercise';
const normalize = (value: string): string => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function filterExercises(exercises: ExerciseSummary[], filters: ExerciseFilters): ExerciseSummary[] {
  const query = normalize(filters.query);
  return exercises.filter(exercise =>
    normalize([exercise.name,...exerciseSearchTerms(exercise.id)].join(' ')).includes(query) &&
    (!filters.muscleGroup || exercise.muscleGroup === filters.muscleGroup) &&
    (!filters.muscleGroups?.length || filters.muscleGroups.includes(exercise.muscleGroup)) &&
    (!filters.movementPattern || metadataFor(exercise.id)?.movementPattern === filters.movementPattern) &&
    (!filters.difficulty || exercise.difficulty === filters.difficulty) &&
    (!filters.equipment || usesEquipment(exercise, filters.equipment)));
}
