import type { RepSide } from '../types/training';
export type LoadMode = 'unspecified' | RepSide;
export const loadModes: readonly LoadMode[] = ['unspecified','each','left','right'];
export const loadModeLabel = (mode:LoadMode): string => ({unspecified:'Sin lado especificado',each:'Por cada lado (ambos iguales)',left:'Solo lado izquierdo',right:'Solo lado derecho'})[mode];
import { validItemMeasurement, itemDurationSeconds, validSetDetails, copySessionItem, itemRepCount, itemVolumeKg, itemBestWorkSet, type SessionItem } from '../types/training';
import { muscleGroups, type ExerciseSummary, type MuscleGroup } from '../types/exercise';
import { isRoutineDate } from '../types/routine';

export type ProgressPeriod = '7' | '30' | '90' | 'all';
export interface ProgressSummary {
  sessions: number;
  activeDays: number;
  minutes: number;
  sets: number;
  reps: number;
  volumeKg: number;
  loadedSets: number;
  zeroLoadSets: number;
  holdSeconds: number;
}
export interface ProgressRange { start: string; end: string; days: number }
export interface ProgressDay extends ProgressSummary { date: string }
export interface LoadPoint { date: string; maxLoadKg: number; records: number }
export interface PersonalRecord { date: string; loadKg: number; sets: number; reps: number }
export interface ExerciseProgress {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  records: number;
  sets: number;
  reps: number;
  volumeKg: number;
  maxLoadKg: number | null;
  loadSeries: LoadPoint[];
  personalRecords: PersonalRecord[];
  personalRecordBaselineKg: number | null;
  personalRecordCount: number;
}
export interface ProgressAnalytics {
  loadMode: LoadMode;
  period: ProgressPeriod;
  range: ProgressRange;
  summary: ProgressSummary;
  previous: (ProgressRange & { summary: ProgressSummary }) | null;
  comparison: Record<'sessions' | 'activeDays' | 'minutes' | 'sets' | 'reps' | 'volumeKg' | 'holdSeconds', { current: number; previous: number; delta: number; percent: number | null }> | null;
  activity: ProgressDay[];
  weekly: ProgressDay[];
  monthly: (ProgressSummary & { month: string })[];
  heatmap: ProgressDay[];
  heatmapRange: ProgressRange & { truncated: boolean };
  exercises: ExerciseProgress[];
  muscles: { group: MuscleGroup; sets: number; share: number }[];
  personalRecords: (PersonalRecord & { exerciseId: string; exerciseName: string })[];
  streak: { currentDays: number; longestDays: number; lastActiveDate: string | null };
  quality: { excludedSessions: number; excludedItems: number; unknownExerciseItems: number; duplicateSessionIds: number; futureSessions: number };
}

type Item = SessionItem;
interface Session { id: string; date: string; name: string; minutes: number; items: Item[] }
const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const integer = (value: unknown, min: number, max: number): value is number => typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
const zero = (): ProgressSummary => ({ sessions: 0, activeDays: 0, minutes: 0, sets: 0, reps: 0, volumeKg: 0, loadedSets: 0, zeroLoadSets: 0, holdSeconds: 0 });
const dateObject = (date: string) => new Date(`${date}T12:00:00Z`);
const shift = (date: string, days: number): string => {
  const value = dateObject(date);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};
const dayCount = (start: string, end: string): number => Math.round((dateObject(end).getTime() - dateObject(start).getTime()) / 86_400_000) + 1;
// Remove insignificant binary arithmetic noise without discarding tiny valid loads.
const cleanNumber = (value: number) => Number(value.toPrecision(15));
function summarize(sessions: readonly Session[]): ProgressSummary {
  const summary = zero();
  summary.sessions = sessions.length;
  summary.activeDays = new Set(sessions.map(session => session.date)).size;
  for (const session of sessions) {
    summary.minutes += session.minutes;
    for (const item of session.items) {
      summary.sets += item.sets;
      summary.reps += itemRepCount(item); summary.holdSeconds += itemDurationSeconds(item);
      summary.volumeKg += itemVolumeKg(item);
      if (item.setDetails) {
        summary.loadedSets += item.setDetails.filter(set => set.loadKg > 0).length;
        summary.zeroLoadSets += item.setDetails.filter(set => set.loadKg === 0).length;
      } else if (item.loadKg > 0) summary.loadedSets += item.sets;
      else summary.zeroLoadSets += item.sets;
    }
  }
  summary.volumeKg = cleanNumber(summary.volumeKg);
  return summary;
}
function bucket(sessions: readonly Session[], key: (date: string) => string) {
  const groups = new Map<string, Session[]>();
  for (const session of sessions) {
    const value = key(session.date);
    const group = groups.get(value) ?? [];
    group.push(session); groups.set(value, group);
  }
  return [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([date, values]) => ({ date, ...summarize(values) }));
}

