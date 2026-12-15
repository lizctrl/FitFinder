import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { createWorkoutHandler } from '../server/workout.mjs';

async function listen(server) {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return `http://127.0.0.1:${server.address().port}`;
}
async function close(server) {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}

test('el gateway rechaza redirecciones del proveedor sin reenviar consultas ni credenciales', async () => {
  let destinationCalls = 0;
  const destination = createServer((req, res) => {
    destinationCalls++;
    req.resume();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ name: 'Synthetic', items: [{ exerciseId: 'ex-01', sets: 1, reps: 8, restSeconds: 60 }] }) } }] }));
  });
  const target = await listen(destination);
  const redirect = createServer((req, res) => {
    req.resume();
    res.writeHead(307, { Location: target + '/unexpected-destination' });
    res.end();
  });
  const source = await listen(redirect);
  const logs = [];
  try {
    const env = { AI_ENDPOINT: source + '/configured-provider', AI_MODEL: 'synthetic-model', AI_API_KEY: 'synthetic-key', AI_ACCESS_TOKEN: 'synthetic-access', AI_ALLOWED_ORIGIN: 'http://localhost:5192' };
    const handler = createWorkoutHandler({ env, log: line => logs.push(line) });
    const req = Readable.from([JSON.stringify({ query: 'SYNTHETIC_PRIVATE_QUERY', preferences: null })]);
    req.method = 'POST';
    req.headers = { authorization: 'Bearer synthetic-access', origin: env.AI_ALLOWED_ORIGIN, 'content-type': 'application/json' };
    let response;
    await handler(req, { setHeader() {}, end(body) { response = { status: this.statusCode, body: JSON.parse(body) }; } });
    assert.equal(destinationCalls, 0, 'Provider redirect must not forward the private request body');
    assert.equal(response.status, 502);
    assert.equal(response.body.error, 'provider_unavailable');
    assert.ok(!JSON.stringify(response).includes('synthetic-key'));
    assert.ok(!logs.join('').includes('SYNTHETIC_PRIVATE_QUERY'));
  } finally { await close(redirect); await close(destination); }
});
