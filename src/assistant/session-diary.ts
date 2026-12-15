import { itemDurationSeconds, itemRepCount, itemVolumeKg, type Session } from '../types/training';
import type { ExerciseSummary } from '../types/exercise';

export function sessionDigest(session: Session) {
  return {
    exercises: session.items.length,
    holdSeconds: session.items.reduce((n,item)=>n+itemDurationSeconds(item),0),
    sets: session.items.reduce((n, item) => n + item.sets, 0),
    reps: session.items.reduce((n, item) => n + itemRepCount(item), 0),
    volumeKg: session.items.reduce((n, item) => n + itemVolumeKg(item), 0),
  };
}
export function diarySessions(sessions: readonly Session[], catalogue: readonly ExerciseSummary[], query = '', from = '', to = '') {
  const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
  const term = normalize(query.trim());
  const names = new Map(catalogue.map(ex => [ex.id, `${ex.name} ${ex.muscleGroup}`]));
  return sessions.filter(session => (!from || session.date >= from) && (!to || session.date <= to) &&
    (!term || normalize(`${session.name} ${session.date} ${session.items.map(item => names.get(item.exerciseId) ?? '').join(' ')}`).includes(term)))
    .sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name, 'es') || a.id.localeCompare(b.id));
}
