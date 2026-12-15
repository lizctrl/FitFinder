/** Optional adjacency markers: old plans have neither and remain unchanged. */
export type SupersetPosition = 'first' | 'second';
type Entry = { superset?: unknown; sets: number | readonly unknown[]; restSeconds?: number };
const rounds = (entry: Entry) => typeof entry.sets === 'number' ? entry.sets : entry.sets.length;
export function validSupersets(items: readonly Entry[]): boolean {
  for (let i = 0; i < items.length; i++) {
    if (items[i].superset === undefined) continue;
    const a = items[i], b = items[++i];
    if (a.superset !== 'first' || b?.superset !== 'second' || rounds(a) !== rounds(b) || (a.restSeconds ?? 60) !== (b.restSeconds ?? 60)) return false;
  }
  return true;
}
export function supersetStart(items: readonly { superset?: unknown }[], index: number): number {
  return items[index]?.superset === 'first' ? index : items[index]?.superset === 'second' ? index - 1 : -1;
}
export function supersetLabel(items: readonly { superset?: unknown }[], index: number): string {
  const start = supersetStart(items, index);
  return start < 0 ? '' : String.fromCharCode(64 + items.slice(0, start + 1).filter(item => item.superset === 'first').length);
}
/** Move whole pairs; a single exercise can never split a pair. */
export function moveSupersetBlock<T extends { superset?: unknown }>(items: T[], index: number, direction: -1 | 1): boolean {
  if (index < 0 || (direction !== -1 && direction !== 1)) return false;
  const blocks: T[][] = [];
  for (let i = 0; i < items.length; i++) blocks.push(items[i].superset === 'first' ? [items[i], items[++i]] : [items[i]]);
  const block = blocks.findIndex(values => values.includes(items[index]));
  if (!blocks[block + direction]) return false;
  [blocks[block], blocks[block + direction]] = [blocks[block + direction], blocks[block]];
  items.splice(0, items.length, ...blocks.flat()); return true;
}
export function unlinkSuperset(items: { superset?: unknown }[], index: number): void {
  const start = supersetStart(items, index);
  if (start >= 0) { delete items[start].superset; delete items[start + 1].superset; }
}
