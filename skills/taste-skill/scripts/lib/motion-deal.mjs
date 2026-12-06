// The motion a page is dealt beyond its big moment: the hero entrance, and (below) the heading reveal, the curve and
// the hover. A model left to choose takes its favourite every time (340 of 340 plans printed the same line-mask
// stagger), so each is drawn here from a weighted deck with the plan's seed, and the plan prints exactly the one drawn.
// start.mjs calls these, prints the lines and records the ids in plan.json; the gate's deal-drift holds the page to them.

// plan.json carries motionDeal: MOTION_DEAL since the entrance is printed as dealt (before it, a dealt fade or rise was
// printed as data-enter="stagger"; the gate still reads such an old plan that way)
export const MOTION_DEAL = 2;

const draw = (pool, rand) => {
  let ticket = rand() * pool.reduce((sum, e) => sum + (e.weight ?? 1), 0);
  return pool.find(e => (ticket -= e.weight ?? 1) < 0) || pool.at(-1);
};

/** entrances that leave the type standing: the picture must not lie under the headline */
export const besideType = hero => !['photo', 'film', 'place', 'word', 'statement', 'editorial'].includes(hero?.id);

/**
 * The hero entrance of a page, drawn from assets/motion/meta.json (entrances) by weight.
 * deck: the entrances; fits(e): the entrance suits the page's kind, tone and temper; meets(need): the hero has what
 * one of its needs names; rand: a seeded generator; recent: the entrances of this project's last plans (the last two
 * are left out while four or more others remain); sceneHero: a scene is the hero, so its own load motion is the entrance.
 */
export function dealEntrance({ deck, fits, meets, rand, recent = [], sceneHero = false }) {
  const still = deck.find(e => e.default) || deck[0];
  if (sceneHero) return still;
  let pool = deck.filter(e => (e.weight ?? 1) > 0 && !e.retired && fits(e) && (e.needs || []).every(meets));
  const fresh = pool.filter(e => !recent.slice(-2).includes(e.id));
  if (fresh.length >= 4) pool = fresh;
  return pool.length ? draw(pool, rand) : still;
}

/** the plan's entrance line: the attribute as dealt, what a visitor sees, what the builder marks */
export function entranceLine(entrance) {
  if (entrance.id === 'still') return 'data-enter="still" on the hero: no entrance. ' + entrance.sees + ' The page moves from the first scroll on (references/motion.md)';
  const detail = String(entrance.markup || '').replace(/^data-enter(?:="[\w-]+")?\s*/, '').replace(/^\((.*)\)$/, '$1');
  return 'data-enter="' + entrance.id + '" on the hero, as dealt (the kit has it: write the attribute, no keyframes of your own)' + (detail ? '; ' + detail : '') + '. ' +
    entrance.sees + (entrance.build ? ' ' + entrance.build : '') + ' Over within a second, never a bounce (references/motion.md, The hero entrance)';
}

/** entrances the gate reads as one: nothing moves, or a retired name that stands still */
export const STILL_ENTRANCES = ['still', 'off', 'focus', 'exposure', 'doors'];
/** the page's data-enter against the plan's dealt entrance: true when the page drifted from the deal */
export function entranceDrift(machine, built) {
  const dealt = machine.entrance, page = built || 'still';
  if (!dealt || dealt === page) return false;
  if (STILL_ENTRANCES.includes(dealt) && STILL_ENTRANCES.includes(page)) return false;
  // a plan from before the dealt deck printed the stagger for a dealt fade or rise, and stood still for the retired names
  if (!machine.motionDeal) {
    if (page === 'stagger' && ['fade', 'rise'].includes(dealt)) return false;
    const old = [...STILL_ENTRANCES, 'aperture', 'product-at-work'];
    if (old.includes(dealt) && old.includes(page)) return false;
  }
  return true;
}
