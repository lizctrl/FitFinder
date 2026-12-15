import type { RepSide } from './training';
import type { RoutineItem } from './routine';

export type LiveStatus = 'prepared' | 'running' | 'paused' | 'interrupted' | 'completed' | 'cancelled';
export type LoadUnit = 'kg' | 'lb';
export interface LiveSet {
  repSide?: RepSide;
  durationSeconds?: number;
  id: string;
  reps: number;
  loadKg: number;
  kind: 'warmup' | 'work';
  completed: boolean;
  rpe?: number;
  rir?: number;
  notes: string;
}
export interface LiveExercise {
  superset?: import('./superset').SupersetPosition;
  exerciseId: string;
  restSeconds: number;
  notes: string;
  sets: LiveSet[];
}
export interface LiveRest {
  remainingMs: number;
  startedAt: number | null;
}
export interface LiveSetTimer {
  targetSeconds?: number;
  alarmId?: string;
  noticeHandled?: true;
  exerciseId: string;
  setId: string;
  elapsedMs: number;
  runningSince: number | null;
}
export interface LiveWorkout {
  setTimer?: LiveSetTimer;
  version: 1;
  id: string;
  revision: number;
  name: string;
  date: string;
  source: string;
  status: LiveStatus;
  unit: LoadUnit;
  preparedAt: number;
  startedAt: number | null;
  runningSince: number | null;
  elapsedMs: number;
  finishedAt: number | null;
  notes: string;
  rest: LiveRest | null;
  exercises: LiveExercise[];
}
export interface LivePreparation {
  name: string;
  items: RoutineItem[];
  source?: string;
  unit?: LoadUnit;
}
