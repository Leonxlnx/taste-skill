#!/usr/bin/env node
/*
  Read-only, Node 22+.
    node <skill>/scripts/direct.mjs <kind> "<summary>" [--media photo | --invent] [--json]
  Public English or German facts. No names or shell syntax.
  product | software (marketing) | portfolio | place | site | dashboard (tool)
  --media photo|film|work|model|ui|data|type
  --invent only without assets for open products, neutral software demos or requested studies.
  --pool 2–100 good subjects in order from 1. Skip dashboards.
    With --invent, portfolio studies get up to three techniques.
  --type Latin face unless --media type. Link font.css, keep OFL.txt and set fallbacks.
  --series N rotates sibling projects from 1.
  --against report.json varies a 1440px look. Skip dashboards.
  --variant N tries another view. --seed 0–4294967295 repeats it across folders.
*/
import './lib/help.mjs';
import { existsSync, readFileSync, realpathSync, lstatSync } from 'node:fs';
import { hash, ranked } from './lib/style-random.mjs';
import { workshop } from './lib/journey.mjs';
import { purpose } from './lib/purpose.mjs';
import { timedSubject } from './lib/timed-work.mjs';
import { timetable } from './lib/art-brief.mjs';
import { typeTrial } from './lib/style-type.mjs';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

export const directions = JSON.parse(readFileSync(new URL('../library/directions.json', import.meta.url), 'utf8'));

// Each works with one still.
const photos = [
  'Let one word cross the frame. Check contrast.',
  'Set the photo largest in the middle. Type at edges.',
  'Frame the shot with name and action.',
  'Hold all four edges. Title at the foot.',
  'Fit type in the uncropped shot.',
  'Set a strip of the photo between lines of type.',
  'Slip type behind a near edge.',
  'Photo low right. Action in margin.',
  'Fill the screen. Title low in one corner.',
  'Pair the whole with a detail.'
];

// Pair each film cue with its composition.
const film = {
  span: 'Fit type to an edge in the film. Check pause and poster.',
  anchor: 'Hold one point across two stills.',
  crop: 'Widen from a detail. Keep it on phones and the poster.',
  sequence: 'Match a shape across cuts. Link stills to times.',
  type: 'Link a phrase to its instant. Offer a still if playback fails.',
  entry: 'Frame a threshold in a still. Aim the next view through it.',
  detail: 'Magnify a paused detail. Return to that instant.',
  reverse: 'Rewind from the end. Show both stills without playback.'
};
const framing = (scene, surface, clip) => ({ scene, surface, clip });
const studies = {
  product: [
    'Look across the near edge at hand level.',
    'One uninterrupted field. Action below the silhouette.',
    'Look down. Set type on a curve. Tilt on inspection.',
    'Look through the object. Fit type to the rim.',
    'Start in shadow. Find the room in a reflection.',
    'Aim a diagonal at the action.',
    'Link two scales. Move the close-up on input.',
    'Pull back from a working detail.',
    'Move a part. Keep price with choices below.',
    'Join two parts at the name. Label mock steps.'
  ],
  software: [
    framing('Fill the top with a detail. Title low. Pull back to the full result.',
      'Extend its light.'),
    framing('Edit a central input. Show its effect out to both edges.',
      'Sample the input.'),
    framing('Carry a result across a seam. Fit type to the changed edge.',
      'Continue its surface.'),
    framing('Widen a title gap around the result. Rejoin it on phones.',
      'Pick up its ink.'),
    framing('Run output edge to edge. Edit in place. Keep words together.',
      'Carry its tint.'),
    framing('Run the finished work off the left. Trace a detail to its source.',
      'Show its grain.'),
    framing('Center the result between offer and action. Pull back for context.',
      'Let a shadow move.'),
    framing('Line samples along one edge. Open the choice across the rest.',
      'Extend the crop.'),
    {
      scene: 'Move from top left to low right. End the title where the result changes.',
      surface: 'Accent the change.',
      edit: 'Make the heading the demo. Let one edit change how the words fit.'
    },
    framing('Set type on a wide close-up. Place the action in a clear gap.',
      'Share its light.')
  ],
  portfolio: [
    framing('Join works at a shared shape. Hold it on change.',
      'Carry one color.'),
    framing('Hold the name. Pull back from a detail.',
      'Use a color from it.'),
    framing('Open a work between two titles.',
      'Sample link color from it.'),
    framing('Unfold from the top edge. Keep contact below.',
      'Keep its light.'),
    framing('Hold work in the center. Swap at one scale.',
      'Title and index on opposite sides.'),
    framing('Join the name to an edge in the work.',
      'Extend one color.'),
    framing('Align unlike works where used. Change scale.',
      'Match their light.'),
    framing('Let work fill a screen. Keep contact in reach.',
      'Keep all four edges.'),
    framing('Lift the work behind low titles.',
      'Accent the choice.'),
    framing('Run work into a slim right margin of type.',
      'Match the edge color.')
  ],
  place: [
    framing('Use the light in the strongest material.',
      'Set type in shade.', film.span),
    framing('Pull back from a detail. Keep arrival times in view.',
      'Move into daylight.', film.crop),
    framing('Change scale at the high point of a visit.',
      'Match the hour.', film.sequence),
    framing('Show the same tool in hand and up close.',
      'Carry its color up.'),
    framing('Find one guest in a crowd.',
      'Match both backgrounds.'),
    framing('Hold framing. Switch views on selection.',
      'Run it behind the menu.', film.anchor),
    framing('Split a printed programme at the first choice.',
      'Choose one ink.', film.type),
    framing('Frame the destination through a door.',
      'Set type in shade. Light the far end.', film.entry),
    framing('Trace one path to the entrance.',
      'Save strong color for arrival.'),
    framing('Cut from the skyline to a detail.',
      'Sharpen contrast up close.', film.detail)
  ],
  site: [
    framing('Set spacing by a unit the visitor can change.',
      'Extend its color.', film.sequence),
    framing('Pull back to explain a detail.',
      'Crop high. Title in shadow.', film.crop),
    framing('Link verbs in a sentence to real actions.',
      'Use two inks unevenly.', film.type),
    framing('Clear space at the first decision.',
      'Drop the background color.'),
    framing('Follow an edge through the cut.',
      'Split the header there.', film.span),
    framing('Change the whole through one detail.',
      'Give it high contrast.'),
    framing('Borrow the reading order of a real object.',
      'Extend its surface under the menu.'),
    framing('Work back from a result.',
      'Set type in the gap it leaves.', film.reverse),
    framing('Change scale around a still object.',
      'Soften distant color.', film.anchor),
    framing('Make the main question a control.',
      'Show an answer before input.', film.detail)
  ],
  dashboard: [
    'Allow for the longest value. Align comparisons.',
    'Hold position. Mark evidence for the selection.',
    'Use keys for safe actions on the row.',
    'Lead with the next decision.',
    'Keep focus and position on updates. Allow long names.',
    'Show scope and effect without relying on color.',
    'Explain an outlier in one action.',
    'Make room for hard comparisons.',
    'Show details without shifting labels.',
    'Group controls in keyboard order.'
  ]
};

