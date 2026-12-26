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
import { makeProof, widths, checkWords, openingWords } from '../skills/taste-skill/scripts/lib/words-fit.mjs';

const title='SÜD WEST', facts='Sommer festival';
const opts={type:true,from:'broadside',title,seed:710};
const pick=(extra={},brief=facts,kind='site')=>style(kind,brief,{...opts,...extra}).picks[0];
const draw=extra=>pick(extra).type?.display?.role || 'same';

function choices(){
  const roles=new Set(), friendly=new Set(), narrow=new Set(), gallery=new Set();
  for(let seed=0;seed<256;seed++){
    roles.add(draw({seed}));
    const model={from:'showcase',media:'model',single:true,seed};
    assert.notEqual(pick(model,'Precise architecture tools','software').type.display?.role,'rounded');
    assert.equal(pick({...model,display:'rounded'},'Technical model','software').type.display?.role,'rounded');
    friendly.add(pick({seed,from:'courier'},'A bakery for kids').type.display?.role);
    narrow.add(pick({seed,from:'portrait',media:'photo',title:'Gästehaus am See'},'A guesthouse','place').type.display?.role);
    assert.equal(draw({seed,title:'Lange Wörter in einer Überschrift mit deutlich mehr als fünfzig Zeichen'}),'same');
    gallery.add(pick({seed,from:'diptych',media:'photo',title:'Leni Auer'},'Quiet editorial photography','portfolio').type.display?.role);
    const forHotel=t=>pick({seed,from:'portrait',media:'photo',title:t},'A quiet guest house','place').type.display?.role;
    assert.equal(forHotel('Haus ½'),undefined);
    for(const brief of ['Dark mode, studio recordings, conference room photos and prints','Quiet service with photographs of a team','Quiet photo gallery']){
      const choice=pick({seed,from:'diptych',media:'photo',title:'Team Blue'},brief,'portfolio').type.display;
      assert(!['geometric','contrast'].includes(choice?.role),brief);
    }
    assert.equal(pick({seed,from:'portrait',media:'photo'},'A formal hotel','place').type.display,undefined);
    assert.equal(pick({seed,from:'portrait',media:'photo'},'A garden at the clinic','place').type.display,undefined);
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
  assert.deepEqual(roles,new Set(['same','wide','condensed','poster','stacked']));
  assert.deepEqual(friendly,new Set([undefined,'rounded']));
  assert.deepEqual(narrow,new Set([undefined,'contrast']));
  assert.deepEqual(gallery,new Set([undefined,'geometric','contrast']));
  const block=pick({display:'stacked'}).type;
  assert.equal(checkWords({title},block).title,'SÜD\nWEST');
  assert.equal(checkWords({title}).title,title);
  for(const t of ['A walk','Ride\nWith Us','Der blaue See','Auge','Musik und Tanz','SÜD  WEST'])
    assert.equal(checkWords({title:t},block).title,t);
  const two=checkWords({title:'Programm <b>'},block);
  assert.match(openingWords(frame('manifest').fragment,two),/Programm <span class="line">&lt;b&gt;<\/span><\/h1>/);
  assert.throws(()=>pick({display:'contrast',title:'3½ Zimmer'}),/Latin/);
  assert.equal(draw({title:'3½ Zimmer',display:'geometric'}),'geometric');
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

// Read actual browser pixels without consulting the metric estimator. The
// loop on the g used to land on one of the two dots in the second line.
async function accents(tab){
  const {id,type}=pick({display:'rounded',seed:420});
  const data={id,type,...frame(id,undefined,type),fontCSS:fontFiles(type)['font.css'],
    words:{title:'Zugang\nGEÖFFNET'},widths};
  await tab.call('Emulation.setDeviceMetricsOverride',{width:1476,height:900,mobile:false,deviceScaleFactor:1});
  const result=await tab.evaluate(async data=>{
    document.body.style.margin='0';
    const p=globalThis.accent=await globalThis.makeProof(data);
    p.frame.style.border='0';
    p.root.style.alignItems='start';
    const {patch}=p.test(data.widths);
    p.review(1476);
    const title=p.root.querySelector('h1');
    title.style.color='red';
    title.querySelector('.line').style.color='blue';
    return patch;
  },data);
  assert.match(result,/line-height:/);
  async function clearance(){
    const {data}=await tab.call('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:1030,height:500,scale:1}});
    return tab.evaluate(async raw=>{
      const img=new Image();
      img.src='data:image/png;base64,'+raw;
      await img.decode();
      const c=document.createElement('canvas'),g=c.getContext('2d');
      c.width=img.width;
      c.height=img.height;
      g.drawImage(img,0,0);
      const a=g.getImageData(0,0,c.width,c.height).data;
      let min=Infinity,seen=0;
      for(let x=0;x<c.width;x++){
        let last=-1,first=c.height;
        for(let y=0;y<c.height;y++){
          const i=4*(y*c.width+x);
          if(a[i]-a[i+2]>110)last=y;
          if(a[i+2]-a[i]>110)first=Math.min(first,y);
        }
        if(last>=0 && first<c.height){
          seen++;
          min=Math.min(min,first-last-1);
        }
      }
      if(seen<100)throw Error('Missing line in the captured title');
      return min;
    },data);
  }
  const fitted=await clearance();
  await tab.evaluate(()=>{globalThis.accent.change.textContent=''});
  const before=await clearance();
  assert(fitted>=6 && fitted>before+4,'Visible gap '+before+' to '+fitted);
  const control=await tab.evaluate(widths=>{
    const p=globalThis.accent;
    p.supply({title:'Meer\nSee'});
    const {patch}=p.test(widths);
    p.frame.remove();
    return patch;
  },widths);
  assert.doesNotMatch(control,/line-height:/);
  console.log('ok - measured gap between g and Ö,',before,'to',fitted,'pixels, unaffected title unchanged');
}

// The place name can stay together at full size by moving a column.
// Check new widths too. A forced break belongs to the writer.
async function names(tab){
  const type={family:'Instrument Sans',folder:'assets/fonts/instrument-sans',title:520,menu:470,tracking:-.02};
  const words={title:'Gästehaus in Bad Aussee',lang:'de',brand:'Haus August',menu:['Zimmer','Frühstück','Anreise','Kontakt'],action:'Zimmer ansehen'};
  const data={...frame('portrait',undefined,type),id:'portrait',words,type,fontCSS:fontFiles(type)['font.css'],widths};
  const result=await tab.evaluate(async data=>{
    const proof=await globalThis.makeProof(data);
    const el=proof.root.querySelector('h1'),range=el.ownerDocument.createRange();
    const line=word=>{
      const i=el.textContent.indexOf(word);
      range.setStart(el.firstChild,i);
      range.setEnd(el.firstChild,i+word.length);
      return Math.round(range.getBoundingClientRect().top);
    };
    const read=w=>{
      const row=proof.review(w);
      return {together:line('Bad')===line('Aussee'),width:w,px:row.size,cut:row.broken||row.around.length>0};
    };
    const before=read(1440);
    const {patch}=proof.test(data.widths);
    const sizes=[...data.widths,357,370,475,711,799,823,1080,1212,1431,1757].map(read);
    const current=el.textContent;
    proof.supply({title:'Ein Tag in Bad\nAussee'});
    const {patch:forced}=proof.test(data.widths);
    proof.frame.remove();
    return {before,sizes,current,patch,forced};
  },data);
  assert.equal(result.before.together,false);
  assert.equal(result.current,words.title);
  assert.match(result.patch,/grid-template-columns/);
  assert.doesNotMatch(result.forced,/grid-template-columns/);
  assert.equal(result.sizes.find(r=>r.width===1440).px,result.before.px);
  for(const size of result.sizes)assert(size.together&&!size.cut,JSON.stringify(size));
  console.log('ok - place name intact at 25 widths, same font size, explicit breaks respected');
}

async function browser(){
  await pictureLab(async tab=>{
    await tab.call('Runtime.evaluate',{expression:'globalThis.makeProof='+makeProof});
    await accents(tab);
    await names(tab);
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
        proof.supply(data.words);
        proof.test(data.widths);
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
  console.log('ok -',4*widths.length*(1+displays.length),'fitted titles at 15 widths, browser loaded each face and applied native width axes');
}

choices();
recent();
if(!process.argv.includes('--no-browser'))await browser();
