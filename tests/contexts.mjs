// Content can overrule a direction's stock subject. Keep an existing
// comparison, avoid a second copy of it and do not assume absent facts.
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { context, membership, setting } from '../skills/taste-skill/scripts/lib/contexts.mjs';
import { storyWords } from '../skills/taste-skill/scripts/lib/journey.mjs';
import { route } from '../skills/taste-skill/scripts/lib/story-routes.mjs';

const examples=[
  ['site','friction','Gemüsehof Gemüseabo Hofladen Ernte Selbstabholung Abos bestellen','Purpose','Pickup'],
  ['site','friction','Choose when to collect your order at the shop','Purpose','Pickup'],
  ['product','output','Audio interface. Record a sample, then listen.','Object','Audition'],
  ['product','output','Gebundenes Handbuch für Kopfhörer. Leseprobe und Bestellung.','Edition','Sample'],
  ['product','output','Printed film magazine, buy a copy, read a preview.','Edition','Sample'],
  ['place','invitation','Book a handover at a cycle shop','Place','Pickup'],
  ['place','calendar','Kamera am Dienstag abholen. Adresse und Termine','Place','Pickup'],
  ['product','output','studio headphones, order replacement parts','Object','Replacement'],
  ['product','outline','printed comic, pay what you want','Edition','Amount'],
  ['product','outline','field guide, browse an inside sample','Edition','Sample'],
  ['portfolio','credit','watch an editor’s three trailers','Work','Films'],
  ['portfolio','credit','radio interviews to listen to','Work','Excerpt'],
  ['portfolio','built','stage design, original sketches, costumes','Practice','Study'],
  ['portfolio','built','architectural renovation, see what came before','Practice','Earlier state'],
  ['site','friction','vergleich der pendelzeiten zwischen orten','Subject','Range'],
  ['site','friction','open proposals and public feedback','Purpose','Feedback'],
  ['site','friction','movie, trailer and cast','Purpose','People'],
  ['site','service','landschaftsgestaltung für öffentliche gärten','Offer','Site'],
  ['place','local','coworking with desks and meeting rooms','Place','Space'],
  ['place','local','tattoo studio consultation. gallery with pieces','Service','Work samples'],
  ['place','stay','yoga retreat, stay in a private room','Stay','A day'],
  ['software','alternative','lokale meetingnotizen aus einem gespräch','Handoff','Attribution'],
  ['software','decision','budgeting with categories','Decision','Allocation'],
  ['software','command','git hook. install command','Handoff','Check'],
  ['software','first-result','scheduling assistant with reminders','Result','Invitation'],
  ['software','first-result','whiteboard. start with templates','Result','Starting point'],
  ['software','first-result','compression API. quality vs size for developers','Result','Fidelity'],
  ['software','first-result','daily rates API with a history for developers','Result','Period']
];
for(const [kind,task,summary,first,part] of examples){
  const media=kind==='software'?'ui':kind==='portfolio'?'film':'type';
  for(let seed=0;seed<12;seed++){
    const options={summary,task,media,seed};
    const id=kind==='software'?'instrument':kind==='product'?'feature':'horizon';
    const book=plan(kind,id,options);
    const list=book.steps.map(s=>s.label);
    assert.deepEqual(book,plan(kind,id,options));
    assert.equal(list[0],first,summary);
    assert.equal(list.filter(l=>l===part).length,1,summary+' '+list);
    assert.equal(new Set(list).size,list.length);
    assert(list.length<=11);
  }
}
// A general brief can start with an example, a test or a comparison.
// Keep the choice by the final action. Never require art for an unknown subject.
for(const summary of ['A small business selling local produce','Gemüseabo im Hofladen bestellen mit Selbstabholung']){
  const paths=new Set(),drawn=new Set();
  for(let seed=0;seed<5;seed++){
    const options={summary,task:'friction',seed,drawn,autoScene:true};
    const book=plan('site','horizon',options);
    const labels=book.steps.map(s=>s.label);
    assert.deepEqual(labels.slice(-2),['Choice','Next']);
    assert.equal(labels.indexOf('Clue'),labels.indexOf('Proof')+1);
    assert.equal(labels.indexOf('Limit'),labels.indexOf('Difference')+1);
    assert.equal(labels.includes('Pickup'),summary.includes('Selbstabholung'));
    assert.equal(!!book.ink,false);
    assert.equal(labels.length,new Set(labels).size);
    paths.add(labels[1]);
    if(seed===2)assert.equal(paths.size,3);
  }
  assert.deepEqual([...paths].sort(),['Difference','Proof','Try']);
}
for(const text of ['access to films with an online only membership','annual pass for streaming shows','museum admission tickets','gym membership','museum shop gift card','fan club membership with shows'])
  assert(!membership(' '+text+' ',53),text);
for(const summary of ['annual pass to museum exhibitions','jahreskarte für den eintritt ins theater']){
  const paths=new Set(),drawn=new Set();
  for(let i=0;i<3;i++){
    const book=plan('product','feature',{seed:45,summary,drawn});
    const names=book.steps.map(t=>t.label);
    assert.equal(names[0],'Pass');
    assert.equal(names.at(-1),'Join');
    assert.equal(new Set(names).size,9);
    assert(names.includes('Guests')&&names.includes('Terms'));
    paths.add(names.join(','));
  }
  assert.equal(paths.size,3);
}
// A guide can come with the product or be the product itself.
for(const summary of [
  'studio speakers with a handbook and a sample recording',
  'lautsprecher mit handbuch auswählen und bestellen',
  'decorative pillow with a pattern from a magazine. order',
  'cards with birds and a field guide included. read about delivery'
]){
  for(const task of ['publication','fit','output']){
    const steps=setting('product',storyWords(summary),route('product',task));
    assert.equal(steps[0].label,'Object',summary);
  }
}
for(const summary of [
  'buy a magazine with a field guide included',
  'a field guide to local birds with two cards. read a page and order'
])assert.equal(setting('product',storyWords(summary),route('product','output'))[0].label,'Edition');

// A camera book is still a book. A poster for a trailer stays on paper.
for(const [kind,task,summary] of [
  ['product','publication','printed manual for speakers and headphones'],
  ['product','collection','compare wireless speakers'],
  ['portfolio','built','typography on posters for films and trailers. watch the trailer'],
  ['software','decision','a daily budget in minutes'],
  ['site','service','a musician with several recordings']
]){
  const original=route(kind,task);
  assert.equal(setting(kind,' '+summary+' ',original),original,summary);
}
for(const summary of [' local pickup ',' order a copy ',' online consultations ',' planned dates ',' see the work ',' poster in the style of a comic ']){
  for(const kind of ['product','site','software','portfolio','place']){
    context(kind,summary,route('site','friction'),()=>assert.fail(summary));
  }
}
console.log('ok - situational follow-ups, access terms and adjacent products');
