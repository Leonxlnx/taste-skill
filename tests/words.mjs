// Optional proof with real text. The fit itself only needs HTML and CSS.
// node tests/words.mjs [--no-browser]
import { inlineProgram } from './lib/inline-program.mjs';
import { exposedLabels } from './lib/preview-surfaces.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { frame } from '../skills/taste-skill/scripts/lib/frame-engine.mjs';
import { checkWords, openingWords, widths } from '../skills/taste-skill/scripts/lib/words-fit.mjs';
import { readWords } from '../skills/taste-skill/scripts/lib/words-source.mjs';
import { proofBoard } from '../skills/taste-skill/scripts/lib/words-board.mjs';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';

const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
const root=fs.mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-words-'));
const args=['portfolio','photo essays','--media','work','--seed','109','--start','--type'];
const words={lang:'de',title:'Nachbarschaftswerkstatt',menu:['Arbeiten','Über uns','Kontakt'],context:'Montags in Wien',action:'Platz buchen'};
const literal='Alpen & Meer </script><b>$&</b> "ğ"';
const narrow=[321,342,385,412,512,732,759];
const more=[...narrow,762,799,867,897,902,1095,1513];
const run=async (more,status=0)=>{
  const result=await runCheck([cli,...more],root,40000);
  assert.equal(result.status,status,result.stderr+' '+(result.error||''));
  return result.stdout+result.stderr;
};

