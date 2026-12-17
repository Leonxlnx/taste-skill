// node tests/paper.mjs [--no-browser]. Use the same files a new project gets.
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { startFrames } from '../skills/taste-skill/scripts/lib/frame-engine.mjs';

async function files() {
  const prior=process.cwd();
  const work=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-prints-'));
  try {
    process.chdir(work);
    const [spread,other,again]=await startFrames([{id:'foldout'},{id:'proofs'},{id:'foldout'}]);
    assert.notEqual(spread.folder,again.folder);
    const shared=['menu.css','menu.js','opening.css','opening.html'];
    assert.deepEqual(readdirSync(other.folder).sort(),shared);
    assert.deepEqual(readdirSync(spread.folder).sort(),[...shared,'paper.css','paper.js']);
    const read=(file,base=spread.folder)=>readFileSync(join(work,base,file),'utf8');
    for(const file of ['paper.css','paper.js']) {
      const current=readFileSync(new URL('../skills/taste-skill/assets/paper/'+file,import.meta.url),'utf8');
      assert.equal(read(file),current.replace(/\r\n/g,'\n'));
      assert.equal(read(file,again.folder),read(file));
      assert.doesNotMatch(current,/fetch\(|\.innerHTML|@import|eval\(|setInterval\(|window\.open\(|localStorage|https:|<\//);
    }
    const fragment=read('opening.html');
    assert.match(fragment,/<taste-paper panels="auto">/);
    assert.match(fragment,/paper\.css and defer paper\.js/);
    assert.match(read('paper.js'),/prefers-reduced-motion/);
    assert.match(read('paper.css'),/@media print/);
    console.log('ok - foldout only, separate writes, unchanged source, offline scripts and flat print');
    return {fragment,style:read('opening.css')+read('paper.css'),script:read('paper.js')};
  } finally {
    process.chdir(prior);
    rmSync(work,{force:true,recursive:true,maxRetries:3});
  }
}

function install({fragment,style}) {
  const sheet=document.createElement('style');
  sheet.textContent='body{margin:0}img{height:auto}html{scrollbar-width:none}'+style;
  document.head.append(sheet);
  const items=[];
  for(const [count,w,h,panels,rtl] of [
    [2,600,900],[3,616,844],[5,780,780],[8,390,844],[12,360,600],
    [6,1000,680,false,true],[5,2400,800,'auto'],[9,4000,800,true]
  ]) {
    const group=document.createElement('article');
    group.innerHTML=fragment;
    group.querySelector('.menu').textContent='Books';
    group.querySelector('.title').textContent='Alba';
    group.querySelector('.context').textContent='Printed matter';
    group.querySelector('.action').textContent='See all';
    const book=document.createElement('taste-paper');
    book.id='book-'+items.length;
    book.dir=rtl?'rtl':'ltr';
    if (panels) book.setAttribute('panels',panels==='auto'?panels:count);
    for(let i=0;i<(panels?1:count);i++) {
      const a=document.createElement(i%2?'button':'a');
      if(i%2===0)a.href='#page-'+i;
      const image=new Image(w,h);
      image.alt='Print '+i;
      image.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="coral"/></svg>');
      a.append(image);
      book.append(a);
    }
    group.querySelector('.work').replaceChildren(book);
    document.body.append(group);
    items.push([count,panels?1:count]);
  }
  window.step=()=>{
    clock+=16;
    const queue=[...pending.values()];
    pending.clear();
    for(const fn of queue)fn(clock);
    return pending.size;
  };
  let clock=0,id=0;
  const pending=new Map();
  window.requestAnimationFrame=fn=>{pending.set(++id,fn);return id};
  window.cancelAnimationFrame=key=>pending.delete(key);
  window.sample=(book,i,kind='mouse')=>{
    const nodes=book.querySelectorAll('[data-leaf]');
    const node=i>=0?nodes[i].querySelector('img'):book;
    node.dispatchEvent(new PointerEvent('pointermove',{pointerType:kind,bubbles:true,isPrimary:true}));
  };
  window.positions=book=>[...book.querySelectorAll('[data-leaf]')].map(e=>e.style.getPropertyValue('--ts-pose')).join('|');
  return items;
}

// Derive positions from the computed transforms. Check both endpoints of
// each hinge, every floor contact and the actual child hit by the browser.
function exercise(moving) {
  const failures=[];
  let frames=0,hinges=0,hits=0;
  for(const book of document.querySelectorAll('taste-paper')) {
    const count=book.getAttribute('panels')==='auto'?5:Number(book.getAttribute('panels'))||book.querySelectorAll('a,button').length;
    const wide=book.hasAttribute('panels');
    const fail=(label,...args)=>{if (failures.length<12) failures.push([book.id,innerWidth,label,...args])};
    const leaves=[...book.querySelectorAll('[data-leaf]')];
    if (leaves.length!==count) {fail('count',leaves.length);continue}
    const floor=book.querySelector('svg');
    const rtl=book.dir==='rtl';
    if(rtl)leaves.reverse();
    book.scrollIntoView({block:'center'});
    const corners=()=>{
      const f=floor.getBoundingClientRect(),r=book.getBoundingClientRect();
      if(f.height<10||book.scrollHeight>book.clientHeight+1||r.x< -1||r.right>innerWidth+1)fail('clipped drawing',f.height,r.x,r.right,book.scrollHeight,book.clientHeight);
      const points=floor.querySelector('path').getAttribute('d').slice(1,-1).split('L').map(pair=>pair.split(' ').map(Number));
      let last;
      frames++;
      for(const [i,el] of leaves.entries()){
        const style=getComputedStyle(el),b=el.getBoundingClientRect();
        const m=new DOMMatrixReadOnly(style.transform);
        const [w,h]=[style.width,style.height].map(parseFloat);
        const p=(x,y)=>{
          const a=new DOMPoint(x,y-h/2,0,1).matrixTransform(m);
          return [f.width/2+a.x/a.w,f.height/2+a.y/a.w];
        };
        const box=[p(0,0),p(0,h),p(w,0),p(w,h)];
        if(!box.every(([x,y])=>x>=-1&&x<=f.width+1&&y>=-1&&y<=f.height+1))fail('corner',i,box,f.width,f.height);
        if(Math.abs(Math.min(...box.map(q=>q[0]))+f.x-b.x)>.75||Math.abs(Math.min(...box.map(q=>q[1]))+f.y-b.y)>.75)fail('projection',i,b.x,b.y);
        if(!wide && (b.width<39||b.height<39))fail('target',i,b.width,b.height);
        const dx=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
        if(last){
          if(dx(last[2],box[0])>1||dx(last[3],box[1])>1)fail('hinge',i);
          hinges++;
        }
        if(dx(points[i],box[1])>.75||dx(points[i+1],box[3])>1)fail('floor',i);
        const [x,y]=p(w/2,h/2),px=x+f.x,py=y+f.y;
        if(px>r.left+1&&px<r.right-1&&py>0&&py<innerHeight){
          hits++;
          if(!el.contains(document.elementFromPoint(px,py)))fail('blocked',i,px,py);
        }
        last=box;
      }
    };
    corners();
    if(!moving)continue;
    const rest=positions(book);
    sample(book,0,'touch');
    step();
    if(rest!==positions(book))fail('touch consumed');
    for(const [i,steps] of [[0,7],[count-1,4],[1,38],[-1,42]]){
      sample(book,i);
      for(let j=0;j<steps;j++){
        step();
        if(j<10||j===steps-1)corners();
      }
      if(i>=0&&rest===positions(book))fail('did not respond');
    }
    if(rest!==positions(book)||step())fail('did not settle');
  }
  if(document.documentElement.scrollWidth>innerWidth+1)failures.push(['overflow',innerWidth]);
  return {failures,frames,hits,hinges};
}

function focus() {
  const missed=[];
  for(const book of document.querySelectorAll('taste-paper:not([panels])')){
    book.scrollIntoView({block:'center'});
    const links=[...book.querySelectorAll('a,button')];
    links[0].focus();
    for(const [key,index] of [['End',links.length-1],['Home',0],[book.dir==='rtl'?'ArrowLeft':'ArrowRight',1]]){
      const evt=new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true});
      document.activeElement.dispatchEvent(evt);
      for(let j=0;j<44;j++)step();
      const b=book.getBoundingClientRect(),r=links[index].getBoundingClientRect();
      if(!evt.defaultPrevented||document.activeElement!==links[index]||r.left<b.left-1||r.right>b.right+1)missed.push([innerWidth,book.id,key,b.left,r.left,b.right,r.right]);
    }
    links[1].blur();
    for(let i=0;i<40;i++)step();
  }
  return missed;
}

async function browserChecks(source) {
  const b=startChrome({args:['--disable-gpu','--disable-extensions','--disable-background-networking']});
  try {
    await b.ready;
    const tab=await openTab(b);
    const {frameTree}=await tab.call('Page.getFrameTree');
    await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:'<!doctype html><meta charset="utf-8"><body></body>'});
    const viewport=(width,height)=>tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    await viewport(320,640);
    const expected=await tab.evaluate(install,source);
    const flat=()=>[...document.querySelectorAll('taste-paper')].every(book=>[...book.querySelectorAll('a,button')].every(a=>a.offsetWidth>32&&a.offsetHeight>32));
    assert(await tab.evaluate(flat),'flat fallback before JS');
    const seen=await tab.evaluate(code=>{
      const script=document.createElement('script');
      script.textContent=code;
      document.head.append(script);
      step();
      return [...document.querySelectorAll('taste-paper')].map(b=>[b.querySelectorAll('[data-leaf]').length,b.querySelectorAll('a,button').length]);
    },source.script);
    assert.deepEqual(seen,expected);
    const totals={frames:0,hinges:0,hits:0};
    for(const dims of [[320,666],[390,844],[640,360],[760,920],[761,880],[960,580],[1440,900],[2280,1420]]){
      await viewport(...dims);
      await tab.evaluate(()=>{window.dispatchEvent(new Event('resize'));step()});
      const result=await tab.evaluate(exercise,[320,761,1440].includes(dims[0]));
      assert.equal(result.failures.length,0,JSON.stringify(result.failures.slice(0,4)));
      for(const key of Object.keys(totals))totals[key]+=result[key];
      assert.deepEqual(await tab.evaluate(focus),[]);
    }
    console.log('ok - '+totals.frames+' frames, '+totals.hinges+' shared folds, '+totals.hits+' live hits, arrows, Home and End');
    // Native scrolling sets no focus. Rotation may fit all the prints for
    // a moment. Restore the chosen end even after that intermediate size.
    const rotate=async(w,h,tail)=>{
      await viewport(w,h);
      return tab.evaluate(async tail=>{
        window.dispatchEvent(new Event('resize'));
        await new Promise(resolve=>setTimeout(resolve,35));
        const book=document.querySelector('#book-2');
        if(tail){
          book.scrollLeft=book.scrollWidth;
          await new Promise(resolve=>setTimeout(resolve,40));
        }
        return [book.scrollLeft,book.scrollWidth-book.clientWidth];
      },tail);
    };
    const [initial,extent]=await rotate(390,844,true);
    assert(initial>120&&Math.abs(initial-extent)<=1);
    const kept=await tab.evaluate(async()=>{
      const book=document.querySelector('#book-2');
      book.querySelector('img').src+='\u0023loaded';
      await Promise.resolve();
      return book.scrollLeft;
    });
    assert(Math.abs(kept-initial)<=1,'late image replacement lost scroll position');
    await rotate(844,390,false);
    await rotate(1920,1080,false);
    const [current,end]=await rotate(390,844,false);
    assert(current>120&&Math.abs(current-end)<=1);
    // Hydration or a filter can replace a complete set in a connected host.
    assert.deepEqual(await tab.evaluate(async()=>{
      const leaf=document.querySelector('#book-2 a').cloneNode(true);
      const test=document.createElement('taste-paper');
      test.style.setProperty('--ts-paper-stock','rgb(247, 221, 193)');
      test.style.setProperty('--ts-page-min','190');
      document.body.append(test);
      step();
      const sizes=[];
      for(const size of [4,5,0,3]){
        const rows=Array.from({length:size},()=>leaf.cloneNode(true));
        test.replaceChildren(...rows);
        await Promise.resolve();
        sizes.push([test.querySelectorAll('svg').length,test.querySelectorAll('[data-leaf]').length]);
      }
      const bg=getComputedStyle(test.querySelector('a')).backgroundColor;
      const width=parseFloat(getComputedStyle(test.querySelector('a')).width);
      test.remove();
      return [sizes,bg,width>189];
    }),[[[1,4],[1,5],[0,0],[1,3]],'rgb(247, 221, 193)',true]);
    // A project hover should not move the link away from the mouse.
    await viewport(1440,900);
    const mouse=await tab.evaluate(()=>{
      window.dispatchEvent(new Event('resize'));
      const style=document.createElement('style');
      style.textContent='.work a:hover{transform:translateY(-3px);transition:transform .25s}';
      document.head.append(style);
      const link=document.querySelector('#book-2 a');
      link.scrollIntoView({block:'center'});
      link.addEventListener('click',e=>{e.preventDefault();link.dataset.clicked=e.isTrusted?'yes':'no'});
      const r=link.getBoundingClientRect();
      return {x:r.x+r.width/2,y:r.y+r.height/2};
    });
    await tab.call('Input.dispatchMouseEvent',{type:'mouseMoved',...mouse});
    assert(await tab.evaluate(()=>{
      for(let j=0;j<52;j++)step();
      const link=document.querySelector('#book-2 a'),css=getComputedStyle(link);
      return link.matches(':hover')&&css.transitionDuration==='0s'&&css.transform.startsWith('matrix3d');
    }));
    for (const type of ['mousePressed','mouseReleased'])await tab.call('Input.dispatchMouseEvent',{...mouse,type,button:'left',clickCount:1});
    assert.equal(await tab.evaluate(()=>document.querySelector('#book-2 a').dataset.clicked),'yes');
    console.log('ok - live click with host hover, dynamic sets, custom paper and native scroll after rotation');
    await tab.evaluate(()=>{sample(document.querySelector('taste-paper'),0);step();step()});
    await tab.call('Emulation.setEmulatedMedia',{media:'screen',features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    const failures=await tab.evaluate(async()=>{
      await new Promise(resolve=>setTimeout(resolve,70));
      const failures=[];
      for(const book of document.querySelectorAll('taste-paper')){
        const before=positions(book);
        sample(book,0);
        if(step()||positions(book)!==before)failures.push([book.id,'motion']);
        const links=[...book.children].filter(e=>e.matches('a,button'));
        const host=book.parentElement;
        book.remove();
        if(book.hasAttribute('data-open')||book.querySelector('svg,span')||links.some((a,i)=>a!==book.children[i]))failures.push([book.id,'detach']);
        host.append(book);
        step();
        if(book.querySelectorAll('svg').length!==1)failures.push([book.id,'remount']);
      }
      return failures;
    });
    assert.deepEqual(failures,[]);
    assert.deepEqual(await tab.evaluate(focus),[]);
    assert(await tab.evaluate(()=>{
      const sample=document.querySelector('taste-paper');
      for(const n of [0,1,7,13]){
        const b=sample.cloneNode(false);
        b.removeAttribute('data-open');
        for(let i=0;i<n;i++)b.append(sample.querySelector('a').cloneNode(true));
        if(n===7)b.querySelector('img').removeAttribute('width');
        document.body.append(b);
        step();
        if(b.hasAttribute('data-open')||b.children.length!==n)return false;
        b.remove();
      }
      return true;
    }),'incomplete markup should stay flat');
    await tab.call('Emulation.setEmulatedMedia',{media:'print'});
    assert(await tab.evaluate(flat),'print should keep every source visible');
    console.log('ok - reduced motion, incomplete input, repeated mount, single accessible panorama and flat print');
  } finally { await b.close(); }
}

const source=await files();
if(!process.argv.includes('--no-browser'))await browserChecks(source);
