// Check what a reader can reach after the opening, including when a camera,
// chapter and independent choice compete for the same space.
import './contexts.mjs';
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { direct } from '../skills/taste-skill/scripts/direct.mjs';
import { style, printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { pageDraw } from '../skills/taste-skill/scripts/lib/page-draw.mjs';
import { patterns,pageFiles } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';

const cases=[
  ['place','Guest house with three suites and breakfast. Book a stay near walking trails.','Stay','Morning Outing',11],
  ['place','Gästehaus am See, drei Suiten, Frühstück im Garten, Fähre und Anreise, zweimal übernachten und anfragen','Stay','Morning Outing',11],
  ['place','Guided mountain hikes with a night at a hotel. Compare routes and book a tour.','Trip','Terrain',9],
  ['place','A guided walking day and a longer option. Compare departures, review a reservation.','Trip','Options',9],
  ['place','Barber studio with portraits of the team. Book your haircut.','Service','Practitioner Time',9],
  ['site','Book a service at a bicycle repair workshop with an estimate','Service','Triage Beforehand',9],
  ['place','Repair café, bring a clock and book a workbench','Service','Triage',9],
  ['site','Cycle repairs, workshop telephone and book times','Service','Time Triage',9],
  ['site','A workshop for bike repairs, select the service and a time slot','Service','Time Triage',9],
  ['site','Bicycle repair workshop, safety check 30 minutes or service 90 minutes, choose a time','Service','Time Beforehand Triage',9],
  ['place','Touring bicycle workshop, steel frames and hand tools, safety check 30 minutes or service 90 minutes, choose a time','Service','Time Triage',9],
  ['site','Book a tune-up for a bike','Service','Time Triage',9],
  ['place','Fahrradladen, Inspektion und Wartung am Rad, Termin wählen','Service','Time Triage',9],
  ['place','Bike repair workshop, learn to fix flats, choose a time for a class','Class','Places Lessons',8],
  ['site','Fahrradwerkstatt für Kinder. Reparaturkurse. Termine und Plätze buchen','Class','Materials Join',8],
  ['place','Fahrradwerkstatt mit Zeitfenster und zwei Reparaturen','Service','Time Triage',9],
  ['site','Weekend class, technique, workshop timetable and class availability','Class','Technique Lessons Places',8],
  ['site','Book two pottery classes by date','Class','Technique Places',8],
  ['place','Städtische Kochschule. Kochkurse, Zutaten, Termine und Plätze wählen.','Class','Materials Ingredients Places',9],
  ['site','Two-day screen printing workshop with a gallery. Book a place.','Class','Gallery Technique Places',9],
  ['place','Siebdruckkurs buchen. Galerie mit Arbeiten.','Class','Gallery Technique Places',9],
  ['site','Music festival. Six live acts on two stages. Save a timetable.','Event','Discovery Choices Set',9],
  ['place','Musikfestival. Sechs Bands auf zwei Bühnen. Eigener Zeitplan.','Event','Discovery Choices Set',9],
  ['site','A conference with parallel talks at two stages. Save a personal timetable.','Event','Timetable Crossing',8],
  ['site','Festival, two music stages, pottery classes, choose a timetable','Event','Choices Crossing',8],
  ['place','Film festival with seating and tickets. Programme over three days.','Bill','Seat Times',9],
  ['product','Illustrated book of ocean photographs printed in two inks. Read a sample and choose an edition.','Edition','Preview Impression',10],
  ['product','Shop for screen prints. Black frames, compare sizes, choose paper and order.','Print','Scale Border Finish',8],
  ['site','Museum store selling woodblock reproductions. Paper in three sizes and frames.','Print','Selection Scale Work',8],
  ['product','Kunstdrucke in zwei Formaten mit Bilderrahmen bestellen','Print','Border Work Order',8],
  ['product','Sold out art print in two sizes with no frame, compare paper dimensions','Print','Border Scale Order',8],
  ['product','Original olive oil labels, 500 ml each, two bottles, compare flavour, quantity and a delivery threshold','Offer','Amount Pack Bag',10],
  ['product','Loose tea, 200g per bag, steeping time, recipes and gift sets','Offer','Gift Recipe Amount',11],
  ['product','Mildes und kräftiges Olivenöl, Flaschen mit 500ml, Versand und Zutaten vergleichen','Offer','Amount',10],
  ['product','Compare coffee sizes, choose roast and quantity','Offer','Amount',10],
  ['product','Monthly coffee subscription with delivery dates','Offer','Delivery',9],
  ['place','Local bakery with pickup orders and service hours','House','Pairing',9],
  ['software','Data API for documents, JSON and Markdown, trial and usage pricing','Result','Trial Formats Usage',10],
  ['software','Schnittstelle für Artikel, JSON oder CSV, Entwickler','Result','Formats Trial',10],
  ['software','Request conversion API. Documents, Markdown, response formats and prices','Result','Trial Usage',9],
  ['software','Search city records. Copy a citation to share.','Question','Citation',9]
];
const options=(kind,summary,seed)=>({
  summary:summary+' PrivateWord495',seed,media:kind==='software'?'ui':'photo',
  ...(kind!=='software'&&{views:6,scene:'auto'})
});
const get=(kind,summary,seed,patch={})=>plan(kind,kind==='software'?'instrument':'horizon',{...options(kind,summary,seed),...patch});
// A creation tool should not be sold through reports about its users.
// The first interaction and the destination of the work should agree.
for(const [brief,id,first,part,last] of [
  ['Program drum loops in the browser, change the tempo, save a beat and compare plans.','canvas','Instrument','Parts','Keep'],
  ['Beats bauen, Tempo ändern und einen Rhythmus speichern. Preise und Hilfe.','canvas','Instrument','Bar','Keep'],
  ['Step sequencer for making music with pads. Edit one part.','canvas','Instrument','Pace','Keep'],
  ['Client proofing for photographers. Select favorites and compare images. Prices.','handoff','Set','Inspection','Review'],
  ['Kundengalerie für Fotos mit Bildauswahl und Favoriten. Tarife.','handoff','Set','Selection','Review'],
  ['Clients pick photos and leave notes for the photographer.','handoff','Set','Photographer','Review']
]){
  const drawn=new Set(),starts=new Set();
  for(let seed=0;seed<25;seed++){
    const task=direct('software',brief,{variant:seed%3,media:'ui'});
    assert.equal(task.id,id,brief);
    const book=get('software',brief,seed,{task:id,drawn});
    const names=book.steps.map(p=>p.label);
    assert.equal(names[0],first,brief);
    assert.equal(names.at(-1),last);
    assert(names.includes(part)&&names.length>=8);
    assert.equal(names.includes('Plans'),/plans|prices|preise|tarife/i.test(brief));
    assert(!JSON.stringify(book).includes('PrivateWord495'));
    starts.add(names[1]);
  }
  assert(starts.size>=4,brief);
}
for(const brief of [
  'Music analytics. Measure beats per minute and report anomalies.',
  'Heartbeat API for background jobs. Schedule every 30 minutes.',
  'Save time by browsing the latest reviews of drum machine hardware.',
  'A shop for beat makers to buy drum machines with pads and change tempo.',
  'Client invoicing software for a photo studio. Select billing terms.',
  'Bildauswahl im Archiv. Nach Fotos suchen.',
  'Save the opening hours of each shop. A delivery team that beats the traffic.'
])assert(!['Instrument','Set'].includes(get('software',brief,17).steps[0].label),brief);
console.log('ok - sound editing and client selection keep their own story, limits and alternatives');

// Count the assembled surfaces, not the number of frames in a camera move.
// The footer is separate. A transition must not replace a real decision.
for(const [kind,brief,term,options] of [
  ['site','Night trains, dates, routes and tickets','Fare'],
  ['place','Fähre zu den Inseln, Abfahrten und Tickets buchen','Boarding'],
  ['site','Airport bus timetable with seat reservation','Stops'],
  ['site','Music festival with stages, lineup, passes and entry times','Admission'],
  ['place','Open air cinema in a botanical garden with two screenings. Showtimes and tickets.','Times',{task:'time',views:7}],
  ['place','Sourdough bakery with opening hours and a bread menu','Loaf'],
  ['software','Developer API, scrape web data, validate a response','Contract'],
  ['software','Web API example. Connect a data source and check results.','Contract',{media:undefined}],
  ['portfolio','Documentary film director, watch a trailer, commissioned work','Cut',{media:'film',task:'reel',scene:undefined}],
  ['portfolio','Editorial photographer, portrait series, selected work and archive','Shortlist',{task:'contact-sheet'}]
]){
  for(let seed=0;seed<64;seed++){
    const b=get(kind,brief,seed,options);
    const linked=b.steps.filter(s=>s.linked);
    const names=b.steps.map(s=>s.label);
    assert(names.includes(term),brief+' '+names);
    assert.equal(new Set(names).size,names.length);
    assert(b.steps.length-linked.length+Number(!!linked.length)>=8,brief+' '+seed+' '+names);
    assert(!b.scene||!b.steps[b.target].linked);
    assert(!b.steps.some(s=>s.proof.includes('PrivateWord')));
    if(names.includes('Fare')){
      assert.equal(names.at(-1),'Ticket');
      assert(names.indexOf('Boarding')<names.indexOf('Arrival'));
      assert(!names.includes('Contact'));
    }
  }
}
for(const summary of [
  'Art school for model trains. Book a class and buy tickets.',
  'Ferry terminal museum exhibits, tickets and tour times',
  'Travel blog on how to book train tickets',
  'Cabin hotel near a train station. Book rooms and airport transfers.',
  'Train a team. Review support tickets.',
  'Stadtkino, Spielplan und Tickets. Anreise mit Bus oder Bahn.'
])assert(!get('site',summary,0).steps.some(s=>s.label==='Boarding'),summary);
// An interesting subject inside the brief can be the wrong business.
for(const [kind,text,id,first,term,forbid] of [
  ['site','Photo essay about the last night in a train station cinema','reading','Title','Last frame','Tickets'],
  ['place','Eine Fotoreportage über ein Kino','local','Title','Witness','Visit'],
  ['place','Coworking studio with meeting rooms. Book by the hour.','threshold','Place','Space','Stay'],
  ['site','Besprechungsräume für drei Stunden mieten','service','Place','Space','Rate'],
  ['site','Community launch party, open studios, schedule and donations','live-date','Occasion','Entry','Implication'],
  ['site','Community radio station with a schedule. Listen to past shows.','audio','Station','Archive','Replay'],
  ['place','A radio station, replay shows and pitch an idea.','calendar','Station','Propose','Brief'],
  ['software','Deployment tool. Compare commits, see which version is live, rehearse a rollback.','trigger','Release','Rollback','First edit'],
  ['software','Deployment-Plattform. Rollback auf die letzte Version.','trigger','Release','Response','Trial'],
  ['software','Cello lessons, exercises and videos from teachers.','first-result','Outcome','Routine','Edge case']
]){
  const paths=new Set();
  for(let seed=0;seed<32;seed++){
    const summary=text+' PrivateWord495';
    const chosen=direct(kind,summary,{seed,variant:seed%4});
    assert.equal(chosen.id,id,text);
    const book=get(kind,text,seed,{task:id,autoScene:true});
    const names=book.steps.map(s=>s.label),linked=book.steps.filter(s=>s.linked);
    assert.equal(names[0],first,text);
    assert(names.includes(term)&&!names.includes(forbid),names.join('/'));
    assert.equal(new Set(names).size,names.length);
    assert(names.length-linked.length+Number(!!linked.length)>=8);
    assert(!book.scene||!book.steps[book.target].linked);
    assert(!JSON.stringify({book,chosen}).includes('PrivateWord495'));
    paths.add(names.join('/'));
  }
  assert(paths.size>=3,text);
}
assert.equal(get('place','Book a night in a hotel with two meeting rooms',1).steps[0].label,'Stay');
assert.equal(get('place','Cinema tickets and dates. A photo essay about the venue.',1).steps[0].label,'Bill');
assert.equal(get('site','Kino. Kein Fotoessay über die Schließung.',1).steps[0].label,'Bill');
assert(!get('software','Tool to manage teachers and practice invoices',5).steps.some(s=>s.label==='Routine'));
{
  const summary='Deploy commits. Compare a failed release with the last working version. Rehearse a rollback.';
  const flags={story:true,media:'ui',from:'steps'};
  const draw=pageDraw('software',summary,flags);
  const starts=new Set();
  for(let seed=0;seed<128;seed++){
    const idea=direct('software',summary,{seed,media:'ui'});
    const item=style('software',summary,{...flags,seed}).picks[0];
    const args=draw.options(item);
    const book=plan('software',item.id,args);
    assert.equal(item.turn,idea.study);
    assert.equal(book.turn,idea.study);
    const page=pageFiles(book,patterns);
    assert(page.text.includes(idea.study));
    const copy=printStyles({picks:[{...item,story:{folder:'demo',cue:'',through:book.turn}}]});
    assert.equal(copy.split(idea.study).length,2);
    starts.add(book.turn);
    const names=book.steps.map(s=>s.label);
    assert.deepEqual(book.steps.filter(s=>s.linked).map(s=>s.label),['Request','Response']);
    assert(names.indexOf('Rollback')>names.indexOf('Difference'));
    assert(names.indexOf('Check')>names.indexOf('Rollback'));
  }
  assert.equal(starts.size,5);
  const [study]=starts;
  const still=get('software',summary+' No animation.',1,{study});
  assert(still.still&&!starts.has(still.turn));
  assert(!starts.has(get('software',summary,1,{study,scene:'off'}).turn));
  assert(!starts.has(get('software','A regular file importer for teams.',1,{study}).turn));
  assert.doesNotMatch(get('software',summary,1,{study:'PrivateWord495'}).turn,/PrivateWord495/);
}
assert(!get('site','A book shop with photo essays. Order now.',2).steps.some(s=>s.label==='Witness'));
const audio=direct('site','Radio show with an episode',{});
assert.equal(audio.id,'audio');
assert.equal(get('site','Radio show with an episode',0,{task:audio.id}).steps[0].label,'Piece');
assert.equal(direct('site','Music release with audio samples and two tracks',{}).id,'audio');
for(let variant=0;variant<8;variant++){
  assert.notEqual(direct('site','Indie game studio, release platforms',{variant}).id,'audio');
}
const small={summary:'A plant nursery selling shrubs',media:'photo',views:8,task:'friction',seed:22,autoScene:true,scene:'expand'};
const sparse=plan('site','horizon',small);
assert.equal(sparse.steps.length,8);
assert(sparse.scene&&!sparse.chapter);
const hotel=summary=>get('place',summary,45).steps.some(s=>s.label==='Way in');
assert(!hotel('Hotel stay'));
assert(hotel('Pension am Markt, Übernachtungen anfragen'));
assert.equal(plan('site','horizon',{...small,chapter:'reel'}).chapter,'reel');

const signatures=new Map();
for(const [kind,summary,start,expected,min] of cases){
  const paths=new Set();
  for(let seed=0;seed<32;seed++){
    const book=get(kind,summary,seed),{steps}=book;
    const names=steps.map(s=>s.label);
    assert.deepEqual(book,get(kind,summary,seed));
    assert.equal(names[0],start,summary);
    assert(steps.length>=min&&steps.length<=11,summary+' '+names);
    assert.equal(new Set(names).size,names.length);
    assert.equal(new Set(steps.map(s=>s.proof)).size,names.length);
    for(const key of expected.split(' '))assert(names.includes(key),key+' '+summary);
    assert.equal(steps.at(-1).part,'finish');
    if(names.includes('Delivery'))assert.equal(steps[names.indexOf('Delivery')].part,'work');
    for(const [i,step] of steps.entries()){
      if(i)assert.equal(patterns[step.pattern][0],step.part);
      if(step.linked)assert(!['rows','work','shelf','finish'].includes(step.part));
      if(book.scene&&i===book.target)assert(!step.linked);
    }
    const files=pageFiles(book,patterns);
    assert(!JSON.stringify({book,files}).includes('PrivateWord495'));
    paths.add(names.join('/'));
  }
  assert(paths.size>=3,summary);
  signatures.set(summary,paths.size);
}
for(const [kind,summary,avoid] of [
  ['software','Document editor with version history and rollback. Deploy the site on Vercel.','Release'],
  ['software','Website to teach database migrations and rollback in CI/CD.','Release'],
  ['software','A service that monitors deployment results. No rollback tool.','Release'],
  ['software','Mobile games with rollback netcode. Deploy on Linux.','Release'],
  ['site','Shop for a wall clock. Cart, order, print a receipt on paper.','Print'],
  ['product','Compare frames before choosing a bicycle, buy and print the invoice.','Print'],
  ['site','Sell a paper notebook. Read the fine print before payment.','Print'],
  ['product','Order a printer for art prints on heavy paper','Print'],
  ['product','Buy a book on posters with framed works and prints inside','Print'],
  ['site','Exhibition poster, gallery wall, order timed tickets','Print'],
  ['site','Poster wall in a gallery. Browse by year.','Print'],
  ['software','Download a poster, order framed prints or choose a paper size','Print'],
  ['site','Online job listings for pottery schools and classes by date','Class'],
  ['place','Wedding venue hire, film festival photography','Bill'],
  ['site','Software for bike shops, service checks and available appointments','Service'],
  ['place','Book a bike tour. A safety check is included','Service'],
  ['site','Book a ride with bike rental and annual maintenance','Service'],
  ['site','Photography studio for bikes, book a service','Service'],
  ['site','Bike repairs in a directory with available time slots','Service'],
  ['site','Bike repairs in a workshop. Service prices and delivery.','Class'],
  ['site','Upcoming product workshop, materials, tickets and time selector','Class'],
  ['place','Repair café. Visit a clockmaker.','House'],
  ['product','Coffee grinders with steel burrs and a spare cup','Offer'],
  ['portfolio','School photographs and class portraits. Book a shoot.','Class'],
  ['site','Live jazz today, not a conference with several tracks','Event'],
  ['site','City listings, no cooking classes or public workshops','Class']
])assert.notEqual(get(kind,summary,31).steps[0].label,avoid,summary);

for(const [kind,task,summary,after] of [
  ['software','before-after','Convert a file and export a PDF.','File'],
  ['portfolio','built','Built architecture projects, compare plans and enquire about commissions','Plan'],
  ['product','fit','Desk object with adjustable lengths and multiple finishes','Scale'],
  ['site','learning','Photography course with a sample assignment and a weekly practice session','Project'],
  ['place','local','Opening times and admission at the swimming baths','Day']
]){
  const names=get(kind,summary,0,{task}).steps.map(p=>p.label);
  assert(names.includes(after),names.join(' / '));
}
for(const summary of ['Document API, JSON to CSV','API for developers, JSON or JSON','API for a PDF, outputs Markdown','Document API returns JSON, no CSV'])
  assert(!get('software',summary,0).steps.some(s=>s.label==='Formats'),summary);
for(const [summary,list] of [
  ['Three short documentary films',true],['Drei Dokumentarfilme',true],['A reel of 5 films',true],
  ['Two films in three countries',false],['A short film in three parts',false],['A reel of three films, no extra imagery',true],['Films from three different directors',false]
]){
  for(let seed=0;seed<36;seed++){
    const {steps}=get('portfolio',summary,seed,{task:'reel',media:'film',views:undefined,scene:undefined});
    assert.equal(steps.some(s=>s.label==='Films'),list,summary);
    if(list)assert(!steps.find(s=>s.label==='Films').linked,summary);
    if(list)assert(steps.some(s=>s.label==='Cut'),summary);
  }
}
for(const seed of [0,5,19,261,741]){
  const repair='Touring bike repair workshop, safety check 30 minutes or service 90 minutes, choose a time';
  const pages=summary=>get('site',summary,seed,{media:undefined,views:undefined,scene:undefined,autoScene:true});
  const bike=pages(repair);
  assert.match(bike.motif,/^art\/repair\//);
  assert.equal(bike.steps.at(-1).label,'Visit');
  assert.match(bike.steps.find(s=>s.label==='Time').proof,/full slot/);
  const shop=pages('Book a bike service and safety check');
  assert.match(shop.motif,/^art\/repair\//);
  assert.match(shop.steps.find(s=>s.label==='Time').proof,/end time/);
  assert(!shop.steps.some(s=>s.label==='Next session'));
  assert(!pages('Bicycle repair workshop and delivery. Service prices.').steps.some(s=>s.label==='Next session'));
  for(const job of ['Bike workshop, check and choose a time','Workshop directory with classes by date','A service practice for translators'])
    assert(!pages(job).steps.some(s=>s.label==='Next session'),job);
  const timetable=pages('Cooking classes with dates to book').steps.find(s=>s.label==='Next session');
  assert.match(timetable.proof,/dates/);
  assert.doesNotMatch(timetable.proof,/follow-up/);
  assert(!pages('Festival, live acts on one stage, personal timetable').steps.some(s=>s.label==='Conflict'));
  // The overlap is information on the same axis. A second section makes
  // visitors match the sets again, especially when editing a saved plan.
  for(const brief of [
    'Music festival two stages six acts save an evening with time conflicts',
    'Conference with parallel talks, edit a personal timetable',
    'Musikfestival auf zwei Bühnen, eigener Zeitplan und Überschneidungen'
  ]){
    const {steps}=pages(brief);
    const program=steps.filter(s=>s.label==='Timetable');
    assert.equal(program.length,1,brief);
    assert.equal(program[0].part,'work',brief);
    assert.match(program[0].proof,/clashes.*save and edit.*link directly/i);
    assert(!steps.some(s=>s.label==='Conflict'||s!==program[0]&&/timetable|clashes|timeline/i.test(s.proof)),brief);
    assert.equal(steps.filter(s=>s.part==='work').length,1,brief);
    assert(steps.length>=8);
  }
  const plain=pages('Music festival two stages with show times for all bands').steps;
  assert.equal(plain.find(s=>s.label==='Timetable').part,'rows');
  assert(!plain.some(s=>/save and edit/.test(s.proof)));
  for(const [brief,match,other] of [
    ['Festival with bands on two stages and a personal timetable','Discovery','Conflict'],
    ['Screen printing workshop. Choose a date and browse the gallery.','Gallery','Next session']
  ]){
    const {steps}=pages(brief);
    assert(steps.some(s=>s.label===match),brief);
    assert(!steps.some(s=>s.label===other),brief);
    const linked=steps.filter(s=>s.linked);
    assert(steps.length-linked.length+Number(!!linked.length)>=8,brief);
  }
  for(const brief of ['Time management conference, two stages for talks','Festival with live acts on one stage'])
    assert(!pages(brief).steps.some(s=>s.label==='Discovery'),brief);
  assert(!pages('Choose a pottery class by date. No gallery.').steps.some(s=>s.label==='Gallery'));
  const hand=pages('Weekend class, technique, workshop timetable and class availability');
  assert.match(hand.motif,/^art\/class\//);
}
// The same stock should support a use, a real measure and one bag.
// An ingredient list or an original label does not establish a producer.
const served=new Set();
for(let seed=0;seed<32;seed++){
  const oils=get('product','Original olive oil labels. Compare two bottles, quantity and shipping costs.',seed);
  const proof=k=>oils.steps.find(s=>s.label===k).proof;
  assert.match(proof('Amount'),/remainder/);
  assert.match(proof('Contents'),/threshold/);
  assert.match(proof('Method'),/label/);
  assert.match(proof('Tasting'),/aroma|texture/);
  assert(!oils.steps.some(s=>s.label==='Source'));
  assert.doesNotMatch(oils.turn,/source/);
  const names=oils.steps.map(s=>s.label);
  assert.equal(names.indexOf('Tasting')+1,names.indexOf('Method'));
  assert(!names.includes('Match')&&!names.includes('Side by side'));
  assert.notEqual(Math.abs(names.indexOf('Pack')-names.indexOf('Amount')),1);
  const alt=names.filter(s=>['In use','Value'].includes(s));
  assert.equal(alt.length,1);
  served.add(alt[0]);
}
assert.equal(served.size,2);
const grocery=s=>get('product',s,6).steps;
for(const brief of ['Compare two coffees, ground or whole bean','Small-batch honeys with labels']){
  const steps=grocery(brief);
  assert(steps.some(s=>s.label==='Flavour'),brief);
  assert(!steps.some(s=>s.label==='Source'||/different meal/.test(s.proof)),brief);
}
for(const brief of [
  'Cinema, choose film, day and two seats',
  'Kino, zwei Spieltage, drei Filme. Zwei Sitzplätze wählen und den Preis prüfen.',
  'Stadtteilkino mit Saalplan. Sitzplatz buchen.',
  'Programmkino, Platzwahl für mehrere Vorstellungen'
]){
  for(let seed=0;seed<32;seed++){
    const steps=get('place',brief,seed).steps.map(s=>s.label);
    assert(steps.indexOf('Seat')>steps.indexOf('Times'),brief);
    assert(steps.indexOf('Seat')<steps.indexOf('Tickets'),brief);
    assert.equal(steps.filter(s=>s==='Times').length,1);
  }
}
for(const brief of ['Kino am Platz, zwei Filme','Sitzung zum Programm im Kino'])
  assert(!get('place',brief,3).steps.some(s=>s.label==='Seat'));
const role=get('portfolio','Wayfinding design and two projects with route comparisons',6,{task:'wayfinding'}).steps;
assert.match(role.find(s=>s.label==='Distance').proof,/mount\.mjs/);
assert(!role.some((s,i)=>s.part==='rows'&&role[i-1]?.part==='shelf'));
assert.match(grocery('Olivenöl, Zutaten und Mengen').find(x=>x.label==='Method').proof,/ingredient/);
assert.match(grocery('Coffee from a single farm').find(x=>x.label==='Source').proof,/origin/);
assert(grocery('Olivenöl, Zutaten und Mengen').some(x=>x.label==='Ingredients'));
assert(grocery('Kaffee, Mahlgrad und Menge').some(x=>x.label==='Preparation'));
assert.match(grocery('Kaffee aus der Rösterei, Mahlgrad').find(x=>x.label==='Serving').proof,/verified/);
assert(!grocery('Tea with a gift card').some(x=>x.label==='Gift'));
assert(!grocery('Coffee grinder, 250g hopper, compare two settings').some(x=>x.label==='Amount'));
assert.deepEqual(get('place','Booking a hotel. No breakfast or walking trails.',92),
  get('place','Booking a hotel.',92));
const work=plan('dashboard','proof',{summary:'Book a guesthouse with three rooms and breakfast. Walking trails.',seed:3});
assert.equal(work.steps.length,4);
assert(!work.scene&&!work.chapter);
console.log('ok -',signatures.size*32,'seeded story expansions, task constraints, adjacent subjects and controls');

// A proofing site has a decision about a photo of its own. It still
// needs work between the opening and the close on a live UI brief.
for(const summary of [
  'Photography proofing albums favorites feedback client gallery compare and review details of photos',
  'Bildauswahl für Kunden. Bilder in einer Kundengalerie vergleichen und die Auswahl übertragen.'
]){
  for(let seed=0;seed<28;seed++){
    const {steps}=plan('software','diptych',{summary,seed,task:'handoff',media:'ui'});
    assert(steps.some(s=>s.label==='Selection'&&!s.linked&&s.part==='work'),summary);
    const count=steps.filter(s=>s.linked).length;
    assert(steps.length-count+Number(!!count)>=8);
  }
}
for(const [kind,media,summary] of [
  ['site','data','Museum guides science exhibit distances compare the planets and their orbits education'],
  ['product','model','Synthesizer audio sampling music loops pads oscillator tone compare performance orders presets']
]){
  const drawn=new Set();
  const picks=Array.from({length:6},(_,seed)=>plan(kind,'horizon',{seed,summary,media,drawn}).chapter);
  assert(picks.includes('transfer')&&picks.includes('track'),picks.join('/'));
}
console.log('ok - proofing decisions and shared values in data and model studies');
