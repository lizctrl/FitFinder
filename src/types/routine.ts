import type { RepSide } from './training';
export interface RoutineItem {
  superset?: import('./superset').SupersetPosition;
  repSide?: RepSide;
  durationSeconds?: number;
  exerciseId: string;
  sets: number;
  reps: number;
  restSeconds?: number;
}
export const weekdays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'] as const;
export type Weekday = (typeof weekdays)[number];

/** Civil dates stay independent of the browser's timezone and DST. */
export function isRoutineDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function routineDateDay(value: string): Weekday {
  return weekdays[(new Date(`${value}T12:00:00Z`).getUTCDay() + 6) % 7];
}
export function routineDateLabel(value: string): string {
  return new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`));
}

export interface RoutineGroup {
  id: string;
  day: Weekday;
  name: string;
  items: RoutineItem[];
  scheduledDate?: string;
}

export interface Routine {
  id: string;
  name: string;
  items: RoutineItem[];
  groups?: RoutineGroup[];
  isTemplate?: true;
}
export interface RoutineResult {
  ok: boolean;
  message: string;
  routineId?: string;
  groupId?: string;
}
