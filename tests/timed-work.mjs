// Check the public product story separately from the monitoring dashboard.
import assert from 'node:assert/strict';
import { direct, intent } from '../skills/taste-skill/scripts/direct.mjs';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { style, printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { reading, subject } from '../skills/taste-skill/scripts/lib/journey.mjs';
import { pageFiles, patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';

const briefs={
  heartbeat:[
    'Monitor cron jobs and background workers for a small dev team. Alert on failures, missed runs and long runs.',
    'Cron monitoring. Show status, last run and duration. Setup with a code snippet in three steps, pricing and FAQ.',
    'Cronjob monitoring, job list, run history, edit alert rules, free and team plans',
    'See missing heartbeats for scheduled tasks',
    'Receive a ping for a background job and send an alert when it stops',
    'Cron checks. No alert until 10 min late. Show last run.',
    'Background workers report failures via an API. Send a webhook.',
    'Alerts for missed batch jobs',
    'Cron-Monitoring für kleine Teams mit Laufzeit und Verlauf',
    'Cronjobs überwachen und bei Fehlern alarmieren',
    'Überwachung von Hintergrundprozessen mit Alarm bei Ausfällen',
    'Bei fehlgeschlagenen Hintergrundjobs das Team informieren',
    'Warnungen für geplante Aufgaben und ausbleibende Meldungen'
  ],
  latency:[
    'Open source request tracer. Inspect parallel requests to find where a server spends time.',
    'Distributed tracing for developers. Compare two requests and check pricing.',
    'API tracing with spans, logs and a code snippet',
    'Find the slowest span of a trace in queues and databases',
    'Review a web request trace and compare previous versions',
    'Visualise parallel requests from OpenTelemetry',
    'A trace of slow queries to expose service bottlenecks',
    'Open distributed traces with one click and export JSON via an API',
    'Trace viewer for HTTP requests and database queries',
    'Tracing slow API requests. Parallel steps, critical path and sample data.',
    'How duration changes when parallel API calls overlap, with a latency breakdown',
    'View spans from service calls in a trace',
    'An HTTP tracer. Show what delayed the response.',
    'Slow requests with traces from several queues',
    'Trace slow queries. How much time would a faster index save?',
    'Latenz langsamer Anfragen prüfen',
    'Tracing von API-Anfragen mit einer Zeitachse',
    'Latenzen paralleler HTTP-Aufrufe verstehen',
    'Verteiltes Tracing für mehrere Dienste',
    'Antwortzeiten und Datenbankabfragen per Tracing untersuchen'
  ]
};

for(const [kind,text] of [
  ['dashboard','Cron job monitoring, status, duration, history and last run'],
  ['dashboard','Distributed tracing, web requests, timings and alert rules'],
  ['portfolio','Case study of a request tracer redesign'],
  ['site','A workshop on cron monitoring and distributed tracing'],
  ['product','Hardware monitor with a heartbeat sensor'],
  ...[
    'Background checks for job applications',
    'Alerts for missing team members on a shift',
    'Monitor the availability of a website',
    'Monitor heartbeats on a watch',
    'Workplace dashboard with employee monitoring',
    'Cron expression editor with syntax warnings',
    'Schedule a cron job with a visual builder and export the expression',
    'Task scheduler with reminders and a team calendar',
    'Trace metrics to invoices and analyse spend',
    'Compare the longest span on two bridges',
    'Design tools for image tracing',
    'API for tracing the outline of an image',
    'Count API calls in a time span',
    'An image tracing tool. Ten API requests cost a dollar.',
    'Contact tracing for hospitals with a guide to API calls',
    'View customer profile and API requests billed this month',
    'Compare the cost of parallel API calls on two plans',
    'See API calls on the invoice. Do not include tracing.',
    'An API request to see the profile on a social network',
    'Abrechnung und Verlauf von API-Aufrufen',
    'OpenTelemetry metrics for budget forecasts',
    'Web data API with extraction and crawl history',
    'Search archive articles about trains',
    'Spans of time between two meetings',
    'A delivery tracker that sends a notification on delay',
    'Check the latency of a network connection',
    'Zeitplan für Aufgaben und Termine',
    'Status der Aufträge in der Werkstatt',
    'Aufgaben mit Erinnerungen und Alarmen',
    'Editor for documents, without cron job monitoring or page tracing',
    'API for web search. Not a request tracer.',
    'Preise der Datenbank, kein verteiltes Tracing'
  ].map(text=>['software',text])
])assert(!Object.hasOwn(briefs,subject(kind,intent(text))),text);

for(const [topic,list] of Object.entries(briefs)){
  const monitor=topic==='heartbeat';
  const bonded=monitor?'Window/Silence':'Request/Overlap';
  const task=monitor?'trigger':'time-cost';
  for(const text of list){
    const summary=intent(text)+' PrivateMarker25';
    assert.equal(subject('software',summary),topic,text);
    assert.equal(direct('software',text).id,task,text);
    const drawn=new Set(),routes=new Set();
    for(let i=0;i<3;i++){
      const path=reading('software',summary,8,drawn);
      routes.add(path.steps.map(s=>s.label).join('/'));
    }
    assert.equal(routes.size,3,text);
    const settings={seed:42582,from:'auto',media:'ui',count:3};
    for(const draw of style('software',text,settings).picks){
      const book=plan('software',draw.id,{summary,seed:draw.seed,task:draw.task,media:'ui'});
      const {steps}=book;
      assert(steps.length>=8&&steps.length<=11,text);
      assert.equal(steps[0].part,'open');
      assert.equal(steps.at(-1).part,'finish');
      const labels=steps.map(s=>s.label);
      assert.equal(new Set(labels).size,labels.length);
      assert(labels.join('/').includes(bonded),text);
      if(book.chapter)assert(steps.filter(s=>s.linked).map(s=>s.label).join('/').includes(bonded));
      const copy=pageFiles(book,patterns).text;
      assert(!copy.includes('PrivateMarker25'));
      assert(!/First edit|Recompute|Allow undo|Revise the output|Playback/.test(copy));
      assert.match(copy,monitor?/absent signal alone cannot prove/:/Never add overlapping/);
      assert.equal(copy.includes('intervals.mjs'),!monitor);
      if(/\b(?:plans|pricing)\b/i.test(summary))assert.equal(labels.filter(x=>x==='Plan').length,1);
    }
  }
  const summary=list[0],ideas=new Set(),drawn=new Set();
  for(const id of ['field','script','track']){
    const [item]=style('software',summary,{seed:82,from:id}).picks;
    assert(!/distance|seeking|maker/i.test(item.opening+item.phone));
    if(monitor)assert.match(item.test,/status/);
    else assert.match(item.test,/intervals\.mjs/);
  }
  const raw=style('software','Show a gallery of records',{seed:82,from:'field'}).picks[0];
  assert.notEqual(raw.phone,style('software',summary,{seed:82,from:'field'}).picks[0].phone);
  for(let i=0;i<8;i++){
    const book=plan('software','instrument',{summary,seed:32,drawn,chapter:'off'});
    assert(book.motif.startsWith('art/'+topic+'/'));
    ideas.add(book.turn);
  }
  assert.equal(ideas.size,8);
  for(const flags of [{scene:'off'},{media:'film'},{media:'data'},{pool:5}]){
    const book=plan('software','instrument',{summary,seed:32,chapter:'off',...flags});
    assert(!book.motif);
  }
}
for(const media of ['data','ui']){
  const summary='Tracing slow API requests. Parallel steps and a sample with what-if timing.';
  for(let seed=0;seed<32;seed++){
    const result=style('software',summary,{seed,from:'auto',media,single:true});
    const [item]=result.picks;
    const book=plan('software',item.id,{seed,summary,task:item.task,media,pool:1});
    const page=pageFiles(book,patterns).text;
    assert.match(page,/Never add overlapping/);
    assert.doesNotMatch(page,/what it costs|integrat(e|ion)/i);
    assert.match(printStyles(result),/intervals\.mjs --example/);
    assert.doesNotMatch(item.opening,/\bphoto\b/i);
  }
}
console.log('ok - job monitoring and trace pages, direction, ordering, actual sequence, privacy, supplied work and unrelated tasks');
