// Editing prompts only. Replace unsupported steps.
import './help.mjs';

// The visit determines the arc across styles.
const paths = {
  product: {
    use: 'consequence cut fit opening environment objection outline output',
    finish: 'finish wear pair collection',
    print: 'publication'
  },
  software: {
    edit: 'time-cost before-after canvas history trigger first-result',
    relay: 'handoff command',
    decide: 'search decision alternative focus'
  },
  portfolio: {
    projects: 'commission built process wayfinding argument credit',
    editRoom: 'sequence distance contact-sheet archive specimen evidence',
    time: 'listening reel'
  },
  place: {
    visit: 'threshold menu route time venue local human-scale',
    stay: 'stay',
    event: 'calendar invitation',
    service: 'repair membership',
    exhibition: 'scale'
  },
  site: {
    service: 'service choice',
    explore: 'friction',
    event: 'live-date',
    learn: 'learning',
    listen: 'audio',
    make: 'process-led',
    read: 'research reading point-of-view cause',
    exhibition: 'scale collection-index'
  }
};

// Each line gives the space, the subject and the decision.
const arcs = {
  use: [
    'open|Object|Name product, price and terms. Show it in use.',
    'wide|Use|Show where hand and object meet.',
    'edge|Movement|Follow one action through.',
    'detail|Construction|Show the working part.',
    'work|Fit|Try an option in use.',
    'spread|Context|Pull back to the surroundings.',
    'rows|Contents|List inclusions and extras.',
    'finish|Order|Keep size, terms and stock at checkout.'
  ],
  finish: [
    'open|Range|Show one item in full.',
    'shelf|Selection|Compare options at equal size.',
    'detail|Material|Show surface texture up close.',
    'pair|Comparison|Fix one sample. Swap its neighbor.',
    'wide|Setting|Use a familiar object for scale.',
    'aside|Limits|Show a limit or care need.',
    'work|Configuration|Change picture, terms and price together.',
    'finish|Review|Confirm selection and next step.'
  ],
  print: [
    'open|Edition|Name the maker. Show the cover or output.',
    'spread|Inside|Keep the full spread and reading order.',
    'detail|Surface|Show the print surface.',
    'rows|Sequence|Find a part by name.',
    'wide|Use|Show actual size in use.',
    'aside|Source|Show how a mark was made.',
    'pair|Format|Use one object for scale.',
    'finish|Access|Keep edition, format and terms.'
  ],
  edit: [
    'open|Result|Name and show the change.',
    'pair|Problem|Align the error and the fix.',
    'work|First edit|Edit a sample. Allow reset.',
    'detail|Precision|Compare old and new in one unit.',
    'rows|Coverage|Show affected and unchanged records.',
    'aside|Edge case|Recover without losing edits.',
    'wide|Real input|Show the full workspace.',
    'finish|Output|Check, use and revise the output.'
  ],
  relay: [
    'open|Handoff|Name both ends. Show what arrives.',
    'detail|Source|Follow one field from the input.',
    'rows|Requirements|Check inputs and access.',
    'work|Trial|Edit a labelled sample.',
    'pair|Transfer|Align sent and received records.',
    'aside|Failure|Retry without losing edits.',
    'spread|Destination|Use the field in context.',
    'finish|Next step|Show who acts next.'
  ],
  decide: [
    'open|Decision|Show the numbers behind one decision.',
    'aside|Scope|Name the group and period.',
    'work|Try it|Change a filter. Recompute.',
    'rows|Evidence|Link to records with units.',
    'detail|Exception|Find an exception.',
    'pair|Alternative|Compare at the same scale.',
    'wide|Consequence|Use the result. Note limits.',
    'finish|Continue|Preserve the chosen scope.'
  ],
  projects: [
    'open|Practice|Show finished work. Name your role.',
    'wide|First project|Fill the view. Show the work in use.',
    'spread|Assignment|Locate one constraint. Credit the team.',
    'detail|Decision|Show one change at scale. Never invent results.',
    'spread|Second project|Change scale. Credit each role.',
    'shelf|Range|Link each detail by project name.',
    'aside|Availability|Link services to finished work. No invented openings.',
    'finish|Contact|Keep the project with the enquiry.'
  ],
  editRoom: [
    'open|Selection|Connect the works.',
    'shelf|Sequence|Keep the order.',
    'pair|Choice|Hold one work. Swap its neighbor.',
    'detail|Crop|Locate the crop on the original.',
    'wide|New context|Change scale.',
    'rows|Index|Link by title. Credit the source.',
    'aside|Role|Name the role. Label proposals.',
    'work|Shortlist|Edit a shortlist if useful.',
    'finish|Enquiry|Include titles and credits.'
  ],
  time: [
    'open|Work|Name maker and piece. Lead with a passage.',
    'work|Playback|Play on request. Include a text alternative. For music try score.mjs clip.mp3 --title Name.',
    'detail|Moment|Freeze a decisive moment.',
    'rows|Structure|Jump to a passage by name.',
    'pair|Revision|Compare at a matching instant.',
    'wide|Second work|Change pace with another work.',
    'spread|Contribution|Connect credits to the result.',
    'finish|Commission|Keep work and time with contact.'
  ],
  visit: [
    'open|Place|Show where and why to visit.',
    'wide|Landmark|Show the first landmark.',
    'edge|Activity|Step inside.',
    'shelf|Choice|Compare real choices.',
    'aside|Access|Show access at the relevant point.',
    'rows|Timing|Group dates, hours and costs.',
    'spread|Getting there|Trace a route to the door.',
    'finish|Visit|Keep time and address.'
  ],
  stay: [
    'open|Stay|Show location, rate and inclusions.',
    'spread|Room|Show beds and capacity.',
    'shelf|Choice|Compare rooms on one feature.',
    'rows|Rates|Show nightly rate and total for these guests.',
    'wide|Surroundings|Follow the view outside.',
    'pair|Entrance|Show the door. Give directions and check-in times.',
    'work|Request|Check dates and guests. Explain unavailable dates.',
    'finish|Enquiry|Review room, dates, guests and total.'
  ],
  event: [
    'open|Occasion|Name event, date, place and entry.',
    'wide|Experience|Show why to come.',
    'rows|Programme|Show start and end times.',
    'detail|Highlight|Show and credit one act.',
    'pair|Participation|What does entry include?',
    'aside|Access|Explain how to get in.',
    'work|Selection|Confirm date and terms.',
    'finish|Attend|Keep time, place, count and terms.'
  ],
  service: [
    'open|Offer|Say who can book what.',
    'pair|Example|Align before and after.',
    'wide|Delivery|Put the work in context.',
    'aside|Limits|Name exclusions.',
    'rows|Scope|Say who supplies what.',
    'detail|Method|Name who decides.',
    'work|Brief|Ask enough to reply.',
    'finish|Contact|Draft scope, terms and questions.'
  ],
  exhibition: [
    'open|Exhibition|Name maker and subject. Show the connection.',
    'detail|Observation|Find a telling detail.',
    'spread|Context|Reveal the work and credit.',
    'pair|Counterpoint|Compare a second solution.',
    'wide|New reading|Follow one edge to another work.',
    'shelf|Collection|Find a work and return.',
    'work|Comparison|Compare a pair. Keep the selection.',
    'rows|Connections|Link by detail.',
    'finish|Return|Restore titles and sources.'
  ],
  learn: [
    'open|Outcome|Show the skill in use.',
    'wide|Example|Show a finished exercise.',
    'edge|First move|Isolate the first action and result.',
    'work|Practice|Try, check and reset.',
    'detail|Correction|Correct one mistake up close.',
    'pair|Variation|Apply the skill elsewhere.',
    'rows|Path|Link sessions and requirements.',
    'finish|Continue|Save the exercise or session.'
  ],
  listen: [
    'open|Piece|Name the piece. Start silent.',
    'work|Listen|Play on request. Keep position. Try score.mjs clip.mp3 --title Name. Include a text alternative.',
    'detail|Cue|Locate a sound by time.',
    'rows|Order|Jump to another moment.',
    'pair|Contrast|Match volume to compare passages.',
    'wide|Context|Resume the piece at that point.',
    'aside|Access|Keep credits and a text alternative.',
    'finish|Replay|Preserve selection on replay or return.'
  ],
  make: [
    'open|Result|Show the finished work in use.',
    'detail|Trace|Find the mark of the tool.',
    'wide|Material|Show the raw material at scale.',
    'edge|Tool|Follow the tool into contact.',
    'pair|Choice|Compare two outcomes.',
    'aside|Check|Show a quality check.',
    'spread|Range|Change scale or use.',
    'finish|Next|Show who uses it.'
  ],
  explore: [
    'open|Purpose|Name the subject. Show the result.',
    'wide|Proof|Show a complete example.',
    'detail|Clue|Enlarge the clue.',
    'work|Try|Test the claim or check the source.',
    'pair|Difference|Vary one condition.',
    'aside|Limit|Find the limit.',
    'rows|Choice|Compare options or requirements.',
    'finish|Next|Keep proof by the action.'
  ],
  read: [
    'open|Subject|State the observation.',
    'aside|Source|Pair a claim with its source.',
    'wide|Evidence|Give an example in context.',
    'detail|Reading|Enlarge the pivotal detail.',
    'pair|Difference|Match scales, periods and units.',
    'rows|Exceptions|Explain gaps and limits.',
    'spread|Implication|Apply the finding. Avoid guessing why.',
    'finish|Follow up|Link to the source or next action.'
  ]
};

