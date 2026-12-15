import { validSupersets, supersetStart, moveSupersetBlock, unlinkSuperset } from '../types/superset';
import { validRepSide, isUnilateralExercise, type RepSide, validMeasurement, isTimedExercise } from '../types/training';
import { canWriteData, writeAccessMessage, readStoredValue, writeStoredValue } from '../services/storage';
import { weekdays, isRoutineDate, routineDateDay, type Routine, type RoutineGroup, type RoutineItem, type RoutineResult, type Weekday } from '../types/routine';

export const ROUTINES_KEY = 'fitfinder.routines.v1';
export const validSets = (value: number): boolean => Number.isInteger(value) && value >= 1 && value <= 50;
export const validRest = (value: number): boolean => Number.isInteger(value) && value >= 0 && value <= 300;
export const validReps = (value: number): boolean => Number.isInteger(value) && value >= 1 && value <= 100;
const validName = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= 60;
const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

export const isWeekday = (day: unknown): day is Weekday => weekdays.some(value => value === day);
const copyItems = (items: RoutineItem[]): RoutineItem[] => items.map(item => ({ ...item }));
export const copyRoutine = (routine: Routine): Routine => ({
  ...routine,
  items: copyItems(routine.items),
  ...(routine.groups && { groups: routine.groups.map(group => ({ ...group, items: copyItems(group.items) })) }),
});

export function readRoutineItems(value: unknown, allowed: ReadonlySet<string>, onInvalid: () => void): RoutineItem[] {
  if (!Array.isArray(value)) { onInvalid(); return []; }
  const items: RoutineItem[] = [];
  const ids = new Set<string>();
  for (const item of value) {
    if (!record(item) || typeof item.exerciseId !== 'string' || !allowed.has(item.exerciseId) || ids.has(item.exerciseId) || typeof item.sets !== 'number' || !validSets(item.sets) || !validMeasurement(item.reps, item.durationSeconds) || !validRepSide(item.repSide,item.durationSeconds) || (item.repSide!==undefined&&!isUnilateralExercise(item.exerciseId as string)) || (item.durationSeconds !== undefined && !isTimedExercise(item.exerciseId as string))) { onInvalid(); continue; }
    ids.add(item.exerciseId);
    if (item.restSeconds !== undefined && (typeof item.restSeconds !== 'number' || !validRest(item.restSeconds))) { onInvalid(); continue; }
    items.push({ ...(item.superset !== undefined && {superset: item.superset as 'first' | 'second'}), ...(item.repSide!==undefined&&{repSide:item.repSide as RepSide}), exerciseId: item.exerciseId, sets: item.sets, reps: item.reps as number, ...(item.durationSeconds !== undefined && { durationSeconds: item.durationSeconds as number }), ...(item.restSeconds !== undefined && { restSeconds: item.restSeconds as number }) });
  }
  if (!validSupersets(items)) { onInvalid(); for(const item of items)delete item.superset; }
  return items;
}

export function readRoutineGroups(value: unknown, allowed: ReadonlySet<string>, onInvalid: () => void): RoutineGroup[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) { onInvalid(); return undefined; }
  const groups: RoutineGroup[] = [];
  const ids = new Set<string>();
  for (const group of value) {
    if (!record(group) || typeof group.id !== 'string' || !group.id || group.id.length > 100 || ids.has(group.id) || !isWeekday(group.day) || !validName(group.name) || !Array.isArray(group.items)) { onInvalid(); continue; }
    ids.add(group.id);
    const validDate = group.scheduledDate === undefined || (isRoutineDate(group.scheduledDate) && routineDateDay(group.scheduledDate) === group.day);
    if (!validDate) onInvalid();
    groups.push({ id: group.id, day: group.day, name: group.name.trim(), items: readRoutineItems(group.items, allowed, onInvalid), ...(validDate && group.scheduledDate !== undefined && { scheduledDate: group.scheduledDate as string }) });
  }
  return groups.length ? groups : undefined;
}

