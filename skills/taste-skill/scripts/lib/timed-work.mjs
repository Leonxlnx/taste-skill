// Public software pages about job checks and distributed traces.
// Use the subject with the evidence in the brief, never an alert, a
// person, a unit of time or an API in isolation.
import './help.mjs';

const job=/ (?:cron(?: ?(?:jobs?|tasks?|checks?|monitoring))?|crontabs?|scheduled (?:jobs?|tasks?|runs?)|background (?:jobs?|tasks?|workers?|processes)|batch jobs?|geplante[nr]? (?:jobs|aufgaben)|hintergrund(?:jobs?|prozess(?:en?)?|aufgaben)) /;
const check=/ (?:cronmonitoring|monitors?|monitoring|monitored|alert\w*|missed|missing|fail\w*|heartbeats?|pings?|stops?|stopped|last run|überwach\w*|alarm\w*|warnung\w*|ausbleib\w*|fehlschl\w*|ausfäll\w*|fehlgeschlag\w*|letzter lauf) /;
const trace=/ (?:(?:distributed|api|http|web|request|anfrage) ?trac(?:er|es?|ing)|verteilte[ns]? tracing|(?:slowest|longest) span of a trace) /;
const timing=/ (?:traces?|tracer|tracing|opentelemetry|spans?|profil(?:er|ing)|latenz\w*|latency) /;
const request=/ (?:(?:web|http|api|service|parallel|slow) (?:requests?|calls?)|microservices|request (?:latency|duration|timing)|slow queries|service spans|langsame[nr]? anfragen?|(?:api|http) (?:anfragen?|aufruf(?:en?)?)|datenbankabfragen?|antwortzeit\w*) /;

export function timedSubject(s){
  if(job.test(s)&&check.test(s))return 'heartbeat';
  s=s.replace(/ (?:time spans?|(?:image|contact|parcel) tracing)(?= )/g,'');
  if(trace.test(s)||timing.test(s)&&request.test(s))return 'latency';
}

// Keep the drawn composition. Use its space for the actual evidence.
const hints={
  field:['Group records around the selected event.','Keep status and time with the name.'],
  track:['Enlarge one interval. Keep the whole time range visible.','Reveal timing on tap, without a drag.'],
  window:['Lead with one sample. Group the offer beside it.','Keep the chosen detail on rotation.'],
  script:['Introduce the tool above one working sample.','Pair its name and result.'],
  dispatch:['Give the selected interval two thirds. Align others beside it.','Keep the selection in time order.'],
  terrain:['Follow time in one stroke.','Turn the sequence upright. Keep units.'],
  measure:['Lead with elapsed time from the sample.','Keep units with the amount.'],
  exploded:['Separate the stages along one time axis.','Align starts on a common scale.'],
  'model-table':['Raise a single interval from a field of durations.','Show the intervals in order.']
};
export function timeHints(item,topic,media){
  if(topic==='heartbeat')item.test='Match times and status across history, example alert and detail.';
  if(media&&media!=='ui'&&media!=='data')return;
  if(topic==='latency')item.test='Try intervals.mjs --example. Check units, overlaps and what delays the reply.';
  const pair=hints[item.id];
  if(pair)[item.opening,item.phone]=pair;
}

export const timedPages={
  heartbeat:[
    'Follow one sample run to the person on call. Use one job list.',
    ['312456','124356','431256'], '12',
    'open|Watch|Name the jobs and what prompts an alert. Lead with the sample.',
    'wide|Window|Put the next expected signal on a clock with the time zone. Mark any grace period.',
    'detail|Silence|Show the gap at that instant. An absent signal alone cannot prove a crash.',
    'work|Jobs|Align last run, duration and history. Let someone inspect one run without losing the list.',
    'spread|Notice|Show what reaches the recipient. Match job, condition and time.',
    'pair|Difference|Contrast supported conditions on one scale. Do not equate late with failed.',
    'work|Setup|Group setup in one place. Keep any verified snippet by its step.',
    'finish|First check|Give the real next step. Keep the sample distinct from live checks.'
  ],
  latency:[
    'Draw the trace once. Follow one wait. Explain how it affects the reply.',
    ['123456','312456','412356'], '12',
    'open|Delay|Name what the tool times. Lead with one slow request.',
    'wide|Request|Draw actual starts and ends. Mark the reply. Try intervals.mjs spans.json for a shared cursor.',
    'detail|Overlap|Keep simultaneous spans aligned. Never add overlapping durations.',
    'work|Inspect|Let a reader open one span in place. Keep the full scale in sight.',
    'spread|Boundary|Follow a call across services. Keep both ends on one clock.',
    'pair|Wait|Distinguish time spent from time holding up the reply. Show only known dependencies.',
    'detail|Source|Connect one finding to its evidence. Leave unknown causes open.',
    'finish|Next request|Move from sample to real input through a supported action.'
  ]
};

export const timedArt={
  heartbeat:[
    'Draw each run like a printer striking paper. Let an empty interval interrupt the rhythm.',
    'Hold the time axis steady. Slide the previous day under this one to compare gaps.',
    'Grow a single history mark into a clock showing when the job was due.',
    'Bring a narrow slit of light across the last runs. Hold on the one that differs.',
    'Keep the expected time fixed and unroll the actual times past it.',
    'Open with a day of runs. Focus down to the last good signal and the gap.',
    'Use the receipt time in the alert as a window back into that run.',
    'Place the jobs on separate tracks. Advance them to one deadline together.'
  ],
  latency:[
    'Open a lens over a short span. Keep its exact extent marked on the full trace.',
    'Carry one cursor across all services. Hold on the work still running at that instant.',
    'Follow a request out and back. Keep the reply and the outgoing call on the same axis.',
    'Fan out simultaneous work from the same start. Keep a shared scale as the branches close.',
    'Pull back from one wait to its parent, then to the full request. Keep the interval lit.',
    'Use a cross section of the trace to expose the work in flight on each service.',
    'Keep completed work faint but legible. Bring the span still blocking the reply forward.',
    'Turn elapsed time into length. Open a selected interval to show how it was spent.'
  ]
};
