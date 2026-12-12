/** Physical originals for private technical review, never a normal import file. */
export const RECOVERY_KEYS = ['fitfinder.favorites.v1', 'fitfinder.routines.v1', 'fitfinder.training.v1', 'fitfinder.restore.v1', 'fitfinder.live.v1'] as const;

export function recoveryOriginalsText(read: (key: string) => string | null = key => window.localStorage.getItem(key), now = new Date()): string {
  const keys: Record<string, string | null> = {};
  for (const key of RECOVERY_KEYS) keys[key] = read(key);
  // Refuse an observed changing collection instead of exporting a misleading mixture.
  for (const key of RECOVERY_KEYS) if (keys[key] !== read(key)) throw Error('Los originales cambiaron durante la lectura. Intenta descargarlos de nuevo; no se modificó ningún dato.');
  return JSON.stringify({ app: 'fitfinder-recovery', version: 1, exportedAt: now.toISOString(), keys }, null, 2);
}
