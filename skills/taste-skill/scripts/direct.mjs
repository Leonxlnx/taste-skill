#!/usr/bin/env node
/*
  One design experiment for a fresh brief. Local and read-only. Node 22+.
    node <skill>/scripts/direct.mjs <kind> "<short factual summary>" [--media photo] [--variant 1] [--seed 17] [--json]
    node <skill>/scripts/direct.mjs dashboard "Compare wait times and resolve support tickets"
  kind: product, software (its marketing site), portfolio, place, site, dashboard (the actual tool).
  media: photo, film, work, model, ui, data, type. Omit when nothing has been provided.
  Use a short paraphrase of positive facts in English. German cues work too. Omit names, private text and shell syntax.
  The same facts and variant reproduce the direction within a project. The working folder varies
  the framing and, when needed, a starting point for invention. Pass --seed 17 (any unsigned
  32-bit integer) to repeat the experiment across folders.
*/
import './lib/help.mjs';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

export const directions = JSON.parse(readFileSync(new URL('../library/directions.json', import.meta.url), 'utf8'));

// A second, independent choice makes the same problem lead to different compositions.
// Only one experiment reaches the builder. The material and brief can overrule it.
const studies = {
  product: [
    "Put the viewer where the product does its work, looking back at it. Build the opening around what that position lets a person notice. Give the object a clear silhouette from there.",
    "Open much too close for a catalog photograph. Let a precise material detail take up most of the view. Carry that same edge into the whole object in one continuous change of scale.",
    "Treat the opening as a plan view from directly above. Design a composition that reads at this angle alone, then change elevation when the visitor investigates.",
    "Design around the empty shape inside or around the object. Place the most important live information in that space and let a real property determine its boundary.",
    "Choose a bright, almost weightless setting for the first view. Use contact, reflection and a hard silhouette to make the mass convincing. Bring the surroundings into focus through use.",
    "Compose the opening across one uninterrupted field. Let an edge of the object pass through a large, legible piece of typography. Preserve the word and the silhouette at phone width.",
    "Give the opening two simultaneous viewing distances on the same object. Register one feature across both views and let the visitor move the point of inspection.",
    "Start with the object's effect at full scale, extending to the edges of the screen. Reveal the source by following that effect backwards, with a direct route to see and buy it.",
    "Build an opening a person can operate through the object itself. Keep context and action near the relevant part. Give the familiar buying controls their own place once the visitor is ready.",
    "Use a visible construction detail to organize the opening. Make the finished item emerge from a physical relationship between two views. Be clear about any illustrative process."
  ],
  software: [
    "Open on the consequence a user sees outside the tool. A precise incident leads back into its evidence. Design the way in so it becomes clear why someone would open the product.",
    "Give the visitor the tool at working scale from the first frame. Make the explanation part of the task. Reclaim space for the result when they act.",
    "Start in the middle of a consequential change. Make the fixed reference and the moving difference easy to distinguish in one view. Give the user a way to restore it.",
    "Make the primary gesture do double duty as the way into the page. Keep a direct route to the product. Give the gesture a precise keyboard equivalent.",
    "Start at a scale where a pattern is visible. Allow one anomalous element to unfold into the actual record in place. Keep its original position legible.",
    "Build the opening around the artifact someone would send to a colleague. Compose it at reading size and trace one distinctive part back into the product.",
    "Use the exact geometry of a record as the grid for the page itself. Place the live explanation where someone would pause to read that record.",
    "Open on a small, answerable choice with its evidence already visible. Let the visitor's choice change the weight and scale of the composition.",
    "Make the first view behave like a live demonstration in progress. Stop at an interesting instant that reads as a complete picture. Give the visitor control of time.",
    "Find a spatial analogy for the hardest relationship to explain. Commit to its geometry across the entire opening. Keep quantities and states truthful even at the smallest size."
  ],
  portfolio: [
    'Build the transition around a shared shape in two actual works. Give each piece its own resting composition.',
    'Let the tallest, widest and quietest pieces each set a different viewing distance. Do not normalize the work into tiles.',
    'Use the sequence of credits as a second way to navigate the work. Keep both readings on the same selection.',
    'Design the pause between two projects as carefully as the opening. Let scale, color or silence signal the change of authorial intent.',
    'Break a tight field of information with one generous view. Return to the exact place you left in the field.',
    'Find one alignment in a finished work that can extend outside its frame. Release that alignment for the next project.',
    'Use one conspicuous alignment to link two unlike views. Let that comparison explain the range.',
    'Allow one work to fill a screen before the maker speaks. Keep identification and contact easy to find.',
    'Design the cut from the final detail of one work into the first encounter with its neighbor. Remove redundant intertitles.',
    'Make the native proportions of the medium govern the reading direction. On a phone preserve the work before the gesture.'
  ],
  place: [
    'Give the visitor a fixed point of view. Let a shift in the scene reveal a practical choice.',
    'Let one small, recognizable detail grow into a view of its surroundings. Keep arrival information easy to find.',
    'Use the real order of a visit as the reading direction. Give the moment worth the trip a sudden change in scale.',
    'Take the dimensions of something visitors handle as a starting proportion. Echo that proportion once at a different scale.',
    'Contrast the scale of a single guest with the scale of a gathering. Keep both views grounded in the same place.',
    'Let the light in the strongest available material set the tone. Carry that light into the practical part of the page.',
    'Set the most useful list as carefully as a printed piece someone would take home. Let a detail interrupt it where a decision happens.',
    'Use a threshold to change the composition. Make the visitor feel where they have arrived before giving the next instruction.',
    'Try placing practical information directly in the path toward the main attraction. Remove the repeated summary at the end.',
    'Use the difference between near and far as the transition. Give the visitor a direct path to the detail they came for.'
  ],
  site: [
    'Use a real unit in the subject to organize space. When the unit changes, let the composition change with it.',
    'Start with the most telling fragment, then reveal the context that gives it a different meaning.',
    'Let a specific sentence do the work of navigation. Make its actionable words lead to real destinations.',
    'Design the change between one dense passage and one very quiet view. Save that contrast for the most important decision.',
    'Use an edge in the subject to divide the composition. Carry it across one transition and dissolve it when it stops helping.',
    'Give two related facts unequal space. Let the smaller one change how the visitor reads the larger one.',
    'Find an existing artifact of this work. Use its reading order as raw material for a new composition.',
    'Start at the point of consequence and let someone work backwards to the cause. Keep the primary action close to the evidence.',
    'Create a sense of scale by holding one meaningful element steady as its surroundings change.',
    'Turn the hardest question into an interaction with a visible answer. Make the resting state informative on its own.'
  ],
  dashboard: [
    'Lay out the surface for the longest realistic value first. Align the fields a person compares repeatedly.',
    'Use one shared coordinate across related views. A selection in one should illuminate the corresponding evidence in the other.',
    'Make the record itself the control where safe. Reveal secondary actions near their target and keep a keyboard route.',
    'Treat the next unresolved decision as the visual anchor. Keep the rest of the work legible and immediately reachable.',
    'Preserve the operator’s point of regard during updates. Reserve space for changing digits and names before data loads.',
    'Use one quiet visual convention to distinguish scope, selection and consequence. Make each state recognizable without hue.',
    'Build from the question a person would ask after spotting an outlier. Put the answer a single action away.',
    'Let the actual data determine the shape of the view. Spend space on comparisons that are difficult to do mentally.',
    'Keep a stable reading edge as details expand. Move auxiliary information out of that path before shrinking the text.',
    'Draw the shortest useful path through the surface with keyboard focus. Let that path inform grouping and emphasis.'
  ]
};

