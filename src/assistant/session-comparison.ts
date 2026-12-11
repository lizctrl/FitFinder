import { itemDurationSeconds, itemRepCount, itemVolumeKg, type Session, type SessionItem } from '../types/training';
import { sessionDigest } from './session-diary';

function exerciseMetrics(item: SessionItem) {
  return { holdSeconds:itemDurationSeconds(item), sets: item.sets, reps: itemRepCount(item), volumeKg: itemVolumeKg(item),
    maxLoadKg: item.setDetails ? Math.max(...item.setDetails.map(set => set.loadKg)) : item.loadKg };
}
export type ComparedMetrics = ReturnType<typeof exerciseMetrics>;
const difference = <T extends Record<string, number>>(a: T, b: T): T => Object.fromEntries(Object.keys(a).map(key => [key, b[key] - a[key]])) as T;

/** Descriptive B minus A; absent exercises are not zero-performance records. */
export function compareSessions(a: Session, b: Session) {
  if (a.id === b.id) return null;
  const totalsA = { ...sessionDigest(a), minutes: a.minutes };
  const totalsB = { ...sessionDigest(b), minutes: b.minutes };
  const ids = [...new Set([...a.items.map(item => item.exerciseId), ...b.items.map(item => item.exerciseId)])];
  return { totalsA, totalsB, difference: difference(totalsA, totalsB),
    exercises: ids.map(exerciseId => {
      const itemA = a.items.find(item => item.exerciseId === exerciseId), itemB = b.items.find(item => item.exerciseId === exerciseId);
      const first = itemA ? exerciseMetrics(itemA) : null, second = itemB ? exerciseMetrics(itemB) : null;
      const measurementChanged=!!itemA&&!!itemB&&(itemA.setDetails?.[0].durationSeconds!==undefined)!==(itemB.setDetails?.[0].durationSeconds!==undefined);
      return { exerciseId, a: first, b: second, measurementChanged, difference: first && second && !measurementChanged ? difference(first, second) : null,
        legacy: !!((itemA && !itemA.setDetails) || (itemB && !itemB.setDetails)) };
    }),
  };
}
