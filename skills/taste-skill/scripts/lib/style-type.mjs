// One table for Latin type choices, CSS ranges and local filenames.
import './help.mjs';
import { hash, ranked } from './style-random.mjs';

// Pick headline weight independently of the layout. Keep menus and dense UI steady.
const typeTrials = [
  ['Figtree', 'figtree', [400, 560, 815], 480, [15, 15, 10], 300, 900],
  ['Instrument Sans', 'instrument-sans', [400, 520, 700], 470, [25, 20, 10], 400, 700],
  ['Public Sans', 'public-sans', [350, 630, 760], 500, [30, 25, 20], 100, 900],
  ['Familjen Grotesk', 'familjen-grotesk', [410, 500, 680], 460, [25, 20, 15], 400, 700]
];
export function typeTrial(kind, media, project, variant, series, headline) {
  const dense = kind === 'dashboard' || media === 'data' || media === 'ui';
  const pool = dense ? typeTrials.slice(0, 3) : typeTrials;
  const [family, folder, weights, menu, gaps] = ranked(pool, 'type\n' + project, a => a[1])[variant % pool.length];
  // Four families and three weights line up again after twelve sites.
  const pick = series ? hash('weight\n' + project) + variant % 3 : hash('weight\n' + project + '\n' + folder);
  // A large software heading can have a different weight from its demo.
  const fixed = dense && !(kind === 'software' && headline);
  const index = fixed ? 1 : pick % 3;
  // Starting points in thousandths of an em. See tests/field/type-spacing.mjs.
  const tracking = fixed ? 'Use native spacing.' : 'Try -' + gaps[index] / 1000 + 'em on large type.';
  const note = 'Title weight ' + weights[index] + ', menu ' + menu + '. ' + tracking;
  return { family, folder: 'assets/fonts/' + folder, note, title: weights[index], menu, tracking: fixed ? 0 : -gaps[index] / 1000 };
}

export const weightBand = type => type?.tracking ? (type.title < 450 ? 1 : type.title < 650 ? 2 : 3) : undefined;

export const font = folder => {
  const match=typeTrials.find(([,slug])=>'assets/fonts/'+slug===folder);
  if (!match) return;
  const [family,slug,,,,min,max]=match;
  return { family, slug, min, max };
};