/** Canonical validation shared by Progress and Body Intelligence. */
export function normalizeProgressSessions(input: readonly unknown[], catalogue: readonly ExerciseSummary[], referenceDate: string): { sessions: Session[]; quality: ProgressAnalytics['quality'] } {
  if (!isRoutineDate(referenceDate)) throw new Error('La fecha de referencia no es válida.');
  const quality: ProgressAnalytics['quality'] = { excludedSessions: 0, excludedItems: 0, unknownExerciseItems: 0, duplicateSessionIds: 0, futureSessions: 0 };
  const allowed = new Map(catalogue.map(exercise => [exercise.id, exercise]));
  const sessions: Session[] = [];
  const seen = new Set<string>();
  for (const value of input) {
    if (!record(value) || typeof value.id !== 'string' || !value.id || value.id.length > 100 || typeof value.name !== 'string' || !value.name.trim() || value.name.length > 60 || !isRoutineDate(value.date) || !integer(value.minutes, 1, 300) || !Array.isArray(value.items)) { quality.excludedSessions++; continue; }
    if (value.date > referenceDate) { quality.excludedSessions++; quality.futureSessions++; continue; }
    if (seen.has(value.id)) { quality.excludedSessions++; quality.duplicateSessionIds++; continue; }
    const items: Item[] = [];
    const itemIds = new Set<string>();
    for (const item of value.items) {
      if (!record(item) || typeof item.exerciseId !== 'string') { quality.excludedItems++; continue; }
      if (!allowed.has(item.exerciseId)) { quality.excludedItems++; quality.unknownExerciseItems++; continue; }
      if (itemIds.has(item.exerciseId) || !integer(item.sets, 1, 50) || !validItemMeasurement(item as unknown as SessionItem) || typeof item.loadKg !== 'number' || !Number.isFinite(item.loadKg) || item.loadKg < 0 || item.loadKg > 1000 || (item.notes !== undefined && (typeof item.notes !== 'string' || item.notes.length > 1000)) || (item.setDetails !== undefined && !validSetDetails(item.setDetails, item.sets))) { quality.excludedItems++; continue; }
      itemIds.add(item.exerciseId);
      items.push(copySessionItem(item as unknown as SessionItem));
    }
    if (!items.length) { quality.excludedSessions++; continue; }
    seen.add(value.id);
    sessions.push({ id: value.id, date: value.date, name: value.name, minutes: value.minutes, items });
  }
  sessions.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  return { sessions, quality };
}