// A visitor enters a physical size to get a price.
const measures = [
  'Edit the size above a full-width sample.',
  'Set price between moving edges.',
  'Expand from the center as size changes.',
  'Pin price to the lower edge.',
  'Price one more unit.',
  'Align size and price at a seam.',
  'Frame the field in the sample.',
  'Cut to length. Show what fits.',
  'Move size and price with the base.',
  'Build from the floor. Keep price above it.'
];

function dimension(kind, facts) {
  if (!['site', 'product'].includes(kind) ||
      !/ (price[ds]?|costs?|pricing|estimate|quote|calculator|euros?|pounds?|preis|kosten|angebot|rechner) /.test(facts) ||
      !/ (custom|made to measure|cut to|fitted|measuring|enters?|per|priced by|calculate|calculator|nach maß|pro|berechnen|rechner) /.test(facts) ||
      / (software|tracking|metrics|subscription|duration|video|membership|course|shipping distance) /.test(facts)) return;
  return facts.match(/ (widths?|lengths?|height|metres?|meters?|measurements?|dimensions?|cm|breite|länge|höhe|maß|maße) /)?.[1] ||
    facts.match(/ (made to measure|measure(?= (?:the|your|each) )) /)?.[1];
}

// A public event with no pictures. Show the activity through its own timing.
const sessions = [
  'Leave a gap in the name for the act.',
  'Frame the act inside its start time.',
  'Follow one highlight to its time.',
  'Play a sample in the title.',
  'Let each visitor add one mark.',
  'Meet at the midpoint of the bill.',
  'Set type to the pace of the act.',
  'Start with a frame. Reveal its time.',
  'Unroll the bill from one name.',
  'Build a full scene from one gesture.'
];

// Show the curatorial idea in the work.
const exhibits = [
  'Rejoin two details across the title.',
  'Follow a line into the next work.',
  'Hold one point across scales.',
  'Set the title along a near edge.',
  'Compare two crops at one scale.',
  'Center a tall work between two details.',
  'Grow the work past the type.',
  'Replace a fragment with the title.',
  'Zoom up to full resolution.',
  'Align a work under one letter.'
];

// Services without supplied pictures.
const services = [
  'Trace a working edge. Pull back.',
  'Stack request over result.',
  'Cut from tool to detail at one scale.',
  'Link the two ends of the job.',
  'Let one choice change the scope.',
  'Hold the work still. Move its title.',
  'Open a detail sideways.',
  'Match a detail before and after.',
  'Open one step at working size.',
  'Fit both halves at a join.'
];
const themes = ['tension', 'echoes', 'heat', 'the edge of water', 'metal', 'a seam', 'rhythm', 'traces of wear', 'weight', 'a change of scale', 'transparency', 'a reflection'];

const schedules = [
  'Move work along one day. Keep its old time.',
  'Shade only the overlapping minutes.',
  'Preview the full job in a real gap.',
  'Align old and proposed bookings.',
  'Open on a clash. Compare options.',
  'Track one resource, including known travel.',
  'Align both times to the proposed position.',
  'Open the affected minutes below the day.',
  'Explain why the nearest gap is too short.',
  'Move time under a fixed preview.'
];

// A shared supply can run out.
const allocations = [
  'Line up claims against one balance.',
  'Start on the first shortage. Reveal the queue.',
  'Show who loses a place on a priority change.',
  'Mark the last claim that fits the balance.',
  'Divide each supply into shares.',
  'Align each destination with its demand.',
  'Move a claim. Show the displaced work.',
  'Cut remaining stock by row. Preview each claim.',
  'Align a queue above the balance.',
  'Group by priority. Show the smallest fix.'
];

