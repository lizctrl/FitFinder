import { canWriteData, writeAccessMessage, readStoredValue, writeStoredValue } from '../services/storage';

export const FAVORITES_KEY = 'fitfinder.favorites.v1';
export function createFavorites(validIds: readonly string[]) {
  const allowed = new Set(validIds);
  const stored = readStoredValue(FAVORITES_KEY);
  let warning = '';
  let unsaved = false;
  let readable = stored.ok;
  let ids = new Set<string>();
  if (!stored.ok) {
    warning = 'No pudimos leer tus favoritos. Se conservan los originales; descárgalos en Datos y respaldo para revisión.';
  } else if (stored.value !== null) {
    if (Array.isArray(stored.value)) {
      ids = new Set(stored.value.filter((id): id is string => typeof id === 'string' && allowed.has(id)));
      if (ids.size !== stored.value.length) readable = false;
      if (ids.size !== stored.value.length) warning = 'Hay favoritos duplicados o no válidos. La edición está protegida; descarga los originales en Datos y respaldo.';
    } else {
      readable = false;
      warning = 'Los favoritos guardados no tienen un formato válido. Se conservan los originales; descárgalos en Datos y respaldo para revisión.';
    }
  }
  let persistedSnapshot = stored.ok ? JSON.stringify(stored.value) : undefined;
  const fresh = (): boolean => {
    if (!canWriteData()) { warning = writeAccessMessage(); return false; }
    if (!readable) return false;
    const latest = readStoredValue(FAVORITES_KEY);
    if (latest.ok && JSON.stringify(latest.value) === persistedSnapshot) return true;
    warning = 'Los favoritos guardados cambiaron o no se pudieron leer. No se aplicó esta acción. Respalda los datos de esta visita antes de recargar.';
    return false;
  };
  const persist = (): boolean => {
    const saved = writeStoredValue(FAVORITES_KEY, [...ids]);
    unsaved = !saved;
    if (saved) persistedSnapshot = JSON.stringify([...ids]);
    return saved;
  };
  return {
    get readable(): boolean { return readable; },
    get persistedSnapshot(): string | undefined { return persistedSnapshot; },
    isCurrent: fresh,
    acceptRestored(value: readonly string[]): void { ids = new Set(value); persistedSnapshot = JSON.stringify(value); warning = ''; unsaved = false; },
    get list(): string[] { return [...ids]; },
    merge(incoming: readonly string[]): boolean {
      if (!fresh()) return false;
      incoming.filter(id => allowed.has(id)).forEach(id => ids.add(id));
      const saved = persist();
      warning = saved ? '' : 'No se pudieron guardar los favoritos importados. Permanecen disponibles solo en esta sesión.';
      return saved;
    },
    has: (id: string): boolean => ids.has(id),
    get size(): number { return ids.size; },
    get warning(): string { return warning; },
    get hasUnsavedChanges(): boolean { return unsaved; },
    retrySave(): boolean { if (!unsaved || !readable || !fresh()) return false; const saved = persist(); warning = saved ? '' : 'No se pudieron guardar los favoritos. Conserva esta visita y descarga un respaldo antes de cerrar.'; return saved; },
    toggle(id: string): boolean {
      if (!allowed.has(id) || !fresh()) return false;
      if (ids.has(id)) ids.delete(id); else ids.add(id);
      const saved = persist();
      warning = saved ? '' : 'No se pudieron guardar los cambios. Tus favoritos funcionan en esta sesión, pero podrían perderse al recargar.';
      return saved;
    },
  };
}

export type FavoritesStore = ReturnType<typeof createFavorites>;