async function plain(){
  const file=join(root,'words.json');
  fs.writeFileSync(file,'\ufeff'+JSON.stringify(words));
  assert.deepEqual(readWords(file),words);
  assert.deepEqual(readWords(undefined,literal),{title:literal});
  assert.equal(widths.length,15);
  for(const sample of [null,[],'',{}, {title:null},{title:'    '},{title:'A\nB\nC'},{title:'A\n '},
    {title:'\ud83d'},{title:'Hello\rworld'}, {title:'ä'.repeat(141)},{title:'A',slot:'x'},
    {...words,brand:['Studio']},{...words,brand:'A\nB'},{...words,brand:'X'.repeat(49)},
    {...words,action:0},{...words,context:{}},{...words,menu:'links'},{...words,menu:['link',null]},
    {...words,menu:Array(8).fill('x')},{...words,lang:'en" dir="ltr'},{...words,lang:42}]){
    assert.throws(()=>checkWords(sample));
  }
  for(const bad of ['[]',Buffer.from([0xff,0]),'x'.repeat(8700),'{oops']){
    fs.writeFileSync(file,bad);
    assert.throws(()=>readWords(file));
  }
  for(const path of [root,join(root,'a.txt'),'https://example.org/words.json','//share/name.json'])assert.throws(()=>readWords(path));
  const other=join(root,'valid.json');
  fs.writeFileSync(other,JSON.stringify(words));
  const sample=frame('steps');
  const tricky=checkWords({title:literal+'\nSecond line',brand:'A & B $& <svg>',lang:'de-AT',context:'Nice <svg>&#60;'});
  const fragment=openingWords(sample.fragment,tricky);
  assert.doesNotMatch(fragment,/<(?:b\b|svg|script)/i);
  assert.ok(fragment.includes('&lt;b&gt;$&amp;&lt;/b&gt;'));
  assert.ok(fragment.includes('lang="de-AT"'));
  assert.ok(fragment.includes(' <span class="line">Second line</span>'));
  assert.match(fragment,/<span data-ts-home>A &amp; B \$&amp; &lt;svg&gt;<\/span>/);
  assert.match(fragment,/&lt;svg&gt;&amp;#60;/);
  const link=checkWords({title:'Open water',action:'Fish & <svg> $&'});
  for(const id of ['salon','proofs','diptych','dispatch','catalogue','edition','pinboard','calendar','mosaic','field']){
    const source=frame(id).fragment;
    const out=openingWords(source,link);
    assert.match(out,/<span data-ts-keep>Fish &amp; &lt;svg&gt; \$&amp;<\/span><\/nav>/);
    assert.doesNotMatch(out,/<(?:a |svg|button|script)/i);
    assert(!openingWords(source,{title:'Sea'}).includes('<span data-ts-keep>'));
  }
  assert(!openingWords(sample.fragment,link).includes('<span data-ts-keep>'));
  const proof=proofBoard({...sample,words:tricky},'OFL <body>');
  assert.equal(proof.match(/<\/script>/gi).length,1);
  assert.ok(!proof.includes(literal));
  const js=inlineProgram(proof);
  assert.ok(proof.includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
  assert.match(proof,/default-src 'none'/);
  assert.match(proof,/OFL &lt;body&gt;/);
  const help=await run(['--help']);
  assert.match(help,/--words labels\.json/);
  assert.match(help,/--embed/);
  const base=[...args,'--from','portrait'];
  for(const rejected of [[...base,'--title',' '],[...base,'--words',file],
    [...base,'--title','Name','--embed'],[...base,'--image','absent.png','--embed'],
    [...base,'--title','Name','--words',other],[...base.filter(v=>v!=='--type'),'--title','Name'],
    [...base.filter(v=>v!=='--start'),'--words',other]]){
    await run(rejected,1);
  }
  assert.equal(fs.existsSync(join(root,'.taste-skill')),false);
  console.log('ok - short local copy, literal HTML, script hash, argument checks before the draw');
}

// Independent measurement. Read actual glyph ranges in the delivered HTML
// with links and a real button. Never call the fitter to judge its own CSS.
async function measure(tab,read,sizes,labels=words) {
  const page='<!doctype html><meta charset="utf-8"><style>body{margin:0}button{padding:.75rem 1rem;max-width:100%;border:1px solid;box-sizing:border-box}'+
    read('font.css')+read('opening.css')+'</style><body>'+read('opening.html')+'</body>';
  await setPage(tab,page);
  await tab.evaluate(async ({menu,action})=>{
    const slot=document.querySelector('nav');
    for(const label of menu) {
      const link=document.createElement('a');
      link.textContent=label;
      slot.append(link);
    }
    const a=document.querySelector('.action');
    if(a) {
      const button=document.createElement('button');
      button.textContent=action;
      button.toggleAttribute('data-span',a.innerHTML.includes('Wrap the label in one span.'));
      a.append(button);
    }
    const img=document.createElement('img');
    img.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="510" height="690"/>');
    document.querySelector('.work').append(img);
    await img.decode();
    document.body.offsetWidth;
    await document.fonts.ready;
  },labels);
  // Check a plain native button as well as the actual treatment. Percentage
  // padding in a shrink-to-fit grid can split a word even on wide screens.
  for(const styled of [false,true]){
    if(styled)await tab.evaluate(()=>{
      const b=document.querySelector('.action button');
      if(!b)return;
      b.className='ts-button';
      if(b.hasAttribute('data-span')){
        const span=document.createElement('span');
        span.append(b.firstChild);
        b.append(span);
      }
    });
    for(const size of sizes){
      const [width,height]=Array.isArray(size)?size:[size,size<600?760:820];
      await tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
      const result=await tab.evaluate(()=>{
        const broken=[];
        for(const node of document.querySelectorAll('h1,nav a,.context,button')){
          for(const m of node.textContent.matchAll(/\S+/gu)){
            const range=new Range();
            const content=node.querySelector('button > span')||node;
            range.setStart(content.firstChild,m.index);range.setEnd(content.firstChild,m.index+m[0].length);
            const rects=Array.from(range.getClientRects());
            if(rects.length!==1||rects[0].x<-.5||rects[0].right>innerWidth+.5)broken.push(m[0]);
          }
        }
        const regions=[];
        for(const node of document.querySelectorAll('h1,nav,.context,.action')){
          const r=node.getBoundingClientRect();
          for(const [name,b]of regions)if(Math.min(r.right,b.right)>Math.max(r.left,b.left)+1 &&
            Math.min(r.bottom,b.bottom)>Math.max(r.top,b.top)+1)broken.push(name+' overlaps '+node.className);
          regions.push([node.className,r]);
        }
        const h1=document.querySelector('h1');
        return {broken,copy:h1.textContent,size:parseFloat(getComputedStyle(h1).fontSize),
          wide:document.body.scrollWidth>innerWidth+1};
      });
      assert.deepEqual(result.broken,[],width+'px '+(styled?'styled ':'plain ')+result.broken);
      assert.equal(result.wide,false);
      assert.equal(result.copy,labels.title);
      assert.ok(result.size>=20);
    }
  }
}

async function setPage(tab,html) {
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
}

async function editor(tab,read) {
  await setPage(tab,read('proof.html'));
  const ready=await tab.evaluate(async()=>{
    for(let i=0;i<100;i++){
      if(!document.getElementById('css').disabled)return true;
      await new Promise(resolve=>setTimeout(resolve,40));
    }
    return document.getElementById('report').textContent;
  });
  assert.equal(ready,true);
  assert.deepEqual(await tab.evaluate(exposedLabels,['header h1','aside label','label:has(#actual)','#wideNote','figcaption','#report']),[]);
  assert(await tab.evaluate(()=>!document.querySelector('label input[type=range]')));
  const out=await tab.evaluate(async text=>{
    const get=id=>document.getElementById(id);
    const heading=id=>get(id).contentDocument.querySelector('h1');
    const before=heading('phone').textContent;
    get('original').click();
    const unfitted=get('phoneNote').textContent;
    get('fitted').click();
    get('phoneSize').value='333';
    get('phoneSize').dispatchEvent(new Event('input'));
    const size=get('phone').contentWindow.innerWidth;
    const trigger=get('phone').contentDocument.querySelector('.ts-fold');
    const menu=[trigger?.textContent,trigger?.hidden];
    trigger?.click();
    menu.push(get('phone').contentDocument.querySelectorAll(':popover-open > span').length);
    trigger?.click();
    const enter=async value=>{
      get('title').value=value;
      get('title').dispatchEvent(new Event('input',{bubbles:true}));
      await new Promise(resolve=>setTimeout(resolve,350));
    };
    await enter('');
    const disabled=get('css').disabled;
    get('brand').value='Klang & <b>Bild</b>';
    await enter(text);
    const brand=id=>get(id).contentDocument.querySelector('[data-ts-home]');
    const labels=['wide','phone'].map(id=>[brand(id)?.textContent,brand(id)?.offsetWidth>0,!!brand(id)?.closest('.ts-routes')]);
    const after=heading('wide').textContent;
    const unsafe=!!heading('wide').querySelector('b,script');
    const saved=[];
    const create=URL.createObjectURL;
    URL.createObjectURL=blob=>{saved.push(blob);return create(blob)};
    HTMLAnchorElement.prototype.click=()=>{};
    const note=()=>document.querySelector('#saved[role=status]')?.textContent;
    const rect=get('css').getBoundingClientRect();
    get('html').click();
    const htmlNote=note();
    get('css').click();
    const cssNote=note(), still=get('css').getBoundingClientRect();
    const feedback=[htmlNote,cssNote,rect.y===still.y&&rect.x===still.x];
    URL.createObjectURL=create;
    get('restore').click();
    return {feedback,menu,labels,resetBrand:!!brand('phone'),cleared:!note(),before,unfitted,size,disabled,after,unsafe,restored:heading('phone').textContent,
      files:await Promise.all(saved.map(blob=>blob.text()))};
  },literal);
  assert.deepEqual(out.feedback,['Requested opening.html','Requested opening.css',true]);
  assert.ok(out.cleared);
  assert.equal(out.size,333);
  assert.deepEqual(out.labels,Array(2).fill(['Klang & <b>Bild</b>',true,false]));
  assert.equal(out.resetBrand,false);
  assert.match(out.files[0],/<span data-ts-home>Klang &amp; &lt;b&gt;Bild&lt;\/b&gt;<\/span>/);
  assert.deepEqual(out.menu,['Menü',false,3]);
  assert.equal(out.before,words.title);
  assert.match(out.unfitted,/title/);
  assert.ok(out.disabled);
  assert.equal(out.after,literal);
  assert.equal(out.unsafe,false);
  assert.equal(out.restored,words.title);
  assert.match(out.files[0],/&lt;\/script&gt;/);
  assert.doesNotMatch(out.files[0],/<script|<b\b/i);
  assert.match(out.files[1],/\.ts-portrait/);
}

async function changedAction(){
  const guest={title:'Ferien bei uns',lang:'de',action:'Zimmer ansehen'};
  fs.writeFileSync(join(root,'guest.json'),JSON.stringify(guest));
  const {picks:[draw]}=JSON.parse(await run(['place','Guest house','--media','photo','--seed','2','--start','--type',
    '--from','portrait','--words','guest.json','--json']));
  assert.equal(draw.button,'door');
  const read=f=>fs.readFileSync(join(root,draw.start.folder,f),'utf8');
  const original=read('opening.css');
  assert.match(original,/rotateY/);
  await pictureLab(async tab=>{
    await setPage(tab,read('proof.html'));
    const output=await tab.evaluate(async()=>{
      const el=id=>document.getElementById(id);
      const ready=async()=>{
        for(let i=0;i<100&&el('css').disabled;i++)await new Promise(r=>setTimeout(r,40));
        if(el('css').disabled)throw Error(el('report').textContent);
      };
      const save=URL.createObjectURL,parts=[];
      URL.createObjectURL=blob=>{parts.push(blob);return save(blob)};
      HTMLAnchorElement.prototype.click=()=>{};
      const series=[];
      for(const entry of [null,'Zimmer und Preise','Karte öffnen','Anreise planen',null]){
        if(!entry)el('restore').click();
        else{
          el('action').value=entry;
          el('action').dispatchEvent(new Event('input',{bubbles:true}));
        }
        await ready();
        series.push(['wide','phone'].map(name=>{
          const win=el(name).contentWindow;
          const control=win.document.querySelector('.ts-button');
          return [control.textContent,win.getComputedStyle(control,'::after').content!=='none'];
        }));
        el('css').click();
      }
      return {series,files:await Promise.all(parts.map(b=>b.text()))};
    });
    const symbol=[true,true,false,false,true];
    assert.deepEqual(output.series.map(row=>row.map(([,on])=>on)),symbol.map(v=>[v,v]));
    assert.deepEqual(output.files.map(css=>css.includes('rotateY')),symbol);
    assert(output.files[0]===original&&output.files[4]===original);
    // Check both actual keyboard targets after a change. The portable
    // selector can group names without repeating every :focus-visible.
    await setPage(tab,'<!doctype html><meta charset="utf-8"><style>'+output.files[3]+'</style>'+
      '<section class="ts-portrait"><div class="action"><button class="ts-button">Anreise planen</button></div></section>'+
      '<a class="ts-main-solid" href="#plan">Anreise planen</a>');
    for (const selector of ['.ts-button','.ts-main-solid']) {
      await tab.call('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
      await tab.call('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
      const focus=await tab.evaluate(()=>{
        const el=document.activeElement,css=getComputedStyle(el);
        return [el.className,el.matches(':focus-visible'),css.outlineStyle,parseFloat(css.outlineWidth)>=2];
      });
      assert.deepEqual(focus,[selector.slice(1),true,'solid',true]);
    }
  });
  console.log('ok - changed command retires a door in both previews and the exported CSS, undo restores it');
}

async function priorityLink(tab,read){
  await setPage(tab,read('proof.html'));
  const result=await tab.evaluate(async()=>{
    const el=id=>document.getElementById(id);
    const ready=async()=>{
      for(let i=0;i<120;i++){
        if(!el('css').disabled)return;
        await new Promise(resolve=>setTimeout(resolve,35));
      }
      throw Error(el('report').textContent);
    };
    await ready();
    const label=el('action');
    const visible=!!label.offsetWidth;
    const preview=()=>['wide','phone'].map(id=>{
      const menu=el(id).contentDocument.querySelector('.menu');
      return [...menu.querySelectorAll('span')].filter(s=>s.textContent===label.value)
        .map(s=>[s.hasAttribute('data-ts-keep'),s.offsetWidth>0]);
    });
    const first=preview();
    el('menu').value='Info\nSave';
    label.value='Save';
    label.dispatchEvent(new Event('input'));
    await ready();
    const changed=preview();
    let output;
    URL.createObjectURL=blob=>{output=blob;return 'blob:null/test'};
    HTMLAnchorElement.prototype.click=()=>{};
    el('html').click();
    label.value='';
    label.dispatchEvent(new Event('input'));
    await ready();
    return {visible,first,changed,html:await output.text(),cleared:!el('phone').contentDocument.querySelector('[data-ts-keep]')};
  });
  assert(result.visible);
  assert.deepEqual(result.first,[[[true,true]],[[true,true]]]);
  assert.deepEqual(result.changed,result.first);
  assert.match(result.html,/<span data-ts-keep>Save<\/span><\/nav>/);
  assert(result.cleared);
}

async function browser() {
  const {picks}=JSON.parse(await run([...args,'--from','salon,portrait,light,threshold,window,imprint',
    '--count','6','--words','valid.json','--json']));
  assert.equal(picks.length,6);
  await pictureLab(async tab=>{
    for(const {start} of picks) {
      const read=f=>fs.readFileSync(join(root,start.folder,f),'utf8');
      assert.ok(start.cue.includes('proof.html'));
      assert.doesNotMatch(start.cue,/ Check .+ at \d+(?:, \d+)*px\./);
      assert.doesNotMatch(read('opening.html'),/<script|<style/);
      assert.match(read('opening.html'),/lang="de"/);
      await measure(tab,read,[...widths,...more,[768,1024],[1024,1366]]);
    }
    const pick=picks.find(p=>p.id==='portrait');
    await editor(tab,f=>fs.readFileSync(join(root,pick.start.folder,f),'utf8'));
  });
  // Each exported editor has its own script hash and file-download mocks.
  const gallery=picks.find(p=>p.id==='salon');
  await pictureLab(tab=>priorityLink(tab,f=>fs.readFileSync(join(root,gallery.start.folder,f),'utf8')));
  // Keep the place name readable when the phone turns sideways.
  const short={title:'Palmenhaus',context:'Offen bis 18 Uhr.',menu:['Park','Anfahrt'],action:'Eintritt'};
  fs.writeFileSync(join(root,'labels.json'),JSON.stringify({...short,lang:'de'}));
  const entrance=JSON.parse(await run([...args,'--from','threshold','--words','labels.json','--json'])).picks[0];
  const read=f=>fs.readFileSync(join(root,entrance.start.folder,f),'utf8');
  assert.doesNotMatch(read('opening.css'),/writing-mode:\s*(?:vertical|sideways)|rotate\(\.5turn/);
  await pictureLab(tab=>measure(tab,read,[[320,700],[680,320],[900,460],[901,380],[1180,340],[1680,550]],short));
  // Three different reasons for allocating another row. Check the
  // exported page with real controls, including widths the fitter never saw.
  for(const [ids,labels,at] of [
    [['horizon'],{title:'Sommerkonzerte',context:'Im Hof der alten Baumwollspinnerei.',
      menu:['Programm','Haus','Besuchszeiten'],action:'Karten reservieren'},'high-left'],
    [['section','stage','broadside','catalogue'],{title:'Klein und groß',context:'Workshops für Nachbarschaftsprojekte',
      menu:['Kurse','Termine','Veranstaltungsort'],action:'Alle Kurse'}],
    [['model-table','sampler','foldout'],{title:'Rückenwind',context:'In der Jugendherberge am Hafen.',
      menu:['Wassersport','Über uns','Anfahrt'],action:'Zur Sammelanmeldung'}]
  ]){
    fs.writeFileSync(join(root,'labels.json'),JSON.stringify({...labels,lang:'de'}));
    const {picks}=JSON.parse(await run([...args,'--from',ids.join(','),'--count',String(ids.length),
      ...(at?['--at',at]:[]),'--words','labels.json','--json']));
    assert.equal(picks.length,ids.length);
    await pictureLab(async tab=>{
      for(const {start} of picks) {
        const read=f=>fs.readFileSync(join(root,start.folder,f),'utf8');
        assert.doesNotMatch(start.cue,/ Check .+ at \d+(?:, \d+)*px\./);
        await measure(tab,read,[...widths,...more],labels);
      }
    });
  }
  // Supplied lettering keeps its identity. The optional proof can only
  // estimate its fit with a system font. Never ship a different face.
  for(const flags of [['--type','--title','Lesson'],['--words','valid.json']]){
    const {picks:[sample]}=JSON.parse(await run(['site','Lesson','--media','type','--seed','14','--start',
      '--from','sentence',...flags,'--json']));
    assert.match(sample.start.cue,/System font preview/);
    const dir=join(root,sample.start.folder);
    assert.deepEqual(fs.readdirSync(dir).sort(),['menu.css','menu.js','opening.css','opening.html','proof.html']);
    const proof=fs.readFileSync(join(dir,'proof.html'),'utf8');
    assert.doesNotMatch(proof,/font\.css|OFL\.txt|Font license/);
    assert.match(proof,/Check again with your own font/);
    await pictureLab(async tab=>{
      await setPage(tab,proof);
      const result=await tab.evaluate(async()=>{
        const get=id=>document.getElementById(id);
        for(let i=0;i<100&&get('css').disabled;i++)await new Promise(r=>setTimeout(r,40));
        return [get('font').textContent,get('css').disabled,get('phone').contentDocument.querySelector('h1')?.textContent];
      });
      assert.deepEqual(result,['System font preview',false,flags[0]==='--type'?'Lesson':words.title]);
    });
  }
  console.log('ok - supplied type with --title and --words, no bundled font or license');
  const result=await run(['dashboard','traffic sources','--seed','14','--start','--type',
    '--from','ledger-room','--title','Page views by source','--json']);
  assert.ok(!result.includes('Page views by source'));
  const ledger=JSON.parse(result).picks[0];
  const fragment=fs.readFileSync(join(root,ledger.start.folder,'opening.html'),'utf8');
  assert.match(fragment,/>Page views by source<\/h1>/);
  for(const name of ['menu.js','menu.css'])assert(!fs.existsSync(join(root,ledger.start.folder,name)));
  assert.ok(fs.existsSync(join(root,ledger.start.folder,'table.js')));
  console.log('ok - 14 page checks at 29 widths, six orientation checks, editor, downloads, dashboard');
}
try{
  await plain();
  if(!process.argv.includes('--no-browser')){await changedAction();await browser()}
}finally{
  fs.rmSync(root,{recursive:true,force:true,maxRetries:3});
}