// These are states in the same tool. Keep them on the same surface.
const changes = {
  triage: ['Queue and active case','Check reason and owner','Change only the owner','Check both queues. Recover on failure'],
  investigate: ['Finding, period and units','Open source rows','Filter and recalculate counts and rates','Restore filters and row position'],
  resource: ['Time and availability','Inspect a conflict','Preview owner, date and capacity for another slot','Validate, save and show the opening'],
  allocation: ['Available and assigned amounts','Choose source and destination','Preview both balances. Block excess','Check totals after save and undo'],
  reconcile: ['Two sources at one scope','Find a mismatch','Preview one correction','Keep both originals. Recount mismatches'],
  map: ['Place on map and list','Inspect a neighbor without panning','Show records in a new area','Restore selection and extent'],
  live: ['Signal, unit and last update','Hold a reading','Distinguish paused, stale and missing','Resume with the same record in view'],
  board: ['Stage counts and waiting item','Explain what blocks it','Offer valid moves by button','Locate the item. Update both counts'],
  review: ['Version and status','Inspect detail and comments','Decide for that version only','Show the outcome. Keep the draft on error'],
  relationships: ['Selection and neighbors','Follow a link in context or in a list','Check which neighbors changed','Restore selection and zoom'],
  preferences: ['Effective choice and source','Inspect inheritance','Preview a local exception','Verify the saved value or restore inheritance'],
  scope: ['Scope and value','Show who a change affects','Preview a narrower exception','Switch back and check the original value'],
  repeat: ['Current item and progress','Apply a valid action','Advance without losing focus','Return or retry a failed update once'],
  detail: ['Selection in context','Show the key evidence','Preview one edit','Restore focus, position and filters']
};

