// Sample the exit as well as the opening. Keep the sheet bounded even with infinite scrolling.
export function positions(height, scroll, phone, strip) {
  const max = strip ? (phone ? 12 : 21) : (phone ? 6 : 9);
  const step = strip ? 0.5 : 0.8;
  const count = Math.min(max, 1 + Math.ceil(scroll / (height * step)));
  if (count === 1) return [0];
  return Array.from({ length: count }, (_, n) => Math.round(n * scroll / (count - 1)));
}

// Serialized into about:blank. Only the script's captures and their measured positions arrive here.
export async function sheet(frames) {
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d');
  const gap = 8, label = 23;
  const rows = [];
  let top = gap;
  for (const phone of [false, true]) {
    const group = frames.filter(f => (f.width < 600) === phone);
    const columns = phone ? 6 : 3;
    const w = phone ? 222 : 452;
    const h = Math.round(w * group[0].height / group[0].width);
    for (let i = 0; i < group.length; i += columns) {
      rows.push({ items: group.slice(i, i + columns), top, w, h });
      top += label + h + gap;
    }
  }
  canvas.width = 3 * 452 + 4 * gap;
  canvas.height = top;
  g.fillStyle = '#171819';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.font = '13px system-ui, sans-serif';
  g.imageSmoothingQuality = 'high';
  for (const row of rows) {
    for (const [j, frame] of row.items.entries()) {
      const x = gap + (row.w + gap) * j;
      const image = new Image();
      image.src = 'data:image/jpeg;base64,' + frame.data;
      await image.decode();
      g.drawImage(image, x, row.top + label, row.w, row.h);
      g.fillStyle = '#f6f7f8';
      g.fillText(frame.width + 'px     ↓ ' + frame.y + 'px', x, row.top + 16);
    }
  }
  return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
}

const alike = (a, b, delta, min = 4) => Array.isArray(a) && Array.isArray(b) &&
  a.length === b.length && a.length >= min && a.length <= 6 &&
  a.every((v, i) => Number.isFinite(v) && Number.isFinite(b[i]) && Math.abs(v - b[i]) <= delta);

// Compare observable relationships. Never count two missing observations as evidence of similarity.
// No promise about the quality of a design. A shared product system will quite properly match itself.
export function compareLayouts(views, previous) {
  const matches = [];
  for (const { width, shape: a } of views) {
    const b = previous.find(v => v?.width === width)?.shape;
    if (!b) continue;
    const matchesAtWidth = ['heading', 'media', 'action'].filter(k => alike(a[k], b[k], 7));
    if (alike(a.rhythm, b.rhythm, 12, 3)) matchesAtWidth.push('rhythm');
    if (matchesAtWidth.length >= 2 && (matchesAtWidth.includes('media') || matchesAtWidth.includes('rhythm')))
      matches.push({ width, features: matchesAtWidth });
  }
  return { matches, inspect: matches.some(m => m.width === 1440 && m.features.length >= 3) || matches.length >= 2 };
}

export function summarize(report, out) {
  const byCode = new Map();
  for (const { width, findings } of report.views) {
    for (const f of findings) {
      const key = f.level + ' ' + f.code;
      if (!byCode.has(key)) byCode.set(key, { ...f, widths: new Set() });
      byCode.get(key).widths.add(width);
    }
  }
  const lines = [...byCode.values()].sort((a, b) => a.level.localeCompare(b.level));
  const broken = lines.some(f => f.level === 'fix');
  const message = [
    'Looked at ' + report.views.map(v => v.width).join(', ') + 'px in ' + (report.elapsedMs / 1000).toFixed(1) + 's. Open ' + out.replaceAll('\\', '/') + '/story.jpg, desktop.jpg and phone.jpg.',
    ...lines.slice(0, 8).map(f => f.level.toUpperCase() + ' ' + f.code + ' ' + [...f.widths].join('/') + ' ' + f.where + ' — ' + f.what),
    lines.length > 8 && 'Also in report.json — ' + lines.slice(8).map(f => f.code).join(', ') + '.',
    report.similarity?.inspect && 'REVIEW Similar opening or rhythm. Compare both sheets. Does this job justify the same composition?',
    !lines.length && 'No findings in these samples. Inspect the work and try the main action.'
  ].filter(Boolean).join('\n');
  return { message, broken };
}
