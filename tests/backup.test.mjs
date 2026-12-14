import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { randomUUID } from 'node:crypto';
import ts from 'typescript';
function setup(blocked = false, savedTraining) {
  const cache = new Map(); const storage = new Map();
  if (savedTraining !== undefined) storage.set('fitfinder.training.v1', savedTraining);
  const window = {localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>{if(blocked) throw Error('quota'); storage.set(key,value);}}};
  function load(url) {
    if(cache.has(url.href)) return cache.get(url.href);
    const exports={};cache.set(url.href,exports);
    const code=ts.transpileModule(fs.readFileSync(url,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
    vm.runInNewContext(code,{exports,require:path=>load(new URL(path+'.ts',url)),window,crypto:{randomUUID},TextEncoder,structuredClone});
    if (url.pathname.endsWith('/services/storage.ts')) exports.configureWriteAccess(() => true, () => 'Prueba de dominio'); return exports;
  }
  const backup=load(new URL('../src/services/backup.ts',import.meta.url));
  const favorites=load(new URL('../src/state/favorites.ts',import.meta.url)).createFavorites(['ex-01','ex-02']);
  const routines=load(new URL('../src/state/routines.ts',import.meta.url)).createRoutines(['ex-01','ex-02']);
  const training=load(new URL('../src/state/training.ts',import.meta.url)).createTraining(['ex-01','ex-02']);
  return {backup,favorites,routines,training,storage,trainingExport:load(new URL('../src/services/training-export.ts',import.meta.url))};
}
const fixture=()=>({app:'fitfinder',version:1,exportedAt:'2026-11-06T00:00:00Z',favorites:['ex-01'],routines:[{id:'r1',name:'Fuerza',items:[{exerciseId:'ex-02',sets:3,reps:12},{exerciseId:'ex-01',sets:4,reps:10}]}]});
test('un respaldo conserva los grupos y distingue sus días al importar', () => {
  const { backup, routines } = setup();
  const id = routines.create('Noviembre').routineId;
  const group = routines.saveGroup(id, 'Lunes', 'Glúteos').groupId;
  routines.add(id, 'ex-01', 4, 10, group);
  const data = backup.createBackup([], routines.list);
  const parsed = backup.parseBackup(JSON.stringify(data), ['ex-01', 'ex-02']);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.data.routines[0].groups[0].items[0].reps, 10);
  assert.equal(backup.newBackupRoutines(routines.list, parsed.data.routines).length, 0);
  parsed.data.routines[0].groups[0].day = 'Viernes';
  const incoming = backup.newBackupRoutines(routines.list, parsed.data.routines);
  assert.equal(incoming.length, 1);
  routines.appendImported(incoming);
  assert.equal(routines.list[1].groups[0].day, 'Viernes');
  data.routines[0].groups[0].day = 'Día inválido';
  assert.equal(backup.parseBackup(JSON.stringify(data), ['ex-01', 'ex-02']).ok, false);
});
test('exportación independiente del estado y validación completa',()=>{
  const {backup}=setup();const data=fixture();
  const exported=backup.createBackup(data.favorites,data.routines); data.routines[0].items[0].sets=45;
  assert.equal(exported.routines[0].items[0].sets,3);
  const parsed=backup.parseBackup(JSON.stringify(exported),['ex-01','ex-02']);
  assert.equal(parsed.ok,true);assert.equal(parsed.data.routines[0].items[0].exerciseId,'ex-02');
  assert.equal(backup.parseBackup(JSON.stringify({...fixture(),favorites:[],routines:[]}),['ex-01','ex-02']).ok,true);
});
test('rechaza archivo dañado, versión desconocida, tamaño y estructuras inválidas',()=>{
  const {backup}=setup();
  for(const text of ['{broken','null','[]',JSON.stringify({...fixture(),version:2}),JSON.stringify({...fixture(),app:'other'}),JSON.stringify({...fixture(),exportedAt:'bad'}),' '.repeat(backup.MAX_BACKUP_BYTES+1)]) assert.equal(backup.parseBackup(text,['ex-01','ex-02']).ok,false);
  for(const mutate of [d=>d.favorites.push('unknown'),d=>d.favorites.push('ex-01'),d=>d.routines[0].items[0].sets=0,d=>d.routines[0].items[0].reps=1.5,d=>d.routines[0].items.push(d.routines[0].items[0]),d=>d.routines[0].name=' ',d=>d.routines.push(d.routines[0]),d=>d.routines=Array.from({length:101},(_,i)=>({id:String(i),name:'A',items:[]}))]) {const data=fixture();mutate(data);assert.equal(backup.parseBackup(JSON.stringify(data),['ex-01','ex-02']).ok,false);}
});
test('importación aditiva e idempotente conserva datos y evita colisiones de ID',()=>{
  const {backup,favorites,routines}=setup();favorites.toggle('ex-02');const existingId=routines.create('Existente').routineId;routines.add(existingId,'ex-01',2,8);
  const data=fixture();data.routines[0].id=existingId;
  const parsed=backup.parseBackup(JSON.stringify(data),['ex-01','ex-02']);assert.equal(parsed.ok,true);
  favorites.merge(parsed.data.favorites);routines.appendImported(backup.newBackupRoutines(routines.list,parsed.data.routines));
  assert.equal(favorites.size,2);assert.equal(routines.list.length,2);assert.equal(routines.list[0].name,'Existente');assert.notEqual(routines.list[1].id,existingId);
  assert.equal(backup.newBackupRoutines(routines.list,parsed.data.routines).length,0);
  assert.equal(routines.list[1].items[0].exerciseId,'ex-02');
});
test('diferencias en orden o prescripción se conservan como otra rutina',()=>{
  const {backup}=setup();const original=fixture().routines[0];const incoming=JSON.parse(JSON.stringify(original));incoming.items.reverse();
  assert.equal(backup.newBackupRoutines([original],[incoming]).length,1);
  assert.equal(backup.newBackupRoutines([],[original,original]).length,1);
});
test('fallos de almacenamiento conservan datos en memoria y notifican',()=>{
  const {favorites,routines}=setup(true);
  assert.equal(favorites.merge(['ex-01']),false);assert.equal(favorites.has('ex-01'),true);assert.ok(favorites.warning);
  assert.equal(routines.appendImported(fixture().routines),false);assert.equal(routines.list.length,1);assert.ok(routines.warning);
});