/** Only completed-session records enter analytics; plans and future dates never do. */
export function buildProgressAnalytics(input: readonly unknown[], catalogue: readonly ExerciseSummary[], period: ProgressPeriod, referenceDate: string, loadMode: LoadMode = 'unspecified'): ProgressAnalytics {
  if (!isRoutineDate(referenceDate)) throw new Error('La fecha de referencia no es válida.');
  if(!loadModes.includes(loadMode))throw new Error('La modalidad de carga no es válida.');
  const bestWorkSet=(item:SessionItem)=>itemBestWorkSet(item,loadMode==='unspecified'?undefined:loadMode);
  if (!['7', '30', '90', 'all'].includes(period)) throw new Error('El período no es válido.');
  const { sessions, quality } = normalizeProgressSessions(input, catalogue, referenceDate);
  const allowed = new Map(catalogue.map(exercise => [exercise.id, exercise]));
  const requestedDays = period === 'all' ? null : Number(period);
  const rawStart = requestedDays === null ? sessions[0]?.date ?? referenceDate : shift(referenceDate, 1 - requestedDays);
  const start = rawStart < '0001-01-01' ? '0001-01-01' : rawStart;
  const range = { start, end: referenceDate, days: dayCount(start, referenceDate) };
  const selected = sessions.filter(session => session.date >= start);
  const summary = summarize(selected);
  const previousEnd = shift(start, -1);
  const previousStart = requestedDays === null ? null : shift(start, -requestedDays);
  const previous = requestedDays === null || !previousStart || previousStart < '0001-01-01' ? null : { start: previousStart, end: previousEnd, days: requestedDays, summary: summarize(sessions.filter(session => session.date >= previousStart && session.date <= previousEnd)) };
  const comparisonKeys = ['sessions', 'activeDays', 'minutes', 'sets', 'reps', 'volumeKg', 'holdSeconds'] as const;
  const comparison = previous ? Object.fromEntries(comparisonKeys.map(key => {
    const current = summary[key]; const baseline = previous.summary[key];
    return [key, { current, previous: baseline, delta: cleanNumber(current - baseline), percent: baseline ? cleanNumber((current - baseline) / baseline * 100) : null }];
  })) as NonNullable<ProgressAnalytics['comparison']> : null;
  const activity = bucket(selected, date => date);
  const weekly = bucket(selected, date => shift(date, -(dateObject(date).getUTCDay() + 6) % 7));
  const monthly = bucket(selected, date => date.slice(0, 7)).map(({ date, ...values }) => ({ month: date, ...values }));
  const heatmapDays = Math.min(365, range.days);
  const heatmapRange = { start: shift(referenceDate, 1 - heatmapDays), end: referenceDate, days: heatmapDays, truncated: heatmapDays < range.days };
  const byDate = new Map(activity.map(day => [day.date, day]));
  const heatmap = Array.from({ length: heatmapDays }, (_, index) => {
    const date = shift(heatmapRange.start, index);
    return byDate.get(date) ?? { date, ...zero() };
  });
  const groups = new Map<string, { date: string; sessionId: string; item: Item }[]>();
  for (const session of sessions) for (const item of session.items) {
    const group = groups.get(item.exerciseId) ?? [];
    group.push({ date: session.date, sessionId: session.id, item }); groups.set(item.exerciseId, group);
  }
  const exercises: ExerciseProgress[] = [];
  for (const [id, records] of groups) {
    const current = records.filter(record => record.date >= start);
    if (!current.length) continue;
    const exercise = allowed.get(id)!;
    const daily = new Map<string, typeof records>();
    for (const record of records) { const values = daily.get(record.date) ?? []; values.push(record); daily.set(record.date, values); }
    let high = 0;
    let baseline: number | null = null;
    const personalRecords: PersonalRecord[] = [];
    const loadSeries: LoadPoint[] = [];
    for (const [date, values] of daily) {
      const effective = values.map(value => bestWorkSet(value.item)).filter(value => value.sets > 0);
      if (!effective.length) continue;
      const best = effective.reduce((best, value) => value.loadKg > best.loadKg ? value : best);
      if (date >= start) loadSeries.push({ date, maxLoadKg: best.loadKg, records: effective.length });
      if (best.loadKg > high) {
        high = best.loadKg;
        if (date < start) baseline = high;
        else personalRecords.push({ date, loadKg: high, sets: best.sets, reps: best.reps });
      }
    }
    exercises.push({ id, name: exercise.name, muscleGroup: exercise.muscleGroup, records: current.length, sets: current.reduce((sum, record) => sum + record.item.sets, 0), reps: current.reduce((sum, record) => sum + itemRepCount(record.item), 0), volumeKg: cleanNumber(current.reduce((sum, record) => sum + itemVolumeKg(record.item), 0)), maxLoadKg: current.some(record => bestWorkSet(record.item).sets > 0) ? Math.max(...current.map(record => bestWorkSet(record.item)).filter(value => value.sets > 0).map(value => value.loadKg)) : null, loadSeries, personalRecords, personalRecordBaselineKg: baseline, personalRecordCount: personalRecords.length });
  }
  exercises.sort((a, b) => b.records - a.records || a.name.localeCompare(b.name, 'es'));
  const muscles = muscleGroups.map(group => {
    const sets = exercises.filter(exercise => exercise.muscleGroup === group).reduce((sum, exercise) => sum + exercise.sets, 0);
    return { group, sets, share: summary.sets ? sets / summary.sets : 0 };
  });
  const personalRecords = exercises.flatMap(exercise => exercise.personalRecords.map(record => ({ ...record, exerciseId: exercise.id, exerciseName: exercise.name }))).sort((a, b) => a.date.localeCompare(b.date) || a.exerciseName.localeCompare(b.exerciseName, 'es'));
  let longestDays = 0;
  let consecutive = 0;
  let last: string | null = null;
  for (const day of activity) {
    consecutive = last && shift(last, 1) === day.date ? consecutive + 1 : 1;
    longestDays = Math.max(longestDays, consecutive); last = day.date;
  }
  const currentDays = last && (last === referenceDate || last === shift(referenceDate, -1)) ? consecutive : 0;
  return { loadMode, period, range, summary, previous, comparison, activity, weekly, monthly, heatmap, heatmapRange, exercises, muscles, personalRecords, streak: { currentDays, longestDays, lastActiveDate: last }, quality };
}
