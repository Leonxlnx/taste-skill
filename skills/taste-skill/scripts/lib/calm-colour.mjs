// calm-colour.mjs: the colour of a calm page (clean-8a, from round 24's two blind critics). A calm page is a quiet or a
// lively one (every temper but loud). start.mjs and scene-deal.mjs deal by it; the gate's accent-wide (study-checks.mjs)
// measures the same bands on the built page, in the browser, with its own OKLab.
//   blocks   the brand colour as a ground (r24 Tracewell: #pricing and #close in safety orange, "salmon buttons on rust
//            look muddy", "a dead lower half"; Feld: six crimson frames where the critic asked "a calm ground"). The
//            clean refs keep one ground on 9 of 16 sites and a second one for one run at most (Attio's dark run, TE's
//            black finale, Casa Momo's cream end), never a saturated field. On a calm page the brand colour stands as a
//            ground on one section of about 1.2 screens at most (never the pricing and the close together, never a held
//            stage or its half), and only a muted one: OKLCH chroma 0.04 to 0.11 at lightness 0.28 to 0.80 (the library's
//            deep accents: moss #4f6238 .068, teal #04535e .069, olive #3e5004 .096, walnut #7a4a2c .079, navy #1d2b5c
//            .089, sage #a9bb9c .047 on charcoal). A saturated accent (#ff6742 .193, #83060f .153) stays on the buttons,
//            the links and one figure. The palette's opposite ground on a calm page is a near-neutral (chroma under
//            0.06): a palette whose dark field is the brand colour (oxblood-grey's #7d0c14) takes its ink there instead
//   neon     an accent past a chroma and lightness limit (clean-8a item 2; r24 Nordlicht: white-mint-tiles' #00db62 on
//            the button and a card beside a lamp lit in amber, "cheap and app-like", "shouts on every button"): a green,
//            cyan or lime of chroma .17 or more at lightness .6 or more, or .12 or more at .8 or more (a pale lime or
//            mint glowing on black); a magenta or hot pink of chroma .17 or more (hue 320 to 10). A calm page's palette
//            deal takes none
//   warmth   warm photographs or renders take a warm or neutral accent (clean-8a item 2): the page's light is warm where
//            its grade is warm (food, handmade goods, places, care) or the brief names warm light (WARM_LIGHT: a warm
//            LED, lamplight, candles, a fire, a sauna); a warm accent is a red, orange, ochre, brown, rose or olive (hue
//            345 to 115, or a moss or olive green to 145 under chroma .11), a neutral one under chroma .07 (an ink, a
//            stone, a deep muted green); the rest (a full green, a teal, a blue) is cool
import { color } from '../../assets/effects/fx.js';

export const calmTemper = (temper) => String(temper || 'quiet') !== 'loud';
export const BLOCK = { cMin: 0.04, cMax: 0.11, lMin: 0.28, lMax: 0.8, screens: 1.2 };
// a ground the gate counts as a colour: OKLCH chroma .06 or more (a near-black, a stone or a cream is none)
export const COLOURED = 0.06;
const lch = (hex) => { try { return color.lch(hex); } catch { return null; } };
export function mutedBlock(hex) {
  const v = lch(hex); if (!v) return false;
  const [L, C] = v;
  return C >= BLOCK.cMin && C <= BLOCK.cMax && L >= BLOCK.lMin && L <= BLOCK.lMax;
}
export const coloured = (hex) => { const v = lch(hex); return !!v && v[1] >= COLOURED; };
export function neonAccent(hex) {
  const v = lch(hex); if (!v) return false;
  const [L, C, h] = v;
  const green = h >= 110 && h <= 220, magenta = h >= 320 || h <= 10;
  return (green && ((C >= 0.17 && L >= 0.6) || (C >= 0.12 && L >= 0.8))) || (magenta && C >= 0.17);
}
export function accentTemp(hex) {
  const v = lch(hex); if (!v) return 'neutral';
  const [, C, h] = v;
  if (C < 0.07) return 'neutral';
  if (h < 115 || h >= 345 || (h <= 145 && C <= 0.11)) return 'warm';
  return 'cool';
}
export const WARM_LIGHT = /\b(?:warm(?:ly)?[- ](?:white |dimmable |soft )?(?:light|led|glow|lamp|bulb)s?|warm dimmable|lamp-?light|candle-?lit|candles?|firelight|fireplace|open fire|wood-?fired|wood-?burning|sauna|golden hour|sunset|amber (?:light|glow))\b/i;
export const accentFits = (hex, warmth) => warmth !== 'warm' || accentTemp(hex) !== 'cool';
