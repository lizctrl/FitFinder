import type { Session } from '../types/training';

/** Descriptive records only; dates have no time-of-day or inferred performance. */
export function exerciseHistory(sessions: readonly Session[], exerciseId: string) {
  return sessions.flatMap(session => session.items.filter(item => item.exerciseId === exerciseId)
    .map(item => ({ sessionId: session.id, date: session.date, name: session.name, sets: item.sets, reps: item.reps, loadKg: item.loadKg, ...(item.notes !== undefined && { notes: item.notes }), ...(item.setDetails && { setDetails: item.setDetails.map(set => ({ ...set })) }) })))
    .sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name, 'es') || a.sessionId.localeCompare(b.sessionId));
}
