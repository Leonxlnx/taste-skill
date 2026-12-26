// English and German inputs in their trade. Keep the buyer's decision
// independent of the chosen visual direction.
import assert from 'node:assert/strict';
import './evidence.mjs';
import './entrances.mjs';
import './art-brief.mjs';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { subject, reading } from '../skills/taste-skill/scripts/lib/journey.mjs';
import { pageFiles, patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';

const examples=[
  ['product','Sell a photobook, compare two covers and order copies','edition','cinema'],
  ['site','Bildband, Doppelseiten ansehen und bestellen','edition','horizon'],
  ['place','Bicycle workshop. Request a repair slot and describe a fault','slot','horizon'],
  ['place','Fahrradreparatur. Termin auswählen','slot','horizon'],
  ['software','Search through articles and manuals, copy an answer','lookup','instrument'],
  ['software','Dokumente durchsuchen und die Antwort kopieren','lookup','instrument'],
  ["product","Small olive oil maker, four harvests, sizes and checkout","taste","feature"],
  ["product","Winery, compare wines and send to the basket","taste","horizon"],
  ["product","Coffee beans, single origin, online shop","taste","horizon"],
  ["product","Teas by the bag, steeping time and a shop","taste","horizon"],
  ["product","Kaffee, Mahlgrad und Menge wählen, Sorten vergleichen","taste","horizon"],
  ["product","Kaffee aus der Rösterei, Mahlgrad und Menge wählen","taste","horizon"],
  ["product","Schokolade und Honig bestellen","taste","horizon"],
  ["product","Sparkling beverages by case, share ingredients","taste","horizon"],
  ["place","Cinema, tickets and screening times","programme","proofs"],
  ["place","Theatre, choose seats and buy tickets","programme","horizon"],
  ["site","Kinoprogramm und Sitzplätze, Filme diese Woche","programme","horizon"],
  ["place","Stadtteilkino mit 60 Plätzen, drei Filme an zwei Tagen, eine Vorstellung mit Untertiteln","programme","horizon"],
  ["site","Freiluftkino am Hafen, Spielplan am Wochenende","programme","horizon"],
  ["place","Zwei Programmkinos, Filme mit Untertiteln","programme","horizon"],
  ["site","Live music, five performances, ticket sales","programme","horizon"],
  ["place","Hiking, compare day hikes, three guided departures","journey","sightline"],
  ["place","Guided tours on foot, weekly dates, sell tickets","journey","horizon"],
  ["site","Wanderungen und Radreisen buchen","journey","horizon"],
  ["place","Lake hotel, rooms and booking with rates","room","threshold"],
  ["place","Berghaus am Arlberg mit Zimmern, Frühstück, Skitouren, Preisen, Kontakt und Anreise","room","threshold"],
  ["site","Rooms with breakfast and a sea view","room","horizon"],
  ["place","A family run espresso bar, daily lunch specials, fresh pastries, our suppliers and opening hours","table","horizon"],
  ["place","Museum café. See the menu, order a cake or book a table.","table","horizon"],
  ["site","Pension und Ferienzimmer, Übernachtungen anfragen","room","horizon"],
  ["place","Guesthouse on a lake with walking trails, book rooms","room","horizon"],
  ["place","Bakery with a café, see menu and opening times","table","horizon"],
  ["site","Restaurant am Markt mit Speisekarte und Tischreservierung","table","horizon"],
  ["place","Barber shop, prices, book your haircut","slot","horizon"],
  ["site","Friseur, freie Termine buchen","slot","horizon"],
  ["site","Bike repair shop, visit and request a slot","slot","horizon"],
  ["software","Web data API, developers extract fields and JSON","exchange","instrument"],
  ["software","Schnittstelle für Lieferdaten, Anfragen testen","exchange","instrument"],
  ["software","Event API for developers with typed payloads","exchange","instrument"]
];
const other=[
  ['product','Design your own personalised photo album. Order copies'],
  ['software','Search for a flight'],
  ['place','Book a reading at the book shop'],
  ['portfolio','Photobook edition and order of works'],
  ["product","Coffee grinder for espresso beans"],
  ["product","Pour over coffee maker with glass cups"],
  ["product","Olive oil dispenser"],
  ["product","Wine glasses, set of four"],
  ["product","Espresso machine for a coffee bar"],
  ["product","Tea cups for home use"],
  ["product","Kaffeemaschine und Tassen in zwei Farben"],
  ["product","Cookbook for baking with honey"],
  ["product","Print shop, paper and coffee table books"],
  ["place","Gallery exhibit of film posters"],
  ["place","Production studio for cinema hire"],
  ["site","Hi-Fi fürs Heimkino, Lautsprecher und Beamer kaufen"],
  ["site","Stadtteilkino für eine Hochzeit mieten"],
  ["place","Hotel conference rooms for hire"],
  ["place","A hall with meeting rooms. Breakfast included."],
  ["site","Zimmerpflanzen und Frühstück an einem Sonntag"],
  ["place","Old mill converted into a museum. Plan a visit. Building and café accessible by train."],
  ["place","Eintritt ins Museum, Café und Sammlung."],
  ["place","Barbering lessons and training"],
  ["site","Restaurant reviews magazine"],
  ["place","Hotel review of a guesthouse with room booking"],
  ["site","Bakery directory and listing reviews"],
  ["place","Camping and hiking equipment retail"],
  ["place","A hotel lounge with a view"],
  ["portfolio","Barbershop and casino photography, book a shoot"],
  ["dashboard","Booking calendar for a theatre with tickets"],
  ["software","Analytics dashboard reports API usage"],
  ["software","Billing software, tiers and pricing"],
  ["portfolio","Restaurant and hotel stills, book commissions"]
];
for(const [kind,text] of other)assert.equal(subject(kind,text),undefined,text);
for(const [kind,text,key] of examples)assert.equal(subject(kind,text),key,text);
for(const summary of ['A museum visit with an hour in the café.','Eintritt ins Museum, Café und Sammlung.']){
  const tour=plan('place','horizon',{summary,seed:3,media:'photo',views:6});
  assert(tour.steps.some(s=>s.label==='Collection'),summary);
  assert(!tour.steps.some(s=>s.label==='Dish'),summary);
}
const endings={edition:'Order',lookup:'Workspace',taste:'Bag',room:'Arrival',journey:'Departure',programme:'Visit',exchange:'Start',table:'Visit',slot:'Visit'};
// The camera can take a separate subject, but it must leave the right
// material for the reader. A pair of convenient neighbours is not enough.
const evidence={
  room:['View/Outside','Room/Difference'],
  taste:['Serving/Flavour','Source/Method','Tasting/Method','Ingredients/Method','Preparation/Method'],
  programme:['Highlight/Moment','Venue/Access'],
  journey:['Day out/Terrain'],
  slot:['Example/Work','Work/People'],
  table:['Dish/Kitchen','Room/Service'],
  exchange:['Example/Use','Use/Exception','Exception/Integration'],
  lookup:['Record/Passage'],
  edition:['Spread/Page']
};
// After three draws the next round begins. The previous lead cannot start it.
for(const [kind,summary,key] of examples){
  for(let seed=0;seed<12;seed++){
    const drawn=new Set(['other']);
    const first=Array.from({length:8},()=>reading(kind,summary,seed,drawn).steps[1].label);
    assert(new Set(first).size===3,key+' '+first);
    for(let i=1;i<first.length;i++)assert.notEqual(first[i],first[i-1],key);
    assert(drawn.has('other'));
  }
}
const variants=new Map(),seen=new Map();
for(const [kind,summary,key,id] of examples){
  const endingsSeen=new Set(),drawn=new Set();
  for(let i=0;i<3;i++)endingsSeen.add(reading(kind,summary,92,drawn).steps.map(s=>s.label).join('/'));
  assert.equal(endingsSeen.size,3,summary);
  for(let seed=0;seed<32;seed++){
    const options={summary,seed,...(kind==='software'?{media:'ui'}:{pool:5,media:'photo',scene:'auto'})};
    const book=plan(kind,id,options),steps=book.steps;
    assert.deepEqual(book,plan(kind,id,options));
    // The core path must survive each brief-specific addition in order.
    const base=reading(kind,summary,seed).steps.map(s=>s.label);
    const kept=steps.map(s=>s.label).filter(label=>base.includes(label));
    if(key==='exchange'){
      assert.equal(base.indexOf('Use'),base.indexOf('Example')+1);
      assert(base.indexOf('Trial')<base.indexOf('Exception'),base.join('/'));
      assert(base.indexOf('Trial')<base.indexOf('Integration'),base.join('/'));
    }
    assert.equal(base.length,8);
    assert.deepEqual(kept,base,summary);
    assert(steps.length>=8&&steps.length<=11);
    assert.equal(steps.at(-1).label,endings[key],summary);
    assert.equal(steps.at(-1).part,'finish');
    assert.equal(steps[0].part,'open');
    assert.equal(new Set(steps.map(s=>s.label)).size,steps.length);
    for(const s of steps.slice(1))assert.equal(patterns[s.pattern][0],s.part);
    assert(book.chapter,summary+' at '+seed);
    const linkedCount=steps.filter(s=>s.linked).length;
    assert(steps.length-linkedCount+1>=8,'Too few stops for '+summary+' at '+seed);
    if(book.scene)assert(!steps[book.target].linked);
    for(const s of steps.filter(p=>p.linked))assert(!['rows','work','finish'].includes(s.part));
    const linked=steps.filter(s=>s.linked).map(s=>s.label).join('/');
    const pair=evidence[key].find(value=>linked.includes(value));
    assert(pair,summary+' at '+seed+' linked '+linked);
    if(key==='exchange'&&book.chapter!=='track')assert.equal(pair,'Example/Use');
    if(!seen.has(key))seen.set(key,new Set());
    seen.get(key).add(pair);
    const {text}=pageFiles(book,patterns);
    assert(!text.includes(summary));
    // Each type of material still supports three entrances.
    const group=key==='taste'?base[base.indexOf('Method')-1]:key;
    assert(group,summary);
    if(!variants.has(group))variants.set(group,new Set());
    variants.get(group).add(kept.join('/'));
  }
}
assert.equal(variants.size,12);
for(const [key,pairs] of seen)assert.deepEqual(pairs,new Set(evidence[key]),key);
for(const orders of variants.values())assert.equal(orders.size,3);

// Six independent builds repeated the same two bottom sections. Keep
// dependencies, but let the middle, its space and the final task all vary.
{
  const summary='Developer API for web data. Trial, JSON and Markdown, price by request.';
  const starts=new Set(),ends=new Set(),repair=new Set(),setup=new Set(),next=new Set();
  for(let seed=0;seed<64;seed++){
    const steps=plan('software','instrument',{summary,seed,media:'ui'}).steps;
    const main=steps.filter(s=>['Example','Trial','Use','Exception','Integration','Usage'].includes(s.label));
    assert.equal(main.length,6);
    starts.add(main[0].label);
    ends.add(main.at(-1).label);
    const i=main.findIndex(s=>s.label==='Exception');
    repair.add(main[i].part);
    setup.add(main.find(s=>s.label==='Integration').part);
    next.add(main[i+1]?.label||'Start');
  }
  for(const set of [starts,ends,repair,setup,next])assert.equal(set.size,3,[...set].join('/'));
}

for(const [kind,id,summary,style,start,end] of [
  ['product','cinema','Photobook in two covers, look through spreads, order a copy','album','Spread','Page'],
  ['software','viewport','Search product help articles, extract a passage','drawer','Record','Passage']
]){
  let count=0;
  for(let seed=0;seed<256;seed++){
    const options={summary,seed,...(kind==='software'?{media:'ui'}:{pool:6,media:'work',scene:'auto'})};
    const b=plan(kind,id,options);
    assert.notEqual(b.scene,'fold');
    if(style==='album'){
      assert.equal(plan(kind,id,{...options,summary:summary+', turn the pages'}).chapter,'album');
      assert.equal(plan(kind,id,{...options,summary:summary+', no page turns'}).chapter,b.chapter);
    }
    assert.deepEqual(b.steps.filter(s=>s.linked).map(s=>s.label),[start,end]);
    if(b.chapter===style)count++;
    const custom=plan(kind,id,{...options,chapter:style});
    assert.deepEqual(custom.steps.filter(s=>s.linked).map(s=>s.label),[start,end]);
    assert(!plan(kind,id,{...options,chapter:'off'}).chapter);
    const drawn=new Set();
    const group=Array.from({length:3},()=>plan(kind,id,{...options,drawn}).chapter);
    assert.equal(new Set(group).size,3);
  }
  assert(count>128&&count<218,style+' matches '+count);
}
// A product trial can be self-hosted. Costs require a commercial cue.
for(const summary of ['Data API turning websites into Markdown','Schnittstelle für JSON und CSV']){
  for(let seed=0;seed<32;seed++){
    const without=reading('software',summary,seed);
    assert.equal(without.key,'exchange');
    assert.doesNotMatch([without.turn,...without.steps.map(s=>s.proof)].join(' '),/cost|tier|price|total/i);
    const priced=reading('software',summary+' '+(seed%2?'Preise für zwei Tarife':'price and credits'),seed);
    assert.match(priced.steps.find(s=>s.label==='Usage').proof,/cost/);
  }
}
// The data may contain the price of something unrelated to the software.
for(const [summary,paid] of [
  ['Stock prices through a JSON API. Compare periods.',false],
  ['Extract measurements from floor plans via an API.',false],
  ['Search reports and pension plans in the archive.',false],
  ['Schnittstelle zum Extrahieren von Daten. Keine Preise oder Tarife.',false],
  ['JSON API. 0.02 EUR per request.',true],
  ['API for developers. $15 per month.',true],
  ['Schnittstelle für JSON. 15 € im Monat.',true],
  ['Search documents. 12,90 Euro im Monat.',true],
  ['API to extract dimensions from floor plans. Compare plans.',true],
  ['Search articles in the archive. Monthly subscription.',true]
]){
  const usage=plan('software','viewport',{summary,seed:42}).steps.find(s=>s.label==='Usage');
  assert(usage,summary);
  assert.equal(/cost|price/i.test(usage.proof),paid,summary);
}
for(const summary of ['Plan a trip. Share travel plans.','Create and export lesson plans.']){
  const steps=plan('software','viewport',{summary,task:'first-result',seed:42}).steps;
  assert(!steps.some(s=>s.label==='Plan'),summary);
}
const closing=new Set();
for(let seed=0;seed<100;seed++)closing.add(reading('software','API for developers',seed).steps.at(-1).proof);
assert.equal(closing.size,3);

// A negative clause must not supply a topic or spill words into the files.
const base={seed:79,task:'built'};
assert.deepEqual(plan('portfolio','horizon',base),plan('portfolio','horizon',{...base,summary:'Café posters, no pool or garden'}));
for(const [kind,id,summary] of [['place','horizon','Venue, no cinema, no projection'],['product','feature','Carafe, without wine or olive oil'],['software','instrument','App, no API or JSON']]){
  assert.deepEqual(plan(kind,id,{seed:82,summary}),plan(kind,id,{seed:82}));
}
assert.equal(plan('place','horizon',{seed:1,summary:'Hotel bookings. No water, no music and no garden.',surface:'auto'}).surface,'window');
assert.equal(plan('place','horizon',{seed:1,summary:'Climbing wall. No water, window or hotel.',surface:'auto'}).surface,undefined);
const temp=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-journeys-'));
try{
  const path=join(temp,'edit.txt');
  writeFileSync(path,'Site | Owner defines the opening\nStep | Owner chooses the step\nEnd | Owner defines the last screen\n');
  const custom=plan('place','horizon',{notes:path,seed:1,summary:'cinema tickets'});
  assert.deepEqual(custom.steps.map(p=>p.label),['Site','Step','End']);
  const script=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
  for (const [kind,id,summary,label] of [
    ['site','spectrum','music festival, six acts and two stages','Timetable'],
    ['product','feature','olive oil shop, taste, pick a size','Flavour'],
    ['product','cinema','Two photobook covers, order copies','Spread'],
    ['software','viewport','Search documents and help articles','Passage'],
    ['place','horizon','concert hall tickets and seats','Times'],
    ['software','instrument','API for developers, JSON response','Example']
  ]){
    const args=[script,kind,summary+', SampleWording912',...(kind==='site'?[]:['--media',kind==='software'?'ui':'photo']),'--from',id,'--seed','813','--story','--json'];
    const r=await runCheck(args,temp,20000);
    assert.equal(r.status,0,r.stderr);
    const json=JSON.parse(r.stdout);
    const {folder,through,motif}=json.picks[0].story;
    if(kind==='site')assert(motif.startsWith('art/lineup/')&&!json.picks[0].shot);
    assert(through&&printStyles(json).includes(through));
    for(const name of ['sequence.txt','index.html','body.html']){
      const s=readFileSync(join(temp,folder,name),'utf8');
      if(name==='sequence.txt')assert(s.includes(label)&&s.includes(through));
      assert(!s.includes('SampleWording912'));
    }
  }
}finally{rmSync(temp,{recursive:true,force:true})}
console.log('ok -',examples.length*32,'seeded native paths,',other.length,'adjacent subjects, negatives, explicit notes and private inputs');
