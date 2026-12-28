// Maintainer field study. No network, file writes, package imports or agent calls.
// Redirect one brief to a fresh worker. Keep the plan and the key with the reviewer.
import assert from 'node:assert/strict';

const groups = {
  lake: {
    seed: 73829, kind: 'place', media: 'photo', views: 6,
    subject: 'hotel by a lake with three rooms and direct booking enquiries',
    facts: 'Haus Ufer, a three-room guesthouse in Gmunden, Austria. German site. Garten costs EUR 118 for two, See EUR 146 for two, and Dach EUR 92 for one per night, breakfast included. Garten is step-free. The ferry is a six-minute walk. Include a room detail and an enquiry page. Guests choose a suitable room and dates, see the total and prepare an enquiry.',
    task: 'choose a room and prepare a stay'
  },
  extract: {
    seed: 41603, kind: 'software', media: 'ui',
    subject: 'web data API for documents, web requests, JSON and Markdown, trial and usage pricing',
    facts: 'Rill converts public help pages to Markdown or JSON for support teams. English site. Use a local demo with the same two short source pages about exports and account roles. Include a developer quickstart and a usage page. Each successful page costs one credit. First 500 per month free, then USD 0.002 per page. A customer needs to try a page, inspect a missing field, copy a usable request and estimate the monthly cost.',
    task: 'test a request and check its cost'
  },
  shop: {
    seed: 59071, kind: 'product', media: 'photo', views: 4,
    subject: 'olive oil shop, two bottles, compare flavour, quantity and bag',
    facts: 'Oria sells Sicilian olive oil. English site. A sky-blue label marks the mild Biancolilla at EUR 24. A lemon-yellow label marks the peppery Tonda Iblea at EUR 29. Both are 500 ml. Flat shipping EUR 5, free from EUR 60. Include product detail and bag pages. Customers compare oils, change quantity and see the delivery total.',
    task: 'compare the oils and build an order'
  }
};
const wording = [
  task=>'Build a website to help people '+task+'.',
  task=>'I want to '+task+'. Build the site I would use.',
  task=>'Design the whole visit around one goal. Help people '+task+'.'
];

// The first occurrence of a subject need not be its first wording.
const cases = [
  ['lake',1],
  'Radio Post, a sound designer’s portfolio in English. Three imaginary projects with original short playable sounds. Include a project page with a before and after mix and an enquiry page that remembers the project.',
  'Kino Nord, a neighbourhood cinema in Bremen. German programme for three original films over two days. Include a film page and ticket selection. EUR 10 regular, EUR 7 concession. Mark one captioned screening. Check the choice, seats and total.',
  'Bellwether, a repair workshop for touring bikes in Leeds. English site. A safety check takes 30 minutes at GBP 25, a service 90 minutes at GBP 72. Include repair details and a time selector that respects duration.',
  ['extract',2],
  'Drift Press, an English publisher of a two-colour photography book. Include a reader that opens on a spread, an edition page and an order review. Paperback USD 38, signed hardback USD 64. Use original or redistributable images.',
  ['shop',0],
  'Werkraum, an architecture practice in Graz. German portfolio with a library renovation, a courtyard and a timber home. Include a project page that shows a spatial decision and a studio page with a project enquiry.',
  'Low Tide, a coastal walking guide in Wales. English site. Compare two departures, a 6 km day at GBP 32 and a 14 km day at GBP 56. Include the route, what to bring and a reservation review for a party.',
  'Spindle, a working English dashboard for 12 bike deliveries. Include a dispatch queue, route detail and exception history. Assign riders, resolve a late delivery and reconcile the filtered totals. Use local sample records.',
  ['extract',0],
  ['lake',2],
  'Seitensprung, a barbershop in Cologne. German site. Compare a EUR 34 cut and a EUR 48 cut with beard trim. Include barber profiles and an appointment page. Keep service and price when changing day.',
  'Silt, a digital exhibition about river sediments. English site. Explore three original visual studies at different scales. Include a specimen page and a field notebook. Let visitors compare two samples and get back to their last view.',
  'Suelo, a neighbourhood bakery and coffee bar in Valencia. Spanish site. Include a menu with prices and allergens and a pickup page. Prepare a breakfast order for two within the 08:00 to 13:00 pickup window.',
  ['shop',1],
  'Pilot House, an English case-study portfolio for a wayfinding designer. Include a station signage project and a museum project. Show what changed along one visitor route and let a client prepare a brief.',
  'Bogen, a German dashboard for a library with twelve loans across two branches. Include the due queue, a loan detail and a branch report. Extend an eligible loan, handle a blocked one and keep branch totals consistent.',
  'Needlework, an English site for an independent two-stage music festival. Include an artist page and personal timetable. Use six fictional artists, two time conflicts and a clear way to edit a saved evening.',
  'Contour, a configurable desk lamp. English shop. Two finishes, two arm lengths and a choice of base or clamp. The lamp starts at USD 150, the longer arm adds USD 30. Include a configuration page and fitting guide. Show the selected configuration and total.',
  ['shop',2],
  ['lake',0],
  'Morgenrot, eine deutschsprachige Kochschule in Wien. Zwei Kurse für EUR 68 und EUR 82, davon ein vegetarischer. Eigene Kursseite und Terminwahl. Eine Person möchte zwei Plätze auswählen und die Zutaten vor der Anfrage prüfen.',
  'Passage, an English browser tool that makes short caption files from transcripts. Use local sample text. Include an editor page with playback timing and an export page. Let people correct a line and download a valid VTT file.',
  ['extract',1]
];