// With no reference material a model tends to draw the same silhouette or invent the
// same customer every time. Offer one physical relationship or one plausible workload.
// These prompts never define the product, its customer or a supplied design.
const sources = {
  product: [
    'Balance two unequal masses on a single narrow point of contact.',
    'Carve a closed opening through the largest mass. Show what fits inside.',
    'Give the working edge a flared lip. Make it dominate the profile.',
    'Let three small points of support free up space directly underneath.',
    'Gather most of the weight into one deep, tapered keel.',
    'Span two supports with the thinnest credible working surface.',
    'Hollow a shallow bowl out of a continuous solid. Use both faces.',
    'Nest one contour inside a second until only a narrow reveal remains.',
    'Turn the working face on a diagonal through a thick wedge.',
    'Build outward from a deep recess fitted to a fingertip.',
    'Separate two long parallel ribs just enough for the working part.',
    'Let a broad face taper almost to a line in profile. Show both.',
    'Join two unequal planes along a low ridge. Give each side a job.',
    'Leave one precise slit through an otherwise closed cylinder.',
    'Concentrate the mass near the ground in a low, broad dome.',
    'Let a single offset step separate where the object rests from where it works.',
    'Work from a circular rim undercut far enough to catch a sharp shadow.',
    'Overlap two flattened volumes so one corner projects past the other.'
  ],
  software: [
    'an editor checking subtitles against speech',
    'a passenger tracking the last connecting train',
    'a fabric buyer comparing two dye lots',
    'a mountain guide downloading an offline map',
    'a teacher returning marked assignments',
    'a group finding adjacent seats in a theater',
    'a rider locating a bike with enough range',
    'a designer inspecting a variable font',
    'a team restoring an earlier drawing',
    'a photographer selecting a contact sheet',
    'a sound engineer lining up two takes',
    'a broadcaster adding an instant replay',
    'a technician opening a wind farm forecast',
    'a curator searching faded manuscript scans',
    'a dispatcher rerouting a collection',
    'a library patron reserving the last copy',
    'a studio rendering a new camera angle',
    'a cook scaling a recipe for a full house'
  ]
};

