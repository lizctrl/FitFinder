import { measurementFor, metadataFor } from '../data/exercise-metadata';
import type { VisualModel } from './visual-model';
export type RepSide = 'each' | 'left' | 'right';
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
  repSide?: RepSide;
  /** Timed sets have reps=0; absent means legacy/repetition measurement. */
  durationSeconds?: number;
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
    return validMeasurement(set.reps, set.durationSeconds) && validRepSide(set.repSide,set.durationSeconds) && typeof set.loadKg === 'number' && Number.isFinite(set.loadKg) && set.loadKg >= 0 && set.loadKg <= 1000 &&
      (set.kind === 'warmup' || set.kind === 'work') && (set.rpe === undefined || (typeof set.rpe === 'number' && Number.isFinite(set.rpe) && set.rpe >= 1 && set.rpe <= 10)) &&
      (set.rir === undefined || (Number.isInteger(set.rir) && set.rir >= 0 && set.rir <= 10)) && (set.note === undefined || (typeof set.note === 'string' && set.note.length <= 300));
  });
}
export const copyCompletedSet = (set: CompletedSet): CompletedSet => ({ reps: set.reps, ...(set.repSide!==undefined&&{repSide:set.repSide}), loadKg: set.loadKg, kind: set.kind, ...(set.durationSeconds !== undefined && { durationSeconds: set.durationSeconds }), ...(set.rpe !== undefined && { rpe: set.rpe }), ...(set.rir !== undefined && { rir: set.rir }), ...(set.note !== undefined && { note: set.note }) });
export const copySessionItem = (item: SessionItem): SessionItem => ({ exerciseId: item.exerciseId, sets: item.sets, reps: item.reps, loadKg: item.loadKg, ...(item.notes !== undefined && { notes: item.notes }), ...(item.setDetails && { setDetails: item.setDetails.map(copyCompletedSet) }) });
export const itemRepCount = (item: SessionItem): number => item.setDetails ? item.setDetails.reduce((sum, set) => sum + setRepCount(set), 0) : item.sets * item.reps;
export const itemVolumeKg = (item: SessionItem): number => item.setDetails ? item.setDetails.reduce((sum, set) => sum + (set.durationSeconds === undefined ? setRepCount(set) * set.loadKg : 0), 0) : item.sets * item.reps * item.loadKg;
export const itemBestWorkSet = (item: SessionItem, side?: RepSide): { loadKg: number; reps: number; sets: number } => {
  if (!item.setDetails) return side===undefined?{ loadKg: item.loadKg, reps: item.reps, sets: item.sets }:{loadKg:0,reps:0,sets:0};
  const work = item.setDetails.filter(set => set.kind === 'work' && set.durationSeconds === undefined && set.repSide === side);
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
  visualModel?: VisualModel;
  version: 1;
  preferences: Preferences | null;
  sessions: Session[];
}
export interface WorkoutProposal {
  name: string;
  items: RoutineItem[];
  source: 'local' | 'provider';
}

/** Duration is entered explicitly, never inferred from exercise ID or old reps. */
export const isTimedExercise = (id: string): boolean => measurementFor(id) === 'seconds';
export function validMeasurement(reps: unknown, seconds: unknown): boolean {
  return seconds === undefined ? typeof reps === 'number' && Number.isInteger(reps) && reps >= 1 && reps <= 100
    : reps === 0 && typeof seconds === 'number' && Number.isInteger(seconds) && seconds >= 1 && seconds <= 3600;
}
export function validItemMeasurement(item: { exerciseId: string; reps: unknown; sets: number; setDetails?: CompletedSet[]; repSide?: unknown }): boolean {
  if(item.repSide!==undefined)return false;
  if (!item.setDetails) return validMeasurement(item.reps, undefined);
  if (!validSetDetails(item.setDetails, item.sets) || item.setDetails.some(set=>set.repSide!==undefined&&!isUnilateralExercise(item.exerciseId))) return false;
  const timed = item.setDetails[0].durationSeconds !== undefined;
  return timed ? isTimedExercise(item.exerciseId) && item.reps === 0 && item.setDetails.every(set => set.durationSeconds !== undefined)
    : validMeasurement(item.reps, undefined) && item.setDetails.every(set => set.durationSeconds === undefined);
}
export const itemDurationSeconds = (item: SessionItem): number => item.setDetails?.reduce((sum, set) => sum + (set.durationSeconds ?? 0), 0) ?? 0;
export const setMeasurement = (set: { reps: number; durationSeconds?: number; repSide?: RepSide }): string => set.durationSeconds === undefined ? `${set.reps} rep${set.repSide==='each'?'/lado':set.repSide==='left'?' izq.':set.repSide==='right'?' der.':''}` : `${set.durationSeconds} s`;

export const isUnilateralExercise = (id: string): boolean => metadataFor(id)?.laterality === 'unilateral';
export const validRepSide = (side: unknown, seconds?: unknown): boolean => side===undefined || (seconds===undefined && ['each','left','right'].includes(side as string));
export const setRepCount = (set: {reps:number;repSide?:RepSide}): number => set.reps * (set.repSide==='each'?2:1);
export const itemMeasurementKey = (item: SessionItem): string => item.setDetails ? [...new Set(item.setDetails.map(set=>set.durationSeconds!==undefined?'seconds':set.repSide??'unspecified'))].sort().join('/') : 'unspecified';