// Match the layout to the comparison.
const readings = [
  'Align zeroes across periods. Mark and explain the biggest gap.',
  'For additive counts step from old total to new, one group per step. Remove one from both periods.',
  'Start when the result shifted. Pick dates from a column. Mark the change.',
  'Join each pair of periods with a line. Label the biggest change.',
  'Show the largest share in context. Pair color with pattern.',
  'Align small plots at equal scales. Inspect one instant across them.',
  'Plot signed changes from zero. Add only counts with no overlap.',
  'Unfold both records under one name. Explain the difference there.',
  'Nest subsets on one continuous count scale. Label percentages separately.',
  'Rank by impact. Expand one row to explain its share of the change.'
];

// Settings may apply at several levels.
const rules = [
  'Preview one example beside the control.',
  'Read across from rule to exception to result.',
  'Pin the default above its exceptions.',
  'Compare local and shared values inline.',
  'Visit the rule from an item and return.',
  'Edit around a fixed live example.',
  'Group by effect. Explain exceptions in place.',
  'Edit by recipient. Keep defaults in reach.',
  'Find a case the two rules treat differently.',
  'Open on exceptions. Offer a reset preview.'
];

const crops = [
  'Light the selected part. Switch format below.',
  'Edit on the page. Store other crops beside it.',
  'Compare at one height. Edit either in place.',
  'Edit full width above both results.',
  'Align tools to the active corner.',
  'Mark both crops over one source. Highlight one.',
  'Join tall and wide crops at the focal point.',
  'Edit at reading size. Keep it on return.',
  'Show the original outside the moving mask.',
  'Expand a crop beside its size and tools.'
];

// A single approval need not have revisions.
const revisions = [
  'List equal-scale pairs. Inspect in place.',
  'Navigate the full image above a linked detail.',
  'Slide a divider or swap by key or tap.',
  'Place notes between versions. Sync pan and zoom.',
  'Toggle the old view over the current one.',
  'Track a point through all revisions.',
  'Stack versions at one scale beside notes.',
  'Select in the pair or in the detail below.',
  'Open the old crop under each note.',
  'Expand one marked region across versions.'
];

// Invent only what the brief leaves open.
const sources = {
  portfolio: [
    'Reveal the subject only where two pale inks overlap.',
    'Draw only the path a hand takes. Use one ink.',
    'Enlarge one worn edge until it shapes the title.',
    'Cut a window through the type to reveal a second word.',
    'Unfold the subject in the order someone uses it.',
    'Show what moved by the gap it left.',
    'Widen a band of color where the pace slows.',
    'Let the reverse side show through one word in print.',
    'Space one word to match the action. Hold the rest still.',
    'Cast a long shadow across a useful word.',
    'Shape a second image from the gaps between letters.',
    'Rotate a single printing block after each impression.'
  ],
  product: [
    'Two unequal masses balanced on a narrow waist. Trace the outline against a chalk wall at noon.',
    'A single thick ring with a generous opening. Frame a close texture through the hole.',
    'A flared trumpet tapering to a low foot. Try a sweep of reflected sky along the throat.',
    'A tripod with the weight set low between its feet. Show the space it leaves on pale concrete.',
    'A deep hull tapering to a keel. Let the long edge cast its shadow across a warm red surface.',
    'A low bridge on two broad piers. Give the gap the same care as the solid in blue evening light.',
    'A shallow bowl cut from a disc. Let the concave side pick up light from a sunlit wall.',
    'Two shells nested like a seed. Try the pale green bounce of light through frosted glass.',
    'A deep wedge resting on its broadest face. Give the diagonal edge a crisp shadow on linen.',
    'A rounded pebble with a deep thumbprint. Compare its size to something the user handles.',
    'Two parallel fins with the working surface between them. Let a slice of daylight pass through.',
    'A single broad blade almost invisible in profile. Catch warm reflections from its surroundings.',
    'Two unequal planes meeting like an open roof. Let low sunlight rake the ridge.',
    'An upright drum cut by one decisive slit. Try a dark blue reflection wrapping the curve.',
    'A wide, low dome cut flat on one side. Show its weight on a surface of smoked oak.',
    'A staircase cut from a solid prism. Let light from one window mark every step.',
    'An hourglass with a sharply undercut rim. Compose its reflection on a dark lacquer surface.',
    'Two thin ellipses touching off center. Try one warm and one cool reflection from the room.'
  ],
  software: [
    'fitting subtitles to the last frame',
    'finding a connection after a delay',
    'checking a dye lot against a swatch',
    'saving a trail map before losing signal',
    'correcting a score in green pencil',
    'finding adjacent theatre seats',
    'checking battery range along a cycle route',
    'testing variable type on a street poster',
    'recovering a blueprint revision',
    'finding a negative on a contact sheet',
    'syncing takes at a missing beat',
    'cueing a replay at the touchline',
    'checking wind before setting sail',
    'matching a transcription to faded letters',
    'rerouting a crate between bays',
    'reserving the last copy of a book',
    'turning a polished steel part',
    'scaling a recipe to fill a bread oven'
  ]
};

const evidence = {
  'time-cost': 'the wait that delayed a result',
  'before-after': 'one detail before and after',
  'handoff': 'the change under review',
  'command': 'one action and its output',
  'search': 'the matching words in their source',
  'canvas': 'one edited detail',
  'trigger': 'the change caused by one event',
  'decision': 'a finding beside its source',
  'history': 'an edit and what it replaced',
  'first-result': 'one completed task',
  'alternative': 'one task with fewer steps',
  'focus': 'one selection back in context'
};

