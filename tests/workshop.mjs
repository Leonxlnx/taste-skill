// node tests/workshop.mjs
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { workshop } from '../skills/taste-skill/scripts/lib/workshop.mjs';
import { editions } from '../skills/taste-skill/scripts/lib/series.mjs';
import { annotate } from '../skills/taste-skill/scripts/lib/studies.mjs';
import { printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { runCheck } from './run-check.mjs';

const media={p:'photo',w:'work',u:'ui',m:'model',d:'data',t:'type',f:'film',x:undefined};
const actions=new Set(),modes=new Set();
let total=0,helped=0;
for(const [set,name] of editions)for(const letter of set.replace(/\d/g,'')){
  assert(letter in media);
  for(const subject of ['request','listen','work','print','object']){
    const opts={media:media[letter],pace:'showcase',views:Math.max(3,Number(set.match(/\d/)?.[0]??1))};
    const pick={seed:2432775843,kind:'site',story:{edition:name},detail:{id:subject+'-2'}};
    for(const pace of ['calm','still','normal',undefined])
      assert.equal(workshop(pick,{...opts,pace}),undefined);
    assert.equal(workshop({...pick,kind:'dashboard'},opts),undefined);
    assert.equal(workshop(pick,{...opts,scene:'off'}),undefined);
    assert.equal(workshop({...pick,story:{}},opts),undefined);
    total++;
    const help=workshop(pick,opts);
    annotate(pick,opts);
    assert.equal(help,pick.tool);
    assert.equal(help,workshop(pick,{...opts,pace:undefined,summary:'immersive Awwwards launch'}));
    assert.equal(workshop(pick,{...opts,pace:undefined,summary:'quiet website'}),undefined);
    if(!help)continue;
    helped++;modes.add(name);
    assert(help.length<=228&&help.length>55&&!/[\n;<>]/.test(help));
    const file=help.match(/\b([a-z]+\.mjs)\b/g);
    assert.equal(file?.length,1);
    const path=(help.includes('scripts/')?'scripts/':help.includes('assets/sequence/')?'assets/sequence/':'assets/continuity/')+file[0];
    assert(existsSync(new URL('../skills/taste-skill/'+path,import.meta.url)),path);
    actions.add(path);
    if(/layers|decal|peek|panels|exhibit|handoff|spread/.test(path))assert('pw'.includes(letter));
    if(/paper|solid|contour/.test(path))assert('tw'.includes(letter));
    if(/exhibit/.test(path)){
      for(const size of [1,2])assert(!workshop(pick,{...opts,views:size})?.includes('exhibit'));
    }
    if(letter==='u'||letter==='d')assert(!/mark\.png|photo\.jpg/.test(help));
  }
}
assert(actions.has('scripts/spread.mjs'));
for(const name of ['album','diptych','negatives','horizon']){
  const pick={kind:'site',story:{edition:name},detail:{id:'work-1'},seed:7};
  for(const views of [1,2,3,5,8,9,24]){
    const hint=workshop(pick,{media:'photo',pace:'showcase',views});
    assert.equal(!!hint?.includes('scripts/spread.mjs'),views>=3&&views<=8);
    if(views===5)assert(hint.includes(name==='negatives'?'--mode strip':'--mode spread'));
  }
}
{
  const pick={kind:'software',story:{edition:'field'},seed:0};
  const cues=[
    ['ui','Inspect a detail in the screenshot','inlay'],
    ['photo','Foto mit Lupe','inlay'],
    ['type','Hand woven lettering','kinotype'],
    ['type','Gewebte Buchstaben','kinotype'],
    ['data','Replay the trace for two tasks','chronicle'],
    ['ui','Laufzeit pro Aufgabe und Zeitbudget','chronicle'],
    ['film','Foley demo for a silent short','takes'],
    ['ui','Kurze Szenen vertonen','takes'],
    ['work','Articulated cut-outs','hinge'],
    ['work','Papierfigur mit Flügeln','hinge'],
    ['photo','Rotate the horizon in a photograph','roll'],
    ['photo','Die Kamera um einen festen Drehpunkt drehen','roll'],
    ['ui','Reformat a poster for three aspect ratios','reflow'],
    ['type','Plakat in zwei Formaten','reflow'],
  ];
  for (const [media,summary,name] of cues) {
    const opt={media,pace:'showcase',summary};
    if (['inlay','kinotype','chronicle'].includes(name)) {
      const used=a=>workshop(pick,a)?.includes(name+'.mjs');
      assert(!used({...opt,summary:'without '+summary}));
      assert(!used({...opt,scene:'off'}));
      assert(!used({...opt,pace:'still'}));
      if (name==='kinotype') assert(!used({...opt,display:'client'}));
    }
    const hint=workshop(pick,{media,pace:'showcase',summary});
    assert(hint?.startsWith('See '+name+'.mjs in assets/continuity/README.md.')&&hint.length<=228,hint);
    assert.equal(workshop(pick,{media,pace:'calm',summary}),undefined);
    assert(existsSync(new URL('../skills/taste-skill/assets/continuity/'+name+'.md',import.meta.url)));
  }
  for(const summary of ['Album of music recordings','Paper poster','Without audio, a foley studio','Foley lab, ohne Ton','Pilot turns towards the terminal','Publish a book in two formats']) {
    assert(!/\b(?:takes|roll|hinge|reflow)\.mjs/.test(workshop(pick,{media:'work',pace:'showcase',summary})||''));
  }
}

assert(actions.size>=12);
assert(modes.size>=44);
console.log('ok -',helped,'of',total,'pairings suggest one tool across',modes.size,'directions and',actions.size,'working files');

{
  const pick={kind:'site',story:{edition:'field'},detail:{id:'work-1'},seed:0};
  const text=(summary,media='data',pace='showcase')=>workshop(pick,{media,pace,summary})||'';
  assert.match(text('48 screenings by day'),/units\.mjs --layout seats --mark ticket --seed 0/);
  assert.match(text('Jobs by status','ui'),/units\.mjs --layout block --seed 0/);
  assert.match(text('240 Exponate nach Fundort'),/units\.mjs/);
  for (const summary of ['jobs, no charts','runs per day, trend','tickets by price','jobs total 25%','241 Exponate','17,000 records','0 runs','millions of jobs','sales figures','events ohne Diagramme']){
    assert(!text(summary).includes('units.mjs'),summary);
  }
  for(const media of ['work','photo','type','film','model'])assert(!text('12 events',media).includes('units.mjs'));
  for(const pace of ['calm','normal','still'])assert(!text('12 events','data',pace));
  for(const edition of ['tiles','field','signal','exception','repeat','proofsheet']){
    pick.story.edition=edition;
    const hint=text('26 samples by species');
    assert(hint.length<=228&&hint.includes('units.mjs')&&!hint.includes('species'));
  }
  console.log('ok - actual grouped records only, in compatible stories');
}

{
  const pick={kind:'site',story:{edition:'layers'},detail:{id:'work-1'}};
  const trial=(summary,media='work')=>workshop(pick,{media,pace:'showcase',summary});
  for(const s of ['lunar orbit','projection of a planetary map','Mondoberfläche','equirectangular relief'])
    assert.match(trial(s),/globe\.mjs/);
  for(const s of ['sustainable global fashion','Moon Festival','An API for maps','Blue planet','Earth Day'])
    assert.doesNotMatch(trial(s),/globe\.mjs/);
  for(const s of ['text over the photo','stable focal point','Bildausschnitt prüfen','avoid covering the handle'])
    assert.match(trial(s),/focus\.mjs/);
  for(const s of ['photography book','focus on pricing','product comparison','photo and description'])
    assert.doesNotMatch(trial(s),/focus\.mjs/);
  assert.doesNotMatch(trial('image overlay','ui'),/focus\.mjs/);
  assert.doesNotMatch(trial('lunar orbit','type'),/globe\.mjs/);
  const album=(summary,views=5,media='photo')=>workshop(pick,{media,views,pace:'showcase',summary});
  for(const name of ['photo essay','Photo series','Fotoreportage','Use the same photos']){
    assert.match(album(name),/photoEditions/);
    assert.doesNotMatch(album(name,2),/photoEditions/);
    assert.doesNotMatch(album(name,4,'ui')||'',/photoEditions/);
  }
  assert.doesNotMatch(album('time series of stars'),/photoEditions/);
}

const path=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-tool-'));
try{
  const args=[path,'portfolio','Print archive for twelve photographic works testWord117','--media','work','--views','12','--from','auto','--seed','709','--story','--pace','showcase','--count','3','--json'];
  const run=await runCheck(args,root,70000);
  assert.equal(run.status,0,run.error?.message||run.stderr);
  const output=JSON.parse(run.stdout),rendered=printStyles(output);
  assert.equal(output.picks.length,3);
  assert(output.picks.some(p=>p.tool),JSON.stringify(output.picks.map(p=>p.story?.edition)));
  for(const p of output.picks) {
    assert(p.research&&p.story?.edition);
    assert.equal(p.tool,workshop(p,{media:'work',views:12,pace:'showcase'}));
    if(p.tool)assert(rendered.includes(p.tool));
  }
  assert(!rendered.includes('testWord117'));
  assert.equal(readdirSync(root).length,1);
  console.log('ok - one recommendation at most per generated story, selected from the final edition');
}finally{
  rmSync(root,{recursive:true,force:true,maxRetries:10});
}