function invention(kind, seed, variant) {
  const choices = sources[kind];
  if (!choices) return;
  const source = ranked(choices, 'source\n' + seed, s => s)[variant % choices.length];
  return kind === 'product'
    ? 'For an unspecified fictional form only. ' + source + ' Check the silhouette at thumbnail size.'
    : 'If free to invent a demo, try ' + source + '. Let the task determine the sample values and the words on the page.';
}

const material = {
  photo: 'Find a detail at full resolution worth returning to after the visitor acts. Protect that subject on a phone and credit the source.',
  film: 'Choose a deliberate poster and end frame. Make the story readable paused, on reduced motion and when playback fails.',
  work: 'Keep native proportions and attribution. Do not replace missing work with an invented commission.',
  model: 'Use the real silhouette and plausible scale. Ground the object with contact, reflection and a convincing still fallback.',
  ui: 'Use the real interface vocabulary. Preserve the selected item, its content and the state of adjacent controls as the view changes.',
  data: 'Calculate the answer first. Find a comparison that changes the interpretation. Check boundaries and totals against the source.',
  type: 'Make the wording and its spatial arrangement the material. Change scale at a real shift in meaning and compose narrow lines separately.'
};

const hash = (value) => createHash('sha256').update(value).digest().readUInt32BE();
const normalize = (value) => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function ranked(items, seed, key) {
  return items.map((item) => ({ item, rank: hash(seed + '\n' + key(item)) }))
    .sort((a, b) => a.rank - b.rank).map(({ item }) => item);
}

