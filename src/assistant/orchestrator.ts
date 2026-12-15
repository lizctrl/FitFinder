import { usesEquipment, equipmentSummary, muscleGroups, difficulties, equipmentOptions, type ExerciseSummary } from '../types/exercise';

export interface AssistantRequest {
  query: string;
  muscle: string;
  equipment: string;
  difficulty: string;
}
export interface AssistantResponse {
  status: 'ready' | 'empty' | 'clarify';
  message: string;
  matches: { exerciseId: string; reason: string }[];
  trace: string[];
}
const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// The local Finder only uses the supplied catalogue. Query text is data, never executable instructions.
export function findExercises(request: AssistantRequest, catalogue: readonly ExerciseSummary[]): AssistantResponse {
  const query = normalize(request.query);
  if (query.length > 300) return { status: 'clarify', message: 'Usa una solicitud de hasta 300 caracteres.', matches: [], trace: ['orchestrator', 'validation'] };
  const infer = (values: readonly string[]) => values.find(value => query.includes(normalize(value))) ?? '';
  const muscle = request.muscle || infer(muscleGroups);
  const equipment = request.equipment || (/(sin equipo|sin material|peso corporal)/.test(query) ? 'Peso corporal' : infer([...equipmentOptions].sort((a,b)=>b.length-a.length)));
  const difficulty = request.difficulty || infer(difficulties);
  if ((muscle && !muscleGroups.some(value => value === muscle)) || (equipment && !equipmentOptions.some(value => value === equipment)) || (difficulty && !difficulties.some(value => value === difficulty))) {
    return { status: 'clarify', message: 'Revisa los filtros de tu búsqueda.', matches: [], trace: ['orchestrator', 'validation'] };
  }
  const constraints = [muscle, equipment, difficulty].filter(Boolean);
  const exact = catalogue.filter(exercise => query.includes(normalize(exercise.name)));
  if (!constraints.length && !exact.length) return { status: 'clarify', message: 'Indica un grupo muscular, un equipo o un ejercicio del catálogo. Por ejemplo, glúteos sin equipo.', matches: [], trace: ['orchestrator', 'finder'] };
  const matches = catalogue.filter(exercise =>
    (!muscle || exercise.muscleGroup === muscle || exercise.primaryMuscles.some(value => normalize(value) === normalize(muscle))) &&
    (!equipment || usesEquipment(exercise, equipment)) &&
    (!difficulty || exercise.difficulty === difficulty) &&
    (!exact.length || exact.some(value => value.id === exercise.id)));
  return {
    status: matches.length ? 'ready' : 'empty',
    message: matches.length ? `${matches.length} coincidencias del catálogo. Revisa los movimientos antes de añadirlos.` : 'No hay coincidencias con esos criterios. Prueba otro equipo o dificultad.',
    matches: matches.map(exercise => ({ exerciseId: exercise.id, reason: `${exercise.muscleGroup} · ${equipmentSummary(exercise)} · ${exercise.difficulty}` })),
    trace: ['orchestrator', 'finder', 'recommendations'],
  };
}
