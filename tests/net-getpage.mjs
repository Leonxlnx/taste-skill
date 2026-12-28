// getPage() fetches the page under test from its own origin or a local one. It must keep the same
// time and size caps as request() (#314), even when consistency.mjs checks a URL and not a local file.
// Stubs fetch (no server of its own: security-static.mjs requires lib/serve.mjs for local servers).
import assert from 'node:assert/strict';
import { getPage, request, TIMEOUT_MS, MAX_BYTES } from '../skills/taste-skill/scripts/lib/net.mjs';

const fails = async (fn) => { try { await fn(); return ''; } catch (e) { return String(e && e.message); } };
const origin = 'http://127.0.0.1:4321';
const stream = (bytes) => new ReadableStream({
  pull(c) { if (bytes <= 0) return c.close(); const n = Math.min(65536, bytes); bytes -= n; c.enqueue(new Uint8Array(n)); }
});
const realFetch = globalThis.fetch;
try {
  let seen = null;
  globalThis.fetch = async (u, init) => {
    seen = init;
    if (u === origin + '/local') return new Response(null, { status: 302, headers: { location: '/ok' } });
    if (u === origin + '/redirect') return new Response(null, { status: 302, headers: { location: 'https://example.org/' } });
    if (u === origin + '/big') return new Response(stream(5000));
    if (u === origin + '/big-default') return new Response(stream(MAX_BYTES + 1));
    if (u === origin + '/huge-length') return new Response('x', { headers: { 'content-length': String(MAX_BYTES + 1) } });
    if (u === origin + '/body-stall') return new Response(new ReadableStream({
      start(c) { c.enqueue(new Uint8Array([65])); },
      pull() { return new Promise((res, rej) => init.signal.addEventListener('abort', () => rej(init.signal.reason))); }
    }));
    if (u === origin + '/slow') {
      const hold = setTimeout(() => {}, 10000);
      return new Promise((res, rej) => init.signal.addEventListener('abort', () => { clearTimeout(hold); rej(init.signal.reason); }));
    }
    return new Response('ok');
  };

  assert.equal(await (await getPage(origin + '/ok', origin)).text(), 'ok', 'a normal same-origin page arrives whole');
  assert.equal(await (await getPage(origin + '/local', origin)).text(), 'ok', 'a same-origin redirect is followed');
  assert(seen.signal instanceof AbortSignal, 'getPage gets the default timeout signal');

  let err = await fails(async () => (await getPage(origin + '/big', origin, { maxBytes: 1000 })).text());
  assert.match(err, /^net: 127\.0\.0\.1 sent 5000 bytes or more, over the 1000-byte cap/, 'getPage enforces init.maxBytes');

  err = await fails(() => getPage(origin + '/huge-length', origin));
  assert.match(err, /^net: 127\.0\.0\.1 sent \d+ bytes or more, over the \d+-byte cap/, 'getPage refuses an oversized content-length before reading it');

  err = await fails(async () => (await getPage(origin + '/big-default', origin)).text());
  assert.match(err, new RegExp(`over the ${MAX_BYTES}-byte cap`), 'getPage gets the default MAX_BYTES');

  const t0 = Date.now();
  err = await fails(() => getPage(origin + '/slow', origin, { timeoutMs: 120 }));
  assert.match(err, /^net: 127\.0\.0\.1 did not answer within 120 ms/, 'getPage enforces init.timeoutMs with a net: error');
  assert(Date.now() - t0 < 1000, 'getPage stops near its timeout instead of waiting for the stall');

  err = await fails(() => getPage(origin + '/slow', origin, { signal: AbortSignal.timeout(120) }));
  assert(err && !/^net:/.test(err), 'a caller-supplied signal keeps its own error');

  // A server that sends headers and one byte, then stalls its body, must give the same net: error.
  const hold = setTimeout(() => {}, 5000);
  try {
    err = await fails(async () => (await getPage(origin + '/body-stall', origin, { timeoutMs: 120 })).text());
    assert.match(err, /^net: 127\.0\.0\.1 did not answer within 120 ms/, 'a body that stalls after headers gives a net: timeout');
    err = await fails(async () => (await getPage(origin + '/body-stall', origin, { signal: AbortSignal.timeout(120) })).text());
    assert(err && !/^net:/.test(err), 'a caller signal on a stalled body keeps its own error');
  } finally { clearTimeout(hold); }

  err = await fails(() => getPage(origin + '/redirect', origin));
  assert.match(err, /^net: example\.org is not a host the skill fetches from/, 'getPage still refuses an off-origin redirect');

  err = await fails(() => request(origin + '/ok'));
  assert.match(err, /^net: 127\.0\.0\.1 is not a host the skill fetches from/, 'request() still uses the host allowlist');
  assert(TIMEOUT_MS >= 10000 && MAX_BYTES >= 8 * 2 ** 20, 'the shared defaults stay intact');
  console.log('getPage keeps the same time, size and redirect caps as request');
} finally { globalThis.fetch = realFetch; }
