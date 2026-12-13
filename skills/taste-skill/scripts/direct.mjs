#!/usr/bin/env node
/*
  One design experiment for a fresh brief. Local and read-only. Node 22+.
    node <skill>/scripts/direct.mjs <kind> "<short factual summary>" [--media photo] [--variant 1] [--json]
    node <skill>/scripts/direct.mjs dashboard "Compare wait times and resolve support tickets"
  kind: product, software (its marketing site), portfolio, place, site, dashboard (the actual tool).
  media: photo, film, work, model, ui, data, type. Omit when nothing has been provided.
  Use a short paraphrase of positive facts in English. German cues work too. Omit names, private text and shell syntax.
  Change --variant only for a different concept. The brief and variant reproduce the same starting point.
*/
import './lib/help.mjs';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

export const directions = JSON.parse(readFileSync(new URL('../library/directions.json', import.meta.url), 'utf8'));

// A second, independent choice makes the same problem lead to different compositions.
// No page order or aesthetic is encoded. Only one experiment reaches the builder.
const studies = {
  product: [
    'Design from the receiving end. Show the imprint of use before zooming out to its cause.',
    'Use a very close material study as the transition. Keep one recognizable edge fixed as scale changes.',
    'Light the whole scene from one believable source. Use the shadow to explain the form where the outline cannot.',
    'Let the product intrude on the grid. Fit type to a real void in its silhouette and check the smallest width separately.',
    'Keep the camera still while a physical change reorganizes the rest of the frame. A visitor can interrupt and reverse it.',
    'Compose a view for a specialist and a view for a first encounter. Find the detail that connects them.',
    'Make one edge of the product the alignment for the decision beside it. Lose the container around both.',
    'Use a single material at two distances. The second view should make the first one easier to judge.',
    'Start with the item as used. Find a point of contact that can guide the next change of scale.',
    'Reserve the strongest tonal difference for the exact part that does the work. Test the silhouette in grayscale.'
  ],
  software: [
    'Move an active selection out of a crowded context into reading distance. Keep its label in register.',
    'Start with the finished artifact at full size. Reopen just the tool that made its distinctive detail.',
    'Turn the most recognizable product gesture into navigation through the explanation. Keep a direct route past the demo.',
    'Use the actual geometry of a record as the grid for the surrounding page. Delete the decorative browser frame.',
    'Keep one input fixed as its consequences change. The person trying it should never have to hunt down the result.',
    'Open mid-task. Let the visitor reverse a concrete operation and recover the original state.',
    'Put a difficult, plausible example in the product. Give the part that resolves it more space than the product chrome.',
    'Find the shortest path from question to answer. Use the change of focus along that path to set the tempo.',
    'Carry a distinctive output fragment across the boundary of the demo and use it to start the next explanation.',
    'Treat the first screen as a useful example someone could keep. Put the pitch in a supporting role.'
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

const material = {
  photo: 'Inspect the source at the final crop. Keep one light and grade, preserve the subject on a phone and credit the actual source.',
  film: 'Choose a deliberate poster and end frame. Make the story readable paused, on reduced motion and when playback fails.',
  work: 'Keep native proportions and attribution. Do not replace missing work with an invented commission.',
  model: 'Use the real silhouette and plausible scale. Ground the object with contact, reflection and a convincing still fallback.',
  ui: 'Use the real interface vocabulary. Preserve the selected item, its content and the state of adjacent controls as the view changes.',
  data: 'Carry one real value all the way through. Check time windows, totals and units. Do not invent supporting data.',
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
export function direct(kind, brief, { media, variant = 0 } = {}) {
  if (!Object.hasOwn(directions, kind)) throw new Error('Choose product, software, portfolio, place, site or dashboard.');
  if (media !== undefined && !Object.hasOwn(material, media)) throw new Error('Use photo, film, work, model, ui, data or type for --media.');
  if (!Number.isSafeInteger(variant) || variant < 0) throw new Error('--variant takes a non-negative integer.');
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
  const frames = ranked(studies[kind], 'view\n' + seed, (s) => s);
  const study = frames[variant % frames.length];
  return {
    kind, id: choice.id, cues: choice.hits.slice(0, 3), idea: choice.idea,
    ...(other && { link: { id: other.id, text: other.join } }),
    study, ...(media && { material: material[media] }), test: choice.test
  };
}

export function printDirection({ cues, idea, link, study, material, test }) {
  return [
    (cues.length ? '[' + cues.join(' · ') + '] ' : '') + idea,
    link && link.text,
    study,
    material,
    test
  ].filter(Boolean).join('\n');
}

if (import.meta.main ?? (process.argv[1] && existsSync(process.argv[1]) &&
    realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)))) {
  try {
    const { values, positionals } = parseArgs({
      allowPositionals: true, options: { media: { type: 'string' }, variant: { type: 'string' }, json: { type: 'boolean' } }
    });
    if (positionals.length !== 2) throw new Error('Usage: direct.mjs <kind> "<short factual summary>" [--media type] [--variant 1]');
    if (values.variant !== undefined && !/^\d+$/.test(values.variant)) throw new Error('--variant takes a non-negative integer.');
    const result = direct(...positionals, { media: values.media, variant: Number(values.variant || 0) });
    console.log(values.json ? JSON.stringify(result) : printDirection(result));
  } catch (error) {
    console.error('direct: ' + (error.code?.startsWith('ERR_PARSE_ARGS') ? 'Check the options with --help.' : error.message));
    process.exitCode = 2;
  }
}
