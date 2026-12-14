import { copyTrainingData, validTrainingData } from '../state/training';
import { MAX_BACKUP_BYTES } from './backup';
export type TrainingExport = { ok: true; text: string; sessions: number } | { ok: false; reason: 'unreadable' | 'invalid' | 'oversized' };
/** A standalone file must be complete and accepted by its corresponding importer. */
export function prepareTrainingExport(readable: boolean, value: unknown, ids: readonly string[]): TrainingExport {
  if (!readable) return { ok: false, reason: 'unreadable' };
  if (!validTrainingData(value, new Set(ids))) return { ok: false, reason: 'invalid' };
  const text = JSON.stringify(copyTrainingData(value), null, 2);
  if (new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) return { ok: false, reason: 'oversized' };
  return { ok: true, text, sessions: value.sessions.length };
}
