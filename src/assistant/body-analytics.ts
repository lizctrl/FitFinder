import { muscleGroups, type ExerciseSummary, type MuscleGroup } from '../types/exercise';
import { isRoutineDate } from '../types/routine';
import { buildProgressAnalytics, normalizeProgressSessions, type ExerciseProgress, type ProgressAnalytics, type ProgressPeriod, type ProgressRange, type ProgressSummary } from './progress-analytics';

export type BodyPeriod = ProgressPeriod | 'custom';
export interface BodySelection { period: BodyPeriod; start?: string; end?: string }
export type BodyExercise = Pick<ExerciseProgress, 'id' | 'name' | 'muscleGroup' | 'records' | 'sets' | 'reps' | 'volumeKg' | 'maxLoadKg'>;
export interface BodyRegion extends Pick<ProgressSummary, 'sessions' | 'activeDays' | 'sets' | 'reps' | 'volumeKg' | 'loadedSets' | 'zeroLoadSets'> {
  group: MuscleGroup;
  share: number;
  lastActiveDate: string | null;
  exercises: BodyExercise[];
}
export interface BodyAnalytics {
  period: BodyPeriod;
  range: ProgressRange;
  summary: ProgressSummary;
  quality: ProgressAnalytics['quality'];
  regions: BodyRegion[];
  exercises: BodyExercise[];
  error?: string;
}
const rankedExercises = (exercises: readonly ExerciseProgress[]): BodyExercise[] => exercises.map(({ id, name, muscleGroup, records, sets, reps, volumeKg, maxLoadKg }) => ({ id, name, muscleGroup, records, sets, reps, volumeKg, maxLoadKg }));
const daysBetween = (start: string, end: string) => Math.round((new Date(`${end}T12:00:00Z`).getTime() - new Date(`${start}T12:00:00Z`).getTime()) / 86_400_000) + 1;

/**
 * Describes recorded activity, attributed once to each exercise's catalogue
 * muscleGroup. primaryMuscles are descriptive catalogue labels, not a second
 * allocation model. No recovery, fatigue or physiological load is inferred.
 */
export function buildBodyAnalytics(input: readonly unknown[], catalogue: readonly ExerciseSummary[], selection: BodySelection, referenceDate: string): BodyAnalytics {
  const safeDate = isRoutineDate(referenceDate) ? referenceDate : '1970-01-01';
  let error: string | undefined;
  if (!isRoutineDate(referenceDate)) error = 'La fecha de referencia no es válida.';
  else if (!['7', '30', '90', 'all', 'custom'].includes(selection.period)) error = 'El período no es válido.';
  else if (selection.period === 'custom' && (!isRoutineDate(selection.start) || !isRoutineDate(selection.end) || selection.start > selection.end || selection.end > referenceDate)) error = 'Elige un intervalo válido: la fecha inicial debe ser anterior o igual a la final y no puede incluir fechas futuras.';

  // Normalize and deduplicate globally before splitting regions. Otherwise a
  // duplicate ID whose first session belongs to another region could reappear.
  const normalized = normalizeProgressSessions(error ? [] : input, catalogue, safeDate);
  const custom = selection.period === 'custom' && !error;
  const end = custom ? selection.end! : safeDate;
  const sessions = custom ? normalized.sessions.filter(session => session.date >= selection.start! && session.date <= end) : normalized.sessions;
  const period: ProgressPeriod = error ? 'all' : custom ? 'all' : selection.period as ProgressPeriod;
  const report = buildProgressAnalytics(sessions, catalogue, period, end);
  const range = error ? { start: safeDate, end: safeDate, days: 1 }
    : custom ? { start: selection.start!, end, days: daysBetween(selection.start!, end) } : report.range;
  const regions = muscleGroups.map(group => {
    const ids = new Set(catalogue.filter(exercise => exercise.muscleGroup === group).map(exercise => exercise.id));
    const groupSessions = sessions.map(session => ({ ...session, items: session.items.filter(item => ids.has(item.exerciseId)) })).filter(session => session.items.length);
    const result = buildProgressAnalytics(groupSessions, catalogue, period, end);
    const { sessions: sessionCount, activeDays, sets, reps, volumeKg, loadedSets, zeroLoadSets } = result.summary;
    return {
      group, sessions: sessionCount, activeDays, sets, reps, volumeKg, loadedSets, zeroLoadSets,
      share: report.summary.sets ? sets / report.summary.sets : 0,
      lastActiveDate: result.activity.at(-1)?.date ?? null,
      exercises: rankedExercises(result.exercises),
    };
  });
  return { period: selection.period, range, summary: report.summary, quality: normalized.quality, regions, exercises: rankedExercises(report.exercises), ...(error ? { error } : {}) };
}
