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
  --type suggests a Latin font unless media is type. Copy its folder with OFL.txt, link
    font.css and set font-family with fallbacks for your language.
  --variant tries another view. The working folder affects framing and invented material.
    Use the same unsigned 32-bit --seed across folders to repeat a direction.
*/
import './lib/help.mjs';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

export const directions = JSON.parse(readFileSync(new URL('../library/directions.json', import.meta.url), 'utf8'));

// Each works with one still.
const photos = [
  'Let the first word cross the right edge of a photo onto a color from that shot. Meet the edge if contrast suffers.',
  'Run distinct views along one line, the largest in the middle. Place the title on that baseline. For a single photo keep it alone.',
  'Hold a tall photo in the center. Set the name and a useful fact on opposite sides, level with the subject.',
  'Let the whole shot float in a generous field. Put a short title in its quietest pocket. Leave the picture uninterrupted below.',
  'Show one uncropped view. Find a surface inside the scene for the title. Keep the menu at a second depth.',
  'Set the subject and a key fact on two lines across the screen. Open a strip of the photo between them.',
  'Fit a large title close to a real contour in the shot. Let the nearer edge hide it as the visitor scrolls.',
  'Bring a wide photo up from the bottom right corner to meet the first line. Put one useful action in the open margin.',
  'Fill the screen with a single shot. Keep words in one quiet corner and the next step in another.',
  'Show a change in two shots at the same scale under one title. With one shot, pair it with the fact it shows.'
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
    'Look back at the product from where it does its work. Keep its silhouette clear.',
    'Leave one uninterrupted field. Fit the buying decision into the space around the silhouette, even on a phone.',
    'Start directly overhead. Let the title follow a shape only visible from above. Lower the angle on inspection.',
    'Frame a person or place through an opening in the object. Put the buying cue near that edge.',
    'Start in bright light. Show weight through contact and reflection. Reveal the surroundings on use.',
    'Start close enough to recognize the material. Follow the same edge all the way out to the whole.',
    'Line up one feature across two viewing distances. Let the visitor move the point of inspection.',
    'Take the effect to all four edges. Trace it back to its source. Keep a direct route to see and buy it.',
    'Operate the object through the part that moves. Keep controls there and buying options together below.',
    'Join two parts in place to reveal the finished item. Label any illustrative process.'
  ],
  software: [
    framing("At the top, show one huge cropped detail of the result. Fit a low title across the width where the crop ends. Pull back to show its context.",
      'Lift the detail out in one clear color.'),
    framing("Put one usable input in the center. Fill the space on both sides with pieces of its actual answer. Update them on edit. Stack tightly on a phone.",
      'Sample one color from that answer.'),
    framing("Let one object span a tall seam. Change its state at the seam. Fit a short title where the shape recedes.",
      'Keep both halves of the object aligned.'),
    framing("Let the result occupy a narrow gap between two lines of type across the opening. Grow that gap on use. Set the title together on narrow screens.",
      'Carry a single ink across the gap.'),
    framing("Start inside the customer's world. Make one object from the example big enough to touch opposite edges. Group the words in one quiet corner.",
      'Take the ground from that object.'),
    framing("Start on the output someone would send a colleague. Extend it off the left edge, with the short pitch on the right at the height of the key detail.",
      'Keep the background of that work.'),
    framing("Give the center to the most recognizable shape in one result. Place the purpose above and the action below. Pull back to its whole context on use.",
      'Give it one vivid ink on open space.'),
    framing("Stack related samples from top to bottom along one edge. Give the chosen example the entire space beside them below a short title.",
      'Match the active sample to its detail.'),
    framing("Let one event travel from high on the left to low on the right. Fit the words into the space it leaves. Pause exactly where this tool matters.",
      'Reserve strong color for the turning point.'),
    framing("Set the explanation on a tall strip at the right. Let a close-up of one decision reach under it. Hand the full width back to the tool below.",
      'Continue one color into the margin.')
  ],
  portfolio: [
    framing("Open on two works joined by the same shape. Align the name with that joint.",
      "Let one color cross it."),
    framing("Take a detail the full height of the screen. Pull back to show where it fits. Keep the name in view.",
      "Use the material's own color around it."),
    framing("Give project names a full reading line. Let opening one move its neighbors apart in place.",
      "Take the link color from the work."),
    framing("Let a wide piece reach the top edge. Fit studio name and contact into the margin below.",
      "Keep the light it was made for."),
    framing("Hold a single piece in the center. Set the name and a short project index on opposite sides.",
      "Keep a broad margin of plain paper."),
    framing("Start inside the work. Place the maker's name at the end of one strong line in it.",
      "Let the rest of that color reach the edge."),
    framing("Line up two unlike pieces at the height where someone uses them. Put the words well above.",
      "Match light across the pair."),
    framing("Allow one work to fill a screen before the maker speaks. Keep identification and contact easy to find.",
      "Let the work set all four edges."),
    framing("Stack project titles along the bottom. Let the active work reach past the top of the list.",
      "Draw one accent from the active piece."),
    framing("Start on the left with the work at its own proportions. Set the maker's details in a narrow right margin.",
      "Match the background to the edge of the piece.")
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

// A visitor enters a physical size to get a price.
const measures = [
  'Make a sentence of the offer, editable size and price across the top. Fill the width below with the work.',
  'Take the material to every edge. Pull it aside just enough to fit the input and result in the opening.',
  'Put close views on both outer edges. In the gap, set size below the title and price below size.',
  'Center a whole example. Make its dimensions editable on the object. Set the total on its lower edge.',
  'Use actual units of the work as a sum across the width. Grow it with the measurement. Finish at the price.',
  'Price upper left, input lower right. Let the work connect them diagonally. On phones keep the values together.',
  'Wrap the product around the input. Set its name in the first open corner and the price in the last.',
  'Run the amount across the width. Let a strip of material frame it. Keep the input directly below.',
  'Draw it to scale. Hold the top edge still. Put input and cost on either side of the moving edge.',
  'Grow the work up from the bottom. Align size and price with its top edge. Keep the name alone above.'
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
  'Fit the title to a pause in the action. Stretch that moment across the width. Let it continue on input.',
  'Fill the opening with the event time. Place the activity inside the digits. Keep the name and place in the same line of sight.',
  'Compose across the full width in the order things happen. Give the longest stretch to the reason to come.',
  'Arrange the title around a working fragment at the center. Put the time at its start and a practical detail at its end.',
  'Begin with the result above the title. Let the visitor start the process at the lower edge and follow it up.',
  'Set two moments at opposite corners. Run the action between them. Place the event name on that path.',
  'Set the name and time to the rhythm of the activity. Let the visitor set the pace.',
  'Take one instant to every edge. Put the title in its quietest area. Pull back to show where it falls in time.',
  'Across the middle give one example twice the space of the words. Put words above and controls below.',
  'Split the activity into its parts. Fit them together around the title. Let a visitor isolate one.'
];

// Show the curatorial idea in the work.
const exhibits = [
  'Start inside the work. Place the title between two things worth noticing. Pull back to show the distance.',
  'Use a line in the work as a baseline for the title. Let the visitor follow it out to a second work.',
  'Set a small whole work inside an enormous detail of itself. Match a point in both. Put the title in the remaining space.',
  'Make a near object fill the first view. Place the heading far behind it. Keep the whole subject one move away.',
  'Start with two crops at the same scale. Name the link in the gap. Show both originals on the next scroll.',
  'Begin with one tall work in full. Place the exhibition name on opposite sides, level with a discovery in the picture.',
  'Let a strong edge of the work define the shape of the title. Leave the space on one side open. Let the work fill it next.',
  'Run fragments of the works across the width. Align one feature. Keep the title on that same line in place of one fragment.',
  'Put the smallest detail at the largest size the source allows. Fit the title to a clear space inside it. Keep the full work in reach.',
  'Hang a complete work from a letter of the title. Fit them to a single field of color from the piece. Protect the original edges.'
];

// Services without supplied pictures.
const services = [
  'Span the bottom edge with the work. Fit one useful sentence against its outline.',
  'Show what goes in at the top and what comes back at the bottom. Put the exact change between. Share one vertical axis.',
  'Set the service in type across the width. Let the smallest recognizable part of the work interrupt a line. Use that part again.',
  'Fill the opening with the point of contact. Put the name and the most useful fact on opposing edges.',
  'Put a real decision at the center. Show how two inputs change one result in place. Name the service above it.',
  'Bring the work in from the left. Stop it at one key word on the right. Align the name with that stop.',
  'Show the result at its true proportions down the middle. Place words in the space on either side.',
  'Make the cost legible at a distance. Start with words and figures alone. Carry one word into a close view below.',
  'Bring a tool in from the top. Show its effect at the foot of the screen. Put a short explanation in its path.',
  'Find two parts that belong together. Fit the offer in the gap between them. Bring them together on the way down.'
];
const themes = ['tension', 'echoes', 'heat', 'the edge of water', 'metal', 'a seam', 'rhythm', 'traces of wear', 'weight', 'a change of scale', 'transparency', 'a reflection'];

// A shared supply can run out.
const allocations = [
  'Give each supply a column. Align demands in priority order. Put the remaining amount beside each claim. Make the first shortfall easy to locate.',
  'Open on a shortage. Bring the claims competing for that supply together under its balance. Keep their place in the full order visible.',
  'Start with parallel queues sharing one priority scale. Show the common balance above them. Connect each change to the claims it displaces.',
  'Turn the priority list into a running balance. After each entry show what it consumes and what remains. Keep the last possible fit in view.',
  'Make a narrow strip for each supply across the workspace. Show what takes up its capacity. Select a share to work with the related entries below.',
  'Give each destination a column. Line them up with demand on the left. At each intersection show whether the item fits and why.',
  'Give the selected item room to try another position. Compare the current and proposed balances in place. Name everyone affected.',
  'Open an item in place. Show who needs the same supply in what order. Keep the initial and remaining amounts together.',
  'Put the queue across the top. Below it, align the running balance of each supply with the items that consume it. Pair names and quantities on phones.',
  'Separate the work ready to go from the items held back. Keep the original priorities. Put the smallest change that helps beside each obstacle.'
];

// Match the layout to the comparison.
const readings = [
  'Give each interval a line. Share a zero point. Explain the largest departure on its own line. Keep color for the exception.',
  'Put the total beside the item that changes it most. Remove that item. Show both periods updating together on a dark field.',
  'Start with when the result shifted. Let a narrow column of dates control the full breakdown. Mark that date in warm amber and in words.',
  'Join the two periods with a line for each group. Use solid and open dots in a single dark ink. Name the biggest change.',
  'Give the largest contributor space inside the whole. Show its share. Use one solid color and a pattern.',
  'Use one plot per group. Align their scales. Mark the same instant across them in deep orange. Explain what happens then.',
  'Draw changes either side of zero. Use plum for bars and signs for direction. Only add counts with no overlap.',
  'Put both versions of a record under one name. Let them unfold in place. Use graphite on white. Explain the difference there.',
  'Go from total to record on one continuous count scale. Fit each subset in its parent. Label percentages separately. Use a single hue.',
  'Order rows by effect. Explain how much of the change one row accounts for. Give it a deep green ground and let the proof open there.'
];

// Settings may apply at several levels.
const rules = [
  'Start with one real consequence. Place the control that explains it beside it. Show which other cases would change.',
  'Use a single reading line from the broad rule through its exceptions to one concrete outcome. Keep that order on a phone.',
  'Set the common choice once. Let each exception in a compact list take a person straight to its control.',
  'Start inside the scope the person wants to change. Align its choices with the wider rules so the differences can be seen at a glance.',
  'Build the overview from actual affected items. Let a person trace one result to the rule behind it and return to the same item.',
  'Keep a real example in one stable position while the visitor edits its rules. Make the effect of each change visible from the control.',
  'Let related choices share a reading edge. At the point they diverge, name the affected scope and show a consequence close by.',
  'Organize the surface by the recipient of each change. Keep the global choice in reach while inspecting a narrower one.',
  'Lay out the most easily confused pair of rules together. Use a single case they treat differently to clarify the distinction.',
  'Use the exceptions as a way to move around a longer form. Keep each exception next to its current effect and route back to the default.'
];

// A single approval need not have revisions.
const revisions = [
  'Make a working list of the requested changes. In every row put the note beside readable earlier and current details at equal scale. Open the full work in place.',
  'Enlarge one disputed detail until it fills the workspace. Let the whole work beside it serve as a navigator. Keep that point fixed when exchanging versions.',
  'Align two versions under one movable boundary. Start at the change that needs attention. Let the reviewer see either side on its own without dragging.',
  'Place full versions on opposite sides of a shared margin. Use that space for the active note and point to both locations. Link the zoom and pan.',
  'Give the current work the full width with its controls along one edge. Hold a key to see the previous state in place. Offer a persistent switch too.',
  'Lead with the entire sequence of revisions. A shared point of inspection should reveal its history across every version. Make the current decision unambiguous.',
  'Let the shape of the work decide which edge can hold feedback. Turn a tall pair into a stack for wide work. Preserve the same point and scale.',
  'Give the whole pair a compact band across the top. Extend the changed area into a shared close-up below it. Let each region update the other.',
  'Lay the active work out like a proof with notes in the nearest free margins. Keep the notes off the artwork. Reveal the matching old detail where each note sits.',
  'Use two synchronized reading scales. Label the current version and frame the selected region. Let the comparison grow from that location without hiding the selection.'
];

// Invent only what the brief leaves open.
const sources = {
  portfolio: [
    "Overprint two light inks. Only the overlap reveals the important detail. Separate the inks on the next sheet.",
    "Plot the path of a tool used on this job. Make the actual trace the only graphic. Sample the tool's color.",
    "Start with a patch of worn material at arm's length. Enlarge one nick into the edge that gives the letters room.",
    "Cut one familiar silhouette out of the sheet. Use the color showing through from behind to point to a second reading.",
    "Use the inside of a familiar object. Unroll the parts in the order someone uses them. Give one piece a warm shadow.",
    "Draw the effect of this subject on its surroundings. Leave the cause outside the frame until the next view.",
    "Let the length of a real action set the width of each field of color. Interrupt it at the moment of change.",
    "Imagine one pigment soaking through paper. A shape on the front becomes an unexpected second image on the back.",
    "Use only type and a pale ground. Make the spacing of one short phrase follow the action. Keep the rest still.",
    "Light one small, specific object from the side. Give the shadow most of the sheet. Aim it at a useful word.",
    "Make the gaps between close details form a second subject from across the room. Keep one clean edge at both scales.",
    "Use a printer's single block in one ink. Rotate it between impressions so the sequence visibly changes direction."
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
    'A subtitler fitting a sentence into the last frames of a black and white film. Hold the cue beside its frame.',
    'A passenger tracking a delayed connection. Borrow the rhythm and strong yellow field of a departure board.',
    'A fabric buyer matching a cobalt swatch to a second dye lot. Let a change in the weave reveal the result.',
    'A guide retrieving a contour map before losing signal. Carry the red route from the map into the evidence.',
    'A teacher returning a corrected score. Let the graphite lines and one mark in green ink carry the change.',
    'A family finding adjacent matinee seats. Use the actual row in a dark auditorium as the point of reference.',
    'A rider looking for enough battery range. Map the exact trip in the green of a painted cycle lane.',
    'A designer inspecting a variable typeface. Give a single changing word the scale of a street poster.',
    'A team recovering a drawing. Use the difference between faded blueprint and new linework to identify the edit.',
    'A photographer finding one negative on a contact sheet. Use the edge of the negative as the selection.',
    'An engineer lining up two takes. Let one missing beat and a red recording light define the composition.',
    'A broadcaster cueing a replay. Set the opening at the exact moment the ball crosses the white line on the court.',
    'A technician loading a wind forecast. Set the evidence against the range of grays of a coastal sky.',
    'A curator finding a faded inscription. Register the surviving letters with the modern transcription.',
    'A dispatcher rerouting a collection. Follow a distinctive green crate from its new bay to the record.',
    'A library reader reserving the last copy. Build the first view from the title on a red cloth spine.',
    'A studio rendering another angle. Use the same polished steel object to make the difference self-evident.',
    'A baker scaling a recipe for a full house. Let the actual rows of loaves change with the order.'
  ]
};

function invention(kind, seed, variant) {
  const choices = sources[kind];
  if (!choices) return;
  const source = ranked(choices, 'source\n' + seed, s => s)[variant % choices.length];
  if (kind === 'portfolio') return 'Only for a requested graphic study. Label the proposal. Keep it legible in use. ' + source;
  return kind === 'product'
    ? 'For a fictional design only, commit to this silhouette and setting. Show use without the obvious prop. ' + source
    : 'If free to invent a demo, show this at cover size. Label the example. Explain it below. ' + source;
}

const material = {
  photo: 'Show the lead photo once in the opening. Check the phone crop, contrast and credit. Let one detail return later at a new scale.',
  film: 'Choose a deliberate poster and end frame. Make the story readable paused, on reduced motion and when playback fails.',
  work: 'Keep native proportions and attribution. Do not replace missing work with an invented commission.',
  model: 'Use the real silhouette and plausible scale. Ground the object with contact, reflection and a convincing still fallback.',
  ui: 'Use the real interface vocabulary. Preserve the selected item, its content and the state of adjacent controls as the view changes.',
  data: 'Put the finding inside the comparison. Match scales for like values. Follow brand colors first. Check bounds and totals.',
  type: 'Build around an actual letterform. Compose narrow lines separately. For variable fonts, verify axis tags and extremes in the file.'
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
  return kind === 'site' && ['work', 'photo'].includes(media) &&
    / (exhibitions?|exhibit|art gallery|art collection|ausstellung|kunstsammlung|galerie) /.test(facts) &&
    / (inspect|compare|zoom|details?|study|close up|vergleichen|betrachten) /.test(facts) &&
    !/ (sell|buy|shop|agency|service|conference|tickets?|fees?|plans|prices?|packages|preise|kaufen) /.test(facts) &&
    facts.match(/ (prints?|photos?|photographs?|pictures?|paintings?|drawings?|illustrations?|artworks?|works|woodcuts?|fotos|drucke|bilder|gemälde|werke) /)?.[1];
}

// Check ambiguous single cues in context.
function relevant(row, rows, facts) {
  if (row.hits.length !== 1) return true;
  const has = id => rows.some(r => r.id === id);
  switch (row.hits[0]) {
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

// Type varies independently. Keep the compact face for display.
const typeTrials = [
  ['Figtree', 'figtree', 'Try 560 for headings and 480 for the menu. Keep the round letters open.'],
  ['Instrument Sans', 'instrument-sans', 'Try 520 for headings and 470 for links. Check the gaps around capitals.'],
  ['Public Sans', 'public-sans', 'Try 630 for headings and 500 for the menu. Keep short labels at normal spacing.'],
  ['Familjen Grotesk', 'familjen-grotesk', 'Try 500 for compact headlines. Check the spacing at menu size separately.']
];
function typeTrial(kind, media, project, variant) {
  const dense = kind === 'dashboard' || media === 'data' || media === 'ui';
  const pool = dense ? typeTrials.slice(0, 3) : typeTrials;
  const [family, folder, note] = ranked(pool, 'type\n' + project, a => a[1])[variant % pool.length];
  return { family, folder: 'assets/fonts/' + folder, note };
}

// Rank matches before fallbacks. Break ties by seed.
export function direct(kind, brief, { media, invent = false, type = false, pool, variant = 0, seed: frameSeed = 0 } = {}) {
  if (!Object.hasOwn(directions, kind)) throw new Error('Choose product, software, portfolio, place, site or dashboard.');
  if (media !== undefined && !Object.hasOwn(material, media)) throw new Error('Use photo, film, work, model, ui, data or type for --media.');
  if (typeof type !== 'boolean') throw new Error('Use --type only for an open type choice.');
  if (typeof invent !== 'boolean' || (invent && (media || !Object.hasOwn(sources, kind))))
    throw new Error('Use --invent with product, software or portfolio without --media.');
  if (pool !== undefined && (!Number.isInteger(pool) || pool < 2 || pool > 100 || kind === 'dashboard'))
    throw Error('Use --pool for 2–100 equally suitable leads outside dashboards.');
  if (!Number.isSafeInteger(variant) || variant < 0) throw new Error('--variant takes a non-negative integer.');
  if (!Number.isInteger(frameSeed) || frameSeed < 0 || frameSeed > 0xffffffff) throw new Error('--seed takes an unsigned 32-bit integer.');
  if (typeof brief !== 'string' || brief.length > 2000 || !normalize(brief)) throw new Error('Give a brief summary of the actual job (up to 2000 characters).');
  const facts = ' ' + normalize(brief) + ' ';
  // A notification feed may have no settings.
  const inherits = kind === 'dashboard' && / (defaults?|overrides?|overridden|inherited|inheritance|standardwerte?) /.test(facts);
  const scoped = inherits || (kind === 'dashboard' && / (exceptions?|per project|per channel|ausnahmen?) /.test(facts));
  // Exclude enquiry drafts from works in progress.
  const subject = kind === 'portfolio' ?
    facts.replace(/ draft (?=(?:an? )?(?:(?:project|short|brief|commission) )?(?:enquiry|inquiry|message|email) )/g, ' ') : facts;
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
  const options = measure ? [{
    id: kind === 'product' ? 'objection' : 'friction', hits: [measure],
    idea: 'Start with the measurements that affect cost. Show a live price only with known rates. Otherwise show a quote request.',
    test: 'Change one unit across a price boundary if known. Check picture, terms, total and enquiry.'
  }] : focus ? [{ ...directions[kind].find(r => r.id === focus), hits: [event || exhibit] }] :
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
  const project = seed + '\n' + frameSeed;
  const visualRevision = choice.id === 'review' && ['work', 'photo', 'ui'].includes(media) &&
    / (revisions?|revised|versions|before and after|versionen|überarbeitung|entwürfe) /.test(facts);
  const scopedRules = choice.id === 'preferences' && scoped;
  const service = !media && (choice.id === 'repair' || choice.id === 'service' ||
    (choice.id === 'process-led' && choice.hits.some(h => /^repairs?$/.test(h))));
  const modes = measure ? measures : event ? sessions : exhibit ? exhibits : service ? services :
    choice.id === 'allocation' ? allocations : scopedRules ? rules : visualRevision ? revisions :
    choice.id === 'investigate' && media === 'data' ? readings :
    media === 'photo' && !['dashboard', 'software'].includes(kind) ? photos : studies[kind];
  // Keep these slots stable when their instructions change.
  const slots = [measures, sessions, exhibits, studies.place, studies.site, studies.product,
    studies.portfolio, photos, readings, services].includes(modes);
  const frames = ranked(modes, 'view\n' + project, s => slots ? modes.indexOf(s) : s.scene || s);
  const prompt = invent && !choice.studies && invention(kind, project, variant);
  const frame = frames[variant % frames.length];
  // Supplied material takes priority.
  const examples = !media && choice.studies;
  const example = examples && ranked(examples, 'scale\n' + project, s => s.key)[variant % examples.length];
  const sample = service && / (fictional|illustrative|fictitious|invented|made up|fiktive[rsn]?) /.test(facts)
    ? ' For a requested sample with an open subject, try ' + ranked(themes, 'detail\n' + project, s => s)[variant % themes.length] + '.' : '';
  const study = typeof frame === 'string' ? frame + sample :
    (media === 'data' || media === 'ui') ? frame.scene : frame.scene + ' ' + frame.surface;
  return {
    ...(pool && { lead: (hash('lead\n' + project) % pool + variant % pool) % pool + 1 }),
    kind, id: choice.id, cues: choice.hits.slice(0, 3), idea: example?.idea || choice.idea,
    ...(other && { link: { id: other.id, text: other.join } }),
    study: example?.study || study, ...(prompt && { prompt }),
    ...(media && { material: exhibit ? 'Use actual crops. Keep credits and proportions. Show each whole work within reach of its detail.' :
      media === 'film' && frame.clip ? frame.clip : material[media] }),
    ...(type && media !== 'type' && { type: typeTrial(kind, media, project, variant) }),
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
      allowPositionals: true, options: { media: { type: 'string' }, invent: { type: 'boolean' }, type: { type: 'boolean' }, pool: { type: 'string' }, variant: { type: 'string' }, seed: { type: 'string' }, json: { type: 'boolean' } }
    });
    if (positionals.length !== 2) throw new Error('Usage: direct.mjs <kind> "<short factual summary>" [--media type | --invent] [--variant 1]');
    if (values.pool !== undefined && !/^\d+$/.test(values.pool)) throw Error('Pass a count to --pool.');
    if (values.variant !== undefined && !/^\d+$/.test(values.variant)) throw new Error('--variant takes a non-negative integer.');
    if (values.seed !== undefined && !/^\d+$/.test(values.seed)) throw new Error('--seed takes an unsigned 32-bit integer.');
    // Vary framing by project without recording its path.
    const seed = values.seed === undefined ? hash(process.cwd()) : Number(values.seed);
    const result = direct(...positionals, { media: values.media, invent: values.invent, type: values.type, pool: values.pool === undefined ? undefined : +values.pool, variant: Number(values.variant || 0), seed });
    console.log(values.json ? JSON.stringify(result) : printDirection(result));
  } catch (error) {
    console.error('direct: ' + (error.code?.startsWith('ERR_PARSE_ARGS') ? 'Check the options with --help.' : error.message));
    process.exitCode = 2;
  }
}