// Only content that fits enters the draw. A match earns priority over a general question.
// Seeded ties avoid a first-item advantage. A new variant exhausts the relevant set before reuse.
export function direct(kind, brief, { media, variant = 0, seed: frameSeed = 0 } = {}) {
  if (!Object.hasOwn(directions, kind)) throw new Error('Choose product, software, portfolio, place, site or dashboard.');
  if (media !== undefined && !Object.hasOwn(material, media)) throw new Error('Use photo, film, work, model, ui, data or type for --media.');
  if (!Number.isSafeInteger(variant) || variant < 0) throw new Error('--variant takes a non-negative integer.');
  if (!Number.isInteger(frameSeed) || frameSeed < 0 || frameSeed > 0xffffffff) throw new Error('--seed takes an unsigned 32-bit integer.');
  if (typeof brief !== 'string' || brief.length > 2000 || !normalize(brief)) throw new Error('Give a brief summary of the actual job (up to 2000 characters).');
  const facts = ' ' + normalize(brief) + ' ';
  const options = directions[kind].map((row) => ({
    ...row, hits: row.cues.filter((cue) => facts.includes(' ' + cue + ' '))
  })).filter((row) => !row.cues.length || row.hits.length);
  // A brand rename, word order or repeated term should not redraw a recognized problem.
  // Keep the full paraphrase as entropy only when no material facts matched.
  const signals = [...new Set(options.flatMap(row => row.hits))].sort();
  const seed = [kind, signals.length ? signals.join('|') : facts, media || ''].join('\n');
  const order = ranked(options, seed, row => row.id)
    .sort((a, b) => Math.min(3, b.hits.length) - Math.min(3, a.hits.length));
  const choice = order[variant % order.length];
  // One decision must explain two independent facts. "Hotel" also matches an interior,
  // but cannot carry a second idea by itself. A bare fallback doesn't imply capabilities.
  const other = choice.hits.length && order.find(row => row.id !== choice.id &&
    row.hits.some(hit => !choice.hits.some(h => (' ' + h + ' ').includes(' ' + hit + ' ') ||
      (' ' + hit + ' ').includes(' ' + h + ' '))));
  const project = seed + '\n' + frameSeed;
  const frames = ranked(studies[kind], 'view\n' + project, (s) => s);
  const prompt = !media && invention(kind, project, variant);
  const study = frames[variant % frames.length];
  return {
    kind, id: choice.id, cues: choice.hits.slice(0, 3), idea: choice.idea,
    ...(other && { link: { id: other.id, text: other.join } }),
    study, ...(prompt && { prompt }), ...(media && { material: material[media] }), test: choice.test
  };
}

export function printDirection({ cues, idea, link, study, prompt, material, test }) {
  return [
    study,
    (cues.length ? '[' + cues.join(' · ') + '] ' : '') + idea,
    link && link.text,
    prompt || material,
    test
  ].filter(Boolean).join('\n');
}

if (import.meta.main ?? (process.argv[1] && existsSync(process.argv[1]) &&
    realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)))) {
  try {
    const { values, positionals } = parseArgs({
      allowPositionals: true, options: { media: { type: 'string' }, variant: { type: 'string' }, seed: { type: 'string' }, json: { type: 'boolean' } }
    });
    if (positionals.length !== 2) throw new Error('Usage: direct.mjs <kind> "<short factual summary>" [--media type] [--variant 1]');
    if (values.variant !== undefined && !/^\d+$/.test(values.variant)) throw new Error('--variant takes a non-negative integer.');
    if (values.seed !== undefined && !/^\d+$/.test(values.seed)) throw new Error('--seed takes an unsigned 32-bit integer.');
    // Different projects often ask for the same product. Vary the point of view without
    // history files, changing brand facts, or printing or storing a local path.
    const seed = values.seed === undefined ? hash(process.cwd()) : Number(values.seed);
    const result = direct(...positionals, { media: values.media, variant: Number(values.variant || 0), seed });
    console.log(values.json ? JSON.stringify(result) : printDirection(result));
  } catch (error) {
    console.error('direct: ' + (error.code?.startsWith('ERR_PARSE_ARGS') ? 'Check the options with --help.' : error.message));
    process.exitCode = 2;
  }
}
