import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { randomUUID } from 'node:crypto';
import ts from 'typescript';

function setup(blocked = false, fetchImpl = () => { throw Error('unexpected network'); }, timers = { setTimeout, clearTimeout }) {
  const storage = new Map();
  const cache = new Map();
  function load(url) {
    if (cache.has(url.href)) return cache.get(url.href);
    const exports = {};
    cache.set(url.href, exports);
    const code = ts.transpileModule(fs.readFileSync(url, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
    vm.runInNewContext(code, { exports, require: path => load(new URL(path + '.ts', url)), structuredClone, fetch: fetchImpl, AbortSignal, AbortController, ...timers, crypto: { randomUUID }, window: { localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => { if (blocked) throw Error('quota'); storage.set(key, value); },
      removeItem: key => storage.delete(key),
    } } });
    if (url.pathname.endsWith('/services/storage.ts')) exports.configureWriteAccess(() => true, () => 'Prueba de dominio'); return exports;
  }
  const { exercises } = load(new URL('../src/data/exercises.ts', import.meta.url));
  const state = load(new URL('../src/state/training.ts', import.meta.url));
  const routines = load(new URL('../src/state/routines.ts', import.meta.url)).createRoutines(exercises.map(exercise => exercise.id));
  const agents = load(new URL('../src/assistant/workout-agents.ts', import.meta.url));
  return { storage, state, agents, routines, exercises, hybrid: load(new URL('../src/assistant/hybrid.ts', import.meta.url)), create: () => state.createTraining(exercises.map(exercise => exercise.id)) };
}
const preferences = () => ({ goal: 'Constancia', level: 'Principiante', days: ['Lunes', 'Miércoles'], minutes: 20, equipment: ['Peso corporal'], focus: 'Core', precaution: false });
const session = () => ({ id: randomUUID(), date: '2026-01-01', name: 'Core', minutes: 20, items: [{ exerciseId: 'ex-18', sets: 3, reps: 12, loadKg: 0 }] });

test('metadatos de sesión conservan series, origen, identificador, otras sesiones y copias independientes', () => {
  const env=setup(),store=env.create(),entry=session();entry.source='plan/grupo';entry.notes='Original';entry.durationSeconds=1201;entry.items[0].setDetails=Array.from({length:3},()=>({reps:12,loadKg:0,kind:'work',rpe:7,note:'Serie'}));store.logWorkout(entry);store.logWorkout({...session(),name:'Otra'});
  const previous=store.data.sessions[0],other=JSON.stringify(store.data.sessions[1]);
  assert.equal(store.updateSessionDetails(entry.id,{name:'Sesión corregida',date:'2026-02-28',minutes:35,durationSeconds:2100,notes:'Nueva'},previous),true);
  const current=store.data.sessions[0];assert.equal(current.id,entry.id);assert.equal(current.source,'plan/grupo');assert.equal(JSON.stringify(current.items),JSON.stringify(previous.items));assert.equal(JSON.stringify(store.data.sessions[1]),other);assert.equal(env.create().data.sessions[0].notes,'Nueva');assert.equal(JSON.stringify(store.data),JSON.stringify(env.create().data));
  assert.equal(store.updateSessionDetails(entry.id,previous,current),true);assert.equal(JSON.stringify(store.data.sessions[0]),JSON.stringify(previous));
  previous.items[0].setDetails[0].reps=99;assert.equal(store.data.sessions[0].items[0].setDetails[0].reps,12);
});
test('metadatos inválidos no escriben: fecha imposible/futura, nombre, duración y notas',()=>{
 const store=setup().create(),entry=session();store.logWorkout(entry);const previous=store.data.sessions[0],before=JSON.stringify(store.data);
 for(const patch of [{name:' '},{name:'a'.repeat(61)},{date:'2026-02-30'},{date:'9999-12-31'},{minutes:0},{minutes:301},{minutes:1.5},{durationSeconds:18001},{durationSeconds:NaN},{notes:'x'.repeat(2001)}])assert.equal(store.updateSessionDetails(entry.id,{...previous,...patch},previous),false);
 assert.equal(store.updateSessionDetails(entry.id,undefined,previous),false);assert.equal(JSON.stringify(store.data),before);
});
test('deshacer metadatos rechaza series corregidas después de guardar y respeta otras pestañas',()=>{
 const env=setup(),store=env.create(),entry=session();store.logWorkout(entry);const old=store.data.sessions[0];store.updateSessionDetails(entry.id,{...old,name:'Nuevo'},old);const expected=store.data.sessions[0];store.updateRecord(entry.id,'ex-18',4,10,5);assert.equal(store.updateSessionDetails(entry.id,old,expected),false);assert.equal(store.data.sessions[0].items[0].sets,4);
 const second=env.create(),remote=second.data.sessions[0];second.updateSessionDetails(entry.id,{...remote,notes:'Otra pestaña'},remote);const stale=store.data.sessions[0];assert.equal(store.updateSessionDetails(entry.id,{...stale,name:'Obsoleto'},stale),false);assert.match(store.warning,/historial guardado cambió/);assert.equal(env.create().data.sessions[0].notes,'Otra pestaña');
});
test('metadatos y deshacer funcionan en memoria con aviso ante cuota bloqueada',()=>{
 const store=setup(true).create(),entry=session();store.logWorkout(entry);const previous=store.data.sessions[0];assert.equal(store.updateSessionDetails(entry.id,{...previous,name:'En memoria'},previous),true);assert.match(store.warning,/No se pudieron guardar/);const current=store.data.sessions[0];assert.equal(store.updateSessionDetails(entry.id,previous,current),true);assert.equal(store.data.sessions[0].name,previous.name);
});
test('metadatos preservan segundos exactos y permiten retirar notas opcionales sin inventar desglose',()=>{
 const store=setup().create(),entry=session();entry.durationSeconds=1201;entry.notes='Nota';store.logWorkout(entry);const previous=store.data.sessions[0];const {notes,...values}=previous;assert.equal(store.updateSessionDetails(entry.id,{...values,name:'Con segundos'},previous),true);const current=store.data.sessions[0];assert.equal(current.durationSeconds,1201);assert.equal('notes' in current,false);assert.equal('setDetails' in current.items[0],false);
});

test('perfil optativo y sesiones persisten, validan, se exportan y se importan sin duplicar', () => {
  const env = setup();
  const store = env.create();
  assert.equal(store.data.preferences, null);
  assert.equal(store.savePreferences(preferences()), true);
  assert.equal(store.savePreferences({ ...preferences(), days: ['Imposible'] }), false);
  const entry = session();
  assert.equal(store.logWorkout(entry), true);
  assert.equal(store.logWorkout(entry), false);
  const exported = store.data;
  exported.preferences.minutes = 100;
  assert.equal(store.data.preferences.minutes, 20);
  assert.equal(env.create().data.sessions.length, 1);
  assert.equal(store.importData(store.data), true);
  assert.equal(store.data.sessions.length, 1);
  assert.equal(store.forget(), true);
  assert.equal(env.create().data.sessions.length, 0);
  assert.equal(store.importData(exported), true);
  assert.equal(store.data.sessions.length, 1);
});
test('sesiones rechazan fechas futuras, datos desconocidos y cargas inválidas', () => {
  const store = setup().create();
  for (const entry of [
    { ...session(), date: '2999-01-01' },
    { ...session(), date: '2026-02-30' },
    { ...session(), items: [{ exerciseId: 'unknown', sets: 3, reps: 12, loadKg: 0 }] },
    { ...session(), items: [{ exerciseId: 'ex-18', sets: 3, reps: 12, loadKg: -1 }] },
    { ...session(), items: [] },
  ]) assert.equal(store.logWorkout(entry), false);
  assert.equal(store.data.sessions.length, 0);
});
test('fallo de persistencia conserva sesión y avisa', () => {
  const store = setup(true).create();
  assert.equal(store.savePreferences(preferences()), true);
  assert.ok(store.warning);
  assert.equal(store.logWorkout(session()), true);
  assert.equal(store.data.sessions.length, 1);
});
test('búsqueda conceptual y alternativas respetan equipo y nivel', () => {
  const { agents, exercises } = setup();
  const matches = agents.semanticSearch('abdomen sin equipo', exercises, preferences());
  assert.ok(matches.length);
  assert.ok(matches.every(exercise => exercise.muscleGroup === 'Core' && exercise.equipment === 'Peso corporal'));
  const alternatives = agents.findAlternatives('ex-18', exercises, preferences());
  assert.ok(alternatives.every(exercise => exercise.id !== 'ex-18' && exercise.muscleGroup === 'Core'));
});
test('plan usa IDs reales, respeta tiempo y guarda todo con una operación validada', () => {
  const { agents, exercises, routines } = setup();
  const proposal = agents.createWorkout('abdomen', exercises, preferences());
  assert.equal(agents.validateProposal(proposal, exercises.map(exercise => exercise.id)), true);
  assert.ok(agents.estimateMinutes(proposal.items) <= 20);
  const groups = agents.createTrainingPlan(proposal, ['Miércoles', 'Lunes']);
  assert.equal(groups[0].day, 'Lunes');
  const result = routines.saveWorkout('Enero', groups);
  assert.equal(result.ok, true);
  assert.equal(routines.list[0].groups.length, 2);
  assert.equal(routines.list[0].groups[0].items[0].restSeconds, 60);
  assert.equal(routines.saveWorkout('Error', [{ ...groups[0], items: [{ exerciseId: 'unknown', sets: 3, reps: 12 }] }]).ok, false);
  assert.equal(routines.list.length, 1);
});
test('descansos y sustitución se mantienen sin mutar la copia original', () => {
  const { routines } = setup();
  const id = routines.create('Sesión').routineId;
  routines.add(id, 'ex-18', 3, 12);
  assert.equal(routines.update(id, 'ex-18', 4, 10, undefined, 90).ok, true);
  const copy = routines.duplicate(id).routineId;
  assert.equal(routines.replaceExercise(copy, 'ex-18', 'ex-19').ok, true);
  assert.equal(routines.list[0].items[0].exerciseId, 'ex-18');
  assert.equal(routines.list[1].items[0].restSeconds, 90);
});
test('propuestas inventadas se rechazan y progreso vacío no inventa mejoras', () => {
  const { agents, exercises } = setup();
  assert.equal(agents.validateProposal({ name: 'Falso', source: 'provider', items: [{ exerciseId: 'fake', sets: 3, reps: 12, restSeconds: 60 }] }, exercises.map(exercise => exercise.id)), false);
  assert.equal(agents.analyzeProgress([]).comparisons.length, 0);
  assert.ok(agents.reviewRecovery(['Domingo', 'Lunes'], false).length);
  const first = session();
  const last = { ...session(), date: '2026-01-04', items: [{ exerciseId: 'ex-18', sets: 3, reps: 15, loadKg: 0 }] };
  assert.equal(agents.analyzeProgress([first, last]).comparisons[0].last.reps, 15);
});


test('orquestación híbrida recupera el modo local ante respuesta inválida y bloquea solicitudes de lesión', async () => {
  const env = setup(false, async () => new Response(JSON.stringify({ name: 'Inventado', source: 'provider', items: [{ exerciseId: 'fake', sets: 3, reps: 12, restSeconds: 60 }] })));
  const result = await env.hybrid.generateWorkout('abdomen', env.exercises, preferences(), { enabled: true, token: 'test' });
  assert.equal(result.proposal.source, 'local');
  assert.ok(result.proposal.items.length);
  const blocked = await env.hybrid.generateWorkout('dolor de rodilla', env.exercises, preferences(), { enabled: false, token: '' });
  assert.equal(blocked.proposal.items.length, 0);
});

test('plantillas crean copias reutilizables y conservan su contenido', () => {
  const { routines } = setup();
  const original = routines.create('Core').routineId;
  routines.add(original, 'ex-18', 3, 12);
  const template = routines.saveTemplate(original).routineId;
  assert.equal(routines.list.find(routine => routine.id === template).isTemplate, true);
  const reused = routines.duplicate(template).routineId;
  assert.equal(routines.list.find(routine => routine.id === reused).isTemplate, undefined);
  routines.update(reused, 'ex-18', 5, 10);
  assert.equal(routines.list.find(routine => routine.id === template).items[0].sets, 3);
});

test('el adaptador híbrido acepta propuestas válidas del proveedor', async () => {
  const proposal = { name: 'Core', source: 'provider', items: [{ exerciseId: 'ex-18', sets: 3, reps: 12, restSeconds: 60 }] };
  const env = setup(false, async () => new Response(JSON.stringify(proposal)));
  const result = await env.hybrid.generateWorkout('abdomen', env.exercises, preferences(), { enabled: true, token: 'test' });
  assert.equal(result.proposal.source, 'provider');
});

test('corregir un registro valida valores, conserva la sesión y persiste sin duplicar', () => {
  const env = setup(); const store = env.create();
  const first = session(); first.items.push({ exerciseId: 'ex-19', sets: 2, reps: 8, loadKg: 0 });
  const second = session(); second.date = '2026-01-02';
  store.logWorkout(first); store.logWorkout(second);
  assert.equal(store.updateRecord(first.id, 'ex-18', 5, 20, 1.25), true);
  const reloaded = env.create().data.sessions;
  assert.equal(reloaded.length, 2);
  assert.equal(reloaded[0].items[0].sets, 5);
  assert.equal(reloaded[0].items[0].loadKg, 1.25);
  assert.equal(reloaded[0].items[1].sets, 2);
  assert.equal(reloaded[0].date, first.date);
  assert.equal(reloaded[0].minutes, first.minutes);
  assert.equal(reloaded[1].items[0].sets, 3);
  const saved = JSON.stringify(store.data);
  for (const values of [[0,12,0], [51,12,0], [3,101,0], [3,0,0], [3,12,-1], [3,12,1001], [3,12,NaN], [1.5,12,0]]) assert.equal(store.updateRecord(first.id, 'ex-18', ...values), false);
  assert.equal(store.updateRecord('missing', 'ex-18', 3, 12, 0), false);
  assert.equal(store.updateRecord(first.id, 'ex-01', 3, 12, 0), false);
  assert.equal(JSON.stringify(store.data), saved);
});

test('corrección con almacenamiento bloqueado conserva el cambio en memoria y avisa', () => {
  const store = setup(true).create(); const entry = session();
  store.logWorkout(entry);
  assert.equal(store.updateRecord(entry.id, 'ex-18', 4, 10, 0), true);
  assert.equal(store.data.sessions[0].items[0].sets, 4);
  assert.ok(store.warning);
});

test('series individuales conservan notas y esfuerzo, sobreviven recarga y corrección/deshacer', () => {
  const env = setup(); const store = env.create(); const entry = session();
  entry.durationSeconds = 1234; entry.notes = 'Sesión de prueba';
  entry.items[0] = { exerciseId: 'ex-18', sets: 2, reps: 10, loadKg: 12.5, setDetails: [
    { kind: 'warmup', reps: 10, loadKg: 5, note: 'Preparación' },
    { kind: 'work', reps: 8, loadKg: 12.5, rpe: 8.5, rir: 2 },
  ] };
  assert.equal(store.logWorkout(entry), true);
  entry.items[0].setDetails[0].note = 'Mutado';
  const original = store.data.sessions[0].items[0];
  assert.equal(original.setDetails[0].note, 'Preparación');
  assert.equal(env.create().data.sessions[0].durationSeconds, 1234);
  assert.equal(env.create().data.sessions[0].notes, 'Sesión de prueba');
  assert.equal(store.updateRecord(entry.id, 'ex-18', 3, 12, 15), true);
  assert.equal(store.data.sessions[0].items[0].setDetails, undefined);
  assert.equal(store.updateRecord(entry.id, 'ex-18', original.sets, original.reps, original.loadKg, original.setDetails), true);
  assert.deepEqual(JSON.parse(JSON.stringify(store.data.sessions[0].items[0])), JSON.parse(JSON.stringify(original)));
  const backup = store.data;
  store.forget(); assert.equal(store.importData(backup), true);
  assert.equal(store.data.sessions[0].items[0].setDetails[1].rpe, 8.5);
});

test('sesiones con desglose inválido no se degradan a agregados ni modifican el historial', () => {
  const env = setup(); const store = env.create();
  const details = [{ kind: 'work', reps: 12, loadKg: 10 }];
  for (const patch of [{ sets: 2 }, { setDetails: [] }, { setDetails: [{ ...details[0], rpe: 11 }] }, { setDetails: [{ ...details[0], rir: 1.5 }] }, { setDetails: [{ ...details[0], kind: 'inventado' }] }, { setDetails: [{ ...details[0], note: 'x'.repeat(301) }] }]) {
    const entry = session(); entry.items[0] = { exerciseId: 'ex-18', sets: 1, reps: 12, loadKg: 10, setDetails: details, ...patch };
    assert.equal(store.logWorkout(entry), false);
  }
  const entry = session(); entry.durationSeconds = 18001; assert.equal(store.logWorkout(entry), false);
  entry.durationSeconds = 60; entry.notes = 'x'.repeat(2001); assert.equal(store.logWorkout(entry), false);
  assert.equal(store.data.sessions.length, 0);
});

test('corrección por serie deriva agregados y conserva metadatos y otros ejercicios sin referencias compartidas', () => {
  const env=setup();const store=env.create();const entry=session();entry.notes='Sesión original';entry.source='plan/grupo';entry.durationSeconds=1200;entry.items[0].notes='Nota del ejercicio';entry.items.push({exerciseId:'ex-19',sets:2,reps:8,loadKg:0});store.logWorkout(entry);
  const expected=store.data.sessions[0].items[0];const details=[{kind:'warmup',reps:10,loadKg:5,note:'Preparación'},{kind:'work',reps:8,loadKg:20.25,rpe:8.25,rir:2}];
  assert.equal(store.updateDetailedRecord(entry.id,'ex-18',details,expected),true);details[0].note='Mutado';const saved=JSON.parse(JSON.stringify(env.create().data.sessions[0]));assert.equal(saved.items[0].sets,2);assert.equal(saved.items[0].reps,10);assert.equal(saved.items[0].loadKg,20.25);assert.equal(saved.items[0].setDetails[0].note,'Preparación');assert.equal(saved.items[0].setDetails[1].rpe,8.25);assert.equal(saved.items[0].notes,'Nota del ejercicio');assert.deepEqual(saved.items[1],entry.items[1]);assert.equal(saved.notes,entry.notes);assert.equal(saved.source,entry.source);assert.equal(saved.durationSeconds,1200);
});
test('desglose corregido inválido se rechaza completo y conserva series y almacenamiento',()=>{
 const env=setup();const store=env.create();const entry=session();store.logWorkout(entry);const before=JSON.stringify(store.data);
 for(const details of [[],Array.from({length:51},()=>({kind:'work',reps:1,loadKg:0})),[{kind:'work',reps:0,loadKg:10}],[{kind:'work',reps:8,loadKg:NaN}],[{kind:'work',reps:8,loadKg:1001}],[{kind:'work',reps:8,loadKg:1,rpe:11}],[{kind:'work',reps:8,loadKg:1,rir:1.5}],[{kind:'work',reps:8,loadKg:1,note:'x'.repeat(301)}]])assert.equal(store.updateDetailedRecord(entry.id,'ex-18',details),false);
 assert.equal(JSON.stringify(store.data),before);assert.equal(JSON.stringify(env.create().data),before);
});
test('corrección y deshacer rechazan una instantánea obsoleta sin reemplazar cambios recientes',()=>{
 const store=setup().create();const entry=session();store.logWorkout(entry);const original=store.data.sessions[0].items[0];
 assert.equal(store.updateDetailedRecord(entry.id,'ex-18',[{kind:'work',reps:8,loadKg:12.5}],original),true);const changed=store.data.sessions[0].items[0];
 assert.equal(store.updateDetailedRecord(entry.id,'ex-18',[{kind:'work',reps:9,loadKg:20}],original),false);assert.equal(store.data.sessions[0].items[0].loadKg,12.5);
 assert.equal(store.updateRecord(entry.id,'ex-18',original.sets,original.reps,original.loadKg,original.setDetails,changed),true);assert.deepEqual(JSON.parse(JSON.stringify(store.data.sessions[0].items[0])),JSON.parse(JSON.stringify(original)));
});
test('otra pestaña puede corregir; el store antiguo no sobrescribe su historial',()=>{
 const env=setup();const first=env.create();const entry=session();first.logWorkout(entry);const second=env.create();
 assert.equal(second.updateDetailedRecord(entry.id,'ex-18',[{kind:'work',reps:8,loadKg:30}]),true);const saved=JSON.stringify(second.data);
 assert.equal(first.updateDetailedRecord(entry.id,'ex-18',[{kind:'work',reps:9,loadKg:20}]),false);assert.match(first.warning,/Recarga/);assert.deepEqual(JSON.parse(JSON.stringify(env.create().data)),JSON.parse(saved));
});
test('correcciones sucesivas con cuota bloqueada conservan el desglose en memoria para respaldarlo',()=>{
 const store=setup(true).create();const entry=session();store.logWorkout(entry);
 assert.equal(store.updateDetailedRecord(entry.id,'ex-18',[{kind:'work',reps:8,loadKg:.0001}]),true);const original=store.data.sessions[0].items[0];
 assert.equal(store.updateDetailedRecord(entry.id,'ex-18',[{kind:'warmup',reps:7,loadKg:0,note:'Sin carga'}],original),true);assert.ok(store.warning);assert.equal(store.data.sessions.length,1);assert.equal(store.data.sessions[0].items[0].setDetails[0].note,'Sin carga');
});


test('perfil, registro, importación y borrado rechazan pestañas obsoletas sin perder datos ni borradores', () => {
  for (const action of ['profile', 'log', 'import', 'forget']) {
    const env = setup(), stale = env.create(), current = env.create(), entry = session();
    assert.equal(current.logWorkout(entry), true);
    const beforeDisk = env.storage.get(env.state.TRAINING_KEY), beforeDraft = JSON.stringify(stale.data);
    const result = action === 'profile' ? stale.savePreferences(preferences()) : action === 'log' ? stale.logWorkout(session()) : action === 'import' ? stale.importData({ version: 1, preferences: preferences(), sessions: [session()] }) : stale.forget();
    assert.equal(result, false, action);
    assert.match(stale.warning, /historial guardado cambió/);
    assert.equal(env.storage.get(env.state.TRAINING_KEY), beforeDisk);
    assert.equal(JSON.stringify(stale.data), beforeDraft);
    const reloaded = env.create();
    assert.equal(reloaded.savePreferences(preferences()), true);
    assert.equal(reloaded.data.sessions[0].id, entry.id);
  }
});
test('cambio remoto tras fallo de cuota conserva el borrador en memoria y el disco remoto', () => {
  const env = setup(true), stale = env.create(), entry = session();
  assert.equal(stale.logWorkout(entry), true);
  const remote = { version: 1, preferences: null, sessions: [session()] };
  env.storage.set(env.state.TRAINING_KEY, JSON.stringify(remote));
  assert.equal(stale.savePreferences(preferences()), false);
  assert.equal(stale.data.sessions[0].id, entry.id);
  assert.equal(JSON.parse(env.storage.get(env.state.TRAINING_KEY)).sessions[0].id, remote.sessions[0].id);
  assert.match(stale.warning, /Exporta los datos/);
});
test('lectura inválida posterior bloquea todas las escrituras incluso el borrado', () => {
  const env = setup(), store = env.create(); store.logWorkout(session());
  env.storage.set(env.state.TRAINING_KEY, '{incompleto');
  const before = JSON.stringify(store.data);
  assert.equal(store.savePreferences(preferences()), false);
  assert.equal(store.logWorkout(session()), false);
  assert.equal(store.importData({version: 1, preferences: null, sessions: []}), false);
  assert.equal(store.forget(), false);
  assert.equal(env.storage.get(env.state.TRAINING_KEY), '{incompleto');
  assert.equal(JSON.stringify(store.data), before);
});

test('borrado remoto no permite resucitar perfil ni sesiones desde una pestaña antigua', () => {
  for (const action of ['profile', 'log', 'import', 'forget']) {
    const env = setup(), first = env.create(); first.logWorkout(session());
    const stale = env.create(); assert.equal(first.forget(), true);
    const before = JSON.stringify(stale.data);
    const result = action === 'profile' ? stale.savePreferences(preferences()) : action === 'log' ? stale.logWorkout(session()) : action === 'import' ? stale.importData({version: 1, preferences: null, sessions: [session()]}) : stale.forget();
    assert.equal(result, false); assert.equal(env.storage.has(env.state.TRAINING_KEY), false);
    assert.equal(JSON.stringify(stale.data), before);
  }
});

test('borrado explícito permite limpiar JSON corrupto original pero rechaza cambios posteriores', () => {
  const env = setup(); env.storage.set(env.state.TRAINING_KEY, '{roto');
  const original = env.create(); assert.equal(original.readable, false);
  assert.equal(original.forget(), true); assert.equal(original.readable, true);
  assert.equal(env.storage.has(env.state.TRAINING_KEY), false);
  env.storage.set(env.state.TRAINING_KEY, '{roto'); const stale = env.create();
  env.storage.set(env.state.TRAINING_KEY, '{otro'); assert.equal(stale.forget(), false);
  assert.equal(env.storage.get(env.state.TRAINING_KEY), '{otro');
});

test('preparación ya cancelada no llama al proveedor ni devuelve una alternativa local', async () => {
 let calls=0;const env=setup(false,async()=>{calls++;throw Error('unexpected');});const controller=new AbortController();controller.abort();
 for(const enabled of [false,true])await assert.rejects(env.hybrid.generateWorkout('core',env.exercises,null,{enabled,token:''},controller.signal),/cancelada/);
 assert.equal(calls,0);assert.equal(env.storage.size,0);
});
test('cancelar preparación aborta el transporte y rechaza sin generar fallback',async()=>{
 let transport;const env=setup(false,(_url,{signal})=>{transport=signal;return new Promise((_resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('aborted')),{once:true}));});
 const controller=new AbortController();const pending=env.hybrid.generateWorkout('core',env.exercises,null,{enabled:true,token:'synthetic'},controller.signal);controller.abort();await assert.rejects(pending,/cancelada/);assert.equal(transport.aborted,true);assert.equal(env.storage.size,0);
});
test('respuesta tardía de un transporte que ignora aborto no se convierte en propuesta',async()=>{
 let release;const env=setup(false,()=>new Promise(resolve=>release=resolve));const controller=new AbortController();const pending=env.hybrid.generateWorkout('core',env.exercises,null,{enabled:true,token:''},controller.signal);controller.abort();release(new Response('{}'));await assert.rejects(pending,/cancelada/);
});
test('cancelación durante lectura de JSON también descarta resultado',async()=>{
 let release,started;const begun=new Promise(resolve=>started=resolve);const env=setup(false,async()=>({ok:true,json(){started();return new Promise(resolve=>release=resolve);}}));const controller=new AbortController();const pending=env.hybrid.generateWorkout('core',env.exercises,null,{enabled:true,token:''},controller.signal);await begun;controller.abort();release({});await assert.rejects(pending,/cancelada/);
});
test('plazo agotado sin cancelación explícita conserva fallback y limpia temporizador',async()=>{
 let expire,cleared=false;const env=setup(false,(_url,{signal})=>new Promise((_resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('deadline')),{once:true})),{setTimeout(callback,ms){assert.equal(ms,20000);expire=callback;return 17;},clearTimeout(id){assert.equal(id,17);cleared=true;}});
 const pending=env.hybrid.generateWorkout('core',env.exercises,null,{enabled:true,token:''});expire();const result=await pending;assert.equal(result.proposal.source,'local');assert.ok(result.proposal.items.length);assert.equal(cleared,true);
});
