// Public metadata only. Select an internally consistent shortlist to inspect,
// without following links from the results or requesting the original images.
export function categoryName(value) {
  if (typeof value !== 'string') return;
  const name = value.trim().replace(/^category:/i, '').replace(/[_ ]+/g, ' ').trim().normalize('NFC');
  if (Buffer.byteLength(name) <= 240 &&
      /^[\p{L}\d][\p{L}\p{M}\d ,.'()’&+–-]*$/u.test(name)) return 'Category:' + name;
}

// An image title, upload and attribution page must refer to the same file.
// The caller checks the hosts and upload path before comparing the titles.
export function sameFile(title, upload, page) {
  if (typeof title !== 'string' || !/^File:[^/\\?#]+\.jpe?g$/i.test(title)) return false;
  const expected = title.replaceAll('_', ' ').normalize('NFC');
  const label = s => decodeURIComponent(s).replaceAll('_', ' ').normalize('NFC');
  try {
    const path = new URL(upload).pathname, description = new URL(page).pathname;
    return 'File:' + label(path.slice(path.lastIndexOf('/') + 1)) === expected &&
      label(description) === '/wiki/' + expected;
  } catch { return false; }
}

// Preserve the photographer's local calendar date, including times around
// midnight. An upload timestamp, year, estimated date or date range won't do.
export function captured(value) {
  const match = /^(\d{4}-\d\d-\d\d)(?:[ T]([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.\d+)?)?(?:Z|[+-]\d\d:?\d\d)?)?$/.exec(value);
  if (!match) return;
  const [,day,hour,minute,second='00'] = match;
  const date = new Date(day);
  if (Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === day)
    return hour ? day + ' ' + hour + ':' + minute + ':' + second : day;
}

// Input order breaks ties after group size, so the existing preference for
// unused pictures still applies. Never pad with a second credit or date.
export function oneSeries(photos, count) {
  const groups = new Map(), seen = new Set();
  for (const p of photos) {
    if (!p.taken || seen.has(p.url)) continue;
    seen.add(p.url);
    const key = JSON.stringify([p.by.normalize('NFC'), p.taken.slice(0,10)]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }
  const frames = [...groups.values()].sort((a,b) => Math.min(b.length,count) - Math.min(a.length,count))[0];
  if (!frames || frames.length < 2) return [];
  frames.sort((a,b) => a.taken.localeCompare(b.taken) || a.id.localeCompare(b.id));
  if (frames.length <= count) return frames;
  // Span the day, even for a two-picture comparison.
  return Array.from({length:count}, (_,i) => frames[Math.round(i * (frames.length - 1) / (count - 1))]);
}
