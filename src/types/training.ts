import type { Difficulty, Equipment, MuscleGroup } from './exercise';
import type { RoutineItem, Weekday } from './routine';

export const goals = ['Constancia', 'Fuerza general', 'Movilidad y actividad'] as const;
export interface Preferences {
  goal: (typeof goals)[number];
  level: Difficulty;
  days: Weekday[];
  minutes: number;
  equipment: Equipment[];
  focus: MuscleGroup | '';
  precaution: boolean;
}
export interface CompletedSet {
  reps: number;
  loadKg: number;
  kind: 'warmup' | 'work';
  rpe?: number;
  rir?: number;
  note?: string;
}
export interface SessionItem {
  exerciseId: string;
  sets: number;
  reps: number;
  loadKg: number;
  setDetails?: CompletedSet[];
  notes?: string;
}
/** Optional detail is authoritative: legacy aggregates remain backward compatible. */
export function validSetDetails(value: unknown, sets: number): value is CompletedSet[] {
  return Array.isArray(value) && value.length === sets && value.length > 0 && value.length <= 50 && value.every(set => {
    if (!set || typeof set !== 'object' || Array.isArray(set)) return false;
    return Number.isInteger(set.reps) && set.reps >= 1 && set.reps <= 100 && typeof set.loadKg === 'number' && Number.isFinite(set.loadKg) && set.loadKg >= 0 && set.loadKg <= 1000 &&
      (set.kind === 'warmup' || set.kind === 'work') && (set.rpe === undefined || (typeof set.rpe === 'number' && Number.isFinite(set.rpe) && set.rpe >= 1 && set.rpe <= 10)) &&
      (set.rir === undefined || (Number.isInteger(set.rir) && set.rir >= 0 && set.rir <= 10)) && (set.note === undefined || (typeof set.note === 'string' && set.note.length <= 300));
  });
}
export const copyCompletedSet = (set: CompletedSet): CompletedSet => ({ reps: set.reps, loadKg: set.loadKg, kind: set.kind, ...(set.rpe !== undefined && { rpe: set.rpe }), ...(set.rir !== undefined && { rir: set.rir }), ...(set.note !== undefined && { note: set.note }) });
export const copySessionItem = (item: SessionItem): SessionItem => ({ exerciseId: item.exerciseId, sets: item.sets, reps: item.reps, loadKg: item.loadKg, ...(item.notes !== undefined && { notes: item.notes }), ...(item.setDetails && { setDetails: item.setDetails.map(copyCompletedSet) }) });
export const itemRepCount = (item: SessionItem): number => item.setDetails ? item.setDetails.reduce((sum, set) => sum + set.reps, 0) : item.sets * item.reps;
export const itemVolumeKg = (item: SessionItem): number => item.setDetails ? item.setDetails.reduce((sum, set) => sum + set.reps * set.loadKg, 0) : item.sets * item.reps * item.loadKg;
export const itemBestWorkSet = (item: SessionItem): { loadKg: number; reps: number; sets: number } => {
  if (!item.setDetails) return { loadKg: item.loadKg, reps: item.reps, sets: item.sets };
  const work = item.setDetails.filter(set => set.kind === 'work');
  const best = work.reduce<CompletedSet | undefined>((best, set) => !best || set.loadKg > best.loadKg ? set : best, undefined);
  return best ? { loadKg: best.loadKg, reps: best.reps, sets: work.filter(set => set.loadKg === best.loadKg && set.reps === best.reps).length } : { loadKg: 0, reps: 0, sets: 0 };
};
export interface Session {
  id: string;
  date: string;
  name: string;
  minutes: number;
  items: SessionItem[];
  source?: string;
  durationSeconds?: number;
  notes?: string;
}
export type SessionDetails = Pick<Session, 'name' | 'date' | 'minutes' | 'notes' | 'durationSeconds'>;
export interface TrainingData {
  version: 1;
  preferences: Preferences | null;
  sessions: Session[];
}
export interface WorkoutProposal {
  name: string;
  items: RoutineItem[];
  source: 'local' | 'provider';
}
