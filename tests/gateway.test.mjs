import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { createWorkoutHandler, validProviderProposal } from '../server/workout.mjs';

const env = { AI_ENDPOINT: 'https://provider.example/v1/chat/completions', AI_MODEL: 'configured-model', AI_API_KEY: 'private-provider-key', AI_ACCESS_TOKEN: 'test-access', AI_ALLOWED_ORIGIN: 'http://localhost:5184' };
const valid = { name: 'Core', items: [{ exerciseId: 'ex-18', sets: 3, reps: 12, restSeconds: 60 }] };
const body = () => ({ query: 'abdomen', preferences: null });
async function invoke(handler, value = body(), { method = 'POST', token = 'test-access', origin = env.AI_ALLOWED_ORIGIN, raw } = {}) {
  const req = Readable.from([raw ?? JSON.stringify(value)]);
  req.method = method;
  req.headers = { authorization: `Bearer ${token}`, origin, 'content-type': 'application/json' };
  let result;
  const res = { setHeader() {}, end(text) { result = { status: this.statusCode, body: JSON.parse(text) }; } };
  await handler(req, res);
  return result;
}
const response = value => new Response(JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(value) } }] }), { status: 200 });

test('sin credenciales el gateway se desactiva sin llamadas externas', async () => {
  const handler = createWorkoutHandler({ env: {}, fetchImpl: () => { throw Error('unexpected'); }, log() {} });
  assert.equal((await invoke(handler)).status, 503);
});
test('autorización y origen se verifican antes de llamar al proveedor', async () => {
  let calls = 0;
  const handler = createWorkoutHandler({ env, fetchImpl: async () => { calls++; return response(valid); }, log() {} });
  assert.equal((await invoke(handler, body(), { token: 'wrong' })).status, 401);
  assert.equal((await invoke(handler, body(), { origin: 'https://evil.example' })).status, 403);
  assert.equal(calls, 0);
});
test('contrato real del adaptador con transporte controlado, sin exponer secretos', async () => {
  let payload;
  const handler = createWorkoutHandler({ env, fetchImpl: async (_url, options) => { payload = JSON.parse(options.body); return response(valid); }, log() {} });
  const result = await invoke(handler);
  assert.equal(result.status, 200);
  assert.equal(result.body.source, 'provider');
  assert.equal(payload.response_format.json_schema.strict, true);
  assert.equal(JSON.stringify(result).includes(env.AI_API_KEY), false);
});
test('IDs inventados, rechazos del proveedor y solicitudes excesivas fallan de forma cerrada', async () => {
  const handler = createWorkoutHandler({ env, fetchImpl: async () => response({ ...valid, items: [{ ...valid.items[0], exerciseId: 'invented' }] }), log() {} });
  assert.equal((await invoke(handler)).status, 502);
  assert.equal((await invoke(handler, null, { raw: 'x'.repeat(8193) })).status, 413);
  assert.equal((await invoke(handler, { query: 'dolor en rodilla', preferences: null })).status, 422);
  assert.equal(validProviderProposal({ ...valid, items: [...valid.items, ...valid.items] }), false);
});
test('el límite de llamadas evita consumo ilimitado dentro del proceso', async () => {
  const handler = createWorkoutHandler({ env, fetchImpl: async () => response(valid), log() {} });
  for (let i = 0; i < 10; i++) assert.equal((await invoke(handler)).status, 200);
  assert.equal((await invoke(handler)).status, 429);
});

test('perfil inválido y método incorrecto no alcanzan el proveedor', async () => {
  let called = false;
  const handler = createWorkoutHandler({ env, fetchImpl: async () => { called = true; return response(valid); }, log() {} });
  assert.equal((await invoke(handler, { query: 'core', preferences: { level: 'unknown' } })).status, 400);
  assert.equal((await invoke(handler, body(), { method: 'DELETE' })).status, 405);
  assert.equal(called, false);
});

test('gateway comprueba equipo secundario y conserva el perfil legado sin inferir un banco',async()=>{
 const preferences={goal:'Constancia',level:'Avanzado',days:['Lunes'],minutes:30,equipment:['Mancuernas'],focus:'',precaution:false};
 let payload;const handler=createWorkoutHandler({env,log(){},fetchImpl:async(_url,options)=>{payload=JSON.parse(options.body);return response({name:'No compatible',items:[{exerciseId:'ex-11',sets:3,reps:12,restSeconds:60}]});}});
 assert.equal((await invoke(handler,{query:'espalda',preferences})).status,502);
 const sent=JSON.parse(payload.messages[1].content);assert.ok(!sent.catalogue.some(ex=>ex.id==='ex-11'));assert.deepEqual(preferences.equipment,['Mancuernas']);
 const full={...preferences,equipment:['Peso corporal','Mancuernas','Barra','Máquina','Banda elástica','Banco','Soportes de seguridad','Barra fija']};
 const accepted=createWorkoutHandler({env,log(){},fetchImpl:async()=>response({name:'Espalda',items:[{exerciseId:'ex-11',sets:3,reps:12,restSeconds:60}]})});assert.equal((await invoke(accepted,{query:'espalda',preferences:full})).status,200);
});

test('el contrato remoto no decide el conteo por lado sin selección explícita',()=>{assert.equal(validProviderProposal({name:'Lados',items:[{exerciseId:'ex-11',sets:3,reps:8,restSeconds:60,repSide:'each'}]}),false);});

test('respuesta excesiva se cancela durante lectura, no expone contenido y libera cupo para solicitudes posteriores',async()=>{
 let cancelled=0,reads=0,calls=0;const logs=[];
 const handler=createWorkoutHandler({env,log:value=>logs.push(value),fetchImpl:async()=>{calls++;if(calls===1)return new Response(new ReadableStream({pull(controller){reads++;controller.enqueue(new Uint8Array(40000));},cancel(){cancelled++;}},{highWaterMark:0}),{headers:{'content-length':'1'}});return response(valid);}});
 const result=await invoke(handler,{query:'solicitud privada',preferences:null});assert.equal(result.status,502);assert.equal(result.body.error,'provider_unavailable');assert.equal(cancelled,1);assert.equal(reads,2);assert.equal((await invoke(handler)).status,200);assert.equal(logs.length,2);assert.equal(JSON.parse(logs[0]).outcome,'error');assert.equal(logs.join('').includes('solicitud privada'),false);assert.equal(JSON.stringify(result).includes(env.AI_API_KEY),false);
});
