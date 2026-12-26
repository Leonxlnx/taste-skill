// node tests/progression.mjs
import assert from 'node:assert/strict';
import { cuts, replay } from '../skills/taste-skill/scripts/lib/progression.mjs';
import { expressive, series } from '../skills/taste-skill/scripts/lib/series.mjs';
import { pageFiles, patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { pageDraw } from '../skills/taste-skill/scripts/lib/page-draw.mjs';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { purpose } from '../skills/taste-skill/scripts/lib/purpose.mjs';
import { extend } from '../skills/taste-skill/scripts/lib/continuation.mjs';
import { storyWords } from '../skills/taste-skill/scripts/lib/journey.mjs';
import { style } from '../skills/taste-skill/scripts/style.mjs';

// Each alternate is reachable from its own entrance. Every old bond
// disappears unless both of its exact endpoints still meet.
let trials=0;
for(const [key,orders] of Object.entries(cuts)){
  const all=orders.split(' ');
  assert.equal(new Set(all).size,all.length,key);
  const n=all[0].length;
  const ids='1234567'.slice(0,n);
  for(const order of all){
    assert.equal([...order].sort().join(''),ids,key+'/'+order);
    const first=order[0];
    const start=first+[...ids.replace(first,'')].reverse().join('');
    const pairs='12 34';
    const path={key,order:start,pairs,steps:[...'0'+start+'9'].map(label=>({label,bond:2}))};
    const found=new Set();
    for(let i=0;i<64;i++){
      const changed=replay(structuredClone(path),i);
      assert.equal(changed.steps.map(s=>s.label).join(''),'0'+changed.order+'9');
      assert.equal(changed.order[0],first);
      if(changed.order===start)continue;
      changed.steps.slice(1,-1).forEach((row,j)=>{
        const id=changed.order.slice(j,j+2);
        assert.equal(row.bond,id==='12'?2:id==='34'?1:undefined,order);
      });
      found.add(changed.order);
    }
    assert(found.has(order)||order===start,key+'/'+order);
    trials++;
  }
}
assert(expressive({summary:'cinematic photo tour'}));
assert(!expressive({summary:'cinematic photos but quiet transitions'}));
assert(!expressive({summary:'Awwwards',pace:'calm'}));

const prompts=[
 ['site','photo','Museum exhibition of archival photographs, admission, hours and visit plan','Work','Observation'],
 ['site','photo','Guided photography trips, two tours, choose a departure and save a packing list.','Day out','Terrain'],
 ['site','photo','Six archival recordings of whales. Library of sounds, listen, compare and pick a track.','Observation','Context'],
 ['product','type','First variable font from independent type foundry, test, choose a style and buy a licence for desktop or web.','Use','Source'],
 ['software','model','Tool for 3D lettering. Let people type a word, shape the edges and save a PNG.','Control','Detail'],
 ['software','ui','Cron job monitoring with alerts for missing runs, failures and unusual duration.','Window','Silence'],
 ['software','ui','An open source request tracer for parallel calls with overlapping spans.','Request','Overlap'],
 ['software','ui','Analysis and budget planning with optional payment frequencies, change a filter.'],
 ['portfolio','work','Architecture and graphic design portfolio. Describe a museum project, show photos and get in touch with the studio.']
];
let changed=0,passes=0;
for(const [kind,media,brief,from,to] of prompts){
  const flags={story:true,type:true,media,from:'auto',pace:'showcase',...(['photo','work'].includes(media)?{views:9}:{})};
  const old=new Set(),fresh=new Set();
  for(let seed=0;seed<96;seed++){
    const settings={...flags,seed};
    const draw=pageDraw(kind,brief,settings);
    const [p]=style(kind,brief,settings).picks;
    // Each run is a fresh sheet. Successive draws share an entrance history.
    const cfg={...draw.options(p),drawn:undefined};
    assert.equal(cfg.pace,'showcase');
    const page=plan(kind,p.id,cfg);
    const before=plan(kind,p.id,{...cfg,pace:'normal'});
    const labels=p=>p.steps.map(s=>s.label);
    const a=labels(page),b=labels(before);
    old.add(b.join('/'));
    fresh.add(a.join('/'));
    assert.equal(a[0],b[0]);assert.equal(a[1],b[1]);assert.equal(a.at(-1),b.at(-1));
    assert.deepEqual([...a].sort(),[...b].sort());
    assert.deepEqual(labels(plan(kind,p.id,cfg)),a);
    if(from&&b.includes(from)&&b.includes(to)){
      assert(a.indexOf(from)<a.indexOf(to),a);
      const n=a.indexOf(from);
      if(b.indexOf(from)+1===b.indexOf(to)&&before.steps[b.indexOf(from)].bond){
        assert.equal(n+1,a.indexOf(to),a);
        assert(page.steps[n].bond);
      }
    }
    if(a.join('/')!==b.join('/'))changed++;
    const calm=plan(kind,p.id,{...cfg,pace:'calm'});
    assert.deepEqual(labels(calm),b);
    assert(calm.calm&&!calm.carry&&!calm.scene&&!calm.chapter&&!calm.surface);
    const note=pageFiles(calm,patterns).text;
    assert(note.includes('Only animate replies to input.'));
    assert(!note.includes('Try the '+calm.move+' in'));
    page.series=series(page,cfg);
    const {text}=pageFiles(page,patterns);
    let at=-1;
    for(const cue of page.series.cues){
      const offset=text.indexOf(cue);
      assert(offset>at,cue);
      at=offset;
    }
    const last=text.indexOf(a.at(-1)+' (piece-');
    assert(last>at);
    for(const [i,row] of page.steps.entries()){
      if(!['rows','aside'].includes(row.part))continue;
      const start=text.indexOf(row.label+' (piece-'+(i+1)+')');
      assert(start>=0);
      const block=text.slice(start,text.indexOf('\n\n',start));
      assert(!page.series.cues.some(c=>block.includes(c)),block);
    }
    passes++;
  }
  assert(fresh.size>old.size,[kind,brief,old.size,fresh.size]);
}
assert(changed>passes/3);
console.log('ok -',trials,'authored cuts,',passes,'paired sequences, quiet controls and protected facts');


// Distinguish the product from instructions about the campaign's art.
const draft=brief=>purpose('software',storyWords(brief))?.key;
for(const brief of [
  'Design a launch site and working editor for a tool that turns a word into 3D lettering. Let people try a word and export a transparent PNG.',
  'Werkzeug für 3D-Schrift. Buchstaben drehen und als PNG exportieren.',
  'Set metal, lighting and extrusion for a word, save a PNG or send to a 3D app. No login.',
  'Wort extrudieren, als STL speichern.',
  'A free photo editor for teams. Show the paid plans.',
  'Video editor for mobile. Cut and arrange clips.',
  'Ein Bildeditor für den Browser.'
])assert.equal(draft(brief),'artwork',brief);
for(const brief of [
  'Design a landing page for a storage tool that accepts PNG photos.',
  'Aluminium extrusion for factory signs. Download a logo.',
  '3D word processing with PNG templates.',
  'Photo recognition API for developers. Upload PNG images.',
  'Photo editor analytics dashboard. Track selected filters.',
  'Animate SVG icons on a product page for printers.',
  'Use an animated logo and SVG icons on the landing page for a project tracker.',
  'Landingpage für eine Galerie. Zeige Bilder, Logo und SVG-Icons.',
  'A gallery where clients select their favourite photos for approval.',
  'A service for teams to monitor scheduled jobs and export reports.'
])assert.notEqual(draft(brief),'artwork',brief);
function offers(s){
  const found=[];
  extend('software',storyWords(s),5,['Start','Real input','Coverage','Output','Finish'].map(label=>({label})),(a,b,label)=>found.push(label),0);
  return found.includes('Recipient');
}
for(const brief of ['Let people try a word','Made for small teams','A database for shared hosting','Einfach für Teams'])
  assert(!offers(brief),brief);
for(const brief of ['Invite a colleague','Share the report','Dateien teilen','Kollegen einladen'])
  assert(offers(brief),brief);
console.log('ok - art tools, campaign imagery and explicit recipients');
