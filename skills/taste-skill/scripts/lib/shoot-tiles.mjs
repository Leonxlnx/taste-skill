// Tile names and sections.json merging for shoot.mjs. Pure functions: no writes, no browser.
// Desktop keeps the documented desktop-sec-NN-a.jpg names used by gate.mjs and the guides.
// Phone widths are kept apart (mobile-320-sec-NN-a.jpg, mobile-390-sec-NN-a.jpg) so shooting
// two widths into the same tiles folder does not delete or overwrite the earlier set.
// See #257 item 6.

export function tileView(width) {
  return width === 1440 ? 'desktop' : width > 0 && width < 600 ? 'mobile-' + Math.round(width) : null;
}

export function tileName(view, n, k) {
  return `${view}-sec-${String(n).padStart(2, '0')}-${String.fromCharCode(97 + k)}.jpg`;
}

export function staleTile(view) {
  // Clear only this view's tiles. For phone widths also clear the old unqualified
  // mobile-sec-NN-a.jpg names once, so a renamed run leaves no stale copies.
  const names = view === 'desktop' ? ['desktop'] : [view, 'mobile'];
  const safe = names.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`^(?:${safe.join('|')})-sec-\\d{2,}-[a-z]\\.jpg$`);
}

export function mergeSections(existing, current, url, view, pageKey) {
  const report = !existing || !existing.views || pageKey(existing.url) !== pageKey(url)
    ? { url, views: {} } : existing;
  report.url = url;
  report.at = new Date().toISOString();
  if (view !== 'desktop') delete report.views.mobile;
  report.views[view] = current;
  return report;
}
