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
export interface Session {
  id: string;
  date: string;
  name: string;
  minutes: number;
  items: { exerciseId: string; sets: number; reps: number; loadKg: number }[];
}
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
