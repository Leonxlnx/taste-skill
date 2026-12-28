// node tests/frame.mjs [--no-browser]. Validate the vocabulary first. Then
// render every exported layout, including all title anchors, in isolation.
import { withoutComments, textOnly } from '../skills/taste-skill/scripts/lib/source-markup.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inspectWorkspaces } from './fixture-desk.mjs';
import { runCheck } from './run-check.mjs';
import { frame } from '../skills/taste-skill/scripts/lib/frame-engine.mjs';
import { siteFrames, scene } from '../skills/taste-skill/scripts/lib/frame-sites.mjs';
import { deskFrames, tableFocus } from '../skills/taste-skill/scripts/lib/frame-desk.mjs';
import { canPlace, positions, styles } from '../skills/taste-skill/scripts/lib/style-catalogue.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';

const cli = fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
const root = fs.mkdtempSync(join(process.env.TASTE_SKILL_TMP || tmpdir(),'taste-start-'));
const cases = [], faces=[];
const outside=new Set(('instrument afterimage field library section pairing track terrain mosaic '+
  'panorama register broadside measure light foldout shelf-life').split(' '));
function checkMap(id, plan) {
  const used = new Set();
  for (const [columns,map,rows] of [plan.wide,plan.narrow,plan.short].filter(Boolean)) {
    const grid=map.split('/');
    assert.ok(columns && rows && grid.every(row => row.length === grid[0].length),id);
    assert.match(map,/^[.NATCWS/]+$/);
    for (const c of new Set(map.replace(/[./]/g,''))) {
      used.add(c);
      const points=grid.flatMap((row,r)=>[...row].flatMap((ch,k)=>ch===c ? [[r,k]] : []));
      const span=i=>Math.max(...points.map(p=>p[i]))-Math.min(...points.map(p=>p[i]))+1;
      assert.equal(points.length,span(0)*span(1),id+' must have rectangular areas for '+c);
    }
  }
  assert(used.has('T'),id);
  if (plan.order) {
    const order=[...plan.order];
    assert.equal(new Set(order).size,order.length,id);
    assert.deepEqual(new Set(order),used,id);
  }
  for(const key of [...Object.keys(plan.rules||{}),...Object.keys(plan.small||{}),...Object.keys(plan.roles||{})])
    assert(key==='page'||used.has(key[0]),id+' missing '+key);
  return used.size;
}
function catalogue() {
  assert.deepEqual(new Set(Object.keys(siteFrames)),new Set(styles.filter(r=>!canPlace(r)&&!r.kinds.includes('dashboard')).map(r=>r.id)));
  assert.deepEqual(new Set(Object.keys(deskFrames)),new Set(styles.filter(r=>r.kinds.includes('dashboard')).map(r=>r.id)));
  for (const row of styles) {
    const {id}=row, desk=row.kinds.includes('dashboard');
    const slots = canPlace(row) ? Object.keys(positions) : [undefined];
    for (const position of slots) {
      const plan = position ? scene(position,id) : (desk ? deskFrames : siteFrames)[id];
      const size=checkMap(id,plan);
      // A workspace may use a proper sidebar with room for its tools.
      if(!desk)for(const row of [plan.rules,plan.align,plan.small])
        assert.doesNotMatch(row?.N||'',/flex-direction:\s*column/,id+' forces a vertical menu');
      assert.doesNotMatch(JSON.stringify(plan),/writing-mode:\s*(?:vertical|sideways)|rotate\(\s*-?(?:90deg|\.25turn)/i,id+' uses a sideways label');
      const {css,fragment,cue}=frame(id,position);
      assert.equal(cue,plan.cue);
      assert.equal(css.includes('--ts-opening'), !desk, id);
      if(id==='library'){
        assert.match(fragment,/class="action"><!-- Link to collection/);
        assert.match(fragment,/class="work"><!-- Featured work/);
        assert.doesNotMatch(fragment,/class="other"/);
        assert.doesNotMatch(fragment,/buttons|caption|price/i);
      }
      if(['instrument','viewport','window'].includes(id))
        assert.doesNotMatch(fragment,/tool strip|input and reset|controls to the foot/);
      assert.match(css,/:where\([^{]*img[^{]*\) \{[^}]*max-inline-size: 100%;[^}]*block-size: auto;/,id);
      assert.equal(fragment.includes('data-ts-tall'),!!plan.tall);
      assert.equal(css.includes('svg[data-ts-wide]'),!!plan.tall);
      assert.equal((css.match(/grid-template-areas:/g)||[]).length,(plan.short?3:2)+Number(outside.has(id)),id);
      assert.equal((fragment.match(/class="/g)||[]).length,size+1);
      assert.equal((fragment.match(/<h1 /g)||[]).length,1);
      assert.equal(textOnly(withoutComments(fragment)).trim(), '', 'no placeholder copy');
      assert(!/undefined|NaN|https?:|@import|!important/.test(css+fragment),id);
      assert(!/<!--.*--.*-->/.test(fragment),id);
      assert.match(fragment,new RegExp('<section class="ts-'+id+'">'));
      cases.push({id,desk,position,css,fragment});
    }
  }
  const opening=(size,layout)=>frame('salon',undefined,undefined,undefined,layout,size);
  const base=opening();
  for(const size of [[900,1200],[1450,1000]]){
    const fit={...siteFrames.salon,...siteFrames.salon.fitImage(...size)};
    assert.equal(checkMap('salon',fit),5);
    const {css,fragment,cue}=opening(size);
    assert.equal(cue,fit.cue);
    assert.equal(withoutComments(fragment),withoutComments(base.fragment));
    cases.push({id:'salon',desk:false,css,fragment});
    assert.deepEqual(opening(size,(id,d)=>d),base);
  }
  for(const size of [[1200,1200],[1449,1000]])assert.deepEqual(opening(size),base);
  assert.equal(new Set(cases.map(p=>p.css)).size,cases.length);
  assert.throws(()=>frame('../file'));
  assert.throws(()=>frame('horizon','constructor'));
  assert.throws(()=>frame('inline','low-left'));
}
async function files() {
  const call=async(args,status=0)=>{
    const r=await runCheck([cli,...args],root,25000);
    assert.equal(r.status,status,r.stderr+' '+(r.error||''));
    return r.stdout+r.stderr;
  };
  const brief=['portfolio','work on paper','--media','work','--seed','501'];
  const draw=[...brief,'--from','salon,proofs,showcase','--count','3','--json'];
  const input=[...draw,'--start'];
  await call([...brief,'--start'],1);
  await call([...brief,'--start','--from','../../chosen'],1);
  const target=join(root,'.taste-skill');
  const elsewhere=fs.mkdtempSync(join(root,'outside-'));
  const link=process.platform==='win32'?'junction':'dir';
  const picks=JSON.parse(await call(draw)).picks;
  assert(!fs.existsSync(target));
  fs.symlinkSync(elsewhere,target,link);
  assert.match(await call(input,1),/link/i);
  assert.deepEqual(fs.readdirSync(elsewhere),[]);
  fs.unlinkSync(target);

  const first=JSON.parse(await call(input)).picks;
  assert.deepEqual(first.map(({start,...p})=>p),picks);
  for(const {id,start,button} of first) {
    const dir=join(root,start.folder);
    assert.equal(start.folder,'.taste-skill/start/'+id);
    assert.equal(fs.readFileSync(join(dir,'opening.html'),'utf8'),frame(id,undefined,undefined,button).fragment);
    assert.equal(fs.readFileSync(join(dir,'opening.css'),'utf8'),frame(id,undefined,undefined,button).css);
  }
  const api=JSON.parse(await call(['software','Deep green API','--media','ui','--from','afterimage','--seed','436','--start','--type','--story','--json'])).picks[0];
  const preview=fs.readFileSync(join(root,api.start.folder,'opening.html'),'utf8');
  assert(api.detail.art&&preview.includes(api.detail.art));
  assert(preview.includes('remove this nav'));
  const desk=['dashboard','Compare rows','--from','ledger-room','--seed','14','--start','--json'];
  const {picks:[ledger]}=JSON.parse(await call(desk));
  const table=fs.readFileSync(join(root,ledger.start.folder,'table.js'),'utf8');
  assert.equal(table,tableFocus);
  assert.match(ledger.start.cue,/table\.js/);
  const touched=join(root,first[0].start.folder,'opening.html');
  fs.writeFileSync(touched,'custom');
  const second=JSON.parse(await call(input)).picks;
  assert.equal(fs.readFileSync(touched,'utf8'),'custom');
  assert(second.every((p,i)=>p.start.folder===first[i].start.folder+'-2'));
  const typed=JSON.parse(await call([...brief,'--from','portrait,showcase,proofs,edition','--count','4','--start','--type','--display','same','--json'])).picks;
  assert.equal(new Set(typed.map(p=>p.type.family)).size,4);
  for(const {start,id,type,button} of typed) {
    const dir=join(root,start.folder);
    assert.equal(start.folder,'.taste-skill/start/'+id+(first.some(p=>p.id===id)?'-3':''));
    const css=fs.readFileSync(join(dir,'opening.css'),'utf8');
    assert.equal(css,frame(id,undefined,type,button).css);
    const font=fs.readFileSync(join(dir,'font.css'),'utf8');
    assert(!css.includes('base64'));
    assert(!font.includes('http'));
    const token='--taste-gap-'+type.family.toLowerCase().replace(/[^a-z]/g,'');
    assert(font.includes(token+': '+type.tracking+'em;'));
    assert(font.includes('.ts-title {') && font.includes('letter-spacing: var('+token+');'));
    assert(font.includes('font-weight: '+type.title+';'));
    const bytes=Buffer.from(font.match(/base64,([^"]+)"/)[1],'base64');
    const original=new URL('../skills/taste-skill/'+type.folder+'/',import.meta.url);
    assert.deepEqual(bytes,fs.readFileSync(new URL('latin.woff2',original)));
    assert.equal(fs.readFileSync(join(dir,'OFL.txt'),'utf8'),fs.readFileSync(new URL('OFL.txt',original),'utf8'));
    assert.throws(()=>frame(id,undefined,{...type,family:'x; display:none'}));
    assert.throws(()=>frame(id,undefined,{...type,folder:'../../outside'}));
    faces.push({id,font,type,css});
  }
  fs.symlinkSync(elsewhere,join(target,'start','proof'),link);
  const task=['dashboard','proof the selected image','--seed','3','--start','--from'];
  assert.match(await call([...task,'proof'],1),/link/i);
  assert.deepEqual(fs.readdirSync(elsewhere),[]);
  assert.match(await call([...task,'inline']),/\.taste-skill\/start\/inline\/opening\.html/);
  const horizon=JSON.parse(await call(['portfolio','beach photo','--media','photo','--seed','22',
    '--start','--from','horizon','--count','8','--json'])).picks;
  assert.equal(new Set(horizon.map(p=>p.start.folder)).size,8);
  assert(horizon.every(p=>p.start.folder.endsWith('horizon-'+p.position)));
}

// Use a real intrinsically sized replaced element. An empty div cannot catch
// a squeezed crop, a bad min-content width or an accidentally collapsed grid.
async function mount(cases) {
  document.body.style='margin: 0; font: 16px/1.4 Arial,sans-serif';
  const thumbnail='<img alt="Print" width="510" height="690" src="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27510%27 height=%27690%27%3E%3Crect width=%27510%27 height=%27690%27 fill=%27teal%27/%3E%3C/svg%3E">';
  const links='<a href="#work">All work</a><a href="#list">Compare</a><a href="#visit">Visit</a>';
  const errors=[],ready=[];
  for(const {id,position,fragment,css,desk} of cases) {
    for(const [,key,value] of css.matchAll(/^\s*([\w-]+):\s*([^;{}]+);/gm)) {
      if(!CSS.supports(key,value))errors.push([id,key,value]);
    }
    const node=document.createElement('div');
    document.body.append(node);
    const shadow=node.attachShadow({mode:'open'});
    shadow.innerHTML='<style>'+css+'</style>'+fragment;
    const root=shadow.querySelector('section');
    node.dataset.key=id+(position?'/'+position:'');
    if(desk)node.dataset.desk='';
    for(const el of root.children) {
      const cls=el.className;
      let text='';
      if(cls==='title') text=desk?'Selected entries':'Looking at Edo';
      else if(cls==='menu') text=links;
      else if(cls==='context') text='Eight views by Utagawa Hiroshige';
      else if(cls==='action') text='<a href="#detail">See the prints</a>';
      else if(cls==='tools') text='<button>Details</button><button>Previous</button>';
      else if(cls==='scope') text='Tuesday, 12 August';
      else if(cls==='actions') text='<button>Apply changes</button>';
      else if(desk) text='<div><strong>Morning</strong> <span>Small room</span></div><div>One place left</div>';
      else if(cls==='work'&&['proofs','shelf-life','catalogue'].includes(id))
        text=Array.from({length:6},(_,i)=>'<a href="#detail"'+(i===2?' aria-current="true"':'')+'>'+thumbnail+'</a>').join('');
      else if(cls==='work'&&id==='sampler') text=thumbnail.repeat(4);
      else if(cls==='work'&&id==='foldout') text=thumbnail.repeat(2);
      else if(cls==='work'&&id==='specimen') text='<div>Oak</div><div>Walnut</div>';
      else if(cls==='work'&&id==='measure') text='245 m';
      else text=thumbnail;
      if(id==='steps' && cls==='title') text='Looking <span>at Edo</span>';
      el.innerHTML=text;
    }
    for (const img of root.querySelectorAll('img')) ready.push(img.decode());
  }
  await Promise.all(ready);
  return errors;
}
function inspect() {
  const issues=[], shapes={}, pairs=[];
  const letter=e=>e.className;
  for(const node of document.body.children) {
    const key=node.dataset.key, root=node.shadowRoot.querySelector('section');
    const fail=(...info)=>issues.push([innerWidth,key,...info]);
    const g=getComputedStyle(root);
    const cols=g.gridTemplateColumns.split(' ').length;
    const rows=g.gridTemplateRows.split(' ').length;
    const areas=[...g.gridTemplateAreas.matchAll(/"([^"]+)"/g)];
    if(!areas.length||rows!==areas.length||areas.some(([,s])=>s.split(' ').length!==cols)) fail('implicit tracks',cols,rows,areas.length);
    if(root.scrollWidth>innerWidth+1)fail('overflow',root.scrollWidth);
    if(!node.hasAttribute('data-desk')&&root.offsetHeight<innerHeight-1)
      fail('unintended next section',innerHeight-root.offsetHeight);
    for(const photo of root.querySelectorAll('img')){
      const {clientWidth:w,clientHeight:h}=photo;
      const fit=getComputedStyle(photo).objectFit;
      if(fit==='fill'&&Math.abs(h-w*690/510)>1.3)fail('stretched print',w,h);
    }
    // Read the actual ink. One grid cell can cover half a page while
    // the words in it sit on the far edge. The amount is the lead in
    // Measure, so pair the condition with that value and its unit.
    const context=root.querySelector('.context');
    if(context&&!node.hasAttribute('data-desk')){
      const lines=el=>{
        const r=document.createRange();
        r.selectNodeContents(el);
        return Array.from(r.getClientRects()).filter(b=>b.width&&b.height);
      };
      const start=lines(root.querySelector(key==='measure'?'.work':'.title'));
      const support=lines(context);
      const gap=Math.min(...start.flatMap(a=>support.map(b=>Math.hypot(
        Math.max(0,b.left-a.right,a.left-b.right),Math.max(0,b.top-a.bottom,a.top-b.bottom)))));
      pairs.push([Math.round(gap),parseFloat(getComputedStyle(context).fontSize)]);
      if(gap>Math.max(96,Math.min(innerWidth,innerHeight)*.25))fail('distant explanation',Math.round(gap));
      if(['library','terrain','sampler','instrument'].includes(key)){
        const dy=Math.min(...support.map(b=>b.top))-Math.max(...start.map(b=>b.bottom));
        if(dy< -2||dy>54)fail('split lead',Math.round(dy));
      }
      const short=innerWidth>=480&&innerWidth<=760&&innerWidth>=1.5*innerHeight;
      if(parseFloat(getComputedStyle(context).fontSize)<(short?16:18))fail('small lead');
    }
    if(key==='sightline'&&innerWidth>760){
      const a=root.querySelector('.action').getBoundingClientRect();
      const f=root.getBoundingClientRect();
      if(Math.abs((a.left+a.right-f.left-f.right)/2)>1)fail('action misses the center of the path');
    }
    if(key==='section'){
      const box=name=>root.querySelector('.'+name).getBoundingClientRect();
      const art=box('work'), title=box('title'), menu=box('menu'), facts=box('context');
      if(art.bottom>title.top)fail('name crosses the drawing');
      if(innerWidth>760){
        if(menu.right>art.left)fail('menu covers the entrance');
      }else if(menu.top<title.bottom||facts.right>menu.left)fail('links beside the caption');
    }
    const rects=[];
    for(const el of root.children){
      const r=el.getBoundingClientRect();
      if(r.left< -1||r.right>innerWidth+1||r.height<1||r.width<1)fail(letter(el),[r.x,r.width,r.height]);
      if(el.className==='title'&&key.startsWith('horizon/')) {
        // Measure the words. Different empty boxes can hold identical titles.
        const area=root.getBoundingClientRect(), range=document.createRange();
        range.selectNodeContents(el);
        const title=range.getBoundingClientRect();
        shapes[key]=[Math.round((title.x+title.width/2)/innerWidth*10),Math.round((title.y+title.height/2-area.y)/area.height*10)];
      }
      if(!['work','other'].includes(el.className)){
        for(const [name,b] of rects) {
          const left=Math.max(r.left,b.left),right=Math.min(r.right,b.right);
          const top=Math.max(r.top,b.top),bottom=Math.min(r.bottom,b.bottom);
          if(left+1<right&&top+1<bottom) fail('overlap',letter(el),name);
        }
        rects.push([letter(el),r]);
      }
    }
  }
  for(const node of document.body.children){
    const sample=node.shadowRoot.querySelector('section > :first-child');
    sample.hidden=true;
    if(getComputedStyle(sample).display!=='none')issues.push([innerWidth,node.dataset.key,'hidden']);
    sample.hidden=false;
  }
  return {issues,shapes,pairs};
}
// Different alignments can still split a menu label or lose the leading
// word at a narrow width. Measure the rendered words in each actual scene.
async function longTitles([family,cta,compound]){
  document.body.style.fontFamily='"'+family+'",Arial,sans-serif';
  await document.fonts.ready;
  const failures=[], scenes=[];
  for(const node of document.body.children){
    const [id,position]=node.dataset.key.split('/');
    const root=node.shadowRoot.querySelector('section');
    if(!root.querySelector('nav'))continue;
    const words=root.querySelector('.title');
    const menu=[...root.querySelectorAll('nav a')];
    words.textContent=compound?'Nachbarschaftswerkstatt':'Bilder vom Häusermeer am Stadtrand';
    ['Projekte','Über Leni','Bildauswahl'].forEach((label,i)=>menu[i].textContent=label);
    const fact=root.querySelector('.context');
    if(fact)fact.textContent='Drei freie Fotostrecken aus der Umgebung von Innsbruck.';
    const link=root.querySelector('.action a');
    if(link){
      link.style.cssText='display:inline-flex;box-sizing:border-box;max-width:100%;padding:.9rem 1rem;gap:.45rem;align-items:center';
      link.innerHTML='<i style="flex:none;width:1.2rem"></i><span></span>';
      link.lastChild.textContent=cta;
    }
    root.lang='de';
    scenes.push([id,position,root,[words,...menu,...(fact?[fact]:[]),...(link?[link.lastChild]:[])]]);
  }
  for(const [id,position,root,labels] of scenes){
    if(root.scrollWidth>innerWidth+1)failures.push([id,position,'wide']);
    for(const el of labels){
      for(const {0:word,index:start} of el.textContent.matchAll(/\S+/g)){
        const range=document.createRange();
        range.setStart(el.firstChild,start);
        range.setEnd(el.firstChild,start+word.length);
        const rects=range.getClientRects();
        // A compound may need more than one line. Keep the whole name
        // inside the viewport without displacing any other word.
        const oneLine=!(compound && el===labels[0]);
        if(!rects.length||(oneLine&&rects.length!==1)||[...rects].some(r=>r.x<0||r.right>innerWidth+.5))
          failures.push([id,position,word,rects.length]);
      }
    }
  }
  return failures;
}
// An inline SVG with just a viewBox has no intrinsic pixel width. A
// shrink-to-fit parent can collapse even when the image test above passes.
function art(ratio){
  const vector='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+ratio+'"><rect width="100%" height="100%" fill="teal"/></svg>';
  for(const node of document.body.children){
    const root=node.shadowRoot.querySelector('section');
    for(const slot of root.querySelectorAll('.work,.other,.detail')){
      const id=node.dataset.key;
      if(id==='pinboard'&&slot.className==='other') {
        slot.innerHTML=Array.from({length:5},(_,i)=>'<a href="#detail">'+vector+'Photograph number '+(i+1)+'</a>').join('');
      }else if(id==='shelf-life'&&slot.className==='work'){
        const count=ratio==='900 550'?3:6;
        slot.innerHTML=Array.from({length:count},(_,i)=>i%2?vector:'<a href="#detail">'+vector+'</a>').join('');
        slot.children[count===3?0:1].ariaCurrent='true';
      }else if(slot.querySelector('img,svg')){
        for(const img of slot.querySelectorAll('img,svg'))img.outerHTML=vector;
      }else slot.innerHTML=vector;
      // The detail moves behind a fixed, angled opening. A polygon alone
      // can hide the enlargement yet still grow the page on both axes.
      if(id==='light')slot.querySelector('svg').style.transform='scale(3.5)';
    }
  }
}

function visibleArt(){
  const failures=[];
  for(const node of document.body.children){
    const root=node.shadowRoot.querySelector('section'),id=node.dataset.key;
    if(root.scrollWidth>innerWidth+1)failures.push([id,'wide']);
    for(const svg of root.querySelectorAll('svg')){
      const rect=svg.getBoundingClientRect();
      if(rect.width<2||rect.height<2)failures.push([id,'collapsed']);
    }
    if(id==='light'&&root.scrollHeight>root.clientHeight+1)failures.push([id,'zoom height']);
    // Side samples can extend past the bottom even when only their
    // top halves are visible. Scrolling should stop at the actual page.
    if(id==='sampler'&&root.scrollHeight>root.clientHeight+1)
      failures.push([id,'hidden samples',root.scrollHeight-root.clientHeight]);
    if(id==='sampler'&&innerWidth<=760){
      // A clipped rotation still adds to the document scroll width.
      // Check the drawn corners on both edges as well.
      for(const sample of root.querySelector('.work').children){
        const {left,right}=sample.getBoundingClientRect();
        if(left<-1||right>document.documentElement.clientWidth+1)
          failures.push([id,'edge',left,right]);
      }
    }
    if(id==='shelf-life'&&innerWidth<=760){
      const slot=root.querySelector('.work');
      const items=Array.from(slot.children);
      const current=items.find(a=>a.ariaCurrent==='true');
      const edge=current.getBoundingClientRect().bottom;
      const rest=items.filter(a=>a!==current).map(a=>a.getBoundingClientRect());
      if(rest.some(a=>a.top<edge-1))failures.push([id,'selection below an option']);
      if(rest.length===2){
        const bounds=slot.getBoundingClientRect();
        const bias=rest[0].left-bounds.left-(bounds.right-rest[1].right);
        if(Math.abs(bias)>1)failures.push([id,'empty columns',bias]);
      }
    }
    if(id!=='pinboard')continue;
    const bottom=root.getBoundingClientRect().bottom;
    const others=[];
    for(const item of root.querySelectorAll('.other a')){
      const r=item.getBoundingClientRect();
      if(r.bottom>bottom+1)failures.push([id,'caption below frame']);
      for(const b of others){
        if(Math.max(r.left,b.left)+1<Math.min(r.right,b.right)&&Math.max(r.top,b.top)+1<Math.min(r.bottom,b.bottom))
          failures.push([id,'thumbnail covers another link']);
      }
      others.push(r);
    }
  }
  return failures;
}

async function faceChecks(examples){
  document.body.style.margin=0;
  document.head.insertAdjacentHTML('beforeend','<style>'+examples.map(x=>x.font+x.css).join('\n')+'</style>');
  document.body.innerHTML=examples.map(x=>'<section class="ts-'+x.id+'"><h1 class="title">Werk und Zeit</h1><nav class="menu">Shop</nav></section>').join('');
  await Promise.all(examples.map(({type})=>document.fonts.load(type.title+' 60px "'+type.family+'"')));
  await document.fonts.ready;
  return examples.map(({id,type})=>{
    const area=document.querySelector('.ts-'+id);
    const title=getComputedStyle(area.querySelector('h1')),menu=getComputedStyle(area.querySelector('nav'));
    return title.fontFamily.includes(type.family)&&+title.fontWeight===type.title&&+menu.fontWeight===type.menu&&
      Math.abs(parseFloat(title.letterSpacing)/parseFloat(title.fontSize)-type.tracking)<.0002&&
      menu.letterSpacing==='normal'&&document.fonts.check(type.title+' 60px "'+type.family+'"');
  });
}
// Direct children of the work slot share a single action. Rotate the
// very same document so a reset during the switch would be observable.
function changeDrawing(mode){
  const issues=[];
  const tall=innerWidth<=1024&&innerWidth*5<=innerHeight*4;
  const drawing=(kind,box)=>`<svg role="img" aria-label="Plan" data-ts-${kind} viewBox="0 0 ${box}"><rect fill="teal" width="100%" height="100%"/></svg>`;
  for(const node of document.body.children){
    const id=node.dataset.key,root=node.shadowRoot.querySelector('section');
    const work=root.querySelector('.work'),action=root.querySelector('.action');
    if(mode){
      work.innerHTML=(mode==='tall'?'':drawing('wide','1200 480'))+(mode==='wide'?'':drawing('tall','580 1200'));
      action.innerHTML='<button type="button" aria-pressed="false">Turn</button>';
      action.firstChild.onclick=()=>{
        action.firstChild.ariaPressed='true';
        for(const svg of work.children)svg.firstChild.setAttribute('fill','navy');
      };
      action.firstChild.click();
    }
    const shown=Array.from(work.children).filter(el=>el.getClientRects().length);
    const expected=work.children.length===1?work.firstChild:work.querySelector(tall?'[data-ts-tall]':'[data-ts-wide]');
    if(shown.length!==1||shown[0]!==expected)issues.push([id,'which view',shown.length]);
    if(action.firstChild.ariaPressed!=='true'||expected.firstChild.getAttribute('fill')!=='navy')issues.push([id,'state']);
    const {width,height,left,right}=expected.getBoundingClientRect();
    if(left< -1||right>innerWidth+1||width<5||height<5||root.scrollWidth>innerWidth+1)
      issues.push([id,'bounds',left,right,width,height]);
    if(tall&&work.children.length===2&&innerWidth>760&&root.clientHeight<Math.min(.93*innerHeight,1.17*innerWidth))
      issues.push([id,'short tablet',root.clientHeight]);
    if(tall&&work.children.length===2&&height<Math.min(.4*innerHeight,innerWidth))
      issues.push([id,'short',height]);
  }
  return issues;
}

async function turnViews(tab){
  const pairs=cases.filter(x=>siteFrames[x.id]?.tall);
  assert.equal(pairs.length,8);
  await tab.evaluate(()=>document.body.replaceChildren());
  assert.deepEqual(await tab.evaluate(mount,pairs),[]);
  for(const mode of ['wide','tall','pair']){
    let first=true;
    for(const [width,height] of [[1440,900],[390,844],[844,390],[600,750],[601,750],[760,950],[761,952],[768,1024],[1024,1280],[1025,1282],[320,666],[1440,900]]){
      await tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
      const issues=await tab.evaluate(changeDrawing,first?mode:'');
      assert.deepEqual(issues,[],mode+' '+width+'×'+height+' '+JSON.stringify(issues.slice(0,8)));
      first=false;
    }
  }
  // A near-square artboard used to reserve 60svh even when the actual
  // drawing was much shorter. Keep the spare height available for text.
  await tab.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:false,deviceScaleFactor:1});
  const excess=await tab.evaluate(()=>{
    const root=document.querySelector('[data-key="section"]').shadowRoot;
    const drawing=root.querySelector('[data-ts-tall]');
    drawing.setAttribute('viewBox','1000 148 560 553');
    const r=drawing.getBoundingClientRect();
    return r.height-r.width*553/560;
  });
  assert(Math.abs(excess)<1,'portrait drawing added '+excess+'px of unused space');
  console.log('ok - shared state and one drawing across rotation, including either drawing alone');
}

// A button below the image may still pass the overflow tests. Check it
// against the viewport after turning the phone, as well as against the art.
async function shortViews(tab) {
  const editors=cases.filter(x=>siteFrames[x.id]?.short);
  assert.deepEqual(editors.map(x=>x.id).sort(),['instrument','track','window']);
  await tab.evaluate(()=>document.body.replaceChildren());
  assert.deepEqual(await tab.evaluate(mount,editors),[]);
  await tab.evaluate(()=>{
    for(const node of document.body.children){
      const root=node.shadowRoot.querySelector('section');
      root.querySelector('.menu').innerHTML='<button>Blue</button><button>Red</button>';
      root.querySelector('.work').innerHTML='<svg viewBox="0 0 760 510"><rect width="760" height="510" fill="teal"/></svg>';
      root.querySelector('.action').innerHTML='<button style="min-height:44px">Play sample</button>';
      const track=root.querySelector('.other');
      if(track)track.innerHTML='<input aria-label="Frame" type="range">';
    }
  });
  for(const [width,height] of [[480,320],[540,320],[568,320],[640,360],[666,320],[760,400]]){
    await tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    const issues=await tab.evaluate(()=>{
      const issues=[];
      for(const node of document.body.children){
        const root=node.shadowRoot.querySelector('section'),id=node.dataset.key;
        const y=root.getBoundingClientRect().top;
        const art=root.querySelector('svg').getBoundingClientRect();
        if(art.height<100||art.width<100||root.scrollWidth>innerWidth+1)issues.push([id,'drawing or width',art.width,art.height]);
        for(const control of root.querySelectorAll('button,input')){
          const r=control.getBoundingClientRect();
          if(r.top<y||r.bottom>y+innerHeight+1||r.left<0||r.right>innerWidth+1)issues.push([id,'control',r.bottom-y]);
          if(art.left<r.right&&r.left<art.right&&art.top<r.bottom&&r.top<art.bottom)issues.push([id,'covered']);
        }
      }
      return issues;
    });
    assert.deepEqual(issues,[],width+'×'+height+' '+JSON.stringify(issues));
  }
  console.log('ok - short landscape editors keep controls and subject together');
}

// Check alignment with the actual pixels of a wide picture, then switch
// the same doorway from its close view to a complete uncropped photograph.
async function withPhoto(tab) {
  const editors=cases.filter(x=>['threshold','cameo','portrait'].includes(x.id));
  assert.equal(editors.length,3);
  await tab.evaluate(()=>document.body.replaceChildren());
  assert.deepEqual(await tab.evaluate(mount,editors),[]);
  await tab.evaluate(async()=>{
    for(const node of document.body.children){
      const root=node.shadowRoot.querySelector('section');
      root.querySelector('.title').textContent='Haus August';
      const img=root.querySelector('img');
      img.width=1800;
      img.height=1200;
      img.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1200"/>');
      await img.decode();
    }
  });
  for(const [width,height] of [[1440,900],[1024,760],[810,980],[390,844],[320,666]]) {
    await tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    const issues=await tab.evaluate(()=>{
      const errors=[];
      for(const node of document.body.children) {
        const root=node.shadowRoot.querySelector('section');
        const img=root.querySelector('img');
        const art=img.getBoundingClientRect();
        if(node.dataset.key==='cameo') {
          const label=root.querySelector('.title'),r=document.createRange();
          r.selectNodeContents(label);
          const title=r.getBoundingClientRect(),a=root.querySelector('.action a').getBoundingClientRect();
          if(Math.abs(art.left-title.left)>1||Math.abs(art.right-a.right)>1)
            errors.push([art.left,title.left,art.right,a.right]);
        } else if(node.dataset.key==='portrait'||innerWidth<=900) {
          const face=node.dataset.key==='portrait';
          const minimum=face?Math.min(innerHeight*.5,innerWidth*.98):innerHeight*.54;
          if(art.height<minimum||getComputedStyle(img).objectFit!=='cover')errors.push(['too small',art.height]);
          if(face&&(art.left!==0 || art.width<innerWidth*(innerWidth<=760 ? .55 : .39)))
            errors.push(['lost portrait',art.left,art.width]);
          img.setAttribute('data-whole','');
          const whole=img.getBoundingClientRect();
          if(Math.abs(whole.width-1.5*whole.height)>1||getComputedStyle(img).objectFit!=='contain')
            errors.push(['cut',whole.width,whole.height]);
          img.removeAttribute('data-whole');
        }
      }
      return errors;
    });
    assert.deepEqual(issues,[],width+'×'+height+' '+JSON.stringify(issues));
  }
  console.log('ok - opposite picture edges, portrait and doorway crops and the full-frame option');
}

// A two-line header with unknown height still shares the first screen.
// Check the actual boundary, not just the presence of a viewport unit.
async function firstScreen(tab) {
  const {css,fragment}=frame('script');
  for(const [width,height] of [[1440,900],[390,844]]){
    await tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    const result=await tab.evaluate(({css,fragment})=>{
      document.head.replaceChildren();
      document.body.style='margin:0; font:16px/1.35 Arial,sans-serif';
      document.body.innerHTML='<style>'+css+'</style><div data-ts-start><header>Home</header>'+fragment+'</div><main>Programme</main>';
      scrollTo(0,0);
      const get=s=>document.querySelector(s), title=get('h1'), lead=get('.context');
      get('.menu').remove();
      title.textContent='Exhibition';
      lead.textContent='Prints from home.';
      get('.action').innerHTML='<button>View prints</button>';
      const main=get('main'),work=get('.work'),header=get('header');
      const result=[];
      for(const size of [57,118]){
        header.style.height=size+'px';
        result.push(Math.round(main.getBoundingClientRect().top));
      }
      result.push(parseFloat(getComputedStyle(title).fontSize)>2*parseFloat(getComputedStyle(lead).fontSize));
      work.style.height='135svh';
      const bottom=main.getBoundingClientRect().top;
      result.push(bottom>innerHeight*1.35 && bottom>=work.getBoundingClientRect().bottom);
      return result;
    },{css,fragment});
    assert.deepEqual(result,[height,height,true,true],width+'px external header, type and content growth');
  }
}

// A separate site header must not leave the old nav column reserved
// for an illustration. Test both a real local nav and an external one.
async function movedMenus(tab) {
  const examples=[...outside].map(id=>({id,...frame(id),breakpoint:siteFrames[id].breakpoint||760}));
  for(const [width,height] of [[1440,900],[1024,840],[761,660],[390,844],[320,760]]){
    await tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    const errors=await tab.evaluate(examples=>{
      const errors=[];
      for(const {id,fragment,css,breakpoint} of examples){
        document.body.style='margin:0; font:16px/1.35 Arial,sans-serif';
        document.body.innerHTML='<style>'+css+'</style><div data-ts-start><header>Home</header>'+fragment+'</div><main>Next</main>';
        const $=sel=>document.querySelector(sel),holder=$('[data-ts-start]'),page=$('section');
        const nodes=[...page.children];
        const nav=$('.menu'),grid=()=>getComputedStyle(page).gridTemplateAreas;
        for(const node of nodes)node.textContent=({title:'Weekly news',work:'Result',other:'Source',menu:'Home',action:'Read',context:'This week'})[node.className];
        const first=grid();
        nav.remove();
        if(innerWidth>breakpoint){
          if(!first.includes('menu')||grid().includes('menu'))errors.push([id,'reserved area',grid()]);
          if(!grid().includes('work')||!grid().includes('title'))errors.push([id,'missing area',grid()]);
          const a=$('.work').getBoundingClientRect(),b=$('.title').getBoundingClientRect();
          if(id==='afterimage'&&!(a.left<b.left&&a.top<b.bottom))errors.push([id,'source left']);
          if(id==='instrument'&&!(b.left<innerWidth*.2&&a.top>=b.bottom))errors.push([id,'title left']);
        }
        if(holder.scrollWidth>innerWidth+1||$('main').getBoundingClientRect().top<innerHeight-1)
          errors.push([id,'bounds',holder.scrollWidth]);
        page.prepend(nav);
        if(first!==grid())errors.push([id,'moved back']);
      }
      return errors;
    },examples);
    assert.deepEqual(errors,[],width+'px '+JSON.stringify(errors.slice(0,5)));
  }
}

async function browserChecks() {
  const b=startChrome({args:['--disable-gpu','--disable-extensions','--disable-background-networking']});
  try {
    await b.ready;
    const tab=await openTab(b);
    const { frameTree }=await tab.call('Page.getFrameTree');
    await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:'<!doctype html><meta charset="utf-8"><body></body>'});
    const errors=await tab.evaluate(mount,cases);
    assert.deepEqual(errors.slice(0,15),[],'Every declaration should parse. '+JSON.stringify(errors.slice(0,6)));
    const all=[], leads=[];
    for(const [width,height] of [[1440,900],[1024,760],[960,580],[820,940],[768,1024],[760,920],[600,430],[390,844],[320,640]]) {
      await tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
      const {issues,shapes,pairs}=await tab.evaluate(inspect);
      leads.push({width,height,count:pairs.length,largest:Math.max(...pairs.map(([d])=>d)),
        over300:pairs.filter(([d])=>d>300).length,under18:pairs.filter(([,px])=>px<18).length});
      all.push(...issues);
      if(width===1440||width<=760)assert.equal(new Set(Object.values(shapes).map(p=>p.join('/'))).size,8,width+' '+JSON.stringify(shapes));
    }
    if(process.argv.includes('--spacing'))console.table(leads);
    assert.equal(all.length,0,JSON.stringify(all.slice(0,30)));
    await tab.evaluate(async samples=>{
      const style=document.createElement('style');
      style.textContent=samples.map(s=>s.font).join('\n');
      document.head.append(style);
      await Promise.all(samples.map(s=>document.fonts.load('600 40px "' + s.family + '"')));
    },faces.map(({type,font})=>({family:type.family,font})));
    for(const width of [320,352,390,760,761,820,1024,1440]){
      await tab.call('Emulation.setDeviceMetricsOverride',{width,height:700,mobile:false,deviceScaleFactor:1});
      for(const {type:{family}} of faces)for(const [label,compound] of [
        ['Probe anhören',false],['Bild herunterladen',false],['Bild herunterladen',true]
      ]){
        const breaks=await tab.evaluate(longTitles,[family,label,compound]);
        assert.deepEqual(breaks,[],width+'px '+family+' '+JSON.stringify(breaks.slice(0,8)));
      }
    }
    for(const ratio of ['900 550','480 720','1000 1000','2400 600','260 507','226 918']){
      await tab.evaluate(art,ratio);
      for(const width of [320,360,390,430,512,760,761,820,901,980,1100,1440,1920]){
        await tab.call('Emulation.setDeviceMetricsOverride',{width,height:width<761?812:900,mobile:false,deviceScaleFactor:1});
        const errors=await tab.evaluate(visibleArt);
        assert.equal(errors.length,0,ratio+' at '+width+'px '+JSON.stringify(errors.slice(0,20)));
      }
    }
    console.log('ok - SVG without dimensions and five captioned links at 13 widths and six aspect ratios');
    for (const width of [1440,390]) {
      await tab.call('Emulation.setDeviceMetricsOverride',{width,height:900,mobile:width<600,deviceScaleFactor:1});
      assert.deepEqual(await tab.evaluate(faceChecks,faces),[true,true,true,true]);
    }
    await withPhoto(tab);
    await turnViews(tab);
    await shortViews(tab);
    await inspectWorkspaces(tab,cases,tableFocus);
    await firstScreen(tab);
    await movedMenus(tab);
    console.log('ok - opening reclaims the menu track under a separate header');
    console.log('ok - opening shares the first screen with an external header and grows with its content');
  } finally { await b.close(); }
}

try {
  catalogue();
  await files();
  console.log('ok - '+cases.length+' starts, real catalog coverage, CLI replay, private new folders and link refusal');
  if(!process.argv.includes('--no-browser')) {
    await browserChecks();
    console.log('ok - 20 workspaces at 15 widths, fields, row keys and focus in both directions');
    console.log('ok - CSS, tracks, visible slots, eight title positions, bounds at nine widths and unbroken German words across four fonts');
  }
} finally {
  fs.rmSync(root,{recursive:true,force:true,maxRetries:10});
}
