// A poster is not a timetable and a venue is not an online exhibition.
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { approach } from '../skills/taste-skill/scripts/lib/approach.mjs';
import { route } from '../skills/taste-skill/scripts/lib/story-routes.mjs';
import { patterns,pageFiles } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';

const cases=[
  ['site','Quarterly of illustrated short stories','Publication','Contents Plate','Continue'],
  ['site','Literary journal. Translated poetry, print subscription.','Publication','Translation Copy','Subscribe'],
  ['site','Zweisprachiges Magazin mit Erzählungen und Gedichten, Ausgaben, Abo','Publication','Translation Contents','Subscribe'],
  ['site','Summer resident program for textile makers, facilities and eligibility. Apply with a project.','Opportunity','Eligibility Requirements','Apply'],
  ['site','Stipendium für Grafik, Bewerbung mit einem Projekt','Opportunity','Terms Setting','Apply'],
  ['site','Small summer festival of music and puppetry','Event','Highlight Programme','Attend'],
  ['site','Kunstfestival mit Lyrik und Tanz','Event','Moment Venue','Attend'],
  ['site','Nonprofit. Help local volunteers restore the dunes.','Cause','Roles Task','Join'],
  ['site','Restoration charity. Compare surveys and find a volunteer date.','Cause','Change Reading','Join'],
  ['site','Stiftung für Naturschutz, Freiwillige, vor Ort mithelfen','Cause','Roles Commitment','Join'],
  ['site','Neue Markthalle mit sechs Marktständen und Öffnungszeiten','Place','Counter Stalls','Visit'],
  ['place','A gallery exhibition, eight work views and a reading room.','Place','Work Collection','Visit'],
  ['place','Stargazing in the hills, book a time, compare telescope views, weather policy','Place','Day Conditions','Visit'],
  ['place','Sechs Küchen in einer Markthalle, täglich wechselnde Karte und Öffnungszeiten','Place','Order Route','Visit'],
  ['site','An exhibition of architectural models','Exhibition','Observation Collection','Return'],
  ['site','Digital exhibition of seven works, compare, visit online','Exhibition','Observation Collection','Return'],
  ['site','Archive of galleries. Explore a neighbourhood and read contributions','Selection','Collection Comparison','Return'],
  ['site','Printing press, bookbinding and letterpress','Result','Material Tool','Next'],
  ['site','Repair antique radios and explain the service','Offer','Method Delivery','Contact'],
  ['software','Migrate a report from one format to another','Handoff','Source Destination','Next step'],
  ['software','Apply tariffs to the same year, compare monthly spending','Decision','Evidence Consequence','Continue']
];
const draw=(kind,summary,seed,drawn)=>plan(kind,kind==='software'?'instrument':'horizon',{
  seed,summary,drawn,media:kind==='software'?'ui':'photo',
  ...(kind!=='software'&&{views:5,scene:'auto'})
});
for(const [kind,text,opening,keys,end] of cases){
  const summary=text+' Z15Private';
  const labels=q=>q.steps.map(s=>s.label);
  for(let seed=21;seed<45;seed++){
    const book=draw(kind,summary,seed),names=labels(book);
    const reason=text+' / '+seed+' / '+names.join(' / ');
    assert.deepEqual(book,draw(kind,summary,seed));
    assert.equal(names[0],opening,reason);
    assert.equal(names.at(-1),end,reason);
    for(const n of keys.split(' '))assert(names.includes(n),reason);
    assert(names.length>=8&&names.length<=11,reason);
    assert.equal(names.length,new Set(names).size,reason);
    assert.equal(names.length,new Set(book.steps.map(s=>s.proof)).size,reason);
    assert(!JSON.stringify([book,pageFiles(book,patterns)]).includes('Z15Private'));
    for(const [a,b] of [['Piece','Translation'],['Piece','Plate'],['Field','Task'],['Change','Reading'],
      ['Highlight','Moment'],['Task','Commitment'],['Work','Observation'],['Counter','Order'],
      ['Observation','Context'],['Source','Transfer'],['Trial','Destination']]){
      if(names.includes(a)&&names.includes(b))assert(names.indexOf(a)<names.indexOf(b),reason);
    }
    for(const s of book.steps.filter(s=>s.linked))assert(!['rows','work','shelf','finish'].includes(s.part),reason);
  }
  const drawn=new Set();
  assert.equal(new Set([1,1,1].map(seed=>labels(draw(kind,summary,seed,drawn)).join('/'))).size,3,text);
}

assert(draw('product','Web and print typefaces, compare licenses',18).steps.some(s=>s.part==='work'&&s.label==='Specimen'));
assert(draw('place','Guest house architecture and bookings',6).steps.some(s=>s.label==='Building'));

// Try every rearrangement of the original steps, including the two
// meanings of Selection and Result. Never lose a dependency or control.
const modes={
  product:['fit','finish','publication'],
  software:['before-after','command','decision'],
  portfolio:['built','contact-sheet','listening'],
  place:['stay','local'],
  site:['service','learning','scale','research','process-led']
};
let casesSeen=0;
for(const [kind,tasks] of Object.entries(modes)){
  for(const task of tasks){
    const original=route(kind,task);
    const fact=p=>p.label+' '+p.part;
    const drawn=new Set(),starts=new Set();
    for(let i=0;i<3;i++){
      const changed=approach(kind,' left middle right ',44,drawn,structuredClone(original)).steps;
      assert.deepEqual(changed.map(fact).sort(),original.map(fact).sort(),task);
      assert.equal(changed[0].part,'open');
      assert.equal(changed.at(-1).part,'finish');
      starts.add(changed[1].label);
      for(const [i,piece] of changed.entries()){
        if(!piece.bond)continue;
        assert(![piece.part,changed[i+1].part].some(p=>['work','shelf','rows','finish'].includes(p)),task+' '+piece.label);
      }
    }
    assert.equal(starts.size,3,task);
    casesSeen++;
  }
}
for(const [kind,text,exclude] of [
  ['site','Academic journal for medical research, print subscriptions','Publication'],
  ['place','Film festival and wedding venue for hire','Event'],
  ['site','Directory of local music festivals and album reviews','Event'],
  ['site','Reading app for magazines and short stories','Publication'],
  ['site','Guide to a city, without festival venues','Event'],
  ['site','Reisen und Urlaub, kein Kunstfestival','Event'],
  ['site','Online gallery. Digital exhibition of public sculptures','Place'],
  ['site','Trading app. Compare stock markets by day','Place'],
  ['site','Campaign tools for software teams to join an app','Cause'],
  ['software','Common code review tool. No file migration or data transfer','Handoff']
])assert.notEqual(draw(kind,text,17).steps[0].label,exclude,text);
console.log('ok -',cases.length*24,'book plans,',casesSeen,'alternate entrances, visit types, editorial credits and route order');
