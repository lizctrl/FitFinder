import { exerciseSearchTerms } from '../data/exercise-metadata';
import { validRepSide, isUnilateralExercise, setRepCount, isTimedExercise, validMeasurement } from '../types/training';
import { hasEquipment, difficulties, type ExerciseSummary } from '../types/exercise';
import { weekdays, routineDateLabel, type RoutineItem, type Weekday } from '../types/routine';
import { itemBestWorkSet, type Preferences, type Session, type WorkoutProposal } from '../types/training';

export const normalize = (text: string): string => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const concepts: Record<string, string[]> = {
  piernas: ['pierna', 'cuadriceps', 'muslo', 'sentadilla'],
  gluteos: ['gluteo', 'cadera', 'trasero'],
  espalda: ['espalda', 'dorsal', 'remo'],
  pecho: ['pecho', 'pectoral', 'flexion'],
  core: ['core', 'abdomen', 'abdominal', 'tronco', 'plancha'],
  brazos: ['brazo', 'biceps', 'triceps'],
  hombros: ['hombro', 'deltoides'],
};
export function semanticSearch(query: string, catalogue: readonly ExerciseSummary[], preferences: Preferences | null): ExerciseSummary[] {
  const words = normalize(query).split(/[^a-z0-9]+/).filter(word => word.length > 2);
  const targets = Object.entries(concepts).filter(([, aliases]) => aliases.some(alias => words.some(word => word.startsWith(alias)))).map(([key]) => key);
  const level = preferences ? difficulties.indexOf(preferences.level) : difficulties.length - 1;
  const noEquipment = /(sin equipo|sin material|peso corporal)/.test(normalize(query));
  return catalogue.filter(exercise => (!preferences || (hasEquipment(exercise, preferences.equipment) && difficulties.indexOf(exercise.difficulty) <= level)) &&
    (!noEquipment || exercise.equipment === 'Peso corporal'))
    .map(exercise => {
      const text = normalize([exercise.name, ...exerciseSearchTerms(exercise.id), exercise.muscleGroup, ...exercise.primaryMuscles].join(' '));
      const score = words.filter(word => text.includes(word)).length +
        targets.filter(target => text.includes(target)).length * 3 +
        (preferences?.focus && text.includes(normalize(preferences.focus)) ? 1 : 0);
      return { exercise, score };
    }).filter(entry => !query.trim() || entry.score > 0).sort((a, b) => b.score - a.score).map(entry => entry.exercise);
}
export function findAlternatives(exerciseId: string, catalogue: readonly ExerciseSummary[], preferences: Preferences | null): ExerciseSummary[] {
  const original = catalogue.find(exercise => exercise.id === exerciseId);
  if (!original) return [];
  return semanticSearch('', catalogue, preferences).filter(exercise => exercise.id !== exerciseId &&
    (exercise.muscleGroup === original.muscleGroup || exercise.primaryMuscles.some(muscle => original.primaryMuscles.includes(muscle))));
}
export function estimateMinutes(items: readonly RoutineItem[]): number {
  // Approximation displayed to the user. Four seconds per repetition plus between-set rest.
  return Math.ceil(items.reduce((sum, item) => sum + item.sets * (item.durationSeconds ?? setRepCount(item) * 4) + Math.max(0, item.sets - 1) * (item.restSeconds ?? 60), 0) / 60);
}
export function createWorkout(query: string, catalogue: readonly ExerciseSummary[], preferences: Preferences | null): WorkoutProposal {
  const fullBody = !query.trim() || /(cuerpo completo|full body|general)/.test(normalize(query));
  const matches = semanticSearch(fullBody ? '' : query, catalogue, preferences);
  if (fullBody && !preferences?.focus) {
    const counts = new Map<string, number>();
    const ranked = matches.map(exercise => {
      const rank = counts.get(exercise.muscleGroup) ?? 0;
      counts.set(exercise.muscleGroup, rank + 1);
      return { exercise, rank };
    }).sort((a, b) => a.rank - b.rank);
    matches.splice(0, matches.length, ...ranked.map(entry => entry.exercise));
  }
  const minutes = preferences?.minutes ?? 30;
  const items: RoutineItem[] = [];
  for (const exercise of matches) {
    const item = { exerciseId: exercise.id, sets: 3, reps: isTimedExercise(exercise.id)?0:12, ...(isTimedExercise(exercise.id)&&{durationSeconds:30}), restSeconds: 60 };
    if (estimateMinutes([...items, item]) <= minutes && items.length < 6) items.push(item);
  }
  return { name: preferences?.focus ? `Sesión de ${preferences.focus.toLowerCase()}` : 'Mi entrenamiento', items, source: 'local' };
}
export function validateProposal(value: unknown, allowedIds: readonly string[]): value is WorkoutProposal {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as WorkoutProposal;
  if (typeof candidate.name !== 'string' || !candidate.name.trim() || candidate.name.length > 60 ||
    !['local', 'provider'].includes(candidate.source) || !Array.isArray(candidate.items) || !candidate.items.length || candidate.items.length > 6) return false;
  const ids = new Set<string>();
  return candidate.items.every(item => {
    if (!item || typeof item !== 'object' || !allowedIds.includes(item.exerciseId) || ids.has(item.exerciseId) ||
      !Number.isInteger(item.sets) || item.sets < 1 || item.sets > 6 ||
      !validMeasurement(item.reps,item.durationSeconds) || !validRepSide(item.repSide,item.durationSeconds) || (item.repSide!==undefined&&!isUnilateralExercise(item.exerciseId)) || (item.durationSeconds===undefined?item.reps>30:!isTimedExercise(item.exerciseId)) ||
      !Number.isInteger(item.restSeconds) || item.restSeconds! < 0 || item.restSeconds! > 300) return false;
    ids.add(item.exerciseId);
    return true;
  });
}
export function createTrainingPlan(proposal: WorkoutProposal, days: readonly Weekday[]) {
  return weekdays.filter(day => days.includes(day)).map(day => ({ day, name: proposal.name, items: proposal.items.map(item => ({ ...item })) }));
}
export function reviewRecovery(days: readonly Weekday[], precaution: boolean): string[] {
  const warnings: string[] = [];
  if (precaution) warnings.push('Has indicado una limitación. Revisa los movimientos con un profesional antes de generar un plan.');
  const indices = weekdays.map((day, index) => days.includes(day) ? index : -1).filter(index => index >= 0);
  if (indices.some(index => indices.includes((index + 1) % 7))) warnings.push('Hay días consecutivos con la misma sesión. Revisa su distribución y recuperación antes de guardar.');
  return warnings;
}
export function analyzeProgress(sessions: readonly Session[]) {
  const days = new Set(sessions.map(session => session.date));
  const grouped = new Map<string, { date: string; loadKg: number; reps: number }[]>();
  for (const session of sessions) for (const item of session.items) {
    const values = grouped.get(item.exerciseId) ?? [];
    const best = itemBestWorkSet(item);
    if(!best.sets)continue;
    values.push({ date: session.date, loadKg: best.loadKg, reps: best.reps });
    grouped.set(item.exerciseId, values);
  }
  const comparisons = [...grouped].flatMap(([exerciseId, values]) => {
    const sorted = values.sort((a, b) => a.date.localeCompare(b.date));
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    return first.date !== last.date ? [{ exerciseId, first, last }] : [];
  });
  return { sessions: sessions.length, days: days.size, minutes: sessions.reduce((sum, session) => sum + session.minutes, 0), comparisons };
}

export function coachMessage(sessions: readonly Session[], preferences: Preferences | null): string {
  if (preferences?.precaution) return 'La generación automática está pausada por la limitación indicada en tu perfil. Puedes revisar tus rutinas manualmente.';
  if (!sessions.length) return 'Elige un entrenamiento guardado y registra únicamente lo que hayas completado para comenzar tu seguimiento.';
  const dates = [...new Set(sessions.map(session => session.date))].sort();
  if (dates.length < 2) return 'Tu primer día de actividad está registrado. Harán falta sesiones de otros días para comparar registros.';
  return `Tienes actividad registrada en ${dates.length} días. Último registro: ${routineDateLabel(dates[dates.length - 1])}. Compara cargas y repeticiones en el panel de progreso antes de ajustar tu plan.`;
}
