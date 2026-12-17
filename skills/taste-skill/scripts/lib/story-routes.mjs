// Editor's questions, never suggested page copy. A route is a set of
// decisions in order. Change any unsupported step to a real one.
import './help.mjs';

// The task matcher already knows the visitor's intent. Changing visual styles
// should not turn an exhibition into a venue or an application into its ad.
const paths = {
  product: {
    use: 'consequence cut fit opening environment objection outline',
    finish: 'finish wear pair collection',
    print: 'publication output'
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

// Independent editors can use the lines directly. Each key before a line
// selects a spatial arrangement for that evidence, not a component theme.
const arcs = {
  use: [
    'open|Object|Identify the product and its use in one view. Keep the price and its terms together.',
    'wide|Use|Show what touches the object and where. Keep a familiar reference for scale.',
    'edge|Movement|Follow the part that makes the change. Put the result beside its resting position.',
    'detail|Construction|Show the smallest joint that explains how it works.',
    'work|Fit|Try a real size or use condition. Show what fits and where it stops.',
    'spread|Context|Return to the complete object and show what surrounds it in use.',
    'rows|Contents|Separate what comes with it from what the buyer supplies.',
    'finish|Order|Carry the chosen size, terms and availability into the actual next step.'
  ],
  finish: [
    'open|Range|Name the range and lead with one complete item.',
    'shelf|Selection|Show the actual choices at the same scale. Name the useful difference.',
    'detail|Material|Take the chosen surface close enough to judge its texture.',
    'pair|Comparison|Keep one choice still. Replace only the other. Label the relevant property.',
    'wide|Setting|Show the selection in use with a familiar size nearby.',
    'aside|Limits|Explain a real exception, unavailable option or care condition.',
    'work|Configuration|Make a valid combination. Update the picture, terms and price together.',
    'finish|Review|Show exactly which item will be requested and what happens next.'
  ],
  print: [
    'open|Edition|Show the actual cover, object or output and name its maker.',
    'spread|Inside|Reveal one complete inside view. Preserve real margins and reading order.',
    'detail|Surface|Inspect one detail that distinguishes the material or reproduction.',
    'rows|Sequence|Let the visitor find a specific part by its name.',
    'wide|Use|Show a complete example at the size people use it.',
    'aside|Source|Connect one production choice to its visible result.',
    'pair|Format|Compare the supplied sizes or versions using a common reference.',
    'finish|Access|Keep edition, terms and format attached to the request or download.'
  ],
  edit: [
    'open|Result|Show a finished example. Say what the tool changes.',
    'pair|Problem|Match the source and result at one point where the error is visible.',
    'work|First edit|Give the reader a labeled sample to change. Keep reset within reach.',
    'detail|Precision|Inspect the smallest change. Keep the old value and unit in sight.',
    'rows|Coverage|Show which other parts change and which stay intact.',
    'aside|Edge case|Try one invalid input. Keep the draft and show the smallest correction.',
    'wide|Real input|Return to a whole working surface with the reader’s own material if supported.',
    'finish|Output|Let them verify, use and revise the actual output.'
  ],
  relay: [
    'open|Handoff|Name the two sides. Show what reaches the receiving side.',
    'detail|Source|Open one real input. Identify the field that travels.',
    'rows|Requirements|Identify the supported inputs, access and conditions for this action.',
    'work|Trial|Make one safe change in a clearly marked example.',
    'pair|Transfer|Place the sent and received records at the same eye level.',
    'aside|Failure|Show one blocked step. Keep the valid work intact on retry.',
    'spread|Destination|Show how the recipient can use the transferred item.',
    'finish|Next step|Make progress, pending work and the next required action explicit.'
  ],
  decide: [
    'open|Decision|Show what someone can decide. Keep the numbers behind that choice visible.',
    'aside|Scope|Name the selection and time period behind the answer.',
    'work|Try it|Change a real filter or choice. Recompute the answer.',
    'rows|Evidence|Expose the records behind this selection with their units.',
    'detail|Exception|Inspect one record that could change the decision.',
    'pair|Alternative|Compare a second valid selection at the same scale.',
    'wide|Consequence|Return to the result in use, including any unresolved limits.',
    'finish|Continue|Carry the chosen scope into the supported next step.'
  ],
  projects: [
    'open|Practice|Show the strongest work. Say who made it and what they did.',
    'wide|First project|Let one finished result fill the view at its intended scale.',
    'aside|Assignment|Place the actual request beside the part it shaped. Credit collaborators.',
    'detail|Decision|Zoom in on a detail the maker chose. Show why it matters.',
    'spread|Second project|Change distance and format. Keep each contribution clear.',
    'shelf|Range|Make the remaining work browsable by sight and by name.',
    'rows|Availability|Show what can be commissioned and what the maker needs to begin.',
    'finish|Contact|Include the selected work and intended use in the draft. Keep it editable.'
  ],
  editRoom: [
    'open|Selection|Start with a selection that shows what these works have in common.',
    'shelf|Sequence|Present one complete run in reading order. Give every item a name.',
    'pair|Choice|Keep one work in place. Swap the one beside it. Name one difference people can see.',
    'detail|Crop|Locate a crop on its original. Keep an uncropped view available.',
    'wide|New context|Show a second sequence with a different scale or rhythm.',
    'rows|Index|Provide direct access by title, including maker and source.',
    'aside|Role|Identify the maker’s decisions and the scope of any sample or proposal.',
    'work|Shortlist|Let the visitor inspect and revise selected work where relevant.',
    'finish|Enquiry|Preserve titles and credit details on the way to contact.'
  ],
  time: [
    'open|Work|Name the maker and the piece. Show a complete still or a specific passage.',
    'work|Playback|Start on request. Provide captions or a text equivalent.',
    'detail|Moment|Hold one instant in place and explain a decision at that time.',
    'rows|Structure|Show the order of the passages with a way to jump to one.',
    'pair|Revision|Compare two available treatments or moments at a shared reference.',
    'wide|Second work|Change pace. Let the next work play on its own terms.',
    'aside|Contribution|Separate the maker’s role from the rest of the production.',
    'finish|Commission|Carry the piece and selected time into a contact draft if useful.'
  ],
  visit: [
    'open|Place|Name the place, its location and the reason to go.',
    'wide|Arrival|Show the actual approach or describe the first landmark.',
    'edge|Activity|Move from the threshold to one thing a visitor can do.',
    'shelf|Choice|Let the visitor compare the real options by name or picture.',
    'aside|Access|Resolve one practical constraint beside the place it affects.',
    'rows|Timing|Put opening times, dates and cost conditions together.',
    'spread|Getting there|Give an ordinary route with the destination visible at the end.',
    'finish|Visit|Keep the selected time, location and next step together.'
  ],
  stay: [
    'open|Stay|Name the place. Show a room people can request and what the price covers.',
    'spread|Room|Show the whole room. Say how many people it sleeps.',
    'shelf|Choice|Browse actual rooms. Name what differs between them.',
    'rows|Rates|Connect each price to occupancy, nights and any conditions.',
    'wide|Surroundings|Step outside to one supplied view or a real local activity.',
    'aside|Arrival|Explain access and the time condition that matters on arrival.',
    'work|Request|Check a visit against the supplied constraints. Explain any blocked choice.',
    'finish|Enquiry|Repeat room, dates, party and price basis. State what needs confirmation.'
  ],
  event: [
    'open|Occasion|Name the event, date, place and price or entry condition.',
    'wide|Experience|Show one concrete moment the visitor is coming for.',
    'rows|Programme|Make the real order and duration readable at a glance.',
    'detail|Highlight|Focus on one work, speaker or activity. Give the relevant credit.',
    'pair|Participation|Set what visitors do alongside what is provided.',
    'aside|Access|Explain the actual arrival or joining instructions.',
    'work|Selection|Show the chosen date and remaining conditions together.',
    'finish|Attend|Carry time, place, quantity and terms into the next supported step.'
  ],
  service: [
    'open|Offer|Name the service, who it helps and the next step.',
    'pair|Example|Connect a specific starting point to the result someone can expect.',
    'wide|Delivery|Show one complete deliverable or an actual service in use.',
    'aside|Limits|Name the case that needs a different approach.',
    'rows|Scope|Separate what is included from what the client supplies.',
    'detail|Method|Open one consequential decision and explain who makes it.',
    'work|Brief|Help the visitor gather the few details needed for a useful reply.',
    'finish|Contact|Keep scope, terms and any pending confirmation in the draft.'
  ],
  exhibition: [
    'open|Exhibition|Identify the maker and subject. Show the visual relationship visitors can explore.',
    'detail|Observation|Locate one near detail and the distant feature it changes.',
    'spread|Context|Pull back to the entire work. Keep its title and credit accessible.',
    'pair|Counterpoint|Use a second work to show a different solution to the same problem.',
    'wide|New reading|Change the direction of attention in another complete work.',
    'shelf|Collection|Let visitors find every item by sight or name. Keep a direct route back.',
    'work|Comparison|Inspect the chosen pair independently without losing either selection.',
    'rows|Connections|Link related works through a specific visible fact in each.',
    'finish|Return|Let the visitor revisit a selection with its names and source links intact.'
  ],
  learn: [
    'open|Outcome|Name the skill and show what a learner can make or do.',
    'wide|Example|Show one completed exercise before asking for input.',
    'edge|First move|Isolate the first action and the result it produces.',
    'work|Practice|Let the learner try, check the change and start again.',
    'detail|Correction|Keep one tricky part in view. Show how to spot and fix a mistake.',
    'pair|Variation|Use the same skill in a different context. Name what changes.',
    'rows|Path|Lay out real next sessions, requirements or supported exercises.',
    'finish|Continue|Let the learner take the exercise or selected session forward.'
  ],
  listen: [
    'open|Piece|Name what plays. Start silent.',
    'work|Listen|Offer playback on request. Keep pause and position in reach.',
    'detail|Cue|Isolate one note, sound or spoken line at its real time.',
    'rows|Order|Show where it belongs. Let a listener choose another moment.',
    'pair|Contrast|Compare two passages or edits at matched volume.',
    'wide|Context|Return to the whole piece at the chosen point.',
    'aside|Access|Keep credits and a text alternative with the work.',
    'finish|Replay|Keep the selection on replay, return or export.'
  ],
  make: [
    'open|Result|Show the finished work in use.',
    'detail|Trace|Find one mark that reveals how it was made.',
    'wide|Material|Show the starting material at a familiar scale.',
    'edge|Tool|Follow the tool to the point of contact.',
    'pair|Choice|Compare two outcomes of one decision.',
    'aside|Check|Show how the maker judges the result.',
    'spread|Range|Change scale or show another use of the technique.',
    'finish|Next|Carry the chosen work to its actual destination.'
  ],
  explore: [
    'open|Purpose|Name the subject and show the result.',
    'wide|Proof|Show one complete example.',
    'detail|Clue|Enlarge the part that explains it.',
    'work|Try|Let the visitor test the claim or inspect the source.',
    'pair|Difference|Change one condition. Show the difference.',
    'aside|Limit|Show where the example stops applying.',
    'rows|Choice|Set the remaining options or requirements side by side.',
    'finish|Next|Keep the evidence near the next action.'
  ],
  read: [
    'open|Subject|Name the issue and the observation the reader should understand.',
    'aside|Source|Set the first claim beside the material behind it.',
    'wide|Evidence|Show a complete example in its original context.',
    'detail|Reading|Enlarge the small piece of evidence that affects interpretation.',
    'pair|Difference|Compare like with like. Keep scales, periods and units visible.',
    'rows|Exceptions|Expose what is missing, unresolved or outside the scope.',
    'spread|Implication|Show how the finding changes a real decision without assuming a cause.',
    'finish|Follow up|Connect the conclusion to the source or a relevant action.'
  ]
};

// These are states in the same tool. Keep them on the same surface.
const changes = {
  triage: ['Pending queue and active case','Inspect the reason and current owner','Assign with only the owner field changing','Verify queue membership and recover a failed assignment'],
  investigate: ['Finding with its time range and units','Open the contributing rows','Narrow scope and recalculate counts and rates','Restore the original filters and row position'],
  resource: ['Current time and resource availability','Inspect a conflict at the affected time','Preview another slot with owner, date and capacity','Commit only when valid and show the new opening'],
  allocation: ['Available and assigned quantities','Choose a source and destination','Preview both balances and block excess','Reconcile totals after commit and undo'],
  reconcile: ['Two sources at the same scope','Inspect one mismatch in context','Preview only the chosen correction','Recount unresolved records and retain both originals'],
  map: ['Selected place in a field and list','Inspect the neighboring record without moving the field','Change the active area and show affected records','Return with the previous selection and extent restored'],
  live: ['Current signal, unit and last update','Hold a reading for inspection','Distinguish paused, stale and missing values','Resume without moving the selected record unexpectedly'],
  board: ['Stage counts and the item waiting','Name the condition blocking the next move','Choose a valid destination by button','Find the moved item and update both stage counts'],
  review: ['Named version and its status','Inspect the relevant detail and comments','Record the decision for that version only','Confirm the visible outcome and preserve the draft on error'],
  relationships: ['Selected object with its nearest connections','Follow one relationship in the field or list','Check affected neighbors after a change','Return to the first selection and zoom'],
  preferences: ['Effective choice and source','Inspect its inherited value','Preview a local exception with explicit scope','Verify the saved value or restore inheritance'],
  scope: ['Active scope and effective value','Name what a change would affect','Preview the exception in one narrower scope','Switch back and verify the original scope'],
  repeat: ['Current item and progress','Apply one valid local action','Advance to the next eligible item and preserve focus','Recover the previous item or retry a failed update once'],
  detail: ['Current selection in context','Open its most useful evidence','Preview one change on the selected item','Close with focus, position and filters restored']
};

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
  return arcs[key].map(line=>{
    const [part,label,proof]=line.split('|');
    return {part,label,proof};
  });
}
