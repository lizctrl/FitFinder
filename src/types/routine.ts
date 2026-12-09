export interface RoutineItem {
  exerciseId: string;
  sets: number;
  reps: number;
  restSeconds?: number;
}
export const weekdays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'] as const;
export type Weekday = (typeof weekdays)[number];

export interface RoutineGroup {
  id: string;
  day: Weekday;
  name: string;
  items: RoutineItem[];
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
