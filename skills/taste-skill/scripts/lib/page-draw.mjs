// Compare a small number of equally good opening draws using the page
// they produce. Keep only numbers derived from library IDs in local history.
import './help.mjs';
import { intent } from '../direct.mjs';
import { plan, buildStory } from '../story.mjs';
import { chooseScene } from './scene.mjs';
import { hash } from './style-random.mjs';

function signature(book) {
  const layouts = book.steps.slice(1,-1).filter((s,i) =>
    !s.linked && (!book.scene || i+1 !== book.target));
  const id=[book.ending, book.scene, book.chapter,
    book.motif || book.surface || book.steps.map(s => s.part).join('/'),
    layouts[0]?.pattern, layouts.at(-1)?.pattern].map(id => id ? 1 + hash(id) % 65535 : 0);
  // Two bytes for each end. Keep the grid and the subject comparable
  // separately without storing a label, path or piece of user input.
  [book.steps[1],book.steps.find(s=>s.linked)].forEach((s,i)=>{
    id[i+4]=(id[i+4]%256)*256+(s?1+hash(s.label)%255:0);
  });
  return id;
}

export function pageDraw(kind, summary, flags, pages) {
  const { single, image, pool, views, scene, media, gsap, surface, chapter } = flags;
  if (!flags.story) throw Error('Use --chapter, --scene, --surface, --views and --gsap with --story.');
  if (views !== undefined && (!['photo','work'].includes(media) || kind === 'dashboard' ||
      !Number.isSafeInteger(views) || views < Math.max(1,pool ?? 0,image?.length ?? 0)))
    throw Error('Count all photos or works with --views N, including the opening. Use --story and --media photo or work.');
  const off = scene === 'off' ? 'off' : undefined;
  const preset = { pages, summary, media, pace:flags.pace, artSet:!!(flags.invent||flags.kinetic||flags.light||off), gsap:!!gsap, autoScene:!scene || scene === 'auto',
    pool:single ? 1 : image?.length ?? pool, views:views ?? (single ? 1 : undefined),
    surface:surface ?? off, chapter:chapter ?? off };
  const makePicker = () => chooseScene(kind,{...flags,summary:intent(summary)});
  const pick = makePicker(), drawn = new Set(),cuts=new Map();
  const options = p => ({...preset, task:p.task, study:p.turn, seed:p.seed, scene:pick(p), drawn,cuts,
    actionId:p.detail?.id, specimen:!!p.face});

  // Explicit seeds, sheets and opt-outs do not need a look ahead. Nothing
  // is written during a trial. Recreate scene state for every candidate.
  const enabled = kind !== 'dashboard' && (flags.count ?? 1) === 1 &&
    (!chapter || chapter === 'auto' || chapter === 'off') &&
    flags.seed === undefined && !flags.fresh && process.env.TASTE_SKILL_RECENT !== 'off';
  function judge(id, task, history) {
    const prior = history.filter(p => p.page).slice(-4).reverse();
    const seen = new Map(), motifs = new Set();
    function record(seed) {
      if (!seen.has(seed)) {
        const chosen = makePicker()({id,task,seed});
        const book = plan(kind,id,{...preset,task,seed,scene:chosen});
        pages?.(book,undefined,preset);
        if (book.motif) motifs.add(seed);
        seen.set(seed, signature(book));
      }
      return seen.get(seed);
    }
    function choose(candidates) {
      // Keep artwork and endings in mind for the whole run. A repeat of
      // a smaller layout or effect matters most on consecutive pages.
      let best, low = Infinity;
      for (const candidate of candidates) {
        const next = record(candidate[0]);
        const weights = [9,7,8,motifs.has(candidate[0]) ? 17 : 2,3,3];
        let cost = 0;
        for (const [age,row] of prior.entries()) {
          for (let i=0; i<next.length; i++) {
            const a=next[i],b=row.page[i];
            if (i>3 && a%256 && a%256===b%256) cost += (i===4 ? 12 : 5) / (age+1)**3;
            if (i<4?a===b:a>>8===b>>8) cost += weights[i] / (age+1)**(i===0 || i===3 ? 1 : 2);
          }
        }
        if (cost < low) { best = candidate; low = cost; }
        if (!low) break;
      }
      return best;
    }
    return { record, choose:prior.length ? choose : null };
  }
  return {options,build:buildStory,judge:enabled ? judge : null};
}
