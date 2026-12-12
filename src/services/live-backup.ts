import { MAX_BACKUP_BYTES } from './backup';
import { copyLiveWorkout, freezeLiveSetTimer, liveElapsedMs, liveRestRemainingMs, validLiveWorkout } from '../state/live-workout';
import type { LiveWorkout } from '../types/live-workout';

export const liveBackupLimitLabel = `${MAX_BACKUP_BYTES / 1024 / 1024} MiB`;
const portable = (value: LiveWorkout) => ['prepared', 'running', 'paused', 'interrupted', 'cancelled'].includes(value.status);

/** Freeze a copy, never the source. Cancelled sessions remain cancelled. */
export function stoppedLiveCopy(value: LiveWorkout, sampleNow: boolean, now = Date.now()): LiveWorkout {
  const copy = copyLiveWorkout(value);
  copy.elapsedMs = sampleNow ? liveElapsedMs(value, now) : value.elapsedMs;
  copy.runningSince = null;
  if (sampleNow) freezeLiveSetTimer(copy, now); else if (copy.setTimer) copy.setTimer.runningSince = null;
  if (copy.status === 'running') copy.status = 'interrupted';
  if (copy.rest) { copy.rest.remainingMs = sampleNow ? liveRestRemainingMs(value, now) : value.rest!.remainingMs; copy.rest.startedAt = null; }
  return copy;
}

export function serializeLiveBackup(value: LiveWorkout, allowed: ReadonlySet<string>, now = Date.now()): string {
  if (!validLiveWorkout(value, allowed) || !portable(value)) throw Error('Selecciona una sesión en curso o cancelada. Los entrenamientos completados se incluyen en el respaldo integral.');
  const text = JSON.stringify({ app: 'fitfinder-live', version: 1, exportedAt: new Date(now).toISOString(), workout: stoppedLiveCopy(value, true, now) }, null, 2);
  if (new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) throw Error(`La sesión supera el límite de ${liveBackupLimitLabel}. No se inició la descarga.`);
  return text;
}

export function parseLiveBackup(text: string, allowed: ReadonlySet<string>, now = Date.now()): LiveWorkout {
  if (new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) throw Error(`El archivo supera el límite de ${liveBackupLimitLabel}. No se modificó ningún dato.`);
  const value = JSON.parse(text);
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.app !== 'fitfinder-live' || value.version !== 1 || typeof value.exportedAt !== 'string' ||
      !Number.isFinite(Date.parse(value.exportedAt)) || new Date(value.exportedAt).toISOString() !== value.exportedAt || Date.parse(value.exportedAt) > now + 300000 ||
      !validLiveWorkout(value.workout, allowed) || !portable(value.workout)) throw Error('Selecciona un respaldo válido de sesión en curso o cancelada de FitFinder. No se modificó ningún dato.');
  return stoppedLiveCopy(value.workout, false, now);
}
