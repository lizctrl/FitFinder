import { validSupersets, supersetStart, moveSupersetBlock, unlinkSuperset } from '../types/superset';
import { canWriteData, writeAccessMessage, readStoredValue, writeStoredValue } from '../services/storage';
import { isRoutineDate } from '../types/routine';
import type { LiveExercise, LivePreparation, LiveSet, LiveWorkout, LoadUnit } from '../types/live-workout';
import { validRepSide, isUnilateralExercise, type RepSide, validMeasurement, isTimedExercise, type Session } from '../types/training';
import { localDate, TRAINING_KEY, validTrainingData, copyTrainingData, type TrainingStore } from './training';

export const LIVE_WORKOUT_KEY = 'fitfinder.live.v1';
const MAX_ELAPSED_MS = 7 * 24 * 60 * 60 * 1000;
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const number = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const integer = (v: unknown, min: number, max: number): v is number => number(v, min, max) && Number.isInteger(v);
const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;
// Small clock corrections are tolerated; implausible future epochs are rejected.
const timestamp = (v: unknown): v is number => number(v, 1, Math.min(8.64e15, Date.now() + 300000));
const optionalTime = (v: unknown) => v === null || timestamp(v);
const active = (value: LiveWorkout) => ['prepared', 'running', 'paused', 'interrupted'].includes(value.status);
export const copyLiveWorkout = (value: LiveWorkout): LiveWorkout => structuredClone(value);
export const loadToKg = (value: number, unit: LoadUnit): number => unit === 'lb' ? value * 0.45359237 : value;
export const loadFromKg = (value: number, unit: LoadUnit): number => unit === 'lb' ? value / 0.45359237 : value;
export const liveElapsedMs = (value: LiveWorkout, now = Date.now()): number => Math.min(MAX_ELAPSED_MS, value.elapsedMs + (value.runningSince === null ? 0 : Math.max(0, now - value.runningSince)));
export const liveRestRemainingMs = (value: LiveWorkout, now = Date.now()): number => value.rest ? Math.max(0, value.rest.remainingMs - (value.rest.startedAt === null ? 0 : Math.max(0, now - value.rest.startedAt))) : 0;
export const liveSetElapsedMs = (value: LiveWorkout, now = Date.now()): number => value.setTimer ? Math.min((value.setTimer.targetSeconds ?? 3600)*1000, value.setTimer.elapsedMs + (value.setTimer.runningSince === null ? 0 : Math.max(0, now - value.setTimer.runningSince))) : 0;
export const liveSetRemainingMs = (value: LiveWorkout, now = Date.now()): number => value.setTimer?.targetSeconds === undefined ? 0 : Math.max(0,value.setTimer.targetSeconds*1000-liveSetElapsedMs(value,now));
export function freezeLiveSetTimer(value: LiveWorkout, now = Date.now()): void {
  if (value.setTimer) { value.setTimer.elapsedMs = liveSetElapsedMs(value, now); value.setTimer.runningSince = null; }
}
export function nextSupersetSet(value: LiveWorkout, index: number): { index: number; setId: string; round: number } | undefined {
  const start = supersetStart(value.exercises, index); if (start < 0) return;
  for (let round = 0; round < value.exercises[start].sets.length; round++) for (const i of [start, start + 1]) {
    const set = value.exercises[i].sets[round]; if (!set.completed) return {index:i,setId:set.id,round};
  }
}
function validSupersetProgress(exercises: LiveExercise[]): boolean {
  for (let i = 0; i < exercises.length; i++) if (exercises[i].superset === 'first') {
    let pending = false;
    for (let round = 0; round < exercises[i].sets.length; round++) for (const ex of [exercises[i], exercises[i + 1]]) {
      if (!ex.sets[round].completed) pending = true; else if (pending) return false;
    }
  }
  return true;
}
function validSet(v: unknown): v is LiveSet {
  return record(v) && text(v.id, 100) && !!v.id && validMeasurement(v.reps, v.durationSeconds) && validRepSide(v.repSide,v.durationSeconds) && number(v.loadKg, 0, 1000) &&
    (v.kind === 'warmup' || v.kind === 'work') && typeof v.completed === 'boolean' && text(v.notes, 300) &&
    (v.rpe === undefined || number(v.rpe, 1, 10)) && (v.rir === undefined || integer(v.rir, 0, 10));
}
export function validLiveWorkout(v: unknown, allowed: ReadonlySet<string>): v is LiveWorkout {
  if (!record(v) || v.version !== 1 || !text(v.id, 100) || !v.id || !integer(v.revision, 0, Number.MAX_SAFE_INTEGER) ||
    !text(v.name, 60) || !v.name.trim() || !isRoutineDate(v.date) || v.date > localDate() || !text(v.source, 240) ||
    (typeof v.status !== 'string' || !['prepared', 'running', 'paused', 'interrupted', 'completed', 'cancelled'].includes(v.status)) ||
    (v.unit !== 'kg' && v.unit !== 'lb') || !timestamp(v.preparedAt) || !optionalTime(v.startedAt) ||
    !optionalTime(v.runningSince) || !number(v.elapsedMs, 0, MAX_ELAPSED_MS) || !optionalTime(v.finishedAt) || !text(v.notes, 1000) ||
    !Array.isArray(v.exercises) || !v.exercises.length || v.exercises.length > allowed.size) return false;
  if ((v.status === 'running') !== (v.runningSince !== null)) return false;
  if (v.status === 'prepared' && v.startedAt !== null) return false;
  if (['running', 'paused', 'interrupted', 'completed'].includes(String(v.status)) && v.startedAt === null) return false;
  if (['completed', 'cancelled'].includes(String(v.status)) !== (v.finishedAt !== null)) return false;
  if (v.rest !== null && (!record(v.rest) || !number(v.rest.remainingMs, 0, 3600000) || !optionalTime(v.rest.startedAt) || (v.rest.startedAt !== null && v.status !== 'running'))) return false;
  const ids = new Set<string>(); const setIds = new Set<string>();
  const validExercises = v.exercises.every(ex => {
    if (!record(ex) || typeof ex.exerciseId !== 'string' || !allowed.has(ex.exerciseId) || ids.has(ex.exerciseId) ||
      !integer(ex.restSeconds, 0, 3600) || !text(ex.notes, 1000) || !Array.isArray(ex.sets) || !ex.sets.length || ex.sets.length > 50 || !ex.sets.every(validSet)) return false;
    if(ex.sets.some(set=>set.repSide!==undefined)&&!isUnilateralExercise(ex.exerciseId))return false;
    if (ex.sets.some(set => set.durationSeconds !== undefined) && (!isTimedExercise(ex.exerciseId) || ex.sets.some(set => set.durationSeconds === undefined))) return false;
    ids.add(ex.exerciseId);
    for (const set of ex.sets) { if (setIds.has(set.id)) return false; setIds.add(set.id); }
    return true;
  });
  if (!validExercises || !validSupersets(v.exercises as LiveExercise[]) || !validSupersetProgress(v.exercises as LiveExercise[])) return false;
  if (v.setTimer === undefined) return true;
  const timer = v.setTimer;
  if (!record(timer) || !text(timer.exerciseId,100) || !text(timer.setId,100) || !integer(timer.elapsedMs,0,3600000) || !optionalTime(timer.runningSince) ||
    !['running','paused','interrupted'].includes(String(v.status)) || (timer.runningSince !== null && v.status !== 'running') ||
    (timer.runningSince !== null && v.rest !== null)) return false;
  if (timer.targetSeconds === undefined) {
    if (timer.alarmId !== undefined || timer.noticeHandled !== undefined) return false;
  } else if (!integer(timer.targetSeconds,1,3600) || !text(timer.alarmId,100) || !timer.alarmId || timer.elapsedMs > timer.targetSeconds*1000 ||
    (timer.noticeHandled !== undefined && (timer.noticeHandled !== true || timer.runningSince !== null || timer.elapsedMs !== timer.targetSeconds*1000))) return false;
  const exercise = (v.exercises as LiveExercise[]).find(ex => ex.exerciseId === timer.exerciseId);
  const set = exercise?.sets.find(set => set.id === timer.setId);
  return !!set && set.durationSeconds !== undefined && !set.completed;
}
const newSet = (reps = 12, loadKg = 0, durationSeconds?: number, repSide?: RepSide): LiveSet => ({ id: crypto.randomUUID(), reps, ...(repSide!==undefined&&{repSide}), ...(durationSeconds !== undefined && { durationSeconds }), loadKg, kind: 'work', completed: false, notes: '' });
/** Read-only proposal; the original exercise remains available until explicit replacement. */
export function previewLiveReplacement(exercise: LiveExercise, replacement: string): LiveExercise {
  return { ...exercise, exerciseId: replacement, notes: '', sets: exercise.sets.map(set => {
    const { rpe, rir, repSide, durationSeconds, ...rest } = set;
    return { ...rest, completed: false, notes: '', loadKg: 0, reps: isTimedExercise(replacement) ? 0 : durationSeconds !== undefined ? 12 : set.reps, ...(isTimedExercise(replacement) && { durationSeconds: 30 }) };
  }) };
}
export function createLiveWorkout(allowedIds: readonly string[], clock: () => number = Date.now) {
  const allowed = new Set(allowedIds);
  let data: LiveWorkout | null = null;
  let warning = '';
  let unsaved = false;
  let recovery: { id: string; revision: number; exercises: LiveExercise[]; kind: 'removal' | 'replacement' } | null = null;
  let readable = true;
  let stale = false;
  let persistedRevision = -1;
  let persistedId: string | null = null;
  const stored = readStoredValue(LIVE_WORKOUT_KEY);
  if (!stored.ok || (stored.value !== null && !validLiveWorkout(stored.value, allowed))) {
    readable = false; warning = 'No pudimos leer el entrenamiento activo. Conservamos sus datos originales sin modificarlos.';
  } else if (stored.value) { data = copyLiveWorkout(stored.value as LiveWorkout); persistedRevision = data.revision; persistedId = data.id; }
  const persist = () => {
    if (!data) return;
    data.revision++;
    const saved = writeStoredValue(LIVE_WORKOUT_KEY, data);
    unsaved = !saved;
    if (saved) { persistedRevision = data.revision; persistedId = data.id; }
    warning = saved ? '' : 'El entrenamiento sigue en esta pestaña, pero no se pudo guardar. Descarga un respaldo antes de cerrar.';
  };
  // Another tab may have changed the session. Never silently overwrite its newer revision.
  const fresh = () => {
    if (!canWriteData()) { warning = writeAccessMessage(); return false; }
    if (stale) { warning = 'Otra pestaña cambió el entrenamiento. Respalda tu visita. Recarga antes de continuar.'; return false; }
    const latest = readStoredValue(LIVE_WORKOUT_KEY);
    if (!latest.ok) { warning = 'No pudimos comprobar el entrenamiento guardado. Inténtalo de nuevo.'; return false; }
    if (latest.value !== null && !validLiveWorkout(latest.value, allowed)) { readable = false; warning = 'El entrenamiento guardado no es válido. Conservamos los datos originales.'; return false; }
    if (latest.value && (latest.value.id !== persistedId || latest.value.revision !== persistedRevision)) {
      stale = true; warning = 'Otra pestaña cambió el entrenamiento. Respalda tu visita. Recarga antes de continuar.'; return false;
    }
    if (latest.value === null && persistedId !== null) { warning = 'Otra pestaña borró el entrenamiento guardado. Descarga tus cambios antes de continuar.'; return false; }
    return true;
  };
  const mutate = (fn: (value: LiveWorkout) => boolean) => {
    if (!readable || !data || !active(data) || !fresh()) return false;
    const draft = copyLiveWorkout(data);
    if (!fn(draft)) return false;
    const hasSuperset=draft.exercises.some(ex=>ex.superset);
    if (!validLiveWorkout(draft, allowed)) { if(hasSuperset)warning='Revisa los valores y el orden de la biserie. Para volver a pendientes, empieza por la última serie completada.'; return false; }
    data = draft; recovery = null; persist(); return true;
  };
  const rememberExerciseChange = (change: (value: LiveWorkout) => boolean, kind: 'removal' | 'replacement' = 'removal'): boolean => {
    const exercises = data ? copyLiveWorkout(data).exercises : null;
    const ok = mutate(change);
    if (ok && data && exercises) recovery = { id: data.id, revision: data.revision, exercises, kind };
    return ok;
  };
  const canUndoExerciseChange = () => !!(readable && !stale && data && active(data) && canWriteData() && recovery && recovery.id === data.id && recovery.revision === data.revision);
  const freeze = (value: LiveWorkout) => {
    value.elapsedMs = liveElapsedMs(value, clock()); value.runningSince = null;
    freezeLiveSetTimer(value, clock());
    if (value.rest) { value.rest.remainingMs = liveRestRemainingMs(value, clock()); value.rest.startedAt = null; }
  };
  // Reload means interruption, but wall-clock time up to reopening is retained.
  if (data?.status === 'running' && canWriteData()) { freeze(data); data.status = 'interrupted'; persist(); }
  const prepareExercises = (name: string, source: string, unit: LoadUnit, exercises: LiveExercise[]): boolean => {
    if (!readable || !fresh() || (data && active(data))) return false;
    const now = clock();
    const next: LiveWorkout = { version: 1, id: crypto.randomUUID(), revision: 0, name: name.trim(), source, date: localDate(new Date(now)), status: 'prepared', unit, preparedAt: now, startedAt: null, runningSince: null, elapsedMs: 0, finishedAt: null, notes: '', rest: null, exercises };
    if (!validLiveWorkout(next, allowed)) return false;
    data = next; recovery = null; persist(); return true;
  };
  return {
    get data(): LiveWorkout | null { return data ? copyLiveWorkout(data) : null; },
    get warning(): string { return warning; },
    get hasUnsavedChanges(): boolean { return unsaved; },
    retrySave(): boolean {
      if (!unsaved || !readable || !data || !fresh()) return false;
      const previousRecovery = recovery;
      persist();
      recovery = unsaved && previousRecovery ? { ...previousRecovery, revision: data.revision } : null;
      return !unsaved;
    },
    get readable(): boolean { return readable; },
    get canUndoRemoval(): boolean { return canUndoExerciseChange() && recovery?.kind === 'removal'; },
    undoRemoval(): boolean {
      if (!canUndoExerciseChange() || recovery?.kind !== 'removal') { warning = 'La eliminación ya no se puede deshacer: la sesión cambió o no tienes edición activa.'; return false; }
      const saved = recovery!;
      return mutate(v => { v.exercises = structuredClone(saved.exercises); return true; });
    },
    get canUndoReplacement(): boolean { return canUndoExerciseChange() && recovery?.kind === 'replacement'; },
    undoReplacement(): boolean {
      if (!canUndoExerciseChange() || recovery?.kind !== 'replacement') { warning = 'La sustitución ya no se puede deshacer: la sesión cambió o no tienes edición activa.'; return false; }
      const saved = recovery!;
      return mutate(v => { v.exercises = structuredClone(saved.exercises); return true; });
    },
    get isActive(): boolean { return !!data && active(data); },
    prepare(value: LivePreparation): boolean {
      if (!readable || !fresh() || (data && active(data)) || !value || !text(value.name, 60) || !value.name.trim() || !Array.isArray(value.items) || !value.items.length || value.items.length > allowed.size ||
        !value.items.every(item => record(item) && typeof item.exerciseId === 'string' && allowed.has(item.exerciseId) && integer(item.sets, 1, 50) && validMeasurement(item.reps, item.durationSeconds) && validRepSide(item.repSide,item.durationSeconds) && (item.repSide===undefined||isUnilateralExercise(item.exerciseId)) && (item.durationSeconds === undefined || isTimedExercise(item.exerciseId)) && (item.restSeconds === undefined || integer(item.restSeconds, 0, 3600)))) return false;
      if (!validSupersets(value.items)) return false;
      return prepareExercises(value.name, value.source ?? '', value.unit ?? 'kg', value.items.map(item => ({ ...(item.superset && {superset:item.superset}), exerciseId: item.exerciseId, restSeconds: item.restSeconds ?? 60, notes: '', sets: Array.from({ length: item.sets }, () => newSet(item.reps, 0, item.durationSeconds, item.repSide)) })));
    },
    repeat(session: Session, training: TrainingStore): boolean {
      // Re-read history before copying: a stale preview must never silently use old values.
      const stored = readStoredValue(TRAINING_KEY);
      const latest = stored.ok ? stored.value ?? { version: 1, preferences: null, sessions: [] } : null;
      if (!stored.ok || !validTrainingData(latest, allowed) || !training.isCurrent()) {
        warning = 'El historial guardado cambió o no se puede leer. Recarga y revisa la sesión antes de repetirla.'; return false;
      }
      const current = training.data.sessions.find(item => item.id === session?.id);
      if (!current || JSON.stringify(current) !== JSON.stringify(session) || !validTrainingData({ version: 1, preferences: null, sessions: [session] }, allowed)) {
        warning = 'La sesión cambió. Vuelve a seleccionarla para revisar sus valores.'; return false;
      }
      return prepareExercises(session.name, `history:${session.id}`, 'kg', session.items.map(item => ({
        exerciseId: item.exerciseId, restSeconds: 60, notes: '',
        sets: (item.setDetails ?? Array.from({ length: item.sets }, () => ({ reps: item.reps, loadKg: item.loadKg, kind: 'work' as const }))).map(set => ({ ...newSet(set.reps, set.loadKg, 'durationSeconds' in set ? set.durationSeconds : undefined, 'repSide' in set ? set.repSide : undefined), kind: set.kind })),
      })));
    },
    start(): boolean { return mutate(v => { if (v.status !== 'prepared') return false; v.status = 'running'; v.startedAt = clock(); v.runningSince = clock(); v.date = localDate(new Date(clock())); return true; }); },
    pause(): boolean { return mutate(v => { if (v.status !== 'running') return false; freeze(v); v.status = 'paused'; return true; }); },
    interrupt(): boolean { return mutate(v => { if (v.status !== 'running') return false; freeze(v); v.status = 'interrupted'; return true; }); },
    resume(): boolean { return mutate(v => { if (!['paused', 'interrupted'].includes(v.status)) return false; v.status = 'running'; v.runningSince = clock(); if (v.rest && v.rest.remainingMs) v.rest.startedAt = clock(); return true; }); },
    restoreCancelled(): boolean {
      if (!readable || data?.status !== 'cancelled' || !fresh()) return false;
      const draft = copyLiveWorkout(data);
      draft.status = draft.startedAt === null ? 'prepared' : 'paused';
      draft.finishedAt = null; draft.runningSince = null;
      if (!validLiveWorkout(draft, allowed)) return false;
      data = draft; recovery = null; persist(); return true;
    },
    cancel(): boolean { return mutate(v => { if (v.setTimer) { warning = 'Aplica o descarta el cronómetro antes de cancelar el entrenamiento.'; return false; } freeze(v); v.status = 'cancelled'; v.finishedAt = clock(); v.rest = null; delete v.setTimer; return true; }); },
    correctElapsedSeconds(seconds: number): boolean { return mutate(v => {
      if (!['paused', 'interrupted'].includes(v.status) || v.setTimer || !integer(seconds, 0, 18000)) return false;
      v.elapsedMs = seconds * 1000; return true;
    }); },
    setUnit(unit: LoadUnit): boolean { return mutate(v => { v.unit = unit; return true; }); },
    setNotes(notes: string): boolean { return mutate(v => { v.notes = notes; return true; }); },
    updateExercise(exerciseId: string, patch: Partial<Pick<LiveExercise, 'notes' | 'restSeconds'>>): boolean { return mutate(v => { const ex = v.exercises.find(ex => ex.exerciseId === exerciseId); if (!ex) return false; if (patch.notes !== undefined) ex.notes = patch.notes; if (patch.restSeconds !== undefined) { ex.restSeconds = patch.restSeconds; const start = supersetStart(v.exercises, v.exercises.indexOf(ex)); if (start >= 0) for (const peer of v.exercises.slice(start,start+2)) peer.restSeconds = patch.restSeconds; } return true; }); },
    updateSet(exerciseId: string, setId: string, patch: Partial<Omit<LiveSet, 'id'>>): boolean { return mutate(v => { const set = v.exercises.find(ex => ex.exerciseId === exerciseId)?.sets.find(set => set.id === setId); if (!set) return false; for (const key of ['repSide', 'durationSeconds', 'reps', 'loadKg', 'kind', 'completed', 'rpe', 'rir', 'notes'] as const) if (key in patch) Object.assign(set, { [key]: patch[key] }); return true; }); },
    copyPendingValues(exerciseId: string, values: { reps: number; loadKg: number; durationSeconds?: number; repSide?: RepSide }): boolean { return mutate(v => {
      const ex = v.exercises.find(ex => ex.exerciseId === exerciseId);
      const pending = ex?.sets.filter(set => !set.completed);
      if (!pending?.length || v.setTimer?.exerciseId === exerciseId || !validMeasurement(values.reps, values.durationSeconds) || !validRepSide(values.repSide, values.durationSeconds) || !number(values.loadKg, 0, 1000) || pending.some(set => (set.durationSeconds !== undefined) !== (values.durationSeconds !== undefined) || set.repSide !== values.repSide)) return false;
      for (const set of pending) { set.reps = values.reps; set.loadKg = values.loadKg; if (values.durationSeconds !== undefined) set.durationSeconds = values.durationSeconds; }
      return true;
    }); },
    useDuration(exerciseId: string): boolean { return mutate(v => { const ex = v.exercises.find(ex => ex.exerciseId === exerciseId); if (!ex || v.setTimer?.exerciseId===exerciseId || !isTimedExercise(exerciseId) || ex.sets.some(set => set.completed)) return false; ex.sets = ex.sets.map(set => ({ ...set, reps: 0, durationSeconds: 30 })); return true; }); },
    completeSet(exerciseId: string, setId: string): boolean { return mutate(v => {
      if(v.setTimer){warning='Usa el tiempo medido o descarta el cronómetro antes de completar una serie.';return false;}
      if (v.status !== 'running') return false;
      const index = v.exercises.findIndex(ex => ex.exerciseId === exerciseId), ex = v.exercises[index];
      const set = ex?.sets.find(set => set.id === setId); if (!ex || !set || set.completed) return false;
      if (ex.superset && nextSupersetSet(v,index)?.setId !== setId) { warning='Completa primero el ejercicio pendiente de esta ronda de biserie.'; return false; }
      set.completed = true;
      v.rest = ex.superset === 'first' ? null : {remainingMs:ex.restSeconds * 1000,startedAt:clock()}; return true;
    }); },
    addExercise(exerciseId: string): boolean { return mutate(v => { if (!allowed.has(exerciseId) || v.exercises.some(ex => ex.exerciseId === exerciseId)) return false; v.exercises.push({ exerciseId, restSeconds: 60, notes: '', sets: [isTimedExercise(exerciseId) ? newSet(0, 0, 30) : newSet()] }); return true; }); },
    removeExercise(exerciseId: string): boolean { return rememberExerciseChange(v => { if (v.setTimer?.exerciseId===exerciseId || v.exercises.length <= 1 || !v.exercises.some(ex => ex.exerciseId === exerciseId)) return false; unlinkSuperset(v.exercises, v.exercises.findIndex(ex => ex.exerciseId === exerciseId)); v.exercises = v.exercises.filter(ex => ex.exerciseId !== exerciseId); return true; }); },
    moveExercise(exerciseId: string, direction: -1 | 1): boolean { return mutate(v => moveSupersetBlock(v.exercises, v.exercises.findIndex(ex => ex.exerciseId === exerciseId), direction)); },
    replaceExercise(exerciseId: string, replacement: string): boolean { return rememberExerciseChange(v => {
      const index = v.exercises.findIndex(ex => ex.exerciseId === exerciseId); const ex = v.exercises[index];
      if (!ex || v.setTimer?.exerciseId === exerciseId || !allowed.has(replacement) || v.exercises.some(ex => ex.exerciseId === replacement) || ex.sets.some(set => set.completed)) return false;
      v.exercises[index] = previewLiveReplacement(ex, replacement); return true;
    }, 'replacement'); },
    addSet(exerciseId: string): boolean { return mutate(v => { const ex = v.exercises.find(ex => ex.exerciseId === exerciseId); if (!ex || ex.superset || ex.sets.length >= 50) return false; const prev = ex.sets.at(-1); ex.sets.push(newSet(prev?.reps, prev?.loadKg, prev?.durationSeconds, prev?.repSide)); return true; }); },
    removeSet(exerciseId: string, setId: string): boolean { return rememberExerciseChange(v => { const ex = v.exercises.find(ex => ex.exerciseId === exerciseId); if (!ex || ex.superset || v.setTimer?.setId===setId || ex.sets.length <= 1 || !ex.sets.some(set => set.id === setId)) return false; ex.sets = ex.sets.filter(set => set.id !== setId); return true; }); },
    startSetTimer(exerciseId: string, setId: string, targetSeconds?: number): boolean { return mutate(v => {
      const index=v.exercises.findIndex(ex=>ex.exerciseId===exerciseId);
      if(v.exercises[index]?.superset && nextSupersetSet(v,index)?.setId!==setId)return false;
      const set=v.exercises[index]?.sets.find(set=>set.id===setId);
      if(v.status!=='running'||v.setTimer||!set||set.completed||set.durationSeconds===undefined||(targetSeconds!==undefined&&!integer(targetSeconds,1,3600)))return false;
      v.rest=null;v.setTimer={exerciseId,setId,elapsedMs:0,runningSince:clock(),...(targetSeconds!==undefined&&{targetSeconds,alarmId:crypto.randomUUID()})};return true;
    }); },
    pauseSetTimer(): boolean { return mutate(v => { if(!v.setTimer||v.setTimer.runningSince===null)return false;freezeLiveSetTimer(v,clock());return true; }); },
    resumeSetTimer(): boolean { return mutate(v => { if(v.status!=='running'||!v.setTimer||v.setTimer.runningSince!==null||(v.setTimer.targetSeconds!==undefined&&liveSetRemainingMs(v,clock())===0))return false;v.rest=null;v.setTimer.runningSince=clock();return true; }); },
    resetSetTimer(): boolean { return mutate(v => { if(!v.setTimer)return false;v.setTimer.elapsedMs=0;v.setTimer.runningSince=null;delete v.setTimer.noticeHandled;if(v.setTimer.targetSeconds!==undefined)v.setTimer.alarmId=crypto.randomUUID();return true; }); },
    settleSetCountdown(): 'unchanged' | 'saved' | 'unsaved' {
      if(!data?.setTimer||data.setTimer.targetSeconds===undefined||data.setTimer.noticeHandled||data.setTimer.runningSince===null||data.status!=='running'||liveSetRemainingMs(data,clock())>0)return 'unchanged';
      const changed=mutate(v=>{freezeLiveSetTimer(v,clock());v.setTimer!.noticeHandled=true;return true;});
      return !changed?'unchanged':warning?'unsaved':'saved';
    },
    discardSetTimer(): boolean { return mutate(v => { if(!v.setTimer)return false;delete v.setTimer;return true; }); },
    applySetTimer(): boolean { return mutate(v => {
      if(!v.setTimer)return false;const seconds=Math.floor(liveSetElapsedMs(v,clock())/1000);
      if(seconds<1){warning='Cronometra al menos un segundo antes de usar el tiempo.';return false;}
      const set=v.exercises.find(ex=>ex.exerciseId===v.setTimer!.exerciseId)?.sets.find(set=>set.id===v.setTimer!.setId);
      if(!set||set.completed||set.durationSeconds===undefined)return false;set.durationSeconds=seconds;delete v.setTimer;return true;
    }); },
    setElapsedMs(now=clock()): number { return data?liveSetElapsedMs(data,now):0; },
    setRemainingMs(now=clock()): number { return data?liveSetRemainingMs(data,now):0; },
    startRest(seconds: number): boolean { return mutate(v => { if (v.setTimer || v.status !== 'running' || !integer(seconds, 0, 3600)) return false; v.rest = { remainingMs: seconds * 1000, startedAt: clock() }; return true; }); },
    pauseRest(): boolean { return mutate(v => { if (!v.rest) return false; v.rest.remainingMs = liveRestRemainingMs(v, clock()); v.rest.startedAt = null; return true; }); },
    resumeRest(): boolean { return mutate(v => { if (v.setTimer || !v.rest || v.status !== 'running') return false; v.rest.startedAt = clock(); return true; }); },
    adjustRest(seconds: number): boolean { return mutate(v => { if (!v.rest || !integer(seconds, -3600, 3600)) return false; const paused = v.rest.startedAt === null; v.rest.remainingMs = Math.max(0, Math.min(3600000, liveRestRemainingMs(v, clock()) + seconds * 1000)); v.rest.startedAt = paused ? null : clock(); return true; }); },
    elapsedMs(now = clock()): number { return data ? liveElapsedMs(data, now) : 0; },
    restRemainingMs(now = clock()): number { return data ? liveRestRemainingMs(data, now) : 0; },
    canImport(value: unknown): value is LiveWorkout { return readable && validLiveWorkout(value, allowed) && fresh() && (!data || !active(data)); },
    importData(value: unknown): boolean {
      if (!readable || !validLiveWorkout(value, allowed) || (data && active(data))) return false;
      if (!fresh()) return false;
      data = copyLiveWorkout(value); recovery = null;
      if (data.status === 'running') { freeze(data); data.status = 'interrupted'; }
      persist(); return true;
    },
    finish(training: TrainingStore): boolean {
      if (!data || !['running', 'paused', 'interrupted', 'completed'].includes(data.status) || !fresh()) return false;
      if (liveElapsedMs(data, clock()) > 18000000) { warning = 'El registro admite hasta cinco horas de entrenamiento. Conserva el respaldo del entrenamiento activo.'; return false; }
      const storedTraining = readStoredValue(TRAINING_KEY);
      if (!storedTraining.ok || (storedTraining.value !== null && !validTrainingData(storedTraining.value, allowed))) { warning = 'No se pudo comprobar el historial guardado. El entrenamiento sigue protegido aquí.'; return false; }
      if (!training.isCurrent()) { warning = 'El historial cambió en otra pestaña. Recarga para recuperarlo antes de finalizar.'; return false; }
      if(data.setTimer){warning='Usa el tiempo medido o descarta el cronómetro antes de finalizar.';return false;}
      const session = completedLiveSession(data, clock());
      if (!session) return false;
      const existing = training.data.sessions.find(entry => entry.id === session.id);
      if (!existing && !training.logWorkout(session)) return false;
      if (existing && training.warning) training.importData(training.data);
      if (training.warning) { warning = 'No se pudo guardar el registro final. Conservamos el entrenamiento activo; reintenta o descarga un respaldo antes de cerrar.'; return false; }
      if (existing && data.status !== 'completed' && JSON.stringify(copyTrainingData({ version: 1, preferences: null, sessions: [existing] }).sessions[0].items) !== JSON.stringify(copyTrainingData({ version: 1, preferences: null, sessions: [session] }).sessions[0].items)) { warning = 'Ya existe un registro con este identificador. Se conservó sin reemplazarlo.'; return false; }
      if (data.status !== 'completed') { recovery = null; freeze(data); data.status = 'completed'; data.finishedAt = clock(); data.rest = null; persist(); }
      return true;
    },
  };
}
export function completedLiveSession(value: LiveWorkout, now = Date.now()): Session | null {
  const items = value.exercises.flatMap(ex => {
    const completed = ex.sets.filter(set => set.completed);
    if (!completed.length) return [];
    return [{ exerciseId: ex.exerciseId, ...(ex.notes ? { notes: ex.notes } : {}), sets: completed.length, reps: completed[0].reps, loadKg: Math.max(...completed.map(set => set.loadKg)),
      setDetails: completed.map(set => ({ ...(set.repSide!==undefined&&{repSide:set.repSide}), reps: set.reps, ...(set.durationSeconds !== undefined && { durationSeconds: set.durationSeconds }), loadKg: set.loadKg, kind: set.kind, ...(set.rpe !== undefined ? { rpe: set.rpe } : {}), ...(set.rir !== undefined ? { rir: set.rir } : {}), ...(set.notes ? { note: set.notes } : {}) })) }];
  });
  if (!items.length) return null;
  return { id: value.id, ...(value.source ? { source: value.source } : {}), date: value.date, name: value.name, minutes: Math.max(1, Math.min(300, Math.round(liveElapsedMs(value, now) / 60000))), durationSeconds: Math.min(18000, Math.floor(liveElapsedMs(value, now) / 1000)), ...(value.notes ? { notes: value.notes } : {}), items };
}
export type LiveWorkoutStore = ReturnType<typeof createLiveWorkout>;
