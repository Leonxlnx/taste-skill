/*
  hero-carry.mjs - which hero templates carry a picture idea large (references/picture-idea.md, fix-32a).

  The plan deals the picture idea first, then the hero only from the templates that carry it: the picture (or the
  made ground behind the type) covers about 40% of the 1440x900 first screen or more, measured from each template's
  own at1440 numbers in heroes*.json. A template whose picture is a small box (a row of doors, a stepped headline over
  a 737 x 327 slot) carries no picture idea and is dealt only when the brief or --hero names it.

  Used by assets/layout/deal.mjs (--picture), scripts/picture-idea.mjs (an idea a given hero carries) and start.mjs.
*/

// the photograph over most of the first screen: full bleed behind the words, or a picture of 40% or more beside them
export const PHOTO_LARGE = ['photo', 'place', 'film', 'bleed-foot-left', 'bleed-centre', 'facts-rail', 'inset-frame',
  'banner-stack', 'caption-bar', 'wordmark-foot', 'bleed-left-stack', 'bleed-doors', 'bleed-emblem', 'keyart-lockup',
  'side-spine', 'slider-stage', 'diptych', 'split-halves', 'cell-grid', 'index-first', 'picture-wall',
  'headline-photo-strip', 'masthead', 'short-rise', 'object-stage', 'object-flank'];
// the photograph off the edge beside a felt surface on the text side (grounds composition photo-beside)
// (grounds.md photo-beside: the photograph bleeds off the top, the free side and the bottom, about half the width; a
// template whose photograph takes a third beside its words does not carry it: fix-32a sample plans, Halde)
export const PHOTO_BESIDE = ['split-halves', 'cell-grid'];
// type over a made picture: the ground, drawing or 3D field fills the hero and the headline sits on its calm part
export const OVER_GROUND = ['statement', 'word', 'giant-left-type', 'number-led'];
// the name is the picture: on one flat colour of the palette, nothing beside it
export const NAME_TYPE = ['wordmark-poster', 'title-page'];
// one word or one sentence across the width is the picture
export const WORD_TYPE = ['word', 'giant-left-type', 'statement', 'centred-statement'];
// the product itself large on the page's ground: a 3D piece, a cut-out or a render
export const STAGE = ['object-stage', 'object-flank', 'giant-word-behind'];
// the product's own screen large under the headline (a window template)
export const WINDOW = ['centred', 'collage', 'split', 'live-demo', 'short-rise', 'triptych'];
// the place hero's forms that keep the photograph over most of the first screen (split gives it five columns)
export const PLACE_FORMS_LARGE = ['foot', 'band', 'bleed', 'name'];

// heroes whose h1 is the client's name: dealt only when the name fits their character limit
export const NAME_H1 = ['wordmark-foot', 'bleed-emblem', 'wordmark-poster', 'wordmark-top', 'masthead', 'marquee-name', 'title-page', 'side-spine'];

/* the templates that carry an idea (its id as picture-idea.mjs deals it: "photo", "photo duotone", "photo beside
   limewash", "ground flow", "three product-turn", "drawn map town", "type wordmark", "screen", ...), the material the
   idea brings to the hero deal (add: a photograph idea is photographs on the page, the client's or stand-ins; a 3D piece
   is the object; the screen is the UI; a drawn map is a route) and the material it leaves to the sections (drop: type
   over a ground, a drawing or a word shows no photograph, UI or object in the hero, so the templates that avoid them
   carry it).
   null: no filter (a scene or effect asked for, a game's own art: deal.mjs keeps its own art-led pool) */
const LEAVE = ['ui', 'photo', 'film', 'object'];
export function heroesFor(id) {
  const s = String(id || '');
  const [family, rest = ''] = [s.split(' ')[0], s.split(' ').slice(1).join(' ')];
  if (!s || ['scene', 'effect', 'art'].includes(family) || s === 'drawn world') return null;
  if (family === 'photo') return { ids: rest.startsWith('beside') ? PHOTO_BESIDE : PHOTO_LARGE, add: ['photo'], drop: [] };
  if (family === 'ground') return { ids: OVER_GROUND, add: [], drop: LEAVE };
  if (family === 'three') return rest === 'terrain-flyover' ? { ids: [...OVER_GROUND, 'bleed-centre', 'bleed-foot-left', 'bleed-left-stack'], add: [], drop: ['ui', 'object'] } : { ids: STAGE, add: ['object'], drop: [] };
  if (family === 'drawn') return rest.startsWith('map') ? { ids: [...OVER_GROUND, 'map-ground'], add: ['route'], drop: LEAVE } : { ids: OVER_GROUND, add: [], drop: LEAVE };
  if (family === 'type') return { ids: rest === 'wordmark' ? NAME_TYPE : WORD_TYPE, add: [], drop: LEAVE };
  if (family === 'screen') return { ids: WINDOW, add: ['ui'], drop: [] };
  return null;
}

// does this hero carry the idea
export const carries = (heroId, ideaId) => { const f = heroesFor(ideaId); return !f || f.ids.includes(heroId); };