// Wall art has two sizes. Enlarging the paper should not zoom the room
// or trim the work. A poster for an exhibition alone is no sale signal.
export function wallPrints(kind,s){
  if(!['product','site'].includes(kind)||
    !/ (?:(?:screen ?|art |photo |woodblock |edition |framed |map )prints?|prints|posters?|reproductions?|reproduktion(?:en)?|(?:kunst|foto|nach)drucke?|drucke|holzschnitte?|plakate?) /.test(s)||
    !/ (?:frames?|framing|(?:un)?framed|borders?|wall|paper|papier|(?:bilder)?rahmen|gerahmt\w*|rand|wand|passepartout) /.test(s)||
    !/ (?:shop|store|sell\w*|sales?|sold out|buy|orders?|cart|basket|prices?|fee|preise?|ausverkauft|kaufen|bestell\w*|warenkorb|onlineshop) /.test(s)||
    / (?:books?|magazines?|albums?|printers?|printing service|apps?|software|classes|tickets?|downloads?|cartridges?|buch|bücher|drucker|kurse?) /.test(s))return;
  return [
    'Show the whole work.',
    ['123456','312456','451236'],'12 45',
    'open|Print|Name artist, print, price and availability.',
    'wide|Work|Credit the source. Identify copies.',
    'detail|Detail|Zoom at a chosen point.',
    'shelf|Selection|Compare works or formats in one light.',
    'pair|Scale|Resize paper on a fixed wall.',
    'work|Border|Fit within margins. Size paper and any frame separately.',
    'spread|Finish|Show frame edge or stock up close.',
    'finish|Order|Confirm work, options, delivery and total.'
  ];
}

export function route(kind,task) {
  if (kind==='dashboard') {
    if (!Object.hasOwn(changes,task)) throw Error('Choose a supported dashboard task.');
    return changes[task].map((proof,i)=>({
      label:['Selection','Evidence','Change','Return'][i],proof:proof+'.',part:i?'state':'open'
    }));
  }
  if (!Object.hasOwn(paths,kind)) throw Error('Choose a supported site kind.');
  const key=Object.keys(paths[kind]).find(name=>paths[kind][name].split(' ').includes(task));
  if (!key) throw Error('Choose a task for '+kind+'.');
  const steps=arcs[key].map(line=>{
    const [part,label,proof]=line.split('|');
    return {part,label,proof};
  });
  if(kind==='product'&&task==='output'){
    steps[1].proof='Show output at real scale. Use samples if supplied.';
    steps[2].proof='Follow one input through the controls. Show its effect.';
    steps[3].proof='Show the working part up close.';
    steps[4].proof='Check compatibility. Show accessories by port.';
    steps[5].proof='Connect it in context.';
  }
  return steps;
}