export function createRoutines(validExerciseIds: readonly string[]) {
  const allowed = new Set(validExerciseIds);
  const stored = readStoredValue(ROUTINES_KEY);
  let routines: Routine[] = [];
  let warning = '';
  let unsaved = false;
  let readable = stored.ok;
  if (!stored.ok) warning = 'No pudimos leer tus rutinas. Se conservan los originales; descárgalos en Datos y respaldo para revisión.';
  else if (stored.value !== null) {
    let repaired = false;
    if (!Array.isArray(stored.value)) repaired = true;
    else {
      const seen = new Set<string>();
      for (const value of stored.value) {
        if (!record(value) || typeof value.id !== 'string' || !value.id || seen.has(value.id) || !validName(value.name) || !Array.isArray(value.items)) { repaired = true; continue; }
        const onInvalid = () => { repaired = true; };
        const items = readRoutineItems(value.items, allowed, onInvalid);
        const groups = readRoutineGroups(value.groups, allowed, onInvalid);
        seen.add(value.id);
        routines.push({ id: value.id, name: value.name.trim(), items, ...(groups && { groups }), ...(value.isTemplate === true && { isTemplate: true as const }) });
      }
    }
    if (repaired) readable = false;
    if (repaired) warning = 'Hay datos de rutinas no válidos. La edición está protegida; descarga los originales en Datos y respaldo.';
  }
  let persistedSnapshot = stored.ok ? JSON.stringify(stored.value) : undefined;
  const fresh = (): boolean => {
    if (!canWriteData()) { warning = writeAccessMessage(); return false; }
    if (!readable) return false;
    const latest = readStoredValue(ROUTINES_KEY);
    if (latest.ok && JSON.stringify(latest.value) === persistedSnapshot) return true;
    warning = 'Las rutinas guardadas cambiaron o no se pudieron leer. No se aplicó esta acción. Respalda los datos de esta visita antes de recargar.';
    return false;
  };
  const persist = (): void => {
    const saved = writeStoredValue(ROUTINES_KEY, routines);
    unsaved = !saved;
    if (saved) persistedSnapshot = JSON.stringify(routines);
    warning = saved ? '' : 'No se pudieron guardar las rutinas. Los cambios funcionan en esta sesión, pero podrían perderse al recargar.';
  };
  const fail = (message: string): RoutineResult => ({ ok: false, message });
  const findRoutine = (id: string) => routines.find(routine => routine.id === id);
  const findItems = (id: string, groupId?: string) => {
    const routine = findRoutine(id);
    return groupId === undefined ? routine?.items : routine?.groups?.find(group => group.id === groupId)?.items;
  };
  return {
    get readable(): boolean { return readable; },
    get persistedSnapshot(): string | undefined { return persistedSnapshot; },
    isCurrent: fresh,
    acceptRestored(value: readonly Routine[]): void { routines = value.map(copyRoutine); persistedSnapshot = JSON.stringify(value); warning = ''; unsaved = false; },
    get list(): Routine[] { return routines.map(copyRoutine); },
    get warning(): string { return warning; },
    get hasUnsavedChanges(): boolean { return unsaved; },
    retrySave(): boolean { if (!unsaved || !readable || !fresh()) return false; persist(); return !unsaved; },
    appendImported(incoming: readonly Routine[]): boolean {
      if (!fresh()) return false;
      if (routines.length + incoming.length > 100) return false;
      routines.push(...incoming.map(routine => ({ ...copyRoutine(routine), id: crypto.randomUUID() })));
      persist();
      return !warning;
    },
    create(name: string): RoutineResult {
      if (!fresh()) return fail(warning);
      if (routines.length >= 100) return fail('Se admite un máximo de 100 rutinas.');
      if (!validName(name)) return fail('Escribe un nombre de entre 1 y 60 caracteres.');
      const routine: Routine = { id: crypto.randomUUID(), name: name.trim(), items: [] };
      routines.push(routine);
      persist();
      return { ok: true, message: 'Rutina creada.', routineId: routine.id };
    },
    duplicate(id: string): RoutineResult {
      if (!fresh()) return fail(warning);
      if (routines.length >= 100) return fail('Se admite un máximo de 100 rutinas.');
      const original = routines.find(routine => routine.id === id);
      if (!original) return fail('No encontramos esa rutina.');
      const names = new Set(routines.map(routine => routine.name.normalize('NFC').toLocaleLowerCase('es')));
      let copyNumber = 1;
      let name: string;
      do {
        const suffix = copyNumber === 1 ? ' (copia)' : ` (copia ${copyNumber})`;
        name = `${original.name.slice(0, 60 - suffix.length).trimEnd()}${suffix}`;
        copyNumber++;
      } while (names.has(name.normalize('NFC').toLocaleLowerCase('es')));
      const copy: Routine = { ...copyRoutine(original), id: crypto.randomUUID(), name };
      delete copy.isTemplate;
      if (original.isTemplate) copy.groups?.forEach(group => { delete group.scheduledDate; });
      routines.push(copy);
      persist();
      return { ok: true, message: 'Rutina duplicada con los cambios guardados. Puedes editar la copia sin cambiar la original.', routineId: copy.id };
    },
    saveTemplate(id: string): RoutineResult {
      if (!fresh()) return fail(warning);
      if (routines.length >= 100) return fail('Se admite un máximo de 100 rutinas.');
      const original = findRoutine(id);
      if (!original) return fail('No encontramos esa rutina.');
      const template: Routine = { ...copyRoutine(original), id: crypto.randomUUID(), name: `Plantilla · ${original.name}`.slice(0, 60), isTemplate: true };
      template.groups?.forEach(group => { delete group.scheduledDate; });
      routines.push(template);
      persist();
      return { ok: true, message: 'Plantilla guardada. Puedes crear nuevas rutinas desde ella.', routineId: template.id };
    },
    rename(id: string, name: string): RoutineResult {
      if (!fresh()) return fail(warning);
      const routine = routines.find(item => item.id === id);
      if (!routine) return fail('No encontramos esa rutina.');
      if (!validName(name)) return fail('Escribe un nombre de entre 1 y 60 caracteres.');
      routine.name = name.trim();
      persist();
      return { ok: true, message: 'Nombre actualizado.' };
    },
    remove(id: string): RoutineResult {
      if (!fresh()) return fail(warning);
      if (!routines.some(item => item.id === id)) return fail('No encontramos esa rutina.');
      routines = routines.filter(item => item.id !== id);
      persist();
      return { ok: true, message: 'Rutina eliminada.' };
    },
    restore(snapshot: Routine, index: number): RoutineResult {
      if (!fresh()) return fail(warning);
      if (routines.length >= 100) return fail('Se admite un máximo de 100 rutinas.');
      if (!snapshot.id || routines.some(routine => routine.id === snapshot.id)) return fail('No se puede restaurar: ya existe una rutina con ese identificador.');
      if (!validName(snapshot.name) || !Number.isInteger(index) || index < 0) return fail('No se puede restaurar esa rutina.');
      let invalid = false;
      const onInvalid = () => { invalid = true; };
      readRoutineItems(snapshot.items, allowed, onInvalid);
      readRoutineGroups(snapshot.groups, allowed, onInvalid);
      if (invalid) return fail('La rutina contiene grupos, ejercicios o prescripciones no válidas.');
      routines.splice(Math.min(index, routines.length), 0, copyRoutine(snapshot));
      persist();
      return { ok: true, message: 'Rutina restaurada.', routineId: snapshot.id };
    },
    saveWorkout(name: string, groups: { day: Weekday; name: string; items: RoutineItem[] }[]): RoutineResult {
      if (!fresh()) return fail(warning);
      if (routines.length >= 100) return fail('Se admite un máximo de 100 rutinas.');
      if (!validName(name) || !groups.length || groups.length > 7) return fail('Revisa el nombre y los días del plan.');
      let invalid = false;
      const prepared = readRoutineGroups(groups.map(group => ({ ...group, id: crypto.randomUUID() })), allowed, () => { invalid = true; });
      if (invalid || !prepared?.length || prepared.some(group => !group.items.length)) return fail('La propuesta contiene datos no válidos.');
      const routine: Routine = { id: crypto.randomUUID(), name: name.trim(), items: [], groups: prepared };
      routines.push(routine);
      persist();
      return { ok: true, message: 'Plan guardado.', routineId: routine.id };
    },
    linkSuperset(id: string, first: string, second: string, rounds: number, rest: number, groupId?: string): RoutineResult {
      if (!fresh()) return fail(warning);
      const items = findItems(id, groupId), a = items?.find(item => item.exerciseId === first), b = items?.find(item => item.exerciseId === second);
      if (!items || !a || !b || a === b || a.superset || b.superset || !validSets(rounds) || !validRest(rest)) return fail('Elige dos ejercicios independientes, de 1 a 50 rondas y descanso de 0 a 300 segundos.');
      items.splice(items.indexOf(b), 1); items.splice(items.indexOf(a) + 1, 0, b);
      a.superset = 'first'; b.superset = 'second'; a.sets = b.sets = rounds; a.restSeconds = b.restSeconds = rest;
      persist(); return {ok:true,message:'Biserie creada: dos ejercicios seguidos y descanso al terminar cada ronda.'};
    },
    unlinkSuperset(id: string, exerciseId: string, groupId?: string): RoutineResult {
      if (!fresh()) return fail(warning);
      const items = findItems(id, groupId), index = items?.findIndex(item => item.exerciseId === exerciseId) ?? -1;
      if (!items || index < 0 || !items[index].superset) return fail('No encontramos esa biserie.');
      unlinkSuperset(items, index); persist(); return {ok:true,message:'Biserie separada. Se conservan ejercicios y valores.'};
    },
    replaceExercise(id: string, exerciseId: string, replacementId: string, groupId?: string): RoutineResult {
      if (!fresh()) return fail(warning);
      const items = findItems(id, groupId);
      const item = items?.find(item => item.exerciseId === exerciseId);
      if (!item || !allowed.has(replacementId) || items?.some(item => item.exerciseId === replacementId)) return fail('El sustituto no es válido o ya está en el grupo.');
      item.exerciseId = replacementId; delete item.repSide; if (isTimedExercise(replacementId)) { item.reps = 0; item.durationSeconds = 30; } else if(item.durationSeconds!==undefined){delete item.durationSeconds;item.reps=12;}
      persist();
      return { ok: true, message: 'Ejercicio sustituido. Revisa su prescripción.' };
    },
    saveGroup(id: string, day: string, name: string, groupId?: string, scheduledDate?: string): RoutineResult {
      if (!fresh()) return fail(warning);
      const routine = findRoutine(id);
      if (!routine) return fail('Selecciona una rutina válida.');
      if (!isWeekday(day) || !validName(name)) return fail('Elige un día y escribe un nombre de entre 1 y 60 caracteres.');
      const current = routine.groups?.find(group => group.id === groupId);
      const date = scheduledDate ?? current?.scheduledDate;
      if (date && (!isRoutineDate(date) || routineDateDay(date) !== day)) return fail('La fecha debe ser válida y coincidir con el día elegido. Cambia la fecha o déjala vacía.');
      if (date && routine.isTemplate) return fail('Usa la plantilla para crear una rutina antes de asignar fechas.');
      if (groupId === undefined) {
        groupId = crypto.randomUUID();
        (routine.groups ??= []).push({ id: groupId, day, name: name.trim(), items: [], ...(date && { scheduledDate: date }) });
      } else {
        const group = routine.groups?.find(group => group.id === groupId);
        if (!group) return fail('No encontramos ese grupo.');
        group.day = day;
        group.name = name.trim();
        if (date) group.scheduledDate = date;
        else delete group.scheduledDate;
      }
      persist();
      return { ok: true, message: 'Grupo guardado.', groupId };
    },
    removeGroup(id: string, groupId: string): RoutineResult {
      if (!fresh()) return fail(warning);
      const routine = findRoutine(id);
      const index = routine?.groups?.findIndex(group => group.id === groupId) ?? -1;
      if (!routine?.groups || index < 0) return fail('No encontramos ese grupo.');
      routine.groups.splice(index, 1);
      if (!routine.groups.length) delete routine.groups;
      persist();
      return { ok: true, message: 'Grupo eliminado.' };
    },
    add(id: string, exerciseId: string, sets: number, reps: number, groupId?: string, durationSeconds?: number, repSide?: RepSide): RoutineResult {
      if (!fresh()) return fail(warning);
      const items = findItems(id, groupId);
      if (!items) return fail('Selecciona una rutina válida.');
      if (!allowed.has(exerciseId)) return fail('No encontramos ese ejercicio.');
      if (!validSets(sets) || !validMeasurement(reps, durationSeconds) || (durationSeconds !== undefined && !isTimedExercise(exerciseId))) return fail('Usa enteros: de 1 a 50 series y de 1 a 100 repeticiones.');
      if(!validRepSide(repSide,durationSeconds)||(repSide!==undefined&&!isUnilateralExercise(exerciseId)))return fail('Revisa el conteo por lado.');
      if (items.some(item => item.exerciseId === exerciseId)) return fail('Este ejercicio ya está en esta sección. Puedes editar sus series y repeticiones en Rutinas.');
      items.push({ ...(repSide!==undefined&&{repSide}), exerciseId, sets, reps, ...(durationSeconds !== undefined && { durationSeconds }) });
      persist();
      return { ok: true, message: groupId ? 'Ejercicio agregado al grupo.' : 'Ejercicio agregado a tu rutina.' };
    },
    update(id: string, exerciseId: string, sets: number, reps: number, groupId?: string, restSeconds?: number, durationSeconds?: number, repSide?: RepSide|null): RoutineResult {
      if (!fresh()) return fail(warning);
      const items = findItems(id, groupId); const item = items?.find(item => item.exerciseId === exerciseId);
      if (!item) return fail('No encontramos ese ejercicio en la rutina.');
      if (!validSets(sets) || !validMeasurement(reps, durationSeconds) || (durationSeconds !== undefined && !isTimedExercise(exerciseId))) return fail('Usa enteros: de 1 a 50 series y de 1 a 100 repeticiones.');
      const side=repSide===undefined?item.repSide:repSide??undefined; if(!validRepSide(side,durationSeconds)||(side!==undefined&&!isUnilateralExercise(exerciseId)))return fail('Revisa el conteo por lado.');
      if (restSeconds !== undefined && !validRest(restSeconds)) return fail('El descanso debe estar entre 0 y 300 segundos.');
      if (restSeconds !== undefined) item.restSeconds = restSeconds;
      if (item.superset && items) { const start = supersetStart(items, items.indexOf(item)); for (const peer of items.slice(start, start + 2)) { peer.sets = sets; if (restSeconds !== undefined) peer.restSeconds = restSeconds; } }
      item.sets = sets;
      item.reps = reps;
      delete item.repSide;if(side!==undefined)item.repSide=side;
      delete item.durationSeconds; if (durationSeconds !== undefined) item.durationSeconds = durationSeconds;
      persist();
      return { ok: true, message: durationSeconds!==undefined?'Series y segundos actualizados.':'Series y repeticiones actualizadas.' };
    },
    moveExercise(id: string, exerciseId: string, direction: -1 | 1, groupId?: string): RoutineResult {
      if (!fresh()) return fail(warning);
      const items = findItems(id, groupId);
      if (!items) return fail('No encontramos esa rutina.');
      if (direction !== -1 && direction !== 1) return fail('La dirección de movimiento no es válida.');
      const index = items.findIndex(item => item.exerciseId === exerciseId);
      if (index < 0) return fail('No encontramos ese ejercicio en la rutina.');
      if (!moveSupersetBlock(items, index, direction)) return fail('El ejercicio o la biserie ya está en el límite.');
      persist();
      return { ok: true, message: `Orden actualizado. Las biseries se mueven completas.` };
    },
    moveBetweenGroups(id: string, exerciseId: string, fromGroupId?: string, toGroupId?: string): RoutineResult {
      if (!fresh()) return fail(warning);
      const source = findItems(id, fromGroupId);
      const target = findItems(id, toGroupId);
      const index = source?.findIndex(item => item.exerciseId === exerciseId) ?? -1;
      if (!source || !target || index < 0) return fail('No encontramos el ejercicio o el grupo.');
      if (source[index].superset) return fail('Separa la biserie antes de mover un ejercicio a otro grupo.');
      if (target.some(item => item.exerciseId === exerciseId)) return fail('El ejercicio ya está en ese grupo.');
      target.push(source[index]);
      source.splice(index, 1);
      persist();
      return { ok: true, message: 'Ejercicio movido.' };
    },
    removeExercise(id: string, exerciseId: string, groupId?: string): RoutineResult {
      if (!fresh()) return fail(warning);
      const items = findItems(id, groupId);
      const index = items?.findIndex(item => item.exerciseId === exerciseId) ?? -1;
      if (!items || index < 0) return fail('No encontramos ese ejercicio en la rutina.');
      unlinkSuperset(items, index); items.splice(index, 1);
      persist();
      return { ok: true, message: 'Ejercicio quitado de la rutina.' };
    },
  };
}
export type RoutinesStore = ReturnType<typeof createRoutines>;