test('respaldo conserva descansos y plantillas y distingue sus prescripciones', () => {
  const { backup, routines } = setup();
  const id = routines.create('Core').routineId;
  routines.add(id, 'ex-01', 3, 12);
  routines.update(id, 'ex-01', 3, 12, undefined, 90);
  routines.saveTemplate(id);
  const parsed = backup.parseBackup(JSON.stringify(backup.createBackup([], routines.list)), ['ex-01', 'ex-02']);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.data.routines[0].items[0].restSeconds, 90);
  assert.equal(parsed.data.routines[1].isTemplate, true);
  const copy = JSON.parse(JSON.stringify(parsed.data.routines[0]));
  copy.items[0].restSeconds = 120;
  assert.equal(backup.newBackupRoutines(routines.list, [copy]).length, 1);
});

test('respaldo conserva fechas y no deduplica entrenamientos programados en fechas distintas', () => {
  const { backup, routines } = setup();
  const id = routines.create('Noviembre').routineId;
  routines.saveGroup(id, 'Lunes', 'Glúteos', undefined, '2026-11-02');
  const data = backup.createBackup([], routines.list);
  const parsed = backup.parseBackup(JSON.stringify(data), ['ex-01', 'ex-02']);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.data.routines[0].groups[0].scheduledDate, '2026-11-02');
  assert.equal(backup.newBackupRoutines(routines.list, parsed.data.routines).length, 0);
  data.routines[0].groups[0].scheduledDate = '2026-11-09';
  const other = backup.parseBackup(JSON.stringify(data), ['ex-01', 'ex-02']);
  assert.equal(other.ok, true);
  assert.equal(backup.newBackupRoutines(routines.list, other.data.routines).length, 1);
  data.routines[0].groups[0].scheduledDate = '2026-11-03';
  assert.equal(backup.parseBackup(JSON.stringify(data), ['ex-01', 'ex-02']).ok, false);
});


