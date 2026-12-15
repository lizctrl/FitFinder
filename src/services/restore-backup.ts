import { commitStoredTransaction, hasPendingRestore } from './storage';
import { createBackup, newBackupRoutines, routineSignature, previewTrainingImport, type Backup } from './backup';
import type { FavoritesStore } from '../state/favorites';
import { copyRoutine, type RoutinesStore } from '../state/routines';
import { copyTrainingData } from '../state/training';
import type { TrainingStore } from '../state/training';

export function restoreBackup(backup: Backup, favorites: FavoritesStore, routines: RoutinesStore, training: TrainingStore): { ok: boolean; message: string } {
  for (const store of [favorites, routines, training]) if (!store.isCurrent()) return { ok: false, message: `${store.warning || 'Los datos están protegidos.'} No se añadió ningún dato.` };
  const incoming = newBackupRoutines(routines.list, backup.routines);
  if (routines.list.length + incoming.length > 100) return { ok: false, message: 'Se superaría el límite de 100 rutinas. No se añadió ningún dato.' };
  if (backup.training && !training.canImportData(backup.training)) return { ok: false, message: 'Datos protegidos o límite de 1000 sesiones. No se añadió ningún dato.' };
  const current = training.data;
  const plans = routines.list;
  const signatures = new Map(plans.map(plan => [routineSignature(plan), plan]));
  const used = new Set(plans.map(plan => plan.id));
  const sources = new Map<string, string>();
  for (const original of backup.routines) {
    const signature = routineSignature(original);
    let target = signatures.get(signature);
    if (!target) {
      let id = original.id;
      while (used.has(id)) id = crypto.randomUUID();
      target = { ...copyRoutine(original), id }; used.add(id); plans.push(target); signatures.set(signature, target);
    }
    sources.set(original.id, target.id);
    original.groups?.forEach((group, index) => { const to = target.groups?.[index]; if (to) sources.set(`${original.id}/${group.id}`, `${target.id}/${to.id}`); });
  }
  const sessions = backup.training?.sessions.filter(session => !current.sessions.some(existing => existing.id === session.id)).map(session => ({ ...session, ...(session.source !== undefined && { source: session.source === 'manual' || session.source.startsWith('history:') ? session.source : sources.get(session.source) ?? session.source }) })) ?? [];
  const next = createBackup([...new Set([...favorites.list, ...backup.favorites])], plans, copyTrainingData({ version: 1, ...((current.visualModel??backup.training?.visualModel)!==undefined&&{visualModel:current.visualModel??backup.training?.visualModel}), preferences: current.preferences ?? backup.training?.preferences ?? null, sessions: [...current.sessions, ...sessions] }));
  const favoriteCount = backup.favorites.filter(id => !favorites.has(id)).length;
  const count = backup.training ? previewTrainingImport(current, backup.training).added : 0;
  if (!commitStoredTransaction([
    { key: 'fitfinder.favorites.v1', expected: favorites.persistedSnapshot, value: next.favorites },
    { key: 'fitfinder.routines.v1', expected: routines.persistedSnapshot, value: next.routines },
    { key: 'fitfinder.training.v1', expected: training.persistedSnapshot, value: next.training },
  ])) return { ok: false, message: 'No se pudo confirmar la restauración: almacenamiento sin espacio, bloqueado o cambiado. No se añadió ningún dato. Conserva el archivo y vuelve a intentarlo.' };
  favorites.acceptRestored(next.favorites); routines.acceptRestored(next.routines); training.acceptRestored(next.training!);
  return { ok: true, message: `Respaldo añadido: ${favoriteCount} favorito(s), ${incoming.length} rutinas y ${count} sesiones. ${hasPendingRestore() ? 'La restauración está protegida, pero falta completar el guardado. Conserva tu archivo y usa Reintentar guardado.' : 'Datos guardados en este navegador.'}` };
}
