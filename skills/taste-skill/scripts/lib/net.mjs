// taste-skill lib/net.mjs - every request the skill's own scripts send over the network goes through this file
// (SECURITY.md, "What it fetches"). Each runs only on an explicit command; nothing is sent in the background, and the
// Stop hook sends nothing.
//
// HOSTS is the whole list of other machines a script may ask. A request to any other host, and a redirect to one, is
// refused before it is sent. Redirects are followed by hand (at most 5), each hop checked.
// Every request has a time and a size: TIMEOUT_MS for the whole request, redirects and body included (the caller's own
// signal, or init.timeoutMs, instead), and MAX_BYTES of body (init.maxBytes instead), counted as it arrives, after any
// decompression: a host that stalls or sends without end stops the script with a "net:" error, never hangs it or fills
// its memory.
// getPage reads the page under test itself (consistency.mjs: the files it loads, a link it checks): only from that
// page's own origin, a local one (127.0.0.1, localhost, [::1], *.localhost, *.test) or the URL the user gave the checker.
export const HOSTS = {
  'commons.wikimedia.org': 'photos.mjs search: the Wikimedia Commons search API (a photograph, its author and licence)',
  'upload.wikimedia.org': 'photos.mjs fetch: a Commons photograph the build chose',
  'picsum.photos': "photos.mjs fetch: a photograph of the skill's library (Unsplash photographs served by Lorem Picsum)",
  'fastly.picsum.photos': 'the same: where picsum.photos redirects',
  'cdn.jsdelivr.net': 'icons.mjs fetch and scan: brand and file icons from npm and GitHub packages at pinned versions',
  'overpass-api.de': 'assets/components/fx-map/bake.mjs: the streets around one place, from OpenStreetMap (a build step for a map)',
  'overpass.kumi.systems': 'the same, the other Overpass server bake.mjs can be pointed at (--endpoint)',
  'fonts.googleapis.com': 'type.mjs wordmark and features: the Google Fonts stylesheet of one face (family, weight, axes)',
  'fonts.gstatic.com': 'the same: the TrueType file that stylesheet names, read for its outlines',
};
const UA = 'taste-skill (+https://github.com/Leonxlnx/taste-skill)';
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$|\.(localhost|test)$/i;

export const allowedHost = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && Object.hasOwn(HOSTS, x.hostname.toLowerCase()); } catch { return false; } };
export const isLocalUrl = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) && LOCAL.test(x.hostname); } catch { return false; } };
const hostOf = (u) => { try { return new URL(u).hostname; } catch { return String(u); } };

async function follow(url, init, ok) {
  let u = String(url);
  for (let hop = 0; hop <= 5; hop++) {
    if (!ok(u)) throw new Error(`net: ${hostOf(u)} is not a host the skill fetches from (lib/net.mjs HOSTS)`);
    const r = await fetch(u, { ...init, redirect: 'manual' });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) {
      u = new URL(r.headers.get('location'), u).href;
      try { await r.body?.cancel(); } catch { /* drained */ }
      if (init.method && init.method !== 'GET' && init.method !== 'HEAD') init = { ...init, method: 'GET', body: undefined };
      continue;
    }
    return r;
  }
  throw new Error('net: too many redirects from ' + url);
}

// the defaults: a minute, and 32 MiB (a Commons photograph at the widths fetch asks for is under 5 MiB, a Google Fonts
// TrueType file of one CJK face about 20, the icon sets' JSON under 10); bake.mjs gives its Overpass query more of both
export const TIMEOUT_MS = 60000, MAX_BYTES = 32 * 1024 * 1024;
const NULL_BODY = new Set([101, 204, 205, 304]);
const duration = (ms) => ms >= 1000 ? Math.round(ms / 1000) + ' s' : Math.round(ms) + ' ms';
const timedOut = (host, ms) => new Error(`net: ${host} did not answer within ${duration(ms)} (init.timeoutMs sets another)`);
// the response with its body cut off at max bytes and its aborts named: a content-length over it is
// refused at once, and a body that grows past it or stalls while being read errors as it is read
// (text(), json(), arrayBuffer() reject with the "net:" message)
function capped(r, max, url, { signal, ownSignal, timeoutMs }) {
  const host = hostOf(url);
  const over = (n) => new Error(`net: ${host} sent ${n} bytes or more, over the ${max}-byte cap (init.maxBytes sets another)`);
  const len = Number(r.headers.get('content-length'));
  if (len > max) { try { r.body?.cancel(); } catch { /* drained */ } throw over(len); }
  if (!r.body || NULL_BODY.has(r.status)) return r;
  const reader = r.body.getReader();
  let n = 0;
  const body = new ReadableStream({
    async pull(ctl) {
      try {
        const { done, value } = await reader.read();
        if (done) return ctl.close();
        n += value.byteLength;
        if (n > max) { ctl.error(over(n)); try { await reader.cancel(); } catch { /* drained */ } return; }
        ctl.enqueue(value);
      } catch (e) {
        if (!ownSignal && signal?.aborted) ctl.error(timedOut(host, timeoutMs));
        else ctl.error(e);
      }
    },
    cancel(reason) { return reader.cancel(reason); }
  });
  return new Response(body, { status: r.status, statusText: r.statusText, headers: r.headers });
}
// one request path for both exports: default time and size, caller overrides, caller signal kept as it is
async function send(url, ok, init = {}) {
  const { timeoutMs = TIMEOUT_MS, maxBytes = MAX_BYTES, ...rest } = init;
  const signal = rest.signal || AbortSignal.timeout(timeoutMs);
  let r;
  try { r = await follow(url, { ...rest, signal, headers: { 'User-Agent': UA, ...(rest.headers || {}) } }, ok); }
  catch (e) {
    if (!rest.signal && e && e.name === 'TimeoutError') throw timedOut(hostOf(url), timeoutMs);
    throw e;
  }
  return capped(r, maxBytes, url, { signal, ownSignal: !!rest.signal, timeoutMs });
}
// a GET (or a POST with init.method and init.body) to one of HOSTS, over https; init.timeoutMs and init.maxBytes set
// another time and size than TIMEOUT_MS and MAX_BYTES (a caller's init.signal replaces the time)
export const request = (url, init = {}) => send(url, allowedHost, init);
// the page under test: the same origin as the page (origin), or a local one; same time and size caps as request()
export function getPage(url, origin, init = {}) {
  const same = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) && (x.origin === origin || LOCAL.test(x.hostname)); } catch { return false; } };
  return send(url, same, init);
}
