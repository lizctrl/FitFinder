import { createBackup, parseBackup, MAX_BACKUP_BYTES, type Backup, type BackupResult } from './backup';
export const MAX_BACKUP_SET_BYTES = 64 * 1024 * 1024;
export interface BackupFile { name: string; text: string }
interface Part { app: 'fitfinder-parts'; version: 1; bundle: string; index: number; count: number; data: Backup }
const bytes = (text: string) => new TextEncoder().encode(text).length;

/** Compact JSON; larger histories use explicit, independently downloaded parts. */
export function backupFiles(data: Backup, limit = MAX_BACKUP_BYTES): BackupFile[] {
  const single = JSON.stringify(data);
  if (bytes(single) > MAX_BACKUP_SET_BYTES) throw Error('El conjunto supera 64 MB. Conserva esta visita y los originales.');
  if (bytes(single) <= limit) return [{ name: 'fitfinder-respaldo.json', text: single }];
  const chunks: Backup[] = [];
  let current = createBackup(data.favorites, [], data.training ? { version: 1, ...(data.training.visualModel!==undefined&&{visualModel:data.training.visualModel}), preferences: data.training.preferences, sessions: [] } : undefined);
  current.exportedAt = data.exportedAt;
  const empty = () => ({ ...createBackup([], [], data.training ? { version: 1 as const, preferences: null, sessions: [] } : undefined), exportedAt: data.exportedAt });
  let used = bytes(JSON.stringify(current)) + 512;
  const add = (kind: 'routine' | 'session', value: unknown) => {
    const append = (chunk: Backup) => { if (kind === 'routine') chunk.routines.push(value as Backup['routines'][number]); else chunk.training!.sessions.push(value as NonNullable<Backup['training']>['sessions'][number]); };
    const size = bytes(JSON.stringify(value)) + 1;
    if (used + size > limit) {
      chunks.push(current); current = empty(); used = bytes(JSON.stringify(current)) + 512;
      if (used + size > limit) throw Error('Un registro supera el tamaño por parte. Conserva el respaldo original.');
    }
    append(current); used += size;
  };
  for (const routine of data.routines) add('routine', routine);
  for (const session of data.training?.sessions ?? []) add('session', session);
  chunks.push(current);
  if (chunks.length > 128) throw Error('El respaldo supera 128 partes. Conserva los originales.');
  const bundle = crypto.randomUUID();
  const files = chunks.map((chunk, index) => {
    const part: Part = { app: 'fitfinder-parts', version: 1, bundle, index, count: chunks.length, data: chunk };
    const text = JSON.stringify(part);
    if (bytes(text) > limit) throw Error('La parte supera el límite. No se truncaron los datos.');
    return { name: `fitfinder-${bundle}-parte-${index + 1}-de-${chunks.length}.json`, text };
  });
  if (files.reduce((sum, file) => sum + bytes(file.text), 0) > MAX_BACKUP_SET_BYTES) throw Error('Las partes superan 64 MB en conjunto. Conserva los originales.');
  return files;
}
export function parseBackupFiles(texts: string[], ids: readonly string[]): BackupResult {
  const fail = (message: string): BackupResult => ({ ok: false, message });
  if (!texts.length || texts.length > 128) return fail('Selecciona un respaldo o todas sus partes (máximo 128).');
  if (texts.reduce((sum, text) => sum + bytes(text), 0) > MAX_BACKUP_SET_BYTES) return fail('El conjunto supera el límite de 64 MB. No se añadió ningún dato.');
  if (texts.some(text => bytes(text) > MAX_BACKUP_BYTES)) return fail('Cada archivo admite hasta 16 MB.');
  let values: unknown[];
  try { values = texts.map(text => JSON.parse(text) as unknown); } catch { return fail('El archivo no contiene un JSON válido.'); }
  if (texts.length === 1 && (values[0] as Part)?.app !== 'fitfinder-parts') return parseBackup(texts[0], ids);
  const parts = values as Part[];
  const first = parts[0];
  if (!first || first.app !== 'fitfinder-parts' || first.version !== 1 || typeof first.bundle !== 'string' || !first.bundle || first.bundle.length > 100 || !Number.isInteger(first.count) || first.count < 1 || first.count > 128 || parts.length !== first.count) return fail('Faltan partes o el conjunto no es válido. Selecciona todas las partes del mismo respaldo.');
  if (parts.some(part => !part || part.app !== first.app || part.version !== 1 || part.bundle !== first.bundle || part.count !== first.count || !Number.isInteger(part.index) || part.index < 0 || part.index >= first.count) || new Set(parts.map(part => part.index)).size !== first.count) return fail('Hay partes duplicadas, mezcladas o inválidas. No se añadió ningún dato.');
  const ordered = [...parts].sort((a, b) => a.index - b.index);
  const chunks: Backup[] = [];
  for (const part of ordered) {
    const result = parseBackup(JSON.stringify(part.data), ids);
    if (!result.ok) return result;
    if (chunks.length && (part.data.version !== chunks[0].version || part.data.exportedAt !== chunks[0].exportedAt || part.data.favorites.length || part.data.training?.preferences || part.data.training?.visualModel !== undefined)) return fail('Las partes no tienen metadatos consistentes.');
    chunks.push(result.data);
  }
  const merged = createBackup(chunks[0].favorites, chunks.flatMap(chunk => chunk.routines), chunks[0].training ? { version: 1, ...(chunks[0].training.visualModel!==undefined&&{visualModel:chunks[0].training.visualModel}), preferences: chunks[0].training.preferences, sessions: chunks.flatMap(chunk => chunk.training?.sessions ?? []) } : undefined);
  merged.exportedAt = chunks[0].exportedAt;
  // The complete set can exceed a per-file limit. Structural validation stays identical.
  return parseBackup(JSON.stringify(merged), ids, false);
}