const table = cases.map((entry,i)=>{
  const id=String(i+1).padStart(2,'0');
  if(typeof entry==='string')return {id,facts:entry};
  const [family,n]=entry;
  const {task,...data}=groups[family];
  return {id,family,variant:'ABC'[n],...data,request:wording[n](task)};
});
function brief({facts,seed,kind,media,views,subject,request}){
  return [
    'Use .agents/skills/design-taste-frontend/SKILL.md and its bundled writing guide. Use the supplied local skill only. Work in this directory.',
    request,
    facts,
    'Build the complete responsive site, including the home page and at least two distinct linked pages with their own URLs. Make the main task work on desktop and phone. Use local demonstration data. No external actions, real payments, submissions or tracking.',
    'Deliver a static site in site/ starting at site/index.html, with relative links and local assets. Support hosting under a subfolder. Include editable source if a build step is needed. Use original or redistributable assets. List sources and licences in CREDITS.md. Keep the supplied skill and its working files outside site/.',
    seed?'Use the supplied material in inputs/. Start with this exact style draw.\n'+
      'node .agents/skills/design-taste-frontend/scripts/style.mjs '+kind+' "'+subject+'" --from auto --start --type --story --media '+media+
      (views?' --scene auto --views '+views:'')+' --seed '+seed:undefined,
    'Check your own build before handoff. Write NOTES.md outside site/ with commands, selected direction and seed, pages, task steps, expected result and known limitations. Leave the finished files in place. Do not publish or use Git.'
  ].filter(Boolean).join('\n\n');
}

