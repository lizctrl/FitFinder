import { validTrainingData, copyTrainingData } from '../state/training';
import type { TrainingData } from '../types/training';
import type { Routine } from '../types/routine';
import { copyRoutine, readRoutineGroups, readRoutineItems } from '../state/routines';

export const MAX_BACKUP_BYTES = 16 * 1024 * 1024;
export interface Backup {
  app: 'fitfinder';
  version: 1 | 2;
  training?: TrainingData;
  exportedAt: string;
  favorites: string[];
  routines: Routine[];
}
export type BackupResult = { ok: true; data: Backup } | { ok: false; message: string };
const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

/** All-or-nothing validation: a malformed file never partially changes the app. */
export function parseBackup(text: string, validIds: readonly string[], checkSize = true): BackupResult {
  const fail = (message: string): BackupResult => ({ ok: false, message });
  if (checkSize && new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) return fail('El respaldo supera el límite de 16 MB.');
  let data: unknown;
  try { data = JSON.parse(text) as unknown; } catch { return fail('El archivo no contiene un JSON válido.'); }
  if (!record(data) || data.app !== 'fitfinder' || (data.version !== 1 && data.version !== 2)) return fail('Selecciona un respaldo de FitFinder versión 1 o 2.');
  if (typeof data.exportedAt !== 'string' || !Number.isFinite(Date.parse(data.exportedAt))) return fail('El respaldo no tiene una fecha válida.');
  const allowed = new Set(validIds);
  if (!Array.isArray(data.favorites) || data.favorites.length > allowed.size || !data.favorites.every(id => typeof id === 'string' && allowed.has(id)) || new Set(data.favorites).size !== data.favorites.length) return fail('El respaldo contiene favoritos duplicados o desconocidos.');
  if (!Array.isArray(data.routines) || data.routines.length > 100) return fail('El respaldo debe contener un máximo de 100 rutinas.');
  if (data.version === 2 && !validTrainingData(data.training, allowed)) return fail('El perfil o las sesiones del respaldo no son válidos. No se añadió ningún dato.');
  const routines: Routine[] = [];
  const seen = new Set<string>();
  for (const value of data.routines) {
    if (!record(value) || typeof value.id !== 'string' || !value.id || value.id.length > 100 || seen.has(value.id) || typeof value.name !== 'string' || !value.name.trim() || value.name.trim().length > 60 || !Array.isArray(value.items) || value.items.length > allowed.size) return fail('Hay una rutina con nombre, identificador o ejercicios no válidos.');
    let invalid = false;
    const onInvalid = () => { invalid = true; };
    const items = readRoutineItems(value.items, allowed, onInvalid);
    const groups = readRoutineGroups(value.groups, allowed, onInvalid);
    if (invalid) return fail('Una rutina contiene grupos, ejercicios o series/repeticiones no válidas.');
    seen.add(value.id);
    if (value.isTemplate !== undefined && value.isTemplate !== true) return fail('La marca de plantilla no es válida.');
    routines.push({ id: value.id, name: value.name.trim(), items, ...(groups && { groups }), ...(value.isTemplate === true && { isTemplate: true as const }) });
  }
  return { ok: true, data: { app: 'fitfinder', version: data.version, exportedAt: data.exportedAt, favorites: [...data.favorites] as string[], routines, ...(data.version === 2 ? { training: copyTrainingData(data.training as TrainingData) } : {}) } };
}
export function createBackup(favorites: readonly string[], routines: readonly Routine[], training?: TrainingData): Backup {
  return { app: 'fitfinder', version: training ? 2 : 1, exportedAt: new Date().toISOString(), favorites: [...favorites], routines: routines.map(copyRoutine), ...(training ? { training: copyTrainingData(training) } : {}) };
}
// IDs are local identities. Comparing content makes repeated imports idempotent.
const itemSignature = ({ exerciseId, sets, reps, durationSeconds, repSide, restSeconds, superset }: Routine['items'][number]) => ({ exerciseId, sets, reps, durationSeconds, repSide, superset, restSeconds: restSeconds ?? 60 });
export const routineSignature = (routine: Routine): string => JSON.stringify({
  name: routine.name,
  isTemplate: routine.isTemplate === true,
  items: routine.items.map(itemSignature),
  groups: (routine.groups ?? []).map(group => ({ day: group.day, name: group.name, scheduledDate: group.scheduledDate, items: group.items.map(itemSignature) })),
});
export function newBackupRoutines(existing: readonly Routine[], incoming: readonly Routine[]): Routine[] {
  const signatures = new Set(existing.map(routineSignature));
  return incoming.filter(routine => {
    const signature = routineSignature(routine);
    if (signatures.has(signature)) return false;
    signatures.add(signature);
    return true;
  });
}

/** IDs identify completed sessions. Existing corrections always win. */
export function previewTrainingImport(existing: TrainingData, incoming: TrainingData) {
  const current = new Map(existing.sessions.map(session => [session.id, session]));
  let added = 0; let repeated = 0; let conflicts = 0;
  const conflictDetails: { current: TrainingData['sessions'][number]; incoming: TrainingData['sessions'][number] }[] = [];
  const canonical = (session: TrainingData['sessions'][number]) => copyTrainingData({ version: 1, preferences: null, sessions: [session] }).sessions[0];
  for (const session of incoming.sessions) {
    const previous = current.get(session.id);
    if (!previous) added++;
    else if (JSON.stringify(canonical(previous)) === JSON.stringify(canonical(session))) repeated++;
    else { conflicts++; conflictDetails.push({ current: canonical(previous), incoming: canonical(session) }); }
  }
  return { added, repeated, conflicts, conflictDetails, profile: !incoming.preferences ? 'none' : existing.preferences ? 'preserved' : 'added' } as const;
}
