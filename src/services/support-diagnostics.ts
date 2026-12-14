/** Explicit allowlist: never serialize stores, browser identifiers, URLs or exception text. */
export interface DiagnosticInput {
  asset: unknown;
  editing: unknown;
  secure: unknown;
  locks: unknown;
  worker: unknown;
  collections: readonly { readable: unknown; pending: unknown }[];
}
export function supportDiagnostics(input: DiagnosticInput) {
  const flag = (value: unknown): boolean | null => typeof value === 'boolean' ? value : null;
  const states = ['checking', 'editing', 'readonly', 'waiting', 'unavailable'];
  const names = ['favorites', 'routines', 'training', 'live'] as const;
  return {
    format: 'fitfinder-technical-report', version: 1,
    startupAsset: typeof input.asset === 'string' && /^index-[A-Za-z0-9_-]+\.js$/.test(input.asset) && input.asset.length <= 120 ? input.asset : null,
    editing: typeof input.editing === 'string' && states.includes(input.editing) ? input.editing : 'unknown',
    capabilities: { secureContext: flag(input.secure), webLocks: flag(input.locks), serviceWorker: flag(input.worker) },
    collections: Object.fromEntries(names.map((name, index) => [name, {
      readable: flag(input.collections[index]?.readable), pendingSave: flag(input.collections[index]?.pending),
    }])),
  };
}
