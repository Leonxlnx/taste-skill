// perf.mjs's "below-fold images not lazy": the <img>s under the first screen that fetch their file before the page
// needs it. One rule with references/photos.md: every picture under the first screen is loading="lazy", in a column,
// a sideways row, a tab or a menu panel alike (system.js fetches every lazy picture once the page has loaded, so one
// shown later is never an empty frame). A file counts once, at the first <img> that shows it: a scene's copies of its
// own picture (scatter-and-lock cuts the poster into cells that reuse its file) or a photograph shown twice fetch
// nothing of their own, and an <img> with no file fetches nothing.
//   tags: [{ src, top, lazy }] in page order (src: the file it shows, '' when none), vh: the screen's height
export function notLazyBelow(tags, vh) {
  const first = new Map();
  for (const i of tags) if (i.src && !first.has(i.src)) first.set(i.src, i);
  return tags.filter((i) => i.top > vh * 1.1 && !i.lazy && !!i.src && first.get(i.src) === i);
}
