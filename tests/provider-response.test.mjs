import test from 'node:test';
import assert from 'node:assert/strict';
import { readProviderText, MAX_PROVIDER_RESPONSE_BYTES as limit } from '../server/provider-response.mjs';
const signal = () => new AbortController().signal;
function stream(chunks, headers = {}, { failure, neverCancel = false } = {}) {
 let reads = 0, cancelled = 0;
 const body = new ReadableStream({
  pull(controller) { reads++; if (failure && reads === failure) { controller.error(Error('synthetic read failure')); return; } if (chunks.length) controller.enqueue(chunks.shift()); else controller.close(); },
  cancel() { cancelled++; if (neverCancel) return new Promise(() => {}); },
 }, { highWaterMark: 0 });
 return { response: new Response(body, { headers }), reads: () => reads, cancelled: () => cancelled };
}
test('provider reader preserves UTF-8 across chunks and accepts exact byte limit', async () => {
 const text = 'Plan 💚 con técnica'; const bytes = new TextEncoder().encode(text);
 const value = stream(Array.from(bytes, byte => Uint8Array.of(byte)));
 assert.equal(await readProviderText(value.response, signal()), text);
 assert.equal(value.cancelled(), 0); assert.equal(value.response.body.locked, false);
 assert.equal((await readProviderText(new Response('a'.repeat(limit)), signal())).length, limit);
});
test('missing or misleading length cannot bypass byte cap, including multibyte text', async () => {
 for (const headers of [{}, { 'content-length': '1' }, { 'content-length': 'invalid' }]) {
  const value = stream([new Uint8Array(limit), Uint8Array.of(1), new Uint8Array(8000)], headers);
  await assert.rejects(readProviderText(value.response, signal()), /response_size/);
  assert.equal(value.reads(), 2); assert.equal(value.cancelled(), 1); assert.equal(value.response.body.locked, false);
 }
 const value = stream([new TextEncoder().encode('💚'.repeat(20000))]);
 await assert.rejects(readProviderText(value.response, signal()), /response_size/);
 assert.equal(value.cancelled(), 1);
});
test('oversized declared length cancels without reading the body', async () => {
 const value = stream([new Uint8Array(1)], { 'content-length': String(limit + 1) });
 await assert.rejects(readProviderText(value.response, signal()), /response_size/);
 assert.equal(value.reads(), 0); assert.equal(value.cancelled(), 1); assert.equal(value.response.body.locked, false);
});
test('abort interrupts a pending read even if producer never settles cancellation', async () => {
 const controller = new AbortController(); let started, cancelled = 0;
 const begun = new Promise(resolve => { started = resolve; });
 const response = new Response(new ReadableStream({ pull() { started(); return new Promise(() => {}); }, cancel() { cancelled++; return new Promise(() => {}); } }, { highWaterMark: 0 }));
 const pending = readProviderText(response, controller.signal); await begun; controller.abort(Error('synthetic deadline'));
 await assert.rejects(pending, /synthetic deadline/); assert.equal(cancelled, 1); assert.equal(response.body.locked, false);
});
test('already aborted signals do not read, and failures/malformed UTF-8 never return partial text', async () => {
 const controller = new AbortController(); controller.abort(Error('already stopped'));
 const value = stream([Uint8Array.of(65)]);
 await assert.rejects(readProviderText(value.response, controller.signal), /already stopped/); assert.equal(value.reads(), 0); assert.equal(value.cancelled(), 1);
 await assert.rejects(readProviderText(stream([Uint8Array.of(65)], {}, { failure: 2 }).response, signal()), /synthetic read failure/);
 await assert.rejects(readProviderText(new Response(Uint8Array.of(0xc3)), signal()));
 await assert.rejects(readProviderText(new Response(null), signal()), /provider_body/);
});