function invention(kind, seed, variant, id, pool, lead) {
  const choices = sources[kind];
  if (!choices) return;
  const queue = ranked(choices, 'source\n' + seed, s => kind === 'product' ? s : choices.indexOf(s));
  const at = i => queue[(variant % queue.length + i) % queue.length];
  if (kind === 'portfolio') {
    const rule = 'Only for a requested graphic study. Label each proposal. Skip the first symbol the title suggests. Turn a visitor’s action into the graphic. ';
    if (!pool) return rule + at(0);
    // Always include the lead. Give each piece its own technique in brief order.
    const group = Array.from({ length: Math.min(pool, 3) }, (_, i) => (lead - 1 + i) % pool + 1);
    return rule + 'In brief order. ' + group.sort((a, b) => a - b).map((n, i) => n + '. ' + at(i)).join(' ');
  }
  const source = at(0);
  return kind === 'product'
    ? 'For a fictional design only, commit to this silhouette and setting. Show use without the obvious prop. ' + source
    : 'Show ' + evidence[id] + ' at cover size. Label the example. If free to invent a demo, try ' + source + '.';
}

const material = {
  photo: 'Lead once. For the phone crop see look.mjs --assets with --cover. Check contrast and credit. Use previews in srcset.',
  film: 'Pick a poster and end frame. Check paused, reduced and failed playback.',
  work: 'Keep proportions and credits. Never fake commissions.',
  model: 'Keep scale and silhouette. Show contact and reflection. Supply a still.',
  ui: 'Use real interface terms. Sync choices, content and controls.',
  data: 'Mark the finding on matched scales. Use brand colors first. Check bounds and totals.',
  type: 'Start on one letter. Refit on phones. Check font axis names and limits.'
};