const sessionData = (id = 'session-a', loadKg = 20.25) => ({ id, date: '2026-12-01', name: 'Piernas', minutes: 30, items: [{ exerciseId: 'ex-01', sets: 3, reps: 10, loadKg }] });
const profileData = () => ({ goal: 'Constancia', level: 'Principiante', days: ['Lunes'], minutes: 30, equipment: ['Peso corporal'], focus: 'Piernas', precaution: true });
const trainingData = () => ({ version: 1, preferences: profileData(), sessions: [sessionData()] });
test('respaldo integral conserva perfil, sesiones, agenda y copias independientes; v1 sigue compatible', () => {
  const { backup } = setup(); const source=trainingData(); const routine=fixture().routines[0];
  routine.groups=[{id:'group',day:'Miércoles',name:'Piernas',scheduledDate:'2026-12-09',items:[{exerciseId:'ex-01',sets:3,reps:10}]}];
  const exported=backup.createBackup(['ex-01'],[routine],source);
  assert.equal(exported.version,2); source.sessions[0].items[0].loadKg=99; source.preferences.days.push('Martes');
  const parsed=backup.parseBackup(JSON.stringify(exported),['ex-01','ex-02']);
  assert.equal(parsed.ok,true); assert.equal(parsed.data.training.sessions[0].items[0].loadKg,20.25);
  assert.equal(parsed.data.training.preferences.days.length,1); assert.equal(parsed.data.routines[0].groups[0].scheduledDate,'2026-12-09');
  assert.equal(backup.parseBackup(JSON.stringify(fixture()),['ex-01','ex-02']).data.version,1);
});
test('v2 rechaza entrenamiento incompleto, sesiones duplicadas, futuros y elementos corruptos antes de importar', () => {
  const { backup }=setup();
  for(const mutate of [d=>delete d.training,d=>d.training.version=2,d=>d.training.preferences.precaution='yes',d=>d.training.sessions.push(d.training.sessions[0]),d=>d.training.sessions[0].date='9999-12-31',d=>d.training.sessions[0].items[0].loadKg=-1,d=>d.training.sessions[0].items[0].exerciseId='unknown']) {
    const data=backup.createBackup([],[],trainingData()); mutate(data);
    assert.equal(backup.parseBackup(JSON.stringify(data),['ex-01','ex-02']).ok,false);
  }
});
test('vista previa distingue nuevas, idénticas y conflictos sin sustituir correcciones; importar es idempotente', () => {
  const { backup,training }=setup(); const source=trainingData(); assert.equal(training.importData(source),true);
  assert.equal(training.updateRecord('session-a','ex-01',4,8,25),true);
  const incoming=trainingData(); incoming.sessions.push(sessionData('session-b',0));
  const before=JSON.stringify(training.data);
  const preview=backup.previewTrainingImport(training.data,incoming);
  assert.equal(preview.added,1); assert.equal(preview.conflicts,1); assert.equal(preview.profile,'preserved'); assert.equal(JSON.stringify(training.data),before);
  assert.equal(training.importData(incoming),true); assert.equal(training.data.sessions[0].items[0].loadKg,25);
  assert.equal(training.importData(incoming),true); assert.equal(training.data.sessions.length,2);
  assert.equal(backup.previewTrainingImport(training.data,incoming).repeated,1);
});
test('prevalidación detecta capacidad y datos protegidos sin escribir; fallo de cuota conserva copia en memoria', () => {
  const { training,storage }=setup(); const many={version:1,preferences:null,sessions:Array.from({length:1000},(_,i)=>sessionData(`s-${i}`))};
  assert.equal(training.importData(many),true); const before=storage.get('fitfinder.training.v1');
  assert.equal(training.canImportData(trainingData()),false); assert.equal(storage.get('fitfinder.training.v1'),before);
  const corrupt=setup(false,'{broken'); assert.equal(corrupt.training.readable,false); assert.equal(corrupt.training.canImportData(trainingData()),false); assert.equal(corrupt.training.importData(trainingData()),false); assert.equal(corrupt.storage.get('fitfinder.training.v1'),'{broken');
  const blocked=setup(true); assert.equal(blocked.training.importData(trainingData()),true); assert.ok(blocked.training.warning); assert.equal(blocked.training.data.sessions.length,1); assert.equal(blocked.training.readable,true);
});

