// node tests/lettering.mjs [--no-browser]
// Check real selection, output, privacy, fitting and the widths the browser used.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { style, printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { frame } from '../skills/taste-skill/scripts/lib/frame-engine.mjs';
import { fontFiles } from '../skills/taste-skill/scripts/lib/lettering-files.mjs';
import { displays } from '../skills/taste-skill/scripts/lib/lettering.mjs';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';
import { makeProof, widths } from '../skills/taste-skill/scripts/lib/words-fit.mjs';

const title='SÜD WEST', facts='Sommer festival';
const opts={type:true,from:'broadside',title,seed:710};
const pick=(extra={},brief=facts,kind='site')=>style(kind,brief,{...opts,...extra}).picks[0];
const draw=extra=>pick(extra).type?.display?.role || 'same';

function choices(){
  const roles=new Set(), friendly=new Set(), narrow=new Set();
  for(let seed=0;seed<256;seed++){
    roles.add(draw({seed}));
    friendly.add(pick({seed,from:'courier'},'A bakery for kids').type.display?.role);
    narrow.add(pick({seed,from:'portrait',media:'photo',title:'Gästehaus am See'},'A guesthouse','place').type.display?.role);
    assert.equal(draw({seed,title:'Lange Wörter in einer Überschrift mit deutlich mehr als fünfzig Zeichen'}),'same');
    assert.equal(draw({seed,title:'겨울 정원'}),'same');
    assert.equal(draw({seed,title:'Парк'}),'same');
    assert.equal(pick({seed},'Ein ruhiges Konzert').type.display,undefined);
    assert.equal(pick({seed,from:'ledger-room'},'Traffic sources','dashboard').type.display,undefined);
    assert.equal(pick({seed,from:'instrument',media:'ui'},'A cooperative tool','software').type.display,undefined);
    assert.equal(pick({seed,from:'instrument',media:'data'},'Fast request tracing','software').type.display,undefined);
    assert.equal(pick({seed,from:'specimen',media:'type'}).type,undefined);
    assert.notEqual(draw({seed,title:undefined}),'wide');
    assert.notEqual(draw({seed,title:'Bilderbuchladen'}),'wide');
    assert.equal(draw({seed,display:'same'}),'same');
  }
  assert.deepEqual(roles,new Set(['same','wide','condensed','poster']));
  assert.deepEqual(friendly,new Set([undefined,'rounded']));
  assert.deepEqual(narrow,new Set([undefined,'condensed']));
  for(const display of ['','typo','constructor','__proto__','wide/../',true,1,{},null])
    assert.throws(()=>pick({display}),/--display/);
  assert.throws(()=>pick({display:'wide',type:false}),/--display/);
  assert.throws(()=>pick({display:'wide',from:'specimen',media:'type'}),/--display/);
  assert.throws(()=>pick({display:'wide',from:'roster'},'Duty','dashboard'),/--display/);
  for(const text of ['舞台','Dzień','अंक','¤'])assert.throws(()=>pick({display:'serif',title:text}),/Latin/);
  assert.equal(draw({title:'Köln & Café'.normalize('NFD'),display:'serif'}),'serif');
  for(const display of displays){
    const row=pick({display});
    const {type}=row, face=type.display;
    assert.equal(face.role,display);
    assert.equal(type.family,pick({display:'same'}).type.family);
    assert.notEqual(face.family,type.family);
    assert(printStyles({picks:[row]}).includes(face.family+' '+face.weight));
    const files=fontFiles(type);
    const css=files['font.css'];
    assert(css.includes('--taste-gap-'+face.family.toLowerCase().replace(/[^a-z]/g,'')+':'));
    assert.equal(css.match(/@font-face\s*{/g).length,2);
    assert.equal(files['OFL.txt'].match(/SIL OPEN FONT LICENSE Version 1\.1/g).length,2);
    assert.doesNotMatch(css,/https?:|@import/);
    const start=frame(row.id,row.position,type);
    assert(!start.css.includes('data:'));
    for(const bad of [{family:'";background:none'}, {weight:1100}, {tracking:-.99}, {role:'__proto__'}, {leading:0}]){
      const changed={...type,display:{...type.display,...bad}};
      assert.throws(()=>frame(row.id,row.position,changed));
      assert.throws(()=>fontFiles(changed));
    }
  }
  console.log('ok - 256 seeds, headline eligibility, explicit settings, fallback and source validation');
}

function recent(){
  const parent=process.env.TASTE_SKILL_TMP, mode=process.env.TASTE_SKILL_RECENT;
  const dir=fs.mkdtempSync(join(parent||tmpdir(),'taste-headlines-'));
  process.env.TASTE_SKILL_TMP=dir;
  delete process.env.TASTE_SKILL_RECENT;
  try{
    const options={...opts,title:'FÖHN FEST',seed:undefined};
    const picks=style('site',facts,{...options,from:'broadside,sentence,feature,register,steps',count:5}).picks;
    for(const p of picks) {
      const replay=pick({...options,from:p.id,seed:p.seed});
      assert.deepEqual(replay,p);
    }
    const explicit=pick({...options,display:'serif'});
    const file=join(dir,fs.readdirSync(dir)[0],'recent.json');
    const data=fs.readFileSync(file,'utf8');
    assert(![facts,options.title,dir,explicit.type.family].some(t=>data.includes(t)));
    const cache=JSON.parse(data);
    assert.equal(cache.sites.at(-1).display,'serif');
    cache.sites[0].display='../';
    cache.sites.at(-1).copy=options.title;
    fs.writeFileSync(file,JSON.stringify(cache));
    pick(options);
    const saved=fs.readFileSync(file,'utf8');
    assert(!saved.includes('..') && !saved.includes(options.title));
    assert.equal(JSON.parse(saved).sites.length,6);
  }finally{
    if(parent===undefined)delete process.env.TASTE_SKILL_TMP;
    else process.env.TASTE_SKILL_TMP=parent;
    if(mode===undefined)delete process.env.TASTE_SKILL_RECENT;
    else process.env.TASTE_SKILL_RECENT=mode;
    fs.rmSync(dir,{recursive:true,force:true,maxRetries:3});
  }
  console.log('ok - exact replay, no saved label, unrelated fields and invalid roles discarded');
}

async function browser(){
  await pictureLab(async tab=>{
    await tab.call('Runtime.evaluate',{expression:'globalThis.makeProof='+makeProof});
    for(const display of ['same',...displays]){
      const {id,type}=pick({display});
      const {fragment,css}=frame(id,undefined,type);
      const fontCSS=fontFiles(type)['font.css'];
      const words={title:'Öffnet im März',context:'Zwei Bühnen am See.',menu:['Programm','Anreise'],action:'Karten kaufen'};
      const data={id,type,fragment,css,fontCSS,words,widths};
      const {actual,body,em,stretch,normal,real,files,errors}=await tab.evaluate(async data=>{
        const proof=await globalThis.makeProof(data);
        const {root,frame}=proof;
        const win=frame.contentWindow,doc=frame.contentDocument;
        const errors=[];
        for(const title of [data.words.title,'Tanz am See','Möbel für heute','Édition\nd’été']) {
          proof.supply({...data.words,title});
          const {after}=proof.test(data.widths);
          for(const row of after)if(row.broken || row.around.length)errors.push([title,row.width,row.around]);
        }
        const title=root.querySelector('.title');
        const text=win.getComputedStyle(title);
        const body=win.getComputedStyle(root.querySelector('nav'));
        const probe=doc.createElement('span');
        probe.style.cssText='display:inline-block;font-size:80px;white-space:nowrap;letter-spacing:normal';
        probe.textContent='Meter am See';
        title.replaceChildren(probe);
        await doc.fonts.ready;
        const real=probe.getBoundingClientRect().width;
        probe.style.fontStretch='100%';
        const normal=probe.getBoundingClientRect().width;
        const result={actual:text.fontFamily,em:Number(text.fontWeight),body:body.fontFamily,
          stretch:parseFloat(text.fontStretch),real,normal,files:Array.from(doc.fonts,face=>face.status),errors};
        frame.remove();
        return result;
      },data);
      assert(actual.includes(type.display?.family||type.family));
      assert(body.includes(type.family));
      assert.equal(em,type.display?.weight||type.title);
      assert.equal(stretch,type.display?.width||100);
      assert.deepEqual(files,display==='same'?['loaded']:['loaded','loaded']);
      if(display==='wide')assert(real>normal*1.05);
      else if(display==='condensed')assert(real<normal*.95);
      else assert.equal(real,normal);
      assert.deepEqual(errors,[],display+' '+JSON.stringify(errors));
    }
  });
  console.log('ok - 360 fitted titles at 15 widths, browser loaded each face and applied native width axes');
}

choices();
recent();
if(!process.argv.includes('--no-browser'))await browser();