// Drop explicit exclusions before matching topics. Preserve the subject
// on either side of the clause and expressions like "no-code".
export function intent(text) {
  const veto = /(?:^|[\s,(:])(?:no(?![ -]code\b)|not(?! (?:only|just)\b)|avoid|without|kein(?:e[nmrs]?)?|ohne|nicht(?! nur\b))\s+/iu;
  if (!veto.test(text)) return text;
  return text.replace(/\b(?:no need|not) for\b/giu,'no')
    .split(/(?:[.!?;\n]|\b(?:but|instead|for|with|aber|sondern|für|mit|dafür)\b|,(?![^,.!?\n]{0,36}\b(?:or|nor|oder)\b))/iu)
    .map(part => part.split(veto,1)[0]).join(', ');
}

const normalize = (value) => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// An event in a room can be the reason to visit. A room for hire is a different task.
function session(kind, media, facts) {
  if (media || !['site', 'place'].includes(kind) ||
      / (hire|private|overnight|training|rental|book a room|therapy|appointments?|repairs?) /.test(facts) ||
      / (magazine|software|reviews?|recording studio|health|directory|music lessons?|guesthouse|room rate) /.test(facts)) return;
  return facts.match(/ (concerts?|film screenings?|recitals?|konzerte?|lesung(?:en)?|aufführung) /)?.[1] ||
    (/ (weekly|tickets?|record|listening|public|live|doors|admission|attend|music|demo|wöchentlich|eintritt) /.test(facts) &&
      facts.match(/ (sessions?|events?|gatherings?|show|workshops?|performances?|screenings?|demonstration|veranstaltung|hörabend) /)?.[1]);
}

// Comparing pictures in an exhibition is a viewing task, even with an index.
function exhibition(kind, media, facts) {
  const online = kind === 'place' && / (online|virtual|virtuelle) (?:art |kunst)?(?:exhibitions?|gallery|ausstellung|galerie) /.test(facts) &&
    !/ (visits?|venue|admission|hours|opening|führungen|öffnungszeiten) /.test(facts);
  return (kind === 'site' || online) && ['work', 'photo'].includes(media) &&
    / (exhibitions?|exhibit|art gallery|art collection|(?:kunst)?ausstellung|kunstsammlung|(?:kunst)?galerie) /.test(facts) &&
    / (inspect|compare|zoom|details?|study|close up|vergleichen|betrachten) /.test(facts) &&
    !/ (sell|buy|shop|agency|service|conference|tickets?|fees?|plans|prices?|packages|preise|kaufen) /.test(facts) &&
    facts.match(/ (prints?|photos?|photographs?|pictures?|paintings?|drawings?|illustrations?|artworks?|works|woodcuts?|fotos|drucke|bilder|gemälde|werke) /)?.[1];
}

// Check ambiguous single cues in context.
function relevant(row, rows, facts) {
  // A music lesson still needs a way to practise.
  if (row.id === 'audio' && / (lessons?|tutorial|learn to|learn how|unterricht|lernen) /.test(facts)) return false;
  if (row.id === 'stay' && row.hits.every(h => h === 'hotel') &&
      / (?:restaurant|cafe|café|bar|dining room|bistro) (?:in|inside|at|im) (?:the |a |dem )?hotel /.test(facts)) return false;
  if (row.id === 'fit' && row.hits.length === 1 && row.hits[0] === 'pocket' &&
      / pocket (?:guide|book|map|edition) /.test(facts)) return false;
  if (row.hits.length !== 1) return true;
  const has = id => rows.some(r => r.id === id);
  switch (row.hits[0]) {
    case 'map':
      return !/ map (?:an? |the |each )?(?:issues?|tasks?|fields?|roles?|columns?|values?|tickets?) to /.test(facts);
    case 'venue':
      return !has('calendar');
    case 'buildings':
    case 'gebäude':
      return !has('wayfinding');
    case 'undo':
      return !/ undo (it|the swap) /.test(facts) || !has('handoff');
    case 'shifts':
      return !has('investigate') || / (staff|team|workers?|crew|swap|assign|work|night|cover) /.test(facts);
    case 'walk':
      return !has('repair') || !facts.includes(' walk in ');
    case 'learn':
      return !facts.includes(' learn more ');
    case 'release':
      return !/ (?:game|games|app|software|product|update|spiel|spiele) /.test(facts);
    case 'audio':
      return !has('service') || !/ audio guides? /.test(facts);
    case 'workshop':
      if (has('repair') || (has('process-led') && / repairs? /.test(facts))) return false;
      return !has('calendar') || !/ (talks|programme|program|schedule|dates|attend|join) /.test(facts) ||
        / (inside|visit|tour|through) (?:the |our |a )?(?:\w+ )?workshop /.test(facts);
    // A photography show can be the client for a book or an invitation.
    case 'photography':
    case 'fotografie':
      return !rows.some(r => r !== row && r.hits.some(h => r.makers?.includes(h))) ||
        !/ (?:photography (?:shows?|exhibitions?|festivals?|museums?|books?)|(?:museum|ausstellung) für fotografie) /.test(facts);
    case 'photo editor':
    case 'picture editor':
      return !has('evidence');
    case 'print':
      return !has('contact-sheet');
    case 'catalog':
    case 'catalogue':
      return !has('sequence') || / (search|searchable|browse|filter|sort|find|complete) /.test(facts);
    default: return true;
  }
}

// Distinguish the maker from the subject. A school can be an architect's client.
function portfolioOrder(rows, media) {
  const subject = new Set(['music', 'musik', 'film', 'films']);
  const hasWork = rows.some(row => row.makers && row.hits.some(h => !subject.has(h)));
  const medium = { film: 'reel', photo: 'contact-sheet', type: 'specimen', ui: 'evidence' }[media];
  // The trade outweighs three subject matches.
  const weight = row => Math.min(row.hits.length, 3) +
    (row.hits.some(h => row.makers?.includes(h)) ? 5 : 0) +
    (row.id === medium ? 2 : 0);
  return rows.filter(row => !hasWork || !row.hits.length || row.id === medium ||
    row.hits.some(h => !subject.has(h)))
    .sort((a, b) => weight(b) - weight(a));
}

// Rank matches before fallbacks. Break ties by seed.
// For another opening, exclude the arrangement measured on the earlier page.
// Only the relative positions choose a prompt. Never interpolate report text.
function alternate(report, project, variant) {
  const box = a => Array.isArray(a) && a.length === 4 && a.every(n => Number.isSafeInteger(n) && Math.abs(n) < 1e5) && a[2] > 0 && a[3] > 0;
  const shape = report?.format === 'taste-look/1' && Array.isArray(report.views) &&
    report.views.find(v => v?.width === 1440)?.shape;
  const subject = shape?.media === null ? shape.action : shape?.media;
  if (!box(shape?.heading) || !box(subject))
    throw Error('Use a 1440px look report that locates the heading and a visual or action, or omit --against.');
  const [x, y, w, h] = shape.heading;
  const [l, t, u, v] = subject;
  // Above, below, beside or overlapping. Rounded percentages can meet at an edge.
  const old = y + h <= t + 2 ? 0 : t + v <= y + 2 ? 1 :
    x + w <= l + 3 || l + u <= x + 3 ? 2 : 3;
  const views = [
    'Run the title from edge to edge. Hang one wide view from its baseline.',
    'Start with one wide view. Put name and action together below it.',
    'Run a tall narrow scene down the center. Set name left and action right.',
    'Fill the screen with a close view. Put name and action inside opposite quiet corners.'
  ];
  views.splice(old, 1);
  return views[(hash('next\n' + project) % 3 + variant % 3) % 3];
}

function previous(file) {
  try {
    const stat = lstatSync(file);
    if (stat.isFile() && stat.size <= 2e6 && file.endsWith('.json')) return JSON.parse(readFileSync(file, 'utf8'));
  } catch {}
  throw Error('Give --against a local look report.json under 2 MB.');
}

export function direct(kind, brief, options) {
  return prepare(kind, brief, options).draw();
}

export function prepare(kind, brief, { media, against, invent = false, type = false, pool, series, variant = 0, headline = false, voice, seed: frameSeed = 0 } = {}) {
  if (!Object.hasOwn(directions, kind)) throw new Error('Choose product, software, portfolio, place, site or dashboard.');
  if (media !== undefined && !Object.hasOwn(material, media)) throw new Error('Use photo, film, work, model, ui, data or type for --media.');
  if (typeof type !== 'boolean') throw new Error('Use --type only for an open type choice.');
  if (typeof invent !== 'boolean' || (invent && (media || !Object.hasOwn(sources, kind))))
    throw new Error('Use --invent with product, software or portfolio without --media.');
  if (pool !== undefined && (!Number.isInteger(pool) || pool < 2 || pool > 100 || kind === 'dashboard'))
    throw Error('Use --pool for 2–100 equally suitable leads outside dashboards.');
  if (!Number.isSafeInteger(variant) || variant < 0) throw new Error('--variant takes a non-negative integer.');
  if (series !== undefined && (!Number.isSafeInteger(series) || series < 1 || !Number.isSafeInteger(variant + (series - 1))))
    throw Error('--series needs a positive position.');
  if (!Number.isInteger(frameSeed) || frameSeed < 0 || frameSeed > 0xffffffff) throw new Error('--seed takes an unsigned 32-bit integer.');
  if (typeof brief !== 'string' || brief.length > 2000 || !normalize(brief)) throw new Error('Give a brief summary of the actual job (up to 2000 characters).');
  const facts = ' ' + normalize(intent(brief)) + ' ';
  // A notification feed may have no settings.
  const inherits = kind === 'dashboard' && / (defaults?|overrides?|overridden|inherited|inheritance|standardwerte?) /.test(facts);
  const scoped = inherits || (kind === 'dashboard' && / (exceptions?|per project|per channel|ausnahmen?) /.test(facts));
  // Match a publication only when the brief still contains a book
  // after removing the booking action.
  let subject = facts;
  if (kind === 'product' || kind === 'portfolio')
    subject = subject.replace(/ book (?=(?:a|an|your|me|us|now(?! (?:in|on|out|available))|online|(?:(?:the|our|my) )?(?:(?:free|quick|private|short|studio|showroom|online|initial|test) )?(?:appointments?|call|chat|consultation|demo|fitting|ride|session|shoot|slot|table|time|tour|trial|visit|viewing)) )/g, ' ');
  if (kind === 'product') {
    subject = subject.replace(/ (?:(?:only|just) )?(?:one|a single|the only) (?:(?:possible|fixed|available) )?finish (?!can |per |at a time |from |of )/g, ' ');
    if (/\bno (?:other )?(?:options|variants|choices)\b/i.test(brief)) subject = subject.replace(/ finish /g, ' ');
  }
  if (kind === 'place' && / (?:hostels?|hotels?|dorms?|guest ?houses?|lodg(?:e|ing)|overnight) /.test(facts))
    subject = subject.replace(/ (?:shared|self catering|communal) kitchen /g, ' ');
  if (kind === 'portfolio')
    subject = subject.replace(/ by (?:different|other|several) photographers /g, ' photos ')
      .replace(/ draft (?=(?:an? )?(?:(?:project|short|brief|commission) )?(?:enquiry|inquiry|message|email) )/g, ' ');
  // A showroom and commissions point to a maker at work.
  const maker = kind === 'site' && facts.includes(' workshop ') &&
    / (showrooms?|selected work|commissions?|framing|cabinet makers?|restoration) /.test(facts) &&
    !/ (class(?:es)?|courses?|learn\w*|students?|lessons?|teach\w*) /.test(facts);
  const local = kind === 'site' || kind === 'place';
  const bill = local && timetable(facts);
  const bench = local && workshop(facts);
  const job = bench === 'class' ? null : bench;
  const timed = kind === 'software' && timedSubject(facts);
  const timing = timed && (timed === 'heartbeat' ? 'trigger' : 'time-cost');
  const scheduled = row => bill && (row.id === 'calendar' || row.id === 'live-date');
  // A delivery alone may be a point on a map. Moving work between
  // people makes load the decision, even if a map is also available.
  const owner=kind==='dashboard' &&
    / (?:riders?|drivers?|couriers?|technicians?|engineers?|staff|workloads?|crews?|dispatch(?:ers?)?|workers?|assignees?|team members?|fahrer(?:n|innen)?|kurier(?:e|en)?|mitarbeiter(?:innen)?|techniker) /.test(facts) &&
    / (?:jobs?|tasks?|orders?|visits?|appointments?|bookings?|stops?|deliver(?:y|ies)|workloads?|auftr(?:ag|äge)|lieferung(?:en)?|aufgaben?|termine?|einsätze|sendung(?:en)?|touren) /.test(facts) &&
    facts.match(/ ((?:re)?assign(?:ing|ments?)?|unassigned|move|moving|swap|(?:edit|change) (?:the )?(?:riders?|drivers?|owner)|reallocate|redistribute|rebalance|zuweisen|umverteilen|zuteilen|umbuchen|neu verteilen|zuordnung) /)?.[1];
  const matches = directions[kind].map((row) => {
    const terms = row.id === 'preferences' && scoped ? [...row.cues, 'notifications', 'notification'] :
      row.makers ? [...row.makers, ...row.cues] : row.cues;
    const hits = terms.filter(cue => subject.includes(' ' + cue + ' '));
    if (owner && row.id === 'resource' && !hits.includes(owner)) hits.unshift(owner);
    if (row.id === 'menu' && / (?:book|reserve) (?:a |your )?table | tisch reservieren /.test(facts))
      hits.push('table reservation');
    if (row.id === 'stay' && hits.includes('hotel') && / rooms? /.test(facts)) hits.push('rooms');
    if (row.id === timing && !hits.length) hits.push(timed);
    if (job && row.id === (kind === 'site' ? 'process-led' : 'repair')) hits.push(job);
    if (job && row.id === 'service' && hits[0] === 'service') hits.shift();
    if ((maker || job) && row.id === 'learning' && hits[0] === 'workshop') hits.shift();
    if (maker && row.id === 'process-led') hits.push('workshop');
    if (scheduled(row) && !hits.includes(bill)) hits.push(bill);
    if (bill && row.id === 'audio' && hits.every(h => h === 'music' || h === 'musik')) hits.length = 0;
    if (row.id === 'preferences' && inherits && facts.includes(' alerts ')) hits.push('alerts');
    // Allocation needs a competing claim on stock.
    if (row.actions && hits.length) {
      const action = row.actions.find(cue => facts.includes(' ' + cue + ' '));
      if (!action || / stock (images?|photos?|footage|prices?|market) /.test(facts)) hits.length = 0;
      else hits.splice(1, 0, action);
    }
    return { ...row, hits };
  }).filter((row) => !row.cues.length || row.hits.length);
  const exhibit = exhibition(kind, media, facts);
  const event = session(kind, media, facts);
  const measure = !media && !invent && !event && dimension(kind, facts);
  const focus = event ? (kind === 'site' ? 'live-date' : 'calendar') : exhibit ? 'scale' :
    bench === 'class' && (kind === 'site' ? 'learning' : 'membership');
  // A photo in a queue or review does not turn it into an editor.
  const crop = kind === 'dashboard' && ['work', 'photo'].includes(media) && !matches.some(row => row.hits.length) &&
    / (photos?|photographs?|images?|pictures?|artworks?|fotos?|bilder|bild|bildredaktion) /.test(facts) &&
    !/ (?:of crops?|crop (?:yield|disease|damage|health|forecast)) /.test(facts) &&
    facts.match(/ (crops?|cropping|reframe|focal points?|(?:set|change|edit|adjust) (?:the )?aspect ratios?|frame (?:it|them) for|zuschneiden|ausschnitte?|bildausschnitte?) /)?.[1];
  const role = purpose(kind, facts);
  const options = role ? [role] : crop ? [{
    id: 'detail', hits: [crop],
    idea: 'Distinguish the current edit from the chosen output. Keep changes per image and format.',
    test: 'Change one crop. Switch away and back. Check the preview and output against the original pixels.'
  }] : measure ? [{
    id: kind === 'product' ? 'objection' : 'friction', hits: [measure],
    idea: 'Start with the measurements that affect cost. Show a live price only with known rates. Otherwise show a quote request.',
    test: 'Change one unit across a price boundary if known. Check picture, terms, total and enquiry.'
  }] : focus ? [{ ...directions[exhibit ? 'site' : kind].find(r => r.id === focus), hits: [event || exhibit || bench] }] :
    matches.filter(row => relevant(row, matches, facts));
  // Sort cues to survive renaming and reordering.
  const signals = exhibit ? ['works'] : [...new Set(options.flatMap(row => row.hits))].sort();
  const seed = [kind, signals.length ? signals.join('|') : facts, media || ''].join('\n');
  // Settings stay settings across variants.
  const settings = options.find(row => row.id === 'preferences' &&
    row.hits.some(h => h !== 'settings' && h !== 'einstellungen'));
  const sorted = ranked(options, seed, row => row.id);
  // A phrase like "private room" beats a single generic hit like "room".
  // Guests can still get a tour. Sleeping takes priority over a generic room view.
  const room = kind === 'place' && options.some(r => r.id === 'stay');
  const score = r => scheduled(r) || r.id === timing || r.hits.includes('table reservation') ? 4 :
    room && r.id === 'threshold' && r.hits.every(h => ['hotel','zimmer','rooms','room'].includes(h)) ? 0.5 :
    r.hits.length === 1 && r.hits[0].includes(' ') ? 1.5 : Math.min(3, r.hits.length);
  const order = kind === 'portfolio' ? portfolioOrder(sorted, media) :
    sorted.sort((a, b) => score(b) - score(a));
  const allocation = options.find(row => row.id === 'allocation');
  const workload = !settings && !allocation && owner && options.find(row => row.id === 'resource');
  const choice = settings || allocation || workload || order[variant % order.length];
  // A second idea needs independent evidence.
  const other = !['preferences', 'allocation'].includes(choice.id) && choice.hits.length && order.find(row => row.id !== choice.id &&
    row.hits.some(hit => !choice.hits.some(h => (' ' + h + ' ').includes(' ' + hit + ' ') ||
      (' ' + hit + ' ').includes(' ' + h + ' '))));
  // Match once. Cheap trials keep concurrent draws responsive when just one
  // subject, family and weight combination remains unused.
  if (series) variant += series - 1;
  function sample(value = frameSeed) {
    if (!Number.isInteger(value) || value < 0 || value > 0xffffffff) throw Error('Use an unsigned 32-bit seed.');
    const project = (series ? 'series' : seed) + '\n' + value;
    const lead = pool && (hash('lead\n' + project) % pool + variant % pool) % pool + 1;
    return { project, lead, type: type && media !== 'type' && typeTrial(kind, media, project, variant, series, headline, voice) };
  }
  function draw(value) {
    const { project, lead, type: face } = sample(value);
    if (against !== undefined && kind === 'dashboard') throw Error('Skip --against for dashboards.');
    const change = against !== undefined && alternate(against, project, variant);
    const visualRevision = choice.id === 'review' && ['work', 'photo', 'ui'].includes(media) &&
      / (revisions?|revised|versions|before and after|versionen|überarbeitung|entwürfe) /.test(facts);
    const scopedRules = choice.id === 'preferences' && scoped;
    const service = !media && (choice.id === 'repair' || choice.id === 'service' ||
      (choice.id === 'process-led' && choice.hits.some(h => /^repairs?$/.test(h))));
    const modes = crop ? crops : measure ? measures : event ? sessions : exhibit ? exhibits : service ? services :
      workload ? studies.dashboard : choice.id === 'resource' ? schedules : choice.id === 'allocation' ? allocations : scopedRules ? rules : visualRevision ? revisions :
      choice.id === 'investigate' && media === 'data' ? readings :
      media === 'photo' && !['dashboard', 'software'].includes(kind) ? photos : studies[kind];
    // Keep these slots stable when their instructions change.
    const frames = ranked(modes, 'view\n' + project, s => modes.indexOf(s));
    const prompt = invent && !choice.studies && invention(kind, project, variant, choice.id, pool, lead);
    const frame = frames[variant % frames.length];
    // Supplied material takes priority.
    const examples = (!media || role?.studies && ['ui','data'].includes(media)) && choice.studies;
    const fold = choice.fold && / (?:paper engineer(?:ing|s)?|folded invitations|foldout|gatefold|leporello|faltkarten) /.test(facts);
    const edit = choice.id === 'sequence' && choice.hits.some(t => / editor$|^bildred/.test(t));
    const example = fold ? choice.fold : edit ? { idea: 'Swap one shot. Show how the story changes.' } :
      examples && ranked(examples, 'scale\n' + project, s => s.key)[variant % examples.length];
    const suggestion = service && / (fictional|illustrative|fictitious|invented|made up|fiktive[rsn]?) /.test(facts)
      ? ' For a requested sample with an open subject, try ' + ranked(themes, 'detail\n' + project, s => s)[variant % themes.length] + '.' : '';
    const editable = frame.edit && !media && !invent && (
      / (edit|adjust|rename|replace|resize|swap|retime|bearbeiten|anpassen|umbenennen|ersetzen|tauschen|verschieben) /.test(facts) ||
      / (offset|shift) (srt|captions?|subtitles?) | try (?:[^ ]+ ){1,5}on (?:an? |the )?(sample|example) /.test(facts));
    const study = editable ? frame.edit : typeof frame === 'string' ? frame + suggestion :
      (media === 'data' || media === 'ui') ? frame.scene : frame.scene + ' ' + frame.surface;
    return {
      ...(lead && { lead }),
      kind, id: choice.id, cues: choice.hits.slice(0, 3),
      ...(workload && {workload:true}),
      idea: workload ? 'Preview both workloads before a move. Keep urgent and unassigned work in reach.' : example?.idea || choice.idea,
      ...(other && { link: { id: other.id, text: other.join } }),
      study: change || example?.study || study, ...(prompt && { prompt }),
      ...(media && { material: crop ? 'Keep credits and proportions. Offer a keyboard path for dragging.' :
        exhibit ? 'Use actual crops. Keep credits and proportions. Show each whole work within reach of its detail.' :
        media === 'film' && !change && frame.clip ? frame.clip : material[media] }),
      ...(face && { type: face }),
      test: workload ? 'Move work. Check both totals, filters and deadlines if known. Undo and check selection.' : example?.test || choice.test
    };
  }
  return { draw, timed, trial(value) {
    const { lead, type } = sample(value);
    return { lead, type };
  } };
}

export function printDirection({ cues, idea, link, study, prompt, material, test, type, lead }) {
  return [
    lead ? 'Lead with choice ' + lead + '. ' + study : study,
    (cues.length ? '[' + cues.join(' · ') + '] ' : '') + idea,
    link && link.text,
    prompt || material,
    type && type.family + ' in ' + type.folder + '. ' + type.note,
    test
  ].filter(Boolean).join('\n');
}

if (import.meta.main ?? (process.argv[1] && existsSync(process.argv[1]) &&
    realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)))) {
  try {
    const { values, positionals } = parseArgs({
      allowPositionals: true,
      options: {
        against: { type: 'string' }, media: { type: 'string' }, invent: { type: 'boolean' },
        type: { type: 'boolean' }, pool: { type: 'string' }, series: { type: 'string' },
        variant: { type: 'string' }, seed: { type: 'string' }, json: { type: 'boolean' }
      }
    });
    if (positionals.length !== 2) throw new Error('Usage: direct.mjs <kind> "<short factual summary>" [--media type | --invent] [--variant 1]');
    if (values.pool !== undefined && !/^\d+$/.test(values.pool)) throw Error('Pass a count to --pool.');
    if (values.series !== undefined && !/^\d+$/.test(values.series)) throw Error('Pass a position to --series.');
    if (values.variant !== undefined && !/^\d+$/.test(values.variant)) throw new Error('--variant takes a non-negative integer.');
    if (values.seed !== undefined && !/^\d+$/.test(values.seed)) throw new Error('--seed takes an unsigned 32-bit integer.');
    // Vary framing by project without recording its path.
    const seed = values.seed === undefined ? hash(values.series ? dirname(process.cwd()) : process.cwd()) : Number(values.seed);
    const result = direct(...positionals, {
      against: values.against === undefined ? undefined : previous(values.against),
      media: values.media, invent: values.invent, type: values.type,
      pool: values.pool === undefined ? undefined : +values.pool,
      series: values.series === undefined ? undefined : +values.series,
      variant: Number(values.variant || 0), seed
    });
    console.log(values.json ? JSON.stringify(result) : printDirection(result));
  } catch (error) {
    console.error('direct: ' + (error.code?.startsWith('ERR_PARSE_ARGS') ? 'Check the options with --help.' : error.message));
    process.exitCode = 2;
  }
}
