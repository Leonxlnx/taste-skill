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
    'open|Object|Name the product. Show it in use with price and terms.',
    'wide|Use|Frame the point of contact at a familiar scale.',
    'edge|Movement|Follow one action from start to result.',
    'detail|Construction|Inspect what makes the result possible.',
    'work|Fit|Check an option in its intended use.',
    'spread|Context|Pull back to the surroundings.',
    'rows|Contents|Separate included items from extras.',
    'finish|Order|Carry size, terms and availability into the order.'
  ],
  finish: [
    'open|Range|Start with one complete item from the range.',
    'shelf|Selection|Compare options at equal size.',
    'detail|Material|Move close enough to judge texture.',
    'pair|Comparison|Hold one sample still. Swap its neighbour.',
    'wide|Setting|Put the choice beside an everyday object in use.',
    'aside|Limits|Explain an exception or care need.',
    'work|Configuration|Change picture, terms and price together.',
    'finish|Review|Confirm the item and what happens next.'
  ],
  print: [
    'open|Edition|Name the maker. Show the cover or output.',
    'spread|Inside|Open a full spread. Keep margins and reading order.',
    'detail|Surface|Move in on a telltale detail.',
    'rows|Sequence|Find a part by name.',
    'wide|Use|Show actual size in use.',
    'aside|Source|Trace one mark back to production.',
    'pair|Format|Compare formats against a common object.',
    'finish|Access|Keep edition, terms and format at hand.'
  ],
  edit: [
    'open|Result|Show a finished result. Name the change.',
    'pair|Problem|Align the error and the fix.',
    'work|First edit|Edit a labelled sample. Keep reset handy.',
    'detail|Precision|Magnify the change. Keep old value and unit.',
    'rows|Coverage|Show what else changed and what stayed.',
    'aside|Edge case|Correct one error. Preserve the draft.',
    'wide|Real input|Return to the whole workspace.',
    'finish|Output|Check, use and revise the output.'
  ],
  relay: [
    'open|Handoff|Name both ends. Show what arrives.',
    'detail|Source|Follow one field from the input.',
    'rows|Requirements|List accepted inputs and access terms.',
    'work|Trial|Change a labelled example safely.',
    'pair|Transfer|Line up the sent and received records.',
    'aside|Failure|Retry a blocked step. Keep valid work.',
    'spread|Destination|Use that field in the receiving app.',
    'finish|Next step|Say what remains and who acts next.'
  ],
  decide: [
    'open|Decision|Show the decision with its numbers.',
    'aside|Scope|Name the group and period.',
    'work|Try it|Change a filter. Recompute.',
    'rows|Evidence|Trace results to records and units.',
    'detail|Exception|Inspect a record that could tip the balance.',
    'pair|Alternative|Compare at the same scale.',
    'wide|Consequence|Use the result. State remaining limits.',
    'finish|Continue|Preserve the chosen scope.'
  ],
  projects: [
    'open|Practice|Show the work. Name the role.',
    'wide|First project|Give one project the full screen.',
    'aside|Assignment|Pair a requirement with its effect. Credit collaborators.',
    'detail|Decision|Zoom into a choice and explain why.',
    'spread|Second project|Change scale and medium. Credit each role.',
    'shelf|Range|Browse by sight and by name.',
    'rows|Availability|Say what you take on and how to start.',
    'finish|Contact|Draft a note with the project and intended use.'
  ],
  editRoom: [
    'open|Selection|Show what holds the works together.',
    'shelf|Sequence|Keep the full run in order.',
    'pair|Choice|Fix one work in place. Swap its neighbour.',
    'detail|Crop|Locate the crop on the original.',
    'wide|New context|Break pace with a different scale.',
    'rows|Index|Link by title. Credit the source.',
    'aside|Role|Name the role. Label proposals.',
    'work|Shortlist|Edit a shortlist if useful.',
    'finish|Enquiry|Keep titles and credits through contact.'
  ],
  time: [
    'open|Work|Name maker and piece. Lead with a passage.',
    'work|Playback|Start on request. Include a text alternative. For music try score.mjs clip.mp3 --title Name. Adapt section.html around the player.',
    'detail|Moment|Freeze the instant a choice matters.',
    'rows|Structure|Jump to a passage by name.',
    'pair|Revision|Compare at a matching instant.',
    'wide|Second work|Let another piece set the pace.',
    'aside|Contribution|Credit each role.',
    'finish|Commission|Include work and time in a draft when useful.'
  ],
  visit: [
    'open|Place|Name the place, location and reason to visit.',
    'wide|Arrival|Show the first landmark.',
    'edge|Activity|Continue inside to an activity.',
    'shelf|Choice|Compare options by name or picture.',
    'aside|Access|Explain a constraint where it applies.',
    'rows|Timing|Group dates, hours and costs.',
    'spread|Getting there|Trace a route to the door.',
    'finish|Visit|Keep time and address at hand.'
  ],
  stay: [
    'open|Stay|Locate the stay. Show what the rate covers.',
    'spread|Room|Step back to show the beds. State capacity.',
    'shelf|Choice|Compare the same detail across rooms.',
    'rows|Rates|Price by guests and nights. State conditions.',
    'wide|Surroundings|Look out of the window, then go there.',
    'aside|Arrival|Bring guests back to the door in time.',
    'work|Request|Check dates and party. Explain blocked choices.',
    'finish|Enquiry|Repeat room, dates, party, price and pending details.'
  ],
  event: [
    'open|Occasion|Name the event, date, place and entry terms.',
    'wide|Experience|Open on the moment worth coming for.',
    'rows|Programme|Show order and duration.',
    'detail|Highlight|Linger on one act. Give credit.',
    'pair|Participation|Describe what visitors do and receive.',
    'aside|Access|Explain how to get in.',
    'work|Selection|Check the date and remaining terms.',
    'finish|Attend|Carry time, place, count and terms forward.'
  ],
  service: [
    'open|Offer|Name the service, audience and next step.',
    'pair|Example|Compare a starting point and a result.',
    'wide|Delivery|Show the actual work in use.',
    'aside|Limits|Explain when to try another route.',
    'rows|Scope|Say who supplies what.',
    'detail|Method|Show one choice and who makes it.',
    'work|Brief|Ask only what the reply needs.',
    'finish|Contact|Keep scope, terms and open questions in the draft.'
  ],
  exhibition: [
    'open|Exhibition|Name maker and subject. Show the connection.',
    'detail|Observation|Find a detail that changes the whole.',
    'spread|Context|Step back to the full work and credit.',
    'pair|Counterpoint|Show a second answer to the same problem.',
    'wide|New reading|Shift the eye across another work.',
    'shelf|Collection|Find any work and return.',
    'work|Comparison|Inspect a pair without losing the selection.',
    'rows|Connections|Link works through a visible detail.',
    'finish|Return|Restore titles and sources on return.'
  ],
  learn: [
    'open|Outcome|Show the skill in use.',
    'wide|Example|Show a completed exercise.',
    'edge|First move|Isolate the first action and result.',
    'work|Practice|Try, check and reset.',
    'detail|Correction|Catch and fix one mistake up close.',
    'pair|Variation|Apply the skill elsewhere.',
    'rows|Path|List later sessions and requirements.',
    'finish|Continue|Keep the exercise or selected session.'
  ],
  listen: [
    'open|Piece|Name the piece. Start silent.',
    'work|Listen|Play on request. Keep pause and position. For music try score.mjs clip.mp3 --title Name. Supply a listening note and text alternative.',
    'detail|Cue|Find a sound at its real time.',
    'rows|Order|Jump to another moment.',
    'pair|Contrast|Match volume to compare passages.',
    'wide|Context|Resume the piece at that point.',
    'aside|Access|Keep credits and a text alternative.',
    'finish|Replay|Preserve selection on replay or return.'
  ],
  make: [
    'open|Result|Show the finished work in use.',
    'detail|Trace|Find the mark of the tool.',
    'wide|Material|Return to the raw material at scale.',
    'edge|Tool|Follow the tool into contact.',
    'pair|Choice|Compare two outcomes.',
    'aside|Check|Show how the maker decides.',
    'spread|Range|Change scale or use.',
    'finish|Next|Take the work to its destination.'
  ],
  explore: [
    'open|Purpose|Name the subject. Show the result.',
    'wide|Proof|Give a complete example.',
    'detail|Clue|Enlarge the clue.',
    'work|Try|Test the claim or check the source.',
    'pair|Difference|Change one condition.',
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
  reconcile: ['Two sources at one scope','Inspect a mismatch','Preview one correction','Keep both originals. Recount mismatches'],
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
