import { canWriteData, readStoredValue, hasPendingRestore } from '../services/storage';
/** Unknown/unreadable drafts block destructive maintenance, not training. */
export function blocksOfflineMaintenance(hasPendingChanges = false): boolean {
  if (hasPendingChanges) return true;
  if (!canWriteData()) return true;
  if (hasPendingRestore()) return true;
  const stored = readStoredValue('fitfinder.live.v1');
  if (!stored.ok) return true;
  if (stored.value === null) return false;
  const value = stored.value as { version?: unknown; status?: unknown };
  return !value || value.version !== 1 || !(value.status === 'completed' || value.status === 'cancelled');
}
