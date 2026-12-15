import { isVisualModel, type VisualModel } from '../types/visual-model';
import { difficulties, equipmentOptions, muscleGroups } from '../types/exercise';
import { weekdays } from '../types/routine';
import { goals, validItemMeasurement, validSetDetails, copySessionItem, copyCompletedSet, type CompletedSet, type SessionItem, type Preferences, type Session, type SessionDetails, type TrainingData } from '../types/training';
import { canWriteData, writeAccessMessage, readStoredValue, writeStoredValue, removeStoredValue } from '../services/storage';

export const TRAINING_KEY = 'fitfinder.training.v1';
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const integer = (value: unknown, min: number, max: number): value is number => typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
const copyPreferences = (value: Preferences): Preferences => ({ goal: value.goal, level: value.level, days: [...value.days], minutes: value.minutes, equipment: [...value.equipment], focus: value.focus, precaution: value.precaution });
const copySession = (value: Session): Session => ({ id: value.id, date: value.date, name: value.name, minutes: value.minutes, items: value.items.map(copySessionItem), ...(value.source !== undefined && { source: value.source }), ...(value.durationSeconds !== undefined && { durationSeconds: value.durationSeconds }), ...(value.notes !== undefined && { notes: value.notes }) });
export function validPreferences(value: unknown): value is Preferences {
  if (!record(value)) return false;
  return goals.some(goal => goal === value.goal) && difficulties.some(level => level === value.level) &&
    Array.isArray(value.days) && value.days.length > 0 && value.days.length <= 7 && new Set(value.days).size === value.days.length && value.days.every(day => weekdays.some(entry => entry === day)) &&
    integer(value.minutes, 10, 120) && Array.isArray(value.equipment) && value.equipment.length > 0 && value.equipment.length <= equipmentOptions.length &&
    new Set(value.equipment).size === value.equipment.length && value.equipment.every(equipment => equipmentOptions.some(entry => entry === equipment)) &&
    (value.focus === '' || muscleGroups.some(group => group === value.focus)) && typeof value.precaution === 'boolean';
}
export function validSession(value: unknown, allowed: ReadonlySet<string>): value is Session {
  if (!record(value) || typeof value.id !== 'string' || !value.id || value.id.length > 100 ||
    typeof value.name !== 'string' || !value.name.trim() || value.name.length > 60 ||
    typeof value.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.date) ||
    !Number.isFinite(Date.parse(value.date)) || new Date(value.date).toISOString().slice(0, 10) !== value.date ||
    value.date > localDate() || (value.source !== undefined && (typeof value.source !== 'string' || value.source.length > 240)) || (value.durationSeconds !== undefined && !integer(value.durationSeconds, 0, 18000)) || (value.notes !== undefined && (typeof value.notes !== 'string' || value.notes.length > 2000)) || !integer(value.minutes, 1, 300) || !Array.isArray(value.items) || !value.items.length || value.items.length > allowed.size) return false;
  const ids = new Set<string>();
  return value.items.every(item => {
    if (!record(item) || item.repSide!==undefined || typeof item.exerciseId !== 'string' || !allowed.has(item.exerciseId) || ids.has(item.exerciseId) ||
      !integer(item.sets, 1, 50) || !validItemMeasurement(item as unknown as SessionItem) || typeof item.loadKg !== 'number' || !Number.isFinite(item.loadKg) || item.loadKg < 0 || item.loadKg > 1000 || (item.notes !== undefined && (typeof item.notes !== 'string' || item.notes.length > 1000)) || (item.setDetails !== undefined && !validSetDetails(item.setDetails, item.sets))) return false;
    ids.add(item.exerciseId);
    return true;
  });
}
export function validTrainingData(value: unknown, allowed: ReadonlySet<string>): value is TrainingData {
  return record(value) && value.version === 1 && (value.visualModel === undefined || isVisualModel(value.visualModel)) && (value.preferences === null || validPreferences(value.preferences)) &&
    Array.isArray(value.sessions) && value.sessions.length <= 1000 && value.sessions.every(session => validSession(session, allowed)) &&
    new Set(value.sessions.map(session => (session as Session).id)).size === value.sessions.length;
}
export const copyTrainingData = (value: TrainingData): TrainingData => ({ version: 1, ...(value.visualModel !== undefined && {visualModel:value.visualModel}), preferences: value.preferences ? copyPreferences(value.preferences) : null, sessions: value.sessions.map(copySession) });
export function localDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function createTraining(allowedIds: readonly string[]) {
  const allowed = new Set(allowedIds);
  let data: TrainingData = { version: 1, preferences: null, sessions: [] };
  let warning = '';
  let unsaved = false;
  let unreadable = false;
  const stored = readStoredValue(TRAINING_KEY);
  let persistedSnapshot = stored.ok ? JSON.stringify(stored.value) : undefined;
  if (!stored.ok) { warning = 'No pudimos leer tu perfil y sesiones.'; unreadable = true; }
  else if (stored.value !== null) {
    const value = stored.value;
    if (validTrainingData(value, allowed)) data = copyTrainingData(value);
    else { warning = 'El perfil o las sesiones guardadas tienen datos inválidos. Se ha bloqueado su modificación para conservarlos.'; unreadable = true; }
  }
  const persist = (): void => {
    const saved = writeStoredValue(TRAINING_KEY, data);
    unsaved = !saved;
    if (saved) persistedSnapshot = JSON.stringify(data);
    warning = saved ? '' : 'Los cambios de perfil y sesiones funcionan en esta sesión. No se pudieron guardar en el navegador.';
  };
  // Compare the last observed disk value, not the in-memory draft: quota failures
  // must remain recoverable without permitting a stale tab to replace newer data.
  const fresh = (eraseUnreadable = false): boolean => {
    if (!canWriteData()) { warning = writeAccessMessage(); return false; }
    const latest = readStoredValue(TRAINING_KEY);
    if (latest.ok && JSON.stringify(latest.value) === persistedSnapshot) return true;
    if (eraseUnreadable && unreadable && !stored.ok && stored.raw !== undefined && !latest.ok && latest.raw === stored.raw) return true;
    warning = 'El historial guardado cambió o no se pudo leer. No se aplicó esta acción. Exporta los datos de esta visita; los campos sin confirmar no se incluyen. Recarga después para revisar los datos de las otras pestañas.';
    return false;
  };
  function applyRecord(sessionId: string, exerciseId: string, values: Pick<SessionItem, 'sets' | 'reps' | 'loadKg' | 'setDetails'>, expected?: SessionItem): boolean {
    if (unreadable) return false;
    const index = data.sessions.findIndex(session => session.id === sessionId);
    const session = data.sessions[index];
    const current = session?.items.find(item => item.exerciseId === exerciseId);
    if (!session || !current) return false;
    if (expected && JSON.stringify(copySessionItem(current)) !== JSON.stringify(copySessionItem(expected))) {
      warning = 'Este registro cambió después de abrir el editor. Cancela y vuelve a abrirlo para revisar sus valores.'; return false;
    }
    const updated = copySession(session);
    const item = updated.items.find(item => item.exerciseId === exerciseId)!;
    Object.assign(item, { sets: values.sets, reps: values.reps, loadKg: values.loadKg });
    delete item.setDetails;
    if (values.setDetails !== undefined) item.setDetails = values.setDetails.map(copyCompletedSet);
    if (!validSession(updated, allowed)) return false;
    if (!fresh()) return false;
    data.sessions[index] = updated; persist(); return true;
  }
  const canImport = (value: unknown): value is TrainingData => {
    if (unreadable || !validTrainingData(value, allowed)) return false;
    return data.sessions.length + value.sessions.filter(session => !data.sessions.some(existing => existing.id === session.id)).length <= 1000;
  };
  return {
    get persistedSnapshot(): string | undefined { return persistedSnapshot; },
    isCurrent: () => !unreadable && fresh(),
    acceptRestored(value: TrainingData): void {
      data = copyTrainingData(value); unreadable = false; warning = ''; unsaved = false;
      persistedSnapshot = JSON.stringify(value);
    },
    get readable(): boolean { return !unreadable; },
    canImportData: canImport,
    get visualModel(): VisualModel { return data.visualModel??'neutral'; },
    get data(): TrainingData { return structuredClone(data); },
    get warning(): string { return warning; },
    get hasUnsavedChanges(): boolean { return unsaved; },
    retrySave(): boolean { if (!unsaved || unreadable || !fresh()) return false; persist(); return !unsaved; },
    saveVisualModel(value: VisualModel): boolean {
      if(unreadable || !isVisualModel(value) || !fresh())return false;
      data.visualModel=value; persist(); return !unsaved;
    },
    savePreferences(value: unknown): boolean {
      if (unreadable || !validPreferences(value) || !fresh()) return false;
      data.preferences = copyPreferences(value);
      persist();
      return true;
    },
    logWorkout(value: unknown): boolean {
      if (unreadable || !validSession(value, allowed) || data.sessions.length >= 1000 || data.sessions.some(session => session.id === value.id) || !fresh()) return false;
      data.sessions.push(copySession(value));
      persist();
      return true;
    },
    updateRecord(sessionId: string, exerciseId: string, sets: number, reps: number, loadKg: number, setDetails?: CompletedSet[], expected?: SessionItem): boolean {
      return applyRecord(sessionId, exerciseId, { sets, reps, loadKg, setDetails }, expected);
    },
    updateDetailedRecord(sessionId: string, exerciseId: string, details: unknown, expected?: SessionItem): boolean {
      if (!Array.isArray(details) || !validSetDetails(details, details.length)) return false;
      return applyRecord(sessionId, exerciseId, { sets: details.length, reps: details[0].reps, loadKg: Math.max(...details.map(set => set.loadKg)), setDetails: details }, expected);
    },
    updateSessionDetails(sessionId: string, values: SessionDetails, expected: Session): boolean {
      if (unreadable || !record(values) || !validSession(expected, allowed)) return false;
      const index = data.sessions.findIndex(session => session.id === sessionId);
      const current = data.sessions[index];
      if (!current) return false;
      if (JSON.stringify(copySession(current)) !== JSON.stringify(copySession(expected))) {
        warning = 'Esta sesión cambió después de abrir el editor. Cancela y vuelve a abrirla para revisar sus datos.'; return false;
      }
      const updated = copySession(current);
      Object.assign(updated, { name: values.name, date: values.date, minutes: values.minutes });
      delete updated.notes; delete updated.durationSeconds;
      if (values.notes !== undefined) updated.notes = values.notes;
      if (values.durationSeconds !== undefined) updated.durationSeconds = values.durationSeconds;
      if (!validSession(updated, allowed)) return false;
      if (!fresh()) return false;
      data.sessions[index] = copySession(updated); persist(); return true;
    },
    forget(): boolean {
      if (!fresh(true)) return false;
      if (!removeStoredValue(TRAINING_KEY)) { warning = 'No se pudieron borrar los datos guardados.'; return false; }
      data = { version: 1, preferences: null, sessions: [] };
      persistedSnapshot = 'null'; unsaved = false;
      unreadable = false;
      warning = '';
      return true;
    },
    importData(value: unknown): boolean {
      if (!canImport(value) || !fresh()) return false;
      const missing = value.sessions.filter(session => !data.sessions.some(existing => existing.id === session.id));
      data = { version: 1, ...((data.visualModel ?? value.visualModel) !== undefined && {visualModel:data.visualModel ?? value.visualModel}), preferences: data.preferences ?? (value.preferences ? copyPreferences(value.preferences) : null), sessions: [...data.sessions, ...missing.map(copySession)] };
      persist();
      return true;
    },
  };
}
export type TrainingStore = ReturnType<typeof createTraining>;
