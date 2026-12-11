import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { randomUUID } from 'node:crypto';
import ts from 'typescript';
function setup() {
  const disk = new Map(), cache = new Map(); let fail = () => false;
  const window = { localStorage: {
    getItem: key => disk.get(key) ?? null,
    setItem: (key, value) => { if (fail('set', key)) throw Error('quota'); disk.set(key, value); },
    removeItem: key => { if (fail('remove', key)) throw Error('blocked'); disk.delete(key); },
  } };
  function load(path) {
    const url = new URL(path, import.meta.url); if (cache.has(url.href)) return cache.get(url.href);
    const exports = {}; cache.set(url.href, exports);
    const code = ts.transpileModule(fs.readFileSync(url, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
    vm.runInNewContext(code, { exports, require: path => load(new URL(path + '.ts', url).href), window, crypto: { randomUUID }, TextEncoder, structuredClone }); if (url.pathname.endsWith('/services/storage.ts')) exports.configureWriteAccess(() => true, () => 'Prueba de dominio'); return exports;
  }
  const ids = ['ex-01', 'ex-02'];
  const stores = () => ({ favorites: load('../src/state/favorites.ts').createFavorites(ids), routines: load('../src/state/routines.ts').createRoutines(ids), training: load('../src/state/training.ts').createTraining(ids) });
  return { disk, stores, load, ids, faults: next => { fail = next; }, storage: load('../src/services/storage.ts'), backup: load('../src/services/backup.ts'), parts: load('../src/services/backup-parts.ts'), restore: load('../src/services/restore-backup.ts').restoreBackup };
}
const session = (id = 's') => ({ id, date: '2026-01-01', name: 'Sesión', minutes: 20, items: [{ exerciseId: 'ex-01', sets: 2, reps: 10, loadKg: 20, setDetails: [{ reps: 10, loadKg: 5, kind: 'warmup' }, { reps: 8, loadKg: 20, kind: 'work', rpe: 8, note: 'Completa' }] }] });
const fixture = () => ({ app: 'fitfinder', version: 2, exportedAt: '2026-12-10T18:00:00Z', favorites: ['ex-01'], routines: [{ id: 'plan', name: 'Mes', items: [], groups: [{ id: 'g', day: 'Lunes', name: 'Piernas', items: [{ exerciseId: 'ex-01', sets: 3, reps: 10, restSeconds: 90 }] }] }], training: { version: 1, preferences: null, sessions: [session()] } });
const restore = (env, file, stores) => env.restore(file, stores.favorites, stores.routines, stores.training);
const plain = value => JSON.parse(JSON.stringify(value));

test('todas las mutaciones de rutinas rechazan snapshots antiguos, incluido undo y arrastre entre grupos', () => {
  const env = setup(), first = env.stores(); const id = first.routines.create('Plan').routineId;
  first.routines.add(id, 'ex-01', 3, 10); const g = first.routines.saveGroup(id, 'Lunes', 'Grupo').groupId;
  const old = env.stores(); const original = old.routines.list[0]; first.routines.rename(id, 'Nuevo');
  const beforeDisk = env.disk.get('fitfinder.routines.v1'), beforeMemory = JSON.stringify(old.routines.list);
  for (const action of [() => old.routines.create('Obsoleto'), () => old.routines.rename(id, 'X'), () => old.routines.remove(id), () => old.routines.duplicate(id), () => old.routines.saveTemplate(id), () => old.routines.saveWorkout('Plan', [{day:'Lunes', name:'G',items:[{exerciseId:'ex-01',sets:3,reps:10}]}]), () => old.routines.add(id,'ex-02',3,10), () => old.routines.update(id,'ex-01',4,8), () => old.routines.removeExercise(id,'ex-01'), () => old.routines.moveExercise(id,'ex-01',1), () => old.routines.moveBetweenGroups(id,'ex-01',undefined,g), () => old.routines.replaceExercise(id,'ex-01','ex-02'), () => old.routines.saveGroup(id,'Martes','G'), () => old.routines.removeGroup(id,g), () => old.routines.restore({...original,id:'restore'},0)]) assert.equal(action().ok, false);
  assert.equal(old.routines.appendImported([original]),false); assert.equal(JSON.stringify(old.routines.list), beforeMemory); assert.equal(env.disk.get('fitfinder.routines.v1'), beforeDisk);
});
test('favoritos rechazados conservan memoria y disco; cuotas sucesivas permiten respaldo de visita', () => {
  const env = setup(), first = env.stores(), old = env.stores(); first.favorites.toggle('ex-01');
  assert.equal(old.favorites.toggle('ex-02'),false); assert.equal(old.favorites.merge(['ex-02']),false); assert.equal(old.favorites.size,0);
  assert.deepEqual(plain(env.stores().favorites.list),['ex-01']);
  const fresh=env.stores(); env.faults(() => true); fresh.favorites.toggle('ex-02'); assert.equal(fresh.favorites.size,2); assert.ok(fresh.favorites.warning);
});
test('una restauración se confirma completa, mantiene correcciones y se reimporta sin duplicar', () => {
  const env=setup(), stores=env.stores(), file=fixture(); stores.training.logWorkout({...session(),name:'Corregida'});
  assert.equal(restore(env,file,stores).ok,true); assert.equal(stores.training.data.sessions[0].name,'Corregida');
  assert.equal(restore(env,file,stores).ok,true); assert.equal(stores.routines.list.length,1); assert.equal(stores.training.data.sessions.length,1); assert.equal(env.disk.has(env.storage.RESTORE_KEY),false);
  const fresh=env.stores(); assert.equal(fresh.routines.list[0].groups[0].items[0].restSeconds,90); assert.equal(fresh.favorites.size,1);
});
test('fallo al confirmar el journal no modifica ninguna colección ni memoria', () => {
  const env=setup(), stores=env.stores(); stores.routines.create('Actual'); const before=[...env.disk], memory=JSON.stringify(stores.training.data);
  env.faults((op,key) => key===env.storage.RESTORE_KEY); assert.equal(restore(env,fixture(),stores).ok,false);
  assert.deepEqual([...env.disk],before); assert.equal(JSON.stringify(stores.training.data),memory); assert.equal(stores.favorites.size,0);
});
for (const key of ['fitfinder.favorites.v1','fitfinder.routines.v1','fitfinder.training.v1','journal-cleanup']) test(`recarga/reintento tras interrupción en ${key} conserva la restauración completa`, () => {
  const env=setup(), stores=env.stores(), file=fixture();
  env.faults((op,storageKey) => key==='journal-cleanup' ? op==='remove' && storageKey===env.storage.RESTORE_KEY : op==='set' && storageKey===key);
  assert.equal(restore(env,file,stores).ok,true); assert.equal(env.disk.has(env.storage.RESTORE_KEY),true);
  const restarted=env.stores(); assert.equal(restarted.favorites.size,1); assert.equal(restarted.routines.list.length,1); assert.deepEqual(plain(restarted.training.data),file.training);
  assert.equal(env.storage.recoverStoredTransaction(),false);
  env.faults(() => false); assert.equal(env.storage.recoverStoredTransaction(),true); assert.equal(env.disk.has(env.storage.RESTORE_KEY),false); assert.deepEqual(JSON.parse(env.disk.get('fitfinder.training.v1')),file.training);
});
test('corrupción o cambio ajeno durante recuperación bloquea escrituras sin borrar originales ni journal', () => {
  const env=setup(), stores=env.stores(); env.faults((op,key) => key==='fitfinder.training.v1'); restore(env,fixture(),stores);
  env.faults(()=>false); env.disk.set('fitfinder.training.v1',JSON.stringify({version:1,preferences:null,sessions:[session('external')]})); const before=[...env.disk];
  assert.equal(env.storage.recoverStoredTransaction(),false); assert.equal(env.storage.readStoredValue('fitfinder.routines.v1').ok,false); assert.equal(env.storage.writeStoredValue('fitfinder.favorites.v1',[]),false); assert.deepEqual([...env.disk],before);
  env.disk.set(env.storage.RESTORE_KEY,'{broken'); assert.equal(env.storage.recoverStoredTransaction(),false); assert.equal(env.disk.get(env.storage.RESTORE_KEY),'{broken');
});
test('importación obsoleta en cualquier dominio no toca el resto del conjunto', () => {
  for (const domain of ['favorites','routines','training']) {
    const env=setup(), old=env.stores(), other=env.stores();
    if(domain==='favorites') other.favorites.toggle('ex-02'); if(domain==='routines') other.routines.create('Remoto'); if(domain==='training') other.training.logWorkout(session('remote'));
    const before=[...env.disk]; assert.equal(restore(env,fixture(),old).ok,false); assert.deepEqual([...env.disk],before);
  }
});
test('1000 sesiones detalladas superan 1 MB y restauran exactamente sin truncar', () => {
  const env=setup(), file=fixture(); file.training.sessions=Array.from({length:1000},(_,i)=>({...session('s'+i),notes:'ñ'.repeat(1000)}));
  const text=JSON.stringify(file); assert.ok(new TextEncoder().encode(text).length>1024*1024);
  const files=env.parts.backupFiles(file); const parsed=env.parts.parseBackupFiles(files.map(file=>file.text),env.ids); assert.equal(parsed.ok,true); assert.deepEqual(plain(parsed.data.training),file.training);
});
test('partes reordenadas se recomponen; incompletas/duplicadas/mezcladas/dañadas se rechazan antes de escribir', () => {
  const env=setup(), file=fixture(); file.training.sessions=Array.from({length:20},(_,i)=>({...session('s'+i),notes:'x'.repeat(1000)}));
  const files=env.parts.backupFiles(file,5000); assert.ok(files.length>1);
  const texts=files.map(file=>file.text); const parsed=env.parts.parseBackupFiles([...texts].reverse(),env.ids); assert.equal(parsed.ok,true); assert.deepEqual(plain(parsed.data.training),file.training);
  const mixed=JSON.parse(texts[0]);mixed.bundle='other';
  for(const bad of [texts.slice(1),[...texts.slice(1),texts[1]],[JSON.stringify(mixed),...texts.slice(1)],['{broken',...texts.slice(1)]]) assert.equal(env.parts.parseBackupFiles(bad,env.ids).ok,false);
  const invalid=JSON.parse(texts.at(-1));invalid.data.training.sessions[0].items[0].loadKg=-1;assert.equal(env.parts.parseBackupFiles([...texts.slice(0,-1),JSON.stringify(invalid)],env.ids).ok,false);
});

test('portabilidad conserva vínculo de agenda: IDs libres, colisiones y planes idénticos con grupos distintos', () => {
  for(const mode of ['empty','collision','identical']) {
    const env=setup(), stores=env.stores(), file=fixture();file.training.sessions[0].source='plan/g';
    if(mode!=='empty') {
      const existing=structuredClone(file.routines[0]); if(mode==='collision') existing.name='Otro plan';else {existing.id='existing';existing.groups[0].id='other-group';}
      env.disk.set('fitfinder.routines.v1',JSON.stringify([existing]));
    }
    const current=mode==='empty'?stores:env.stores();
    assert.equal(restore(env,file,current).ok,true);
    const imported=current.routines.list.find(plan=>plan.name==='Mes');
    assert.equal(current.training.data.sessions[0].source,`${imported.id}/${imported.groups[0].id}`);
    if(mode==='empty')assert.equal(imported.id,'plan');
    if(mode==='collision')assert.notEqual(imported.id,'plan');
    if(mode==='identical')assert.equal(current.routines.list.length,1);
    assert.equal(restore(env,file,current).ok,true);assert.equal(current.training.data.sessions.length,1);
  }
});

test('el límite del conjunto incluye las envolturas: no genera partes que el importador rechazaría por tamaño', () => {
  const env=setup(), file=fixture();file.training.sessions=Array.from({length:20},(_,i)=>({...session('s'+i),notes:'x'.repeat(1000)}));
  // Lower the exported limit in the isolated transpiled module to exercise the
  // exact boundary without constructing a 64 MiB fixture.
  env.parts.MAX_BACKUP_SET_BYTES=new TextEncoder().encode(JSON.stringify(file)).length+1;
  assert.throws(()=>env.parts.backupFiles(file,5000),/partes superan/);
});
