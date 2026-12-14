export const MAX_PROVIDER_RESPONSE_BYTES = 64 * 1024;

function readChunk(reader, signal) {
  let abort;
  const cancelled = new Promise((_, reject) => {
    abort = () => reject(signal.reason ?? new Error('provider_aborted'));
    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) abort();
  });
  return Promise.race([reader.read(), cancelled]).finally(() => signal.removeEventListener('abort', abort));
}

/** Bound decoded transport bytes before accumulating or parsing provider JSON. */
export async function readProviderText(response, signal) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('provider_body');
  const chunks = [];
  let bytes = 0;
  try {
    if (signal.aborted) throw signal.reason ?? new Error('provider_aborted');
    const declared = Number(response.headers?.get('content-length') ?? 0);
    if (declared > MAX_PROVIDER_RESPONSE_BYTES) throw new Error('response_size');
    while (true) {
      const { value, done } = await readChunk(reader, signal);
      if (signal.aborted) throw signal.reason ?? new Error('provider_aborted');
      if (done) break;
      if (!(value instanceof Uint8Array)) throw new Error('provider_chunk');
      bytes += value.byteLength;
      if (bytes > MAX_PROVIDER_RESPONSE_BYTES) throw new Error('response_size');
      chunks.push(value);
    }
    return new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks, bytes));
  } catch (error) {
    // Cancellation is best-effort: an unresponsive producer must not hold the request.
    try { void reader.cancel(error).catch(() => {}); } catch {}
    throw error;
  } finally {
    reader.releaseLock();
  }
}