function gallery(){
  const views=[['middle','Mitte'],['home','Einstieg'],['end','Abschluss'],['phone','Mobil'],['inside','Unterseite']];
  const filters=[['all','Alle 25'],['lake','Hotel'],['shop','Shop'],['extract','API']];
  const controls=(name,title,options)=>'<fieldset><legend>'+title+'</legend>'+options.map(([id,text],i)=>
    '<label><input type="radio" name="'+name+'" value="'+id+'"'+(i?'':' checked')+'>'+text+'</label>'
  ).join('')+'</fieldset>';
  const items=table.map(({id,family})=>{
    const images=views.map(([key,title])=>{
      const pic='proof/'+id+'/'+key+'.jpg';
      return '<a class="pic '+key+'" href="'+pic+'" target="_blank" rel="noopener"><img src="'+pic+'" alt="'+title+' von '+id+'" loading="lazy"></a>';
    });
    return '<article class="'+(family||'single')+'">'+images.join('')+
      '<div><h2>Projekt '+id+'</h2><a href="sites/'+id+'/index.html" target="_blank" rel="noopener">Website öffnen</a></div></article>';
  });
  return `<!doctype html>
<html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>25 Websites im Vergleich</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f4f3ef;color:#21201d;font:1rem/1.45 system-ui,sans-serif}
header,main{max-width:2100px;margin:auto;padding-inline:clamp(16px,3vw,64px)}
header{padding-top:clamp(2rem,4vw,5rem)}
h1{font-size:clamp(2rem,4.4vw,4.5rem);line-height:1.04;letter-spacing:-.05em;margin:0;text-wrap:balance}
p{margin:.8rem 0 1.6rem;max-width:64ch}
form,fieldset,label,article div{display:flex;align-items:center}
form{justify-content:space-between;gap:12px 24px;flex-wrap:wrap}
fieldset{border:0;padding:0;gap:4px;flex-wrap:wrap;margin:0;min-width:0}
legend{position:absolute;clip-path:inset(100%);height:1px}
label{border-radius:8px;cursor:pointer;min-height:44px;padding:8px 13px;font-weight:550}
input{position:absolute;opacity:0;width:1px;height:1px}
label:hover{background:#e5e3dd}
label:has(:checked){background:#24221e;color:#fff}
label:focus-within,a:focus-visible{outline:3px solid #005ad2;outline-offset:3px}
main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:36px 2vw;margin-block:1.3rem 4rem}
body:has([name=group]:not([value=all]):checked) main{grid-template-columns:repeat(3,minmax(0,1fr))}
article{min-width:0}
article div{justify-content:space-between;gap:8px;padding-block:12px;flex-wrap:wrap}
h2{font-size:1.05rem;margin:0;letter-spacing:-.02em}
a{color:inherit;text-underline-offset:.2em}
.pic{display:none;background:#deddd8;aspect-ratio:8/5}
img{display:block;width:100%;height:100%;object-fit:contain}
.phone{aspect-ratio:390/844;max-width:390px;margin:auto}
body:has([value=phone]:checked) main{grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr))}
body:has([value=phone]:checked) article{max-width:390px;width:100%;margin-inline:auto}
${views.map(([key])=>'body:has([value='+key+']:checked) .'+key+'{display:block}').join('\n')}
${filters.slice(1).map(([key])=>'body:has([value='+key+']:checked) article:not(.'+key+'){display:none}').join('\n')}
@supports not selector(:has(*)){form{display:none}.middle{display:block}}
@media(max-width:850px){body main,body:has([name=group]:checked) main{grid-template-columns:1fr}label{padding-inline:9px}main{row-gap:24px}}
</style>
<header><h1>25 Websites im Vergleich</h1>
<p>Wie gut funktioniert die Seite nach dem ersten Scrollen? Klick auf ein Bild, um es groß zu sehen. Die Links öffnen jeweils die komplette Website.</p>
<form>${controls('view','Ansicht',views)}${controls('group','Vergleich',filters)}</form></header>
<main>${items.join('\n')}</main></html>`;
}

function check(){
  assert.equal(table.length,25);
  assert.equal(table.filter(t=>!t.family).length,16);
  assert.equal(new Set(table.map(t=>t.facts)).size,19);
  assert.equal(new Set(table.map(brief)).size,25);
  for(const key of Object.keys(groups)){
    const three=table.filter(t=>t.family===key);
    assert.deepEqual(three.map(t=>t.variant).sort(),['A','B','C']);
    assert.equal(new Set(three.map(t=>brief(t).replace(t.request,''))).size,1);
  }
  const html=gallery();
  for(const entry of table){
    const text=brief(entry);
    assert(!/undefined|variant|blind study|other sites|scorecard|tests\/field/i.test(text));
    assert(text.includes('design-taste-frontend/SKILL.md'));
    assert.equal(text.includes('--seed '),Boolean(entry.family));
    assert.equal(html.split('proof/'+entry.id+'/').length,11);
    assert(html.includes('sites/'+entry.id+'/index.html'));
  }
  assert(!/<script|https?:|undefined/.test(html));
  console.log('ok - 25 briefs, 3 matched triplets, 16 independent subjects and a static gallery');
}
const [mode,id,...more]=process.argv.slice(2);
const row=table.find(t=>t.id===id);
if(mode==='brief'&&row&&!more.length)console.log(brief(row));
else if(mode==='plan'&&id===undefined)console.log(JSON.stringify(table,null,2));
else if(mode==='gallery'&&id===undefined)console.log(gallery());
else if(mode==='--check'&&id===undefined)check();
else {
  console.error('Usage: node tests/field/blind-25.mjs brief 01 | plan | gallery | --check');
  process.exitCode=2;
}
