import { isRoutineDate, routineDateDay, type Routine } from '../types/routine';
import { estimateMinutes } from './workout-agents';

/** Current civil week, Monday through Sunday. Dated groups occur only once. */
export function weeklySchedule(routines: readonly Routine[], referenceDate: string) {
  if (!isRoutineDate(referenceDate)) throw new Error('La fecha de referencia no es válida.');
  const monday = new Date(`${referenceDate}T12:00:00Z`);
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, index) => {
    const value = new Date(monday);
    value.setUTCDate(value.getUTCDate() + index);
    const date = value.toISOString().slice(0, 10);
    const day = routineDateDay(date);
    const groups = routines.filter(routine => !routine.isTemplate).flatMap(routine =>
      (routine.groups ?? []).filter(group => group.items.length && (group.scheduledDate ? group.scheduledDate === date : group.day === day))
        .map(group => ({ routineId: routine.id, groupId: group.id, routineName: routine.name, name: group.name, estimatedMinutes: estimateMinutes(group.items), scheduledDate: group.scheduledDate })));
    return { date, day, groups };
  });
}