test('respaldo integral conserva series variables, esfuerzo y notas sin compartir referencias', () => {
  const { backup } = setup();
  const training = { version: 1, preferences: null, sessions: [{ id: 'live', date: '2026-01-01', name: 'Sesión real', minutes: 12, durationSeconds: 721, notes: 'Sesión', items: [{ exerciseId: 'ex-01', sets: 2, reps: 10, loadKg: 30, notes: 'Ejercicio', setDetails: [{ kind: 'warmup', reps: 10, loadKg: 10, note: 'Suave' }, { kind: 'work', reps: 6, loadKg: 30, rpe: 8, rir: 2 }] }] }] };
  const file = backup.createBackup([], [], training);
  const restored = backup.parseBackup(JSON.stringify(file), ['ex-01', 'ex-02']);
  assert.equal(restored.ok, true);
  assert.deepEqual(JSON.parse(JSON.stringify(restored.data.training)), training);
  file.training.sessions[0].items[0].setDetails[0].loadKg = 999;
  assert.equal(training.sessions[0].items[0].setDetails[0].loadKg, 10);
  assert.equal(restored.data.training.sessions[0].items[0].setDetails[0].loadKg, 10);
  assert.equal(backup.previewTrainingImport(training, restored.data.training).repeated, 1);
});
test('conflictos de respaldo identifican solo IDs compartidos diferentes y devuelven copias independientes',()=>{
 const {backup}=setup();const local=trainingData(),incoming=JSON.parse(JSON.stringify(local));incoming.sessions[0].name='Nombre del archivo';incoming.sessions[0].items[0].loadKg=33;incoming.sessions.push(sessionData('new-session',0));const before=JSON.stringify([local,incoming]);const preview=backup.previewTrainingImport(local,incoming);assert.equal(preview.conflicts,1);assert.equal(preview.added,1);assert.equal(preview.conflictDetails.length,1);assert.equal(preview.conflictDetails[0].current.id,local.sessions[0].id);assert.equal(preview.conflictDetails[0].incoming.items[0].loadKg,33);assert.equal(JSON.stringify([local,incoming]),before);preview.conflictDetails[0].current.items[0].loadKg=99;preview.conflictDetails[0].incoming.name='Otra';assert.equal(JSON.stringify([local,incoming]),before);
});
test('comparación canónica ignora orden de propiedades y detecta cambios de segundos, conteo, esfuerzo y notas',()=>{
 const {backup}=setup();const local=trainingData();local.sessions[0].items[0].setDetails=[{reps:8,loadKg:10,kind:'work',repSide:'each',rpe:7,note:'Local'}];local.sessions[0].items[0].sets=1;local.sessions[0].durationSeconds=12;
 const reordered=JSON.parse(JSON.stringify(local));reordered.sessions[0]=Object.fromEntries(Object.entries(reordered.sessions[0]).reverse());assert.equal(backup.previewTrainingImport(local,reordered).conflicts,0);assert.equal(backup.previewTrainingImport(local,reordered).conflictDetails.length,0);
 for(const mutate of [s=>s.durationSeconds=13,s=>s.items[0].setDetails[0].repSide='left',s=>s.items[0].setDetails[0].rpe=8,s=>s.items[0].setDetails[0].note='Archivo',s=>s.notes='Nota distinta',s=>s.source='manual']){const incoming=JSON.parse(JSON.stringify(local));mutate(incoming.sessions[0]);assert.equal(backup.previewTrainingImport(local,incoming).conflictDetails.length,1);}
 assert.equal(backup.previewTrainingImport({version:1,preferences:null,sessions:[]},local).conflictDetails.length,0);
});
test('exportación independiente rechaza originales ilegibles y datos inválidos sin simular una copia vacía',()=>{
 const {trainingExport}=setup();const empty={version:1,preferences:null,sessions:[]};assert.equal(trainingExport.prepareTrainingExport(false,empty,['ex-01']).reason,'unreadable');assert.equal(trainingExport.prepareTrainingExport(true,{...empty,sessions:[{id:'broken'}]},['ex-01']).reason,'invalid');assert.equal(trainingExport.prepareTrainingExport(true,empty,['ex-01']).ok,true);
});
test('exportación independiente conserva perfil y series exactos sin mutar y permite validar la reimportación',()=>{
 const {trainingExport,training}=setup();const value=trainingData();value.sessions[0].items[0].sets=1;value.sessions[0].items[0].reps=8;value.sessions[0].items[0].loadKg=12.5;value.sessions[0].items[0].setDetails=[{reps:8,loadKg:12.5,kind:'work',rpe:8,rir:2,note:'Precisa 💚'}];value.sessions[0].notes='Privada';value.sessions[0].durationSeconds=23;const original=JSON.stringify(value);const result=trainingExport.prepareTrainingExport(true,value,['ex-01','ex-02']);assert.equal(result.ok,true);assert.equal(result.sessions,value.sessions.length);assert.equal(JSON.stringify(value),original);assert.equal(training.canImportData(JSON.parse(result.text)),true);assert.deepEqual(JSON.parse(result.text),value);
});
test('exportación independiente mide bytes UTF-8 reales y rechaza crecimiento válido sin truncar',()=>{
 const {trainingExport,training}=setup();const details=Array.from({length:50},()=>({reps:8,loadKg:12,kind:'work',note:'💚'.repeat(150)}));const value={version:1,preferences:null,sessions:Array.from({length:500},(_,i)=>({id:`large-${i}`,date:'2026-12-09',name:'Sesión completa',minutes:15,notes:'n'.repeat(2000),items:[{exerciseId:'ex-01',sets:50,reps:8,loadKg:12,setDetails:details}]}))};assert.equal(training.canImportData(value),true);const result=trainingExport.prepareTrainingExport(true,value,['ex-01','ex-02']);assert.equal(result.ok,false);assert.equal(result.reason,'oversized');assert.equal('text' in result,false);assert.equal(value.sessions.length,500);assert.equal(value.sessions[499].items[0].setDetails.length,50);
});
