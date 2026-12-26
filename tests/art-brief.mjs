// Test the brief that reaches a builder, including conflicting music cues.
import assert from 'node:assert/strict';
import { style } from '../skills/taste-skill/scripts/style.mjs';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { pageDraw } from '../skills/taste-skill/scripts/lib/page-draw.mjs';

function run(kind,facts,options={}){
  const flags={seed:26119,story:true,from:'auto',...options};
  const page=pageDraw(kind,facts,flags);
  return style(kind,facts,flags).picks.map(p=>[p,plan(kind,p.id,page.options(p))]);
}

const studies=[
  ['site','Independent music festival, two stages, live acts and a personal timetable','lineup'],
  ['site','Musikfestival auf zwei Bühnen mit persönlichem Zeitplan und Spielplan','lineup'],
  ['place','Movie cinema, weekly film screenings, tickets and seats','programme'],
  ['site','Ceramics workshops, choose a class and dates','class'],
  ['place','Village bakery, café with menu and pickup','table'],
  ['place','Guided hiking tours, compare routes and departures','journey'],
  ['place','Bike repair shop, service and book appointments','repair'],
  ['software','Web data API for developers to send requests and extract documents','exchange'],
  ['software','Search for key terms in records from an archive of real articles','lookup']
];
const all=new Map();
for(const [kind,facts,topic] of studies){
  const seen=new Set(),words=facts+' PrivateMarker25';
  const [[p]]=run(kind,words);
  const draw=seed=>plan(kind,p.id,{task:p.task,summary:words,seed,chapter:'off'});
  for(let seed=0;seed<96;seed++){
    const {motif,turn}=draw(seed);
    assert(motif.startsWith('art/'+topic+'/'),topic);
    if(['class','journey','table'].includes(topic))
      assert.doesNotMatch(turn,/\b(draw|make a woodcut|paint)\b/i,turn);
    assert(!turn.includes('PrivateMarker25'));
    assert.equal(draw(seed).turn,turn);
    if(all.has(motif))assert.equal(all.get(motif),turn);
    seen.add(motif);
    all.set(motif,turn);
  }
  assert.equal(seen.size,8);
}
assert.equal(all.size,64);
assert.equal(new Set(all.values()).size,64);
// The art brief uses the selected role. A photographer's subject or
// the aspect ratio of a sheet is not a request for signage.
const signs='Wayfinding designer, station signage and museum case studies. Compare a route before and after.';
const [[direction,study]]=run('portfolio',signs,{seed:68134});
assert.equal(direction.task,'wayfinding');
assert.match(direction.aim,/legible on a phone/);
assert.match(study.turn,/mount\.mjs.+Label the study/);
assert.match(study.steps.find(s=>s.label==='Distance').proof,/eye level/);
// Different ways into a portfolio can carry the same idea. The
// underlying direction varies by seed independently of the opening.
const crops=new Map(),turns=new Set();
for(let seed=0;seed<96;seed++){
  const draw=artSet=>plan('portfolio',direction.id,{artSet,task:'wayfinding',summary:signs+' PrivateName',seed,chapter:'off'});
  const {motif,turn}=draw();
  assert.match(motif,/^art\/wayfinding\//);
  assert(!turn.includes('PrivateName'));
  assert.equal(draw().turn,turn);
  const opening=draw(true).turn+' ';
  assert(turn.startsWith(opening));
  const idea=turn.slice(opening.length);
  if(crops.has(motif))assert.equal(crops.get(motif),idea);
  crops.set(motif,idea);
  turns.add(turn);
}
assert.equal(crops.size,8);
assert.equal(new Set(crops.values()).size,8);
assert(turns.size>8);
const batch=run('portfolio',signs,{count:3});
assert.equal(new Set(batch.map(([,b])=>b.motif)).size,3);
for(const flags of [{pool:3},{scene:'off'},{media:'photo'},{media:'work'},{media:'type'},{invent:true}]){
  const [[p,b]]=run('portfolio',signs,flags);
  assert(!b.motif);
  if(flags.invent)assert(p.prompt);
}
for(const facts of ['Sign designer','Wegweisung für Bahnhof und Museum','Signaletik','Gestaltung von Leitsystemen, Beschilderung','Orientierungssystem für ein Museum']){
  const [[p,b]]=run('portfolio',facts);
  assert.equal(p.task,'wayfinding',facts);
  assert.match(b.motif,/^art\/wayfinding\//);
  assert(b.steps.some(s=>s.label==='Distance'));
}
for(const facts of ['Graphic designer, two identities in portrait orientation','Photographer of signage and buildings','Architects creating buildings and signage']){
  const [[p,b]]=run('portfolio',facts);
  assert.notEqual(p.task,'wayfinding',facts);
  assert(!b.steps.some(s=>s.label==='Distance'),facts);
  assert(!b.motif);
}
const event='Independent music festival two stages overlapping live sets plan your evening';
for(const kind of ['site','place']){
  for(const media of [undefined,'type','work','photo']){
    const series=run(kind,event,{count:3,media});
    for(const [p,book] of series){
      assert.equal(p.task,kind==='site'?'live-date':'calendar');
      assert(!/player|playable/.test(p.aim+p.test));
      assert(!book.thread?.includes('code'));
      if(media==='photo'||media==='work')assert(!book.motif);
    }
    if(!media||media==='type'){
      assert(series.every(([,book])=>book.motif));
      assert.equal(new Set(series.map(([,book])=>book.motif)).size,3);
    }
  }
}
for(const flags of [{kinetic:'palette'},{light:'palette'},{scene:'off'},{media:'film'},{media:'data'},{pool:5}]){
  const [[,book]]=run('site',event,flags);
  assert(!book.motif);
}
for(const [kind,facts] of [
  ['site','A magazine with festival lineup reviews'],
  ['place','Wedding venue hire, music festival stages'],
  ['site','Music album, not a conference with several talks'],
  ['place','Barber shop, book an appointment'],
  ['portfolio','Printed concert posters for a film festival'],
  ['site','Introductory lessons for guitar students'],
  ['dashboard','Timetable of acts on two concert stages']
]){
  assert(!run(kind,facts)[0][1].motif,facts);
}
const [[album,story]]=run('site','Live album. Three music tracks recorded at a festival. Play the release.');
assert.equal(album.task,'audio');
assert(!story.steps.some(s=>s.label==='Event'));
console.log('ok - 72 ideas from page content, contrasting batches, music and festival, supplied art and unrelated briefs');
