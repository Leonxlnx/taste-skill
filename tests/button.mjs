// node tests/button.mjs [--no-browser]
import assert from 'node:assert/strict';
import { style,printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { frame } from '../skills/taste-skill/scripts/lib/frame-engine.mjs';
import { buttonFit,buttonNames,purpose } from '../skills/taste-skill/scripts/lib/button-fit.mjs';
import { buttonCSS,treatmentsList,needsSpan } from '../skills/taste-skill/scripts/lib/button-shapes.mjs';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';
import { styles,canPlace,positions } from '../skills/taste-skill/scripts/lib/style-catalogue.mjs';

const labels={
  solid:'Get the desktop app',quiet:'Export report',key:'Apply changes',cuff:'Rooms and rates',
  print:'Order the book',ticket:'Karten kaufen',fold:'View the catalogue',oval:'Visit the studio',
  cut:'Start a sample',cushion:'Find a bakery',sound:'Play the recording',underline:'Read the story',
  letter:'Write to us',bag:'Add to bag',stack:'View photos',door:'Zimmer ansehen',date:'Choose a date',
  splice:'View the collection',iris:'Watch the trailer',curtain:'Choose seats',
  tray:'Download PDF',book:'Read the story',compare:'Compare runs',route:'Anreise planen',swatch:'Pick your inks'
};
const jobs=['ticket','sound','letter','bag','stack','door','date','tray','book','compare','route','swatch'];

function selection(){
  assert.deepEqual(new Set(buttonNames),new Set(treatmentsList));
  assert.deepEqual(new Set(buttonNames),new Set(Object.keys(labels)));
  for(const name of buttonNames){
    const css=buttonCSS(name);
    assert.match(css,/:focus-visible/);
    assert.match(css,/\(forced-colors: active\)/);
    assert.match(css,/prefers-reduced-motion: reduce/);
    assert.match(css,/hover: hover\) and \(pointer: fine/);
    assert(!/undefined|font-face|url\(|@import|<|!important.{16}|infinite/.test(css));
    assert(!css.includes('transition: all'));
  }
  for(const name of jobs)assert.equal(purpose(labels[name]),name);
  for(const [name,words] of Object.entries({
    tray:['Download a map','Download tickets','Fotos herunterladen','PDF downloaden'],
    book:['Read our latest essay','Read an article','Leseprobe','Interview lesen'],
    compare:['Compare rooms','  Compare   runs','Bilder vergleichen','Zimmer vergleichen'],
    swatch:['Pick your inks','Try your colours','Choose colors','Farben mischen','Farbe wählen'],
    sound:['Play the beat','Beat abspielen'],
    route:['Get directions','How to get here','Plan your route','Weg planen','Anfahrt']
  }))for(const label of words)assert.equal(purpose(label),name,label);
  for(const label of ['Read more','Mix ink recipes','Colour samples','Play the beatles','View all','Account','Start reading','Plan a trip','Downloadable files','Explore','Enroll','Find out more','Play chess','View report','View map','Mehr sehen'])
    assert.equal(purpose(label),undefined);
  for(const name of ['','not-a-style','constructor','__proto__',null,[],{}])assert.throws(()=>buttonCSS(name));
  for(const bad of [{root:'body'},{root:'.ts-y > .action > .ts-button{}'},{surface:'#112234;'},{letter:'#ab'}, {letter:['#010101']}])
    assert.throws(()=>buttonCSS('solid',bad));
  const all=styles.flatMap(r=>(canPlace(r)?Object.keys(positions):[undefined]).map(position=>({...r,position})));
  for(const row of all){
    const kind=row.kinds[0];
    const basic=buttonFit(kind,'Tickets for an audio gallery and a bag of prints')(row);
    assert(basic.every(v=>!jobs.includes(v)));
    for(const name of jobs){
      const picks=buttonFit(kind,'Summer festival',labels[name])(row);
      if(kind==='dashboard')assert.deepEqual(picks,['solid','quiet','key']);
      else {
        assert(picks.includes(name));
        assert(picks.every(v=>v===name||!jobs.includes(v)));
        if(row.shape==='cover')assert(!picks.some(v=>['quiet','underline','oval'].includes(v)));
      }
    }
    const calm=buttonFit(kind,'Quiet medical practice',labels.bag)(row);
    assert(calm.every(v=>['solid','quiet','key','cuff'].includes(v)));
  }
  const loose=frame('horizon',undefined,undefined,'door');
  assert.match(loose.fragment,/\.ts-main-door /);
  assert.match(loose.css,/\.ts-main-door\)/);
  assert(!buttonCSS('key',{root:'.ts-task > .actions > .ts-button',dense:true}).includes('.ts-main-'));
  const opts={from:'horizon',media:'photo',type:true,count:5,action:'Zimmer ansehen'};
  let variety=0, matched=0;
  for(let seed=0;seed<100;seed++){
    const picks=style('place','Guest house',{...opts,seed}).picks;
    const set=new Set(picks.map(r=>r.button));
    variety+=set.size;
    if(set.has('door'))matched++;
    for(const pick of picks){
      const replay=style('place','Guest house',{...opts,seed:pick.seed,count:1,at:pick.position}).picks;
      assert.deepEqual(replay,[pick]);
      assert(!JSON.stringify(pick).includes(opts.action)&&!printStyles({picks:[pick]}).includes(opts.action));
    }
  }
  assert(variety>=460 && matched>=50);
  for(const id of ['diptych','salon','proofs']){
    const [p]=style('portfolio','Photographic work',{from:id,media:'work',seed:123}).picks;
    assert.equal(p.button,undefined);
    assert(!frame(id).css.includes('.ts-button'));
  }
  console.log('ok - action follows its label, dashboard restraint,',variety,'distinct results across 100 batches of five, exact replay');
}

function examples(){
  return buttonNames.map(name=>{
    const css=buttonCSS(name,{root:'.ts-'+name+' > .action > .ts-button',dense:['key','quiet'].includes(name)});
    const link=['underline','door','stack','ticket','iris','tray','book','route'].includes(name);
    const open=link?'a href="#sample"':'button type="button"';
    return '<style>'+css+'</style><section class="ts-'+name+'"><div class="action"><'+open+
      ' class="ts-button" id="'+name+'">'+(needsSpan(name)?'<span>'+labels[name]+'</span>':labels[name])+'</'+(link?'a':'button')+'></div></section>';
  }).join('');
}
async function inspect(tab){
  const c=tab.call, evaluate=tab.evaluate;
  const screen=(width,height)=>c('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
  await screen(1240,880);
  const {frameTree}=await c('Page.getFrameTree');
  const html='<!doctype html><meta charset="utf-8"><style>body{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));margin:0;background:white;font:16px/1.3 system-ui}.action{padding:10px;display:grid;place-items:center;min-height:110px}</style><body>'+examples();
  await c('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  const pointer=(type,x,y)=>c('Input.dispatchMouseEvent',{type,x,y,button:type==='mouseMoved'?'none':'left',
    buttons:type==='mousePressed'?1:0,clickCount:type==='mouseMoved'?0:1});
  const key=async(key,code)=>{
    for(const type of ['keyDown','keyUp'])await c('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:code,...(key==='Enter'&&type==='keyDown'?{text:'\r'}:{})});
  };
  const features=(name,value)=>c('Emulation.setEmulatedMedia',{features:[{name,value}]});
  const enabled=await evaluate(()=>{
    document.addEventListener('click',e=>{
      const b=e.target.closest('.ts-button');
      if(!b)return;
      e.preventDefault();
      b.dataset.clicks=String(1+Number(b.dataset.clicks||0));
    });
    return matchMedia('(hover: hover) and (pointer: fine)').matches;
  });
  assert(enabled,'Run the desktop pointer test in Chrome or Edge.');
  await key('Tab',9);
  const focused=await evaluate(()=>{
    const b=document.activeElement;
    return [b.id,b.matches(':focus-visible'),parseFloat(getComputedStyle(b).outlineWidth)];
  });
  assert.deepEqual(focused,[buttonNames[0],true,2]);
  await key('Enter',13);
  assert.equal(await evaluate(()=>document.activeElement.dataset.clicks),'1');
  const snapshot=(key,at)=>evaluate(({key,at})=>{
    const b=document.getElementById(key);
    const rect=node=>{
      const {x,y,width,height}=node.getBoundingClientRect();
      return [x,y,width,height];
    };
    const box=rect(b);
    const animations=b.getAnimations({subtree:true});
    for(const a of animations){
      if(at===-1)a.finish();
      else if(at!==null){
        a.pause();
        a.currentTime=at;
      }
    }
    const label=document.createRange();
    label.selectNodeContents(b);
    const x=box[0]+box[2]/2,y=box[1]+box[3]/2;
    const s=getComputedStyle(b);
    return {box,x,y,target:document.elementFromPoint(x,y)===b,label:rect(label),color:s.color,text:b.textContent,
      count:animations.length,opacity:s.opacity,clicks:Number(b.dataset.clicks||0),forced:[s.borderStyle,getComputedStyle(b,'::before').display]};
  },{key,at});
  async function check(key,reduced){
    await pointer('mouseMoved',1,1);
    const before=await snapshot(key,-1);
    const {x,y}=before;
    assert(before.box[3]>=44 && before.target);
    await pointer('mouseMoved',x,y);
    const hover=await snapshot(key,84);
    if(reduced)assert.equal(hover.count,0);
    else assert(hover.count,key+' did not animate');
    await pointer('mousePressed',x,y);
    const press=await snapshot(key,45);
    if(reduced)assert.equal(press.count,0);
    await pointer('mouseReleased',x,y);
    const back=await snapshot(key,-1);
    await pointer('mouseMoved',1,1);
    const out=await snapshot(key,-1);
    for(const state of [hover,press,back,out]){
      assert.deepEqual(state.box,before.box,key);
      assert.deepEqual(state.label,before.label,key);
      assert.equal(state.text,labels[key]);
      assert.equal(state.opacity,'1');
      assert.equal(state.color,before.color);
      assert(state.target);
    }
    assert.equal(out.clicks,before.clicks+1);
  }
  for(const key of buttonNames)await check(key,false);
  await features('prefers-reduced-motion','reduce');
  for(const key of buttonNames)await check(key,true);
  await features('forced-colors','active');
  for(const key of buttonNames)assert.deepEqual((await snapshot(key,-1)).forced,['solid','none']);
  await c('Emulation.setEmulatedMedia',{features:[]});
  const n=await evaluate(()=>{
    const b=document.querySelector('button');
    b.disabled=true;
    return b.dataset.clicks;
  });
  const a=await snapshot('solid',-1);
  await pointer('mouseMoved',a.x,a.y);
  await pointer('mousePressed',a.x,a.y);
  await pointer('mouseReleased',a.x,a.y);
  const last=await snapshot('solid',-1);
  assert.equal(last.clicks,Number(n));
  assert.equal(last.count,0);
  await screen(320,780);
  const failures=await evaluate(()=>{
    const bad=[];
    for(const node of document.querySelectorAll('.ts-button')){
      (node.firstElementChild||node).textContent='Eintrittskarten für den nächsten Samstag buchen';
      node.style.fontSize='24px';
      const label=document.createRange(),b=node.getBoundingClientRect();
      label.selectNodeContents(node);
      const outside=r=>r.left<b.left-1 || r.right>b.right+1 || r.top<b.top-1 || r.bottom>b.bottom+1;
      if(Array.from(label.getClientRects()).some(outside) || b.right>innerWidth+1 || b.left<-1)bad.push(node.id);
    }
    if(document.body.scrollWidth>innerWidth+1)bad.push('page');
    return bad;
  });
  assert.deepEqual(failures,[]);
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  const edge=await evaluate(()=>{
    const elements=Array.from(document.querySelectorAll('.ts-button'));
    const issues=[];
    const rerun=(width,label,base)=>{
      document.documentElement.style.fontSize=base+'px';
      for(const b of elements){
        b.style.fontSize='';
        b.parentElement.style.width=width+'px';
        (b.firstElementChild||b).textContent=label;
      }
      for(const b of elements){
        const range=document.createRange(),r=b.getBoundingClientRect();
        range.selectNodeContents(b.firstElementChild||b);
        const over=[...range.getClientRects()].some(t=>t.left<r.left-1||t.right>r.right+1||t.top<r.top-1||t.bottom>r.bottom+1);
        if(over||r.width>width+1)issues.push([width,b.id,base,label.slice(0,12)]);
      }
    };
    for(const width of [144,225,288])for(const base of [16,24,32])
      for(const label of ['Weiter','Ausstellungsprogramm','Verfügbare Frühstückszeiten','Öffnungszeiten','Eintrittskarten für Samstag buchen','W'.repeat(78)])rerun(width,label,base);
    return issues;
  });
  assert.deepEqual(edge,[]);
  await surroundings(tab);
  await moved(tab);
  console.log('ok -',buttonNames.length,'stable labels and targets through hover, press, return, reduced motion and system colors');
}
// A stand-alone export may be pasted into a page with broad link states.
// Check the actual anchor and button, even when the host rules come last.
async function surroundings(tab) {
  const c=tab.call, evaluate=tab.evaluate;
  await c('Emulation.setTouchEmulationEnabled',{enabled:false});
  await c('Emulation.setDeviceMetricsOverride',{width:1000,height:720,mobile:false,deviceScaleFactor:1});
  await c('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const styles=buttonNames.map(key=>buttonCSS(key,{root:'.ts-button-'+key})).join('\n');
  const controls=buttonNames.flatMap(key=>{
    const text=needsSpan(key)?'<span>Open the trace</span>':'Open the trace';
    return ['a','button'].map(tag=>'<'+tag+(tag==='a'?' href="#example"':' type="button"')+
      ' class="ts-button-'+key+'">'+text+'</'+tag+'>');
  });
  const html='<!doctype html><meta charset="utf-8"><style>'+styles+
    'body{display:grid;grid-template-columns:repeat(4,1fr);justify-items:center;gap:4px;margin:6px;--mark:#0e295d;--paper:#fbfcff}'+
    'a:hover,button:hover,a:active,button:active,a:focus,button:focus {color:var(--mark);background-color:var(--mark);text-decoration:underline}'+
    '</style>'+controls.join('');
  const {frameTree}=await c('Page.getFrameTree');
  await c('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  const move=(x,y)=>c('Input.dispatchMouseEvent',{type:'mouseMoved',x,y,buttons:0});
  await move(1,1);
  const items=await evaluate(()=>[...document.body.children].map(node=>{
    const b=node.getBoundingClientRect(),s=getComputedStyle(node);
    return {x:b.x+b.width/2,y:b.y+b.height/2,expected:[s.color,s.backgroundColor,'none'],key:node.localName+'.'+node.className};
  }));
  assert.equal(items.length,buttonNames.length*2);
  for(const [i,{x,y,expected,key}] of items.entries()){
    await move(x,y);
    const read=focus=>evaluate(({i,focus})=>{
      const b=document.body.children[i];
      if(focus)b.focus({preventScroll:true});
      const s=getComputedStyle(b);
      const state=[b.matches(focus?':focus:not(:hover)':':hover'),s.color,s.backgroundColor,s.textDecorationLine];
      if(focus)b.blur();
      return state;
    },{i,focus});
    assert.deepEqual(await read(false),[true,...expected],key+' hover');
    await move(1,1);
    assert.deepEqual(await read(true),[true,...expected],key+' focus');
  }
  console.log('ok -',items.length,'standalone links and buttons retain their colors over document state rules');
}
async function moved(tab){
  const c=tab.call, evaluate=tab.evaluate;
  const {frameTree}=await c('Page.getFrameTree');
  const sections=buttonNames.map(key=>{
    const css=buttonCSS(key,{root:'.ts-'+key+' > .action > .ts-button'});
    const tag=needsSpan(key)?'<span>Open</span>':'Open';
    return '<style>'+css+'</style><section class="ts-'+key+'"><div class="action"><a href="#x" class="ts-button">'+tag+'</a></div>'+
      '<aside><a href="#x" class="ts-main-'+key+'">'+tag+'</a></aside></section>';
  });
  const html='<!doctype html><meta charset="utf-8"><style>body{--paper:white;--mark:#173e53}a:any-link{color:hotpink}section{display:grid;grid-template-columns:repeat(2,1fr)}</style>'+sections.join('')+
    '<aside><a id="other" class="ts-button" href="#x">Cancel</a></aside>';
  await c('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  const data=await evaluate(()=>{
    const read=n=>['','::before','::after'].map(p=>{
      const s=getComputedStyle(n,p||null);
      return [s.color,s.backgroundColor,s.display,s.clipPath,s.borderRadius,s.border,s.padding,s.position,s.boxShadow,s.content,s.transform];
    });
    return {unrelated:getComputedStyle(document.getElementById('other')).color,
      rows:[...document.querySelectorAll('section')].map(e=>[...e.querySelectorAll('a')].map(read))};
  });
  assert.equal(data.unrelated,'rgb(255, 105, 180)');
  assert.equal(data.rows.length,buttonNames.length);
  for(const [i,[original,free]] of data.rows.entries()){
    assert.notEqual(free[0][0],data.unrelated);
    assert.deepEqual(free,original,buttonNames[i]);
  }
  // A positioned link belongs to the project. Its pseudo-elements should
  // still use that link as their containing block, even with no starter grid.
  const relocated=await evaluate(()=>{
    const style=document.createElement('style');
    style.textContent='.turn.live{display:inline-flex;position:absolute;bottom:15px;right:11px}aside{position:relative;min-height:84px}';
    document.head.append(style);
    return [...document.querySelectorAll('section aside a')].map(b=>{
      b.classList.add('turn','live');
      const s=getComputedStyle(b),edge=b.parentElement.getBoundingClientRect(),r=b.getBoundingClientRect();
      return [s.display,s.position,Math.round(edge.right-r.right),Math.round(edge.bottom-r.bottom),s.color];
    });
  });
  assert.equal(relocated.length,buttonNames.length);
  for(const [i,state] of relocated.entries())
    assert.deepEqual(state,['flex','absolute',11,15,data.rows[i][0][0][0]],buttonNames[i]);
  console.log('ok -',data.rows.length,'main actions keep their colors and accept placement outside the starter grid');
}
selection();
if(!process.argv.includes('--no-browser'))await pictureLab(inspect);
