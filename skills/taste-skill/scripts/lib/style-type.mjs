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
// Reading faces and compatible weight bands. A screen keeps the first
// three reading faces. Each voice still has at least two there.
const pairs = {
  technical: [[1,2], [0,1,2]],
  open: [[0,1,3], [1,2]],
  quiet: [[0,2], [0,1]],
  sharp: [[0,1,3], [1,2]],
  printed: [[1,2,3], [0,1]]
};
export const voices = Object.keys(pairs);

export function typeTrial(kind, media, project, variant, series, headline, voice) {
  const dense = kind === 'dashboard' || media === 'data' || media === 'ui';
  const pair = !series && kind !== 'dashboard' && media !== 'type' &&
    (!dense || kind === 'software') && voices.includes(voice) && pairs[voice];
  const available = dense ? typeTrials.slice(0, 3) : typeTrials;
  const pool = pair ? available.filter((_,i)=>pair[0].includes(i)) : available;
  const [family, folder, weights, menu, gaps] = ranked(pool, 'type\n' + project, a => a[1])[variant % pool.length];
  // Four families and three weights line up again after twelve sites.
  const pick = series ? hash('weight\n' + project) + variant % 3 : hash('weight\n' + project + '\n' + folder);
  // A large software heading can have a different weight from its demo.
  const fixed = dense && !(kind === 'software' && (headline || pair));
  const index = fixed ? 1 : pair ? pair[1][pick % pair[1].length] : pick % 3;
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

export function latin(text) {
  return !/[^\u0020-\u007e\u00a0-\u00a3\u00a5-\u00ac\u00ae-\u00ffŒœı–—‘’‚“”„•…‹›€™−\n]/u.test(text.normalize('NFC'));
}

// Inferred pairs for screens require an actual headline.
export function typeVoice(kind, facts, { voice, type, media, display, title, story }) {
  if (voice !== undefined && !voices.includes(voice))
    throw Error('Use --voice '+voices.join(', ')+'.');
  if (!type || kind==='dashboard' || media==='type' || display!==undefined ||
      (kind!=='software' && ['ui','data'].includes(media)) || (title && !latin(title))) return;
  if (voice) return voice;
  if (!story || !['software','site'].includes(kind)) return;
  if (['ui','data'].includes(media) && !title) return;
  const s=facts.normalize('NFC').toLowerCase();
  if (kind==='software' && /\b(?:browsers?|tabs?|lesezeichen)\b/u.test(s)) return 'open';
  if (/\b(?:research(?:ers?)?|ai labs?|ki[- ]?labor\w*|laborator(?:y|ies)|forschung\w*|wissenschaft\w*|papers?|benchmarks?)\b/u.test(s)) return 'quiet';
  if (/\b(?:journals?|essays?|publications?|publishing|zeitschrift\w*|verlag\w*)\b/u.test(s)) return 'printed';
  if (kind!=='software') return;
  if (/\b(?:quiet|calm|restrained|ruhig\w*|schlicht\w*)\b/u.test(s)) return 'quiet';
  if (/\b(?:apis?|sdks?|cli|terminal|code|coding|developer\w*|debug\w*|trac(?:e[rs]?|ing)|deploy\w*|compil\w*|editors?|git|entwickl\w*|quellcode|programmier\w*)\b/u.test(s)) return 'technical';
  if (/\b(?:assistants?|personal|playful|friendly|assistent\w*|freundlich\w*)\b/u.test(s)) return 'open';
  if (/\b(?:launch|speed|latency|schnell\w*|latenz)\b/u.test(s)) return 'sharp';
}
