import { validSession } from '../state/training';
import type { RepSide, Session } from '../types/training';

export interface RecordReference {
  sessionId: string;
  date: string;
  name: string;
  sets: number;
  reps: number;
  durationSeconds?: number;
  repSide?: RepSide;
  loadKg: number;
  detailed?: boolean;
}

// Civil dates are ordered lexically. A session on the selected day is never
// presented as a previous session: the storage format has no within-day time.
export function recordContext(sessions: readonly Session[], exerciseId: string, before: string, allowedIds: readonly string[], compatible: (record: RecordReference) => boolean = () => true): RecordReference[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(before) || !Number.isFinite(Date.parse(before)) || new Date(before).toISOString().slice(0, 10) !== before) return [];
  const allowed = new Set(allowedIds);
  return sessions.map((session, index) => ({ session, index }))
    .filter(({ session }) => validSession(session, allowed) && session.date < before)
    .sort((a, b) => b.session.date.localeCompare(a.session.date) || b.index - a.index)
    .flatMap(({ session }) => {
      const item = session.items.find(item => item.exerciseId === exerciseId);
      if (!item) return [];
      if (item.setDetails) {
        const work = item.setDetails.filter(set => set.kind === 'work');
        if(new Set(work.map(set=>`${set.durationSeconds!==undefined}:${set.repSide??''}`)).size>1)return [];
        const last = work.at(-1);
        return last ? [{ sessionId: session.id, date: session.date, name: session.name, sets: work.length, reps: last.reps, ...(last.repSide!==undefined&&{repSide:last.repSide}), ...(last.durationSeconds !== undefined && { durationSeconds: last.durationSeconds }), loadKg: last.loadKg, detailed: true }] : [];
      }
      return [{ sessionId: session.id, date: session.date, name: session.name, sets: item.sets, reps: item.reps, loadKg: item.loadKg }];
    }).filter(compatible).slice(0, 3);
}
