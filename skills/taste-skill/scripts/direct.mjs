#!/usr/bin/env node
/*
  One local, read-only design exercise. Node 22+.
    node <skill>/scripts/direct.mjs <kind> "<short factual summary>" [--media photo | --invent] [--type] [--pool 3] [--variant 1] [--seed 17] [--json]
  Summarize in English or German. Omit names, private text and shell syntax.
  kind: product, software (marketing), portfolio, place, site, dashboard (the tool).
  --media for supplied photo, film, work, model, ui, data or type.
  --invent only without assets for an open product shape, industry-neutral software demo
    or explicitly requested portfolio graphic study.
  --pool 2–100 equally strong subjects, in brief or contact sheet order from 1. Skip dashboards.
    For requested portfolio studies with --invent, assign a technique to up to three subjects.
  --type suggests a Latin font unless media is type. Copy its folder with OFL.txt, link
    font.css and set font-family with fallbacks for your language.
  --series N numbers sibling projects from 1. Rotate views within a family before repeating.
  --against report.json for a different opening from a previous 1440px look. Skip dashboards.
  --variant tries another view. The working folder affects framing and invented material.
    Use the same unsigned 32-bit --seed across folders to repeat a direction.
*/
import './lib/help.mjs';
import { existsSync, readFileSync, realpathSync, lstatSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

export const directions = JSON.parse(readFileSync(new URL('../library/directions.json', import.meta.url), 'utf8'));

// Each works with one still.
const photos = [
  'Cross the frame with one word. Stop where contrast drops.',
  'Align shots to type, largest in the middle. One can stand alone.',
  'Center the shot. Balance name and fact on opposite sides.',
  'Float the whole shot. Nest the title in quiet space.',
  'Set type on a surface in the uncropped shot. Keep navigation clear.',
  'Open a strip of the photo between lines of type. Use full width.',
  'Fit type to a contour. Scroll it behind the near edge.',
  'Lift a shot from lower right to the title. Action in margin.',
  'Fill the screen. Set type and action in quiet corners.',
  'Compare two shots at equal scale. With one, pair shot and proof.'
];

// Pair each film cue with its composition.
const film = {
  span: 'Set a short title in the space left by an edge in the film. Protect both in the paused poster and when playback fails.',
  anchor: 'Hold one fixed point across two times in a shot. Let the visitor change the instant under that point. Both frames should work as posters.',
  crop: 'Compose the poster around a small detail. Widen smoothly to the whole frame. Keep that detail in sight on a phone and in the still fallback.',
  sequence: 'Give unequal space to distinct moments in one take. Make the stills link to their exact times. Carry a shape across the cut.',
  type: 'Let a phrase lead straight to its moment in the film. Keep a still there and make the words work even when playback fails.',
  entry: 'Find a threshold in a shot. Hold just before crossing it. Keep a clear sight line from that still into the next view.',
  detail: 'Magnify a detail of the paused film in place. Keep the full frame in sight. Let the visitor return to this exact instant.',
  reverse: 'Use a late frame as an invitation to rewind. Let a person see how the event started. Keep the two stills legible without playback.'
};
const framing = (scene, surface, clip) => ({ scene, surface, clip });
const studies = {
  product: [
    'Look up from the work surface. Cross the foreground with a near edge.',
    'One uninterrupted field. Place price and action under a central silhouette.',
    'Look straight down. Fit type to a contour. Tilt on inspection.',
    'Look through a gap in the object. Set the price along the rim.',
    'Start at the contact shadow. Reveal the room in a reflection.',
    'Run one material edge diagonally to the price.',
    'Show one part at two scales. Move the close-up on input.',
    'Fill the screen with one working detail. Set type inside it. Scroll out to the whole.',
    'Open with a working part. Let people move it. Price below.',
    'Set type between two parts. Join them. Label illustrative steps.'
  ],
  software: [
    framing('Fill the top with one detail. End it at a low title. Pull back to the full result.',
      'Give it one color.'),
    framing('Put the input in the center. Spread its effect to both edges as you edit.',
      'Color from the result.'),
    framing('Carry a single result across a seam, showing what changed. Fit type to the outline.',
      'Match both halves.'),
    framing('Set the result between two lines of type. Widen that gap on use. Rejoin the title on phones.',
      'Use one ink.'),
    framing('Stretch the output across the frame. Tuck words into a corner. Work one part in place.',
      'Keep its ground.'),
    framing('Show the work as sent. Let it run off the left edge. Lead one detail back to its source.',
      'Keep its paper.'),
    framing('Center the result between offer and action. Pull back to see it in context.',
      'One vivid ink on open space.'),
    framing('Hold several related samples along one edge. Open the selected one across the rest.',
      'Match its color.'),
    {
      scene: 'Run the action from upper left to lower right. Stop the title where the tool changes things.',
      surface: 'Accent that turn.',
      edit: 'Make the heading the demo. Let one edit change how the words fit together. Let the type be the artwork.'
    },
    framing('Set the title on the top edge of one wide close-up. Put the action in a gap inside it.',
      'Share its light.')
  ],
  portfolio: [
    framing("Meet two works at a shared shape. Keep the join still as you switch.",
      "Carry one color across."),
    framing("Open on a life-size detail. Pull back until the whole piece fits. Hold the name.",
      "Use the material's color."),
    framing("Give each project name a full line. Open a work between two lines.",
      "Take link color from it."),
    framing("Run a wide work to the top edge. Fit name and contact below. Unfold it from that edge.",
      "Keep its light."),
    framing("Hold one work in the center. Set name and index on opposite sides. Swap at one scale.",
      "Give it air."),
    framing("End a strong line in the work at the maker's name. Follow that line into a detail.",
      "Extend one color to the edge."),
    framing("Align two unlike works at their point of use. Put words well above. Show a change in scale.",
      "Match their light."),
    framing("Let a work fill a screen. Place name and contact in reach. Step inside on use.",
      "Keep all four edges."),
    framing("Stack titles along the bottom. Let each pull its work up behind the rest.",
      "Accent the active title."),
    framing("Let work on the left cut into a slim margin of type. Follow that edge into the next piece.",
      "Match the edge color.")
  ],
  place: [
    framing('Use the light in the strongest material for both scene and practical details.',
      'Set the name and menu in that light.', film.span),
    framing('Grow a detail into a view of its surroundings. Keep arrival times in sight.',
      'Move from deep color to daylight.', film.crop),
    framing('Follow a visit in order. Change scale at the moment worth the trip.',
      'Carry the time of day into the color.', film.sequence),
    framing('Use the proportions of something visitors handle. Repeat them at another scale.',
      'Take its color to the top edge.'),
    framing('Show how a single guest fits into a gathering.',
      'Give the two views one deep background.'),
    framing('Keep the visitor still. Change the view to reveal a choice.',
      'Run the scene behind the menu.', film.anchor),
    framing('Set the programme like a print to take home. Break it where a decision happens.',
      'Use one ink on a strong local color.', film.type),
    framing('Frame the destination through a threshold.',
      'Set the title in shadow with daylight beyond.', film.entry),
    framing('Put the practical details on the way to the attraction. Say them once.',
      'Reserve the strongest color for the destination.'),
    framing('Move from a distant view to a detail worth the trip.',
      'Use the sharpest contrast up close.', film.detail)
  ],
  site: [
    framing('Let a real unit in the subject set the spacing. Change it with the unit.',
      'Take one color from that unit to every edge.', film.sequence),
    framing('Show a fragment whose meaning changes when you see the whole.',
      'Crop at the top. Set the title in the darkest part.', film.crop),
    framing('Make a sentence the navigation. Link its verbs to real actions.',
      'Use two inks in unequal amounts.', film.type),
    framing('Move from a dense passage to a clear field for the decision.',
      'Take away the background color at that point.'),
    framing('Cut the view along a real edge of the subject. Follow it through one transition.',
      'Let it divide the header too.', film.span),
    framing('Let a small fact change how someone reads a large one.',
      'Give it the strongest contrast.'),
    framing('Use the reading order of an artifact from the work.',
      'Extend its surface behind the name and controls.'),
    framing('Start at the result. Let someone retrace the steps that led there.',
      'Set the name in the space left by the result.', film.reverse),
    framing('Keep a familiar object still as the world around it changes scale.',
      'Soften the color beyond it.', film.anchor),
    framing('Turn the main question into a control with a visible answer.',
      'Show a useful result before the first click.', film.detail)
  ],
  dashboard: [
    'Start with the longest real value. Align fields people repeatedly compare.',
    'Carry one position across views. Highlight evidence for the current selection in each.',
    'Act on the record itself when safe. Keep local actions nearby and keyboard accessible.',
    'Lead with the next decision. Keep other work readable and within reach.',
    'Keep focus and position through updates. Leave room for numbers and names.',
    'Show scope, selection and effect consistently, even without color.',
    'Put the reason for an outlier one action away.',
    'Size each view by the data. Give space to comparisons that are hard to do mentally.',
    'Keep the reading edge still when details open. Move secondary information aside.',
    'Trace the shortest useful keyboard path. Group controls in that order.'
  ]
};

// A visitor enters a physical size to get a price.
const measures = [
  'Edit size inside the offer. Stretch a full-width sample below the price.',
  'Pull material from both edges. Fit the size and price in the gap.',
  'Stack size and cost in the middle. Move both edges as the piece grows.',
  'Edit size on the whole piece. Anchor the price to its lower edge.',
  'Build across in real units. Show how much one more would cost.',
  'Align input and price to the same seam. Keep them close on phones.',
  'Wrap the work around a single field. Keep the final cost in that opening.',
  'Cut a strip to the chosen length. Show what fits below it.',
  'Fix the top edge. Keep size and price on the moving edge.',
  'Build up from the floor. Keep the cost level with the top edge.'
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
  'Fit the name into a pause in the action. Resume on input.',
  'Set the start time big. Let the activity move through the digits.',
  'Run the visit across the width. Slow at the reason to come.',
  'Put a playable detail inside the title. Keep time and place close.',
  'Show the result above the title. Let visitors rebuild it from below.',
  'Set two moments in opposite corners. Run the title between them.',
  'Give the name the rhythm of the activity. Let the visitor set the pace.',
  'Fill every edge with one instant. Pull back to show when it happens.',
  'Put a working strip beneath the words. Open it up on use.',
  'Fit the parts around the name. Let a visitor play one part alone.'
];

// Show the curatorial idea in the work.
const exhibits = [
  'Begin inside the work. Fit the title between two details. Pull back.',
  'Set the title along a line in the work. Follow it into a second piece.',
  'Nest the whole inside a huge detail. Match one point. Use the gap for type.',
  'Fill the foreground with a near object. Set the heading behind. Keep the whole in reach.',
  'Match two crops in scale. Name the link between them. Scroll to both originals.',
  'Center one tall work in full. Place the name on either side, level with a discovery.',
  'Fit type to a strong edge. Let the work fill the space beyond it on scroll.',
  'Align one feature across fragments. Let the title take the place of one.',
  'Enlarge a tiny detail within its resolution. Fit the title in quiet space. Keep the whole in reach.',
  'Hang one whole work from a letter of the title. Use one color from it as ground.'
];

// Services without supplied pictures.
const services = [
  'Fit one sentence to the outline of the work. Pull back to see it whole.',
  'Show input above, result below. Pause where the work changes.',
  'Open a gap in the heading for a detail. Follow it into the work.',
  'Fill the screen with two surfaces meeting. Show the change along the join.',
  'Set a decision under the offer. Let two inputs change one answer in place.',
  'Bring the work in from the left until it meets a key word.',
  'Set the work down the center. Let the closest detail open sideways.',
  'Lead with a bold offer. Carry one word into a close view of the work.',
  'Show a tool above its effect. Open a sample in the space between.',
  'Fit the offer between matching parts. Bring them together on scroll.'
];
const themes = ['tension', 'echoes', 'heat', 'the edge of water', 'metal', 'a seam', 'rhythm', 'traces of wear', 'weight', 'a change of scale', 'transparency', 'a reflection'];

const schedules = [
  'Fit the day to a shared axis. Keep the old slot visible while moving.',
  'Show both bookings over the exact minutes they share.',
  'Size gaps by duration. Preview the selected job inside a real gap.',
  'Keep times still. Align a proposed move with the current booking.',
  'Start on the clash. Preview alternatives beside it. Show why each fits or fails.',
  'Follow one resource across its bookings. Mark travel gaps if known.',
  'Show blocks by duration. Read both times at the proposed position.',
  'Fit the full interval above a close view of the affected minutes.',
  'Mark shared gaps across resources. Explain the nearest miss.',
  'Hold a preview still. Shift time below it to test new slots.'
];

// A shared supply can run out.
const allocations = [
  'One balance per supply, claims in order. Mark the first shortfall.',
  'Open on one shortage. Show its balance and numbered claims in the full order.',
  'Align queues by priority. Link a changed balance to displaced claims.',
  'Run the balance down the queue. Mark the last claim that fits.',
  'Divide a strip per supply into shares. Open one below it.',
  'Cross demand with destinations. Show fit and reason at each crossing.',
  'Move one claim. Compare balances and name any displaced claims.',
  'Cut each claim out of the remaining stock in its own row. Preview new cuts against old. Start in the queue.',
  'Match a horizontal queue to balances below. Keep names with amounts.',
  'Group blocked work by priority. Show the smallest fix per block.'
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
  'Pair a control with a live example. List other affected cases.',
  'Read across from rule to exception to result. Preserve order on phones.',
  'Set the default above exceptions. Link each to its control.',
  'Align the local and wider rules. Mark differences where edited.',
  'Trace an affected item to its rule. Return to that item.',
  'Edit rules around a fixed example. Update it on each change.',
  'Align related choices. Label exceptions by group and effect.',
  'Group by recipient. Keep global choices in reach during local edits.',
  'Pair similar rules with one case they treat differently.',
  'Navigate by exception. Show effects and how to restore defaults.'
];

const crops = [
  'Light the selected part of the full source. Set format below.',
  'Edit inside the real page. Keep other formats in the margin.',
  'Fit formats side by side at equal height. Edit each in place.',
  'Edit at full width. Keep settings and outputs directly below.',
  'Line up sources by a dark work area. Fit tools to the active corner.',
  'Draw each crop on the source above the results. Stress the active one.',
  'Align wide and narrow crops at one focal point. Place tools where they meet.',
  'Edit one output at reading size. Return to the group with the edit intact.',
  'Edit on a light desk. Extend the original past the mask during adjustment.',
  'Expand one output in reading order. Keep tools and size beside it.'
];

// A single approval need not have revisions.
const revisions = [
  'List changes with pairs of equal-scale details. Open the work in place.',
  'Fill the view with one detail. Navigate on the whole. Match points on switch.',
  'Slide a divider across the change. Offer each version alone by key or tap.',
  'Put notes between versions. Point to both details. Link zoom and pan.',
  'Fill the width with current work. Offer a hold and a toggle for the last.',
  'Trace one detail across all revisions. Mark the current decision.',
  'Fit feedback beside stacked versions. Lock point and scale.',
  'Place the pair above a detail. Link selections both ways.',
  'Annotate in the nearest margin. Restore the old detail under each note.',
  'Expand a marked region into a comparison. Keep it visible. Label versions.'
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
    'a subtitler fitting the last line to the last frame of a black and white film',
    'a passenger chasing a delayed connection on a yellow departure board',
    'a fabric buyer checking a cobalt swatch against a new dye lot',
    'a guide saving a contour map with a red route before losing signal',
    'a teacher correcting a pencilled music score in green ink',
    'a family finding seats together in a dark auditorium',
    'a cyclist checking battery range against a painted green route',
    'a designer testing variable type on a street poster',
    'a team recovering a revision from a faded blueprint',
    'a photographer locating a negative on a contact sheet',
    'an engineer aligning two takes by the missing beat',
    'a broadcaster cueing a replay at a court line',
    'a technician loading a forecast of the coastal wind',
    'a curator matching faded letters with a transcription',
    'a dispatcher rerouting a green crate between bays',
    'a reader reserving the last copy of a red clothbound book',
    'a studio showing a polished steel object from another angle',
    'a baker scaling a bread recipe by rows of loaves'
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
  photo: 'Lead once. Check phone crop, contrast and credit. Use previews in srcset.',
  film: 'Choose poster and final frame. Keep the story clear paused, with reduced motion or on playback failure.',
  work: 'Keep proportions and credits. Never invent commissions to fill gaps.',
  model: 'Keep silhouette and scale. Ground the object with contact and reflection. Prepare a convincing still.',
  ui: 'Use real interface terms. Keep the selected item, its content and nearby controls in sync across views.',
  data: 'Mark the finding on matched scales. Follow brand colors first. Emphasize changes. Check bounds and totals.',
  type: 'Start on one letter. Recompose for narrow screens. Verify variable axis tags and limits in the font.'
};

const hash = (value) => createHash('sha256').update(value).digest().readUInt32BE();
const normalize = (value) => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function ranked(items, seed, key) {
  return items.map((item) => ({ item, rank: hash(seed + '\n' + key(item)) }))
    .sort((a, b) => a.rank - b.rank).map(({ item }) => item);
}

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
  if (row.hits.length !== 1) return true;
  const has = id => rows.some(r => r.id === id);
  switch (row.hits[0]) {
    case 'buildings':
    case 'gebäude':
      return !has('wayfinding');
    case 'undo':
      return !/ undo (it|the swap) /.test(facts) || !has('handoff');
    case 'shifts':
      return !has('investigate') || / (staff|team|workers?|crew|swap|assign|work|night|cover) /.test(facts);
    case 'walk':
      return !has('repair') || !facts.includes(' walk in ');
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

// Pick headline weight independently of the layout. Keep menus and dense UI steady.
const typeTrials = [
  ['Figtree', 'figtree', [400, 560, 815], 480, [15, 15, 10]],
  ['Instrument Sans', 'instrument-sans', [400, 520, 700], 470, [25, 20, 10]],
  ['Public Sans', 'public-sans', [350, 630, 760], 500, [30, 25, 20]],
  ['Familjen Grotesk', 'familjen-grotesk', [410, 500, 680], 460, [25, 20, 15]]
];
function typeTrial(kind, media, project, variant, series) {
  const dense = kind === 'dashboard' || media === 'data' || media === 'ui';
  const pool = dense ? typeTrials.slice(0, 3) : typeTrials;
  const [family, folder, weights, menu, gaps] = ranked(pool, 'type\n' + project, a => a[1])[variant % pool.length];
  // Four families and three weights line up again after twelve sites.
  const pick = series ? hash('weight\n' + project) + variant % 3 : hash('weight\n' + project + '\n' + folder);
  const index = dense ? 1 : pick % 3;
  // Starting points in thousandths of an em. See tests/field/type-spacing.mjs.
  const tracking = dense ? 'Use native spacing.' : 'Try -' + gaps[index] / 1000 + 'em on large type.';
  const note = 'Title weight ' + weights[index] + ', menu ' + menu + '. ' + tracking;
  return { family, folder: 'assets/fonts/' + folder, note, title: weights[index], menu, tracking: dense ? 0 : -gaps[index] / 1000 };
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

export function direct(kind, brief, { media, against, invent = false, type = false, pool, series, variant = 0, seed: frameSeed = 0 } = {}) {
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
  const facts = ' ' + normalize(brief) + ' ';
  // A notification feed may have no settings.
  const inherits = kind === 'dashboard' && / (defaults?|overrides?|overridden|inherited|inheritance|standardwerte?) /.test(facts);
  const scoped = inherits || (kind === 'dashboard' && / (exceptions?|per project|per channel|ausnahmen?) /.test(facts));
  // An enquiry draft is not work in progress. Photo credits can name collaborators.
  const subject = kind === 'portfolio' ?
    facts.replace(/ by (?:different|other|several) photographers /g, ' photos ')
      .replace(/ draft (?=(?:an? )?(?:(?:project|short|brief|commission) )?(?:enquiry|inquiry|message|email) )/g, ' ') : facts;
  const matches = directions[kind].map((row) => {
    const terms = row.id === 'preferences' && scoped ? [...row.cues, 'notifications', 'notification'] :
      row.makers ? [...row.makers, ...row.cues] : row.cues;
    const hits = terms.filter(cue => subject.includes(' ' + cue + ' '));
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
  const focus = event ? (kind === 'site' ? 'live-date' : 'calendar') : exhibit && 'scale';
  // A photo in a queue or review does not turn it into an editor.
  const crop = kind === 'dashboard' && ['work', 'photo'].includes(media) && !matches.some(row => row.hits.length) &&
    / (photos?|photographs?|images?|pictures?|artworks?|fotos?|bilder|bild|bildredaktion) /.test(facts) &&
    !/ (?:of crops?|crop (?:yield|disease|damage|health|forecast)) /.test(facts) &&
    facts.match(/ (crops?|cropping|reframe|focal points?|(?:set|change|edit|adjust) (?:the )?aspect ratios?|frame (?:it|them) for|zuschneiden|ausschnitte?|bildausschnitte?) /)?.[1];
  const options = crop ? [{
    id: 'detail', hits: [crop],
    idea: 'Distinguish the current edit from the chosen output. Keep changes per image and format.',
    test: 'Change one crop. Switch away and back. Check the preview and output against the original pixels.'
  }] : measure ? [{
    id: kind === 'product' ? 'objection' : 'friction', hits: [measure],
    idea: 'Start with the measurements that affect cost. Show a live price only with known rates. Otherwise show a quote request.',
    test: 'Change one unit across a price boundary if known. Check picture, terms, total and enquiry.'
  }] : focus ? [{ ...directions[exhibit ? 'site' : kind].find(r => r.id === focus), hits: [event || exhibit] }] :
    matches.filter(row => relevant(row, matches, facts));
  // Sort cues to survive renaming and reordering.
  const signals = exhibit ? ['works'] : [...new Set(options.flatMap(row => row.hits))].sort();
  const seed = [kind, signals.length ? signals.join('|') : facts, media || ''].join('\n');
  // Settings stay settings across variants.
  const settings = options.find(row => row.id === 'preferences' &&
    row.hits.some(h => h !== 'settings' && h !== 'einstellungen'));
  const sorted = ranked(options, seed, row => row.id);
  const order = kind === 'portfolio' ? portfolioOrder(sorted, media) :
    sorted.sort((a, b) => Math.min(3, b.hits.length) - Math.min(3, a.hits.length));
  const allocation = options.find(row => row.id === 'allocation');
  const choice = settings || allocation || order[variant % order.length];
  // A second idea needs independent evidence.
  const other = !['preferences', 'allocation'].includes(choice.id) && choice.hits.length && order.find(row => row.id !== choice.id &&
    row.hits.some(hit => !choice.hits.some(h => (' ' + h + ' ').includes(' ' + hit + ' ') ||
      (' ' + hit + ' ').includes(' ' + h + ' '))));
  // Share the shuffle across a series without changing the job or its cues.
  const project = (series ? 'series' : seed) + '\n' + frameSeed;
  if (series) variant += series - 1;
  if (against !== undefined && kind === 'dashboard') throw Error('Skip --against for dashboards.');
  const change = against !== undefined && alternate(against, project, variant);
  const visualRevision = choice.id === 'review' && ['work', 'photo', 'ui'].includes(media) &&
    / (revisions?|revised|versions|before and after|versionen|überarbeitung|entwürfe) /.test(facts);
  const scopedRules = choice.id === 'preferences' && scoped;
  const service = !media && (choice.id === 'repair' || choice.id === 'service' ||
    (choice.id === 'process-led' && choice.hits.some(h => /^repairs?$/.test(h))));
  const modes = crop ? crops : measure ? measures : event ? sessions : exhibit ? exhibits : service ? services :
    choice.id === 'resource' ? schedules : choice.id === 'allocation' ? allocations : scopedRules ? rules : visualRevision ? revisions :
    choice.id === 'investigate' && media === 'data' ? readings :
    media === 'photo' && !['dashboard', 'software'].includes(kind) ? photos : studies[kind];
  // Keep these slots stable when their instructions change.
  const frames = ranked(modes, 'view\n' + project, s => modes.indexOf(s));
  const lead = pool && (hash('lead\n' + project) % pool + variant % pool) % pool + 1;
  const prompt = invent && !choice.studies && invention(kind, project, variant, choice.id, pool, lead);
  const frame = frames[variant % frames.length];
  // Supplied material takes priority.
  const examples = !media && choice.studies;
  const fold = choice.fold && / (?:paper engineer(?:ing|s)?|folded invitations|foldout|gatefold|leporello|faltkarten) /.test(facts);
  const edit = choice.id === 'sequence' && choice.hits.some(t => / editor$|^bildred/.test(t));
  const example = fold ? choice.fold : edit ? { idea: 'Swap one shot. Show how the story changes.' } :
    examples && ranked(examples, 'scale\n' + project, s => s.key)[variant % examples.length];
  const sample = service && / (fictional|illustrative|fictitious|invented|made up|fiktive[rsn]?) /.test(facts)
    ? ' For a requested sample with an open subject, try ' + ranked(themes, 'detail\n' + project, s => s)[variant % themes.length] + '.' : '';
  const editable = frame.edit && !media && !invent && (
    / (edit|adjust|rename|replace|resize|swap|retime|bearbeiten|anpassen|umbenennen|ersetzen|tauschen|verschieben) /.test(facts) ||
    / (offset|shift) (srt|captions?|subtitles?) | try (?:[^ ]+ ){1,5}on (?:an? |the )?(sample|example) /.test(facts));
  const study = editable ? frame.edit : typeof frame === 'string' ? frame + sample :
    (media === 'data' || media === 'ui') ? frame.scene : frame.scene + ' ' + frame.surface;
  return {
    ...(lead && { lead }),
    kind, id: choice.id, cues: choice.hits.slice(0, 3), idea: example?.idea || choice.idea,
    ...(other && { link: { id: other.id, text: other.join } }),
    study: change || example?.study || study, ...(prompt && { prompt }),
    ...(media && { material: crop ? 'Keep credits and proportions. Offer a keyboard path for dragging.' :
      exhibit ? 'Use actual crops. Keep credits and proportions. Show each whole work within reach of its detail.' :
      media === 'film' && !change && frame.clip ? frame.clip : material[media] }),
    ...(type && media !== 'type' && { type: typeTrial(kind, media, project, variant, series) }),
    test: example?.test || choice.test
  };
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
