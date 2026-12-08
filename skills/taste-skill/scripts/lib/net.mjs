// taste-skill lib/net.mjs - every request the skill's own scripts send over the network goes through this file
// (SECURITY.md, "What it fetches"). Each runs only on an explicit command; nothing is sent in the background, and the
// Stop hook sends nothing.
//
// HOSTS is the whole list of other machines a script may ask. A request to any other host, and a redirect to one, is
// refused before it is sent. Redirects are followed by hand (at most 5), each hop checked.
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

async function follow(url, init, ok) {
  let u = String(url);
  for (let hop = 0; hop <= 5; hop++) {
    if (!ok(u)) throw new Error(`net: ${new URL(u).hostname} is not a host the skill fetches from (lib/net.mjs HOSTS)`);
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

// a GET (or a POST with init.method and init.body) to one of HOSTS, over https
export function request(url, init = {}) {
  return follow(url, { ...init, headers: { 'User-Agent': UA, ...(init.headers || {}) } }, allowedHost);
}
// the page under test: the same origin as the page (origin), or a local one
export function getPage(url, origin, init = {}) {
  const same = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) && (x.origin === origin || LOCAL.test(x.hostname)); } catch { return false; } };
  return follow(url, init, same);
}
