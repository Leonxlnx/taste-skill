import './help.mjs';
import { hash } from './style-random.mjs';
import { ripple } from './refraction.mjs';

// Scope spontaneous suggestions to known visual material and editorial tasks.
// Keep this independent of style history and of the opening's random draws.
export function chooseScene(kind,{scene,story,media,single,pool,image}){
  if(scene!==undefined && (!story || !['auto','off','fold','cut','wall','ripple'].includes(scene)))
    throw Error('Use --scene auto, fold, cut, wall, ripple or off with --story.');
  const active=['portfolio','place','product','site'].includes(kind)&&(!media||['photo','work'].includes(media));
  if(scene==='off'||scene===undefined&&(!active||!story))return ()=>undefined;
  if(!active)throw Error('Use a scene with artwork or stills on a portfolio, place, product or general site.');
  if(scene==='ripple')return ()=>scene;
  const n=single?1:image?.length??pool;
  const fits=['fold'];
  if(n===undefined||n>=2)fits.push('cut');
  if(n===undefined||n>=3)fits.push('wall');
  if(scene && scene!=='auto'){
    if(!fits.includes(scene))throw Error('Cut needs two pictures and wall needs at least three.');
    return ()=>scene;
  }
  const offered=new Set();
  return ({task,id,seed})=>{
    if(!scene&&(!media||!n||!['commission','built','sequence','distance','contact-sheet','archive','specimen',
      'publication','output','scale','collection-index','invitation','reel','collection'].includes(task)))return;
    const roll=hash('scene/'+id+'/'+seed);
    if(!scene && (roll&3))return;
    const choices=fits.filter(f=>!offered.has(f) &&
      (f!=='fold'||scene||media==='work'&&['publication','output','invitation','specimen','sequence'].includes(task)));
    if(!choices.length){
      if(!scene)return;
      offered.clear();
      choices.push(...fits);
    }
    const pick=choices[(roll>>>2)%choices.length];
    offered.add(pick);
    return pick;
  };
}


// Keep a gallery with the work. Never substitute it for contact or checkout.
export function sceneStep(kind,steps,options){
  const scene=chooseScene(kind,{scene:options.scene,story:true})(options);
  if(!scene)return;
  if(options.carry)throw Error('Pick one of --scene or --carry.');
  const order=scene==='fold'||scene==='ripple'?['spread','detail','wide','edge','pair']:['shelf','wide','spread','pair','edge','detail'];
  for(const part of order){
    const target=steps.findIndex(s=>s.part===part);
    if(target===-1)continue;
    const pattern={fold:'gutter',cut:'plate',wall:'sweep',ripple:'strand'}[scene];
    Object.assign(steps[target],{pattern,part:scene==='fold'?'spread':'wide'});
    return {scene,target};
  }
  return {scene,target:0};
}

// Each export includes only the selected layout and its common lifecycle.
// Read plain local figures. Leave the source markup intact as a fallback.
function mount(host, arrange) {
  if(host.hasAttribute('data-ts-mounted') || !window.ResizeObserver ||
     !getComputedStyle(host).getPropertyValue('--ts-scenes')) return;
  const figures=[...host.children].filter(n=>n.matches('figure'));
  const photos=figures.map(f=>f.querySelector(':scope > img,:scope > picture > img'));
  const mode=host.dataset.tasteScene;
  if(photos.length < ({fold:1,cut:2,wall:3})[mode] ||
    photos.length>(mode==='fold'?1:12) ||
    photos.some((p,i)=>!p || figures[i].querySelector('a,button,input,select,textarea,[tabindex]'))) return;
  if(figures.some(f=>[...f.children].some(el=>!el.matches('img,picture,figcaption'))||f.querySelector('figcaption > *')))return;
  const labels=figures.map((f,i)=>f.querySelector('figcaption')?.textContent.trim() || photos[i].alt);
  if(mode!=='fold' && labels.some(label=>!label))return;
  const life=new AbortController();
  const on=(el,key,fn,opts)=>el.addEventListener(key,fn,{...opts,signal:life.signal});
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const make=(tag,parent,cls,text)=>{
    const node=document.createElement(tag);
    node.className='ts-'+cls;
    if(tag==='button') node.type='button';
    if(text!=null) node.textContent=text;
    parent.append(node);
    return node;
  };
  const picture=(parent,i,desc='')=>{
    const img=make('img',parent,'image');
    img.alt=desc;
    img.draggable=false;
    img.src=photos[i].currentSrc || photos[i].src;
    return img;
  };
  const clamp=x=>Math.min(1,Math.max(0,x));
  const tray=make('div',host,'tray');
  tray.hidden=true;
  const view=make('div',tray,'stage');
  let frame=0,clean,observer;
  const stop=()=>{ cancelAnimationFrame(frame);frame=0; };
  const tween=(from,to,ms,draw)=>{
    stop();
    if(media.matches||from===to){draw(to);return;}
    const start=performance.now();
    const tick=t=>{
      const p=clamp((t-start)/ms);
      draw(from+(to-from)*(1-(1-p)**4));
      frame=p<1?requestAnimationFrame(tick):0;
    };
    frame=requestAnimationFrame(tick);
  };
  function drag(begin,shift,end) {
    let origin,id,moved,ignore=false;
    on(view,'pointerdown',e=>{
      if(!e.isPrimary || e.button!==0 || id!=null)return;
      id=e.pointerId;origin=e.clientX;moved=ignore=false;
    });
    on(view,'pointermove',e=>{
      if(id!==e.pointerId)return;
      const dx=e.clientX-origin;
      if(!moved && Math.abs(dx)<6)return;
      if(!moved){
        moved=true;
        view.setPointerCapture(id);
        begin();
      }
      shift(dx/Math.max(1,view.clientWidth));
    });
    const up=e=>{
      if(e.pointerId!==id||e.type==='lostpointercapture'&&e.target!==view)return;
      id=null;
      if(moved){ignore=true;end(e.type!=='pointerup');}
    };
    for(const event of ['pointerup','pointercancel','lostpointercapture'])on(view,event,up);
    on(view,'pointerleave',e=>{if(!moved)up(e);});
    on(view,'click',e=>{
      if(ignore&&e.detail){e.stopImmediatePropagation();e.preventDefault();}
      ignore=false;
    },{capture:true});
  }
  host.dataset.tsMounted='';
  const detach=()=>{
    stop();life.abort();observer?.disconnect();clean?.();
    tray.remove();
    delete host.dataset.tsMounted;
    delete host.dataset.tsEnhanced;
  };
  on(host,'taste:detach',detach);
  let live=false,hooks;
  const ready=()=>{
    if(live||life.signal.aborted||photos.some(p=>!p.complete||!p.naturalWidth))return;
    live=true;
    tray.hidden=false;
    hooks=arrange({host,tray,view,photos,labels,make,picture,on,media,clamp,tween,stop,drag});
    clean=hooks.clean;
    host.dataset.tsEnhanced='';
    let width=view.clientWidth;
    observer=new ResizeObserver(()=>{
      if(width!==view.clientWidth){width=view.clientWidth;hooks.resize();}
    });
    on(window,'resize',hooks.resize);
    observer.observe(view);
    on(media,'change',hooks.resize);
    hooks.resize();
  };
  for(const img of photos){
    on(img,'load',()=>live?hooks?.source?.():ready());
    on(img,'error',detach);
  }
  ready();
}

// Use the same projected hinge for neighboring leaves, including after resize.
function fold({host,tray,view,photos,make,picture,on,media,clamp,tween,stop,drag}){
  const button=make('button',tray,'toggle');
  const leaves=8;
  const start=clamp(Number(host.dataset.crease)||0);
  const panels=Array.from({length:leaves},(_,i)=>{
    const face=make('div',view,'leaf');
    const ink=picture(face,0);
    ink.style.left=(-100*i)+'%';
    return [face,make('div',face,'shade')];
  });
  view.setAttribute('aria-hidden','true');
  const source=()=>{
    view.style.aspectRatio=photos[0].naturalWidth+'/'+photos[0].naturalHeight;
    for(const [face] of panels)face.firstChild.src=photos[0].currentSrc;
  };
  source();
  let amount=0,base,manual=false,queued=0,target=null;
  function paint(value) {
    amount=media.matches?0:clamp(value);
    button.hidden=media.matches;
    view.style.setProperty('--crease',amount.toFixed(4));
    const angle=amount*1.14, w=parseFloat(getComputedStyle(view).width)||0, piece=w/leaves;
    const dz=Math.sin(angle)*piece, dx=Math.cos(angle)*piece;
    view.style.perspective=Math.max(w*1.35,view.clientHeight*1.35,500)+'px';
    panels.forEach(([face,shade],i)=>{
      const side=i%2?1:-1;
      const x=(w-leaves*dx)/2+i*dx;
      // A single image at rest avoids subpixel joins between the panels.
      face.hidden=!amount&&i>0;
      face.firstChild.style.width=100*(amount?leaves:1)+'%';
      face.style.width=(amount?piece+.32:w)+'px';
      face.style.transform='translate3d('+x+'px,0,'+(side*dz/2)+'px) rotateY('+(side*angle)+'rad)';
      shade.style.opacity=amount*(side>0?.38:.12);
    });
    button.textContent=amount>.08?host.dataset.open||'Open flat':host.dataset.fold||'Fold';
  }
  function scroll(){
    queued=0;
    if(manual||media.matches)return;
    const r=view.getBoundingClientRect();
    const height=window.innerHeight;
    const next=clamp(start+(r.top+Math.min(height,r.height)*.48-height*.48)/(height*.48));
    if(amount!==next||!panels[0][0].style.width)paint(next);
  }
  const go=to=>{ manual=true;target=to;tween(amount,to,720,paint); };
  on(button,'click',()=>go((target??amount)>.08?0:1));
  drag(()=>{stop();manual=true;base=amount;},dx=>paint(base-dx*1.75),cancel=>go(cancel?base:Math.round(amount)));
  on(window,'scroll',()=>{
    if(!queued&&!manual&&!media.matches)queued=requestAnimationFrame(scroll);
  },{passive:true});
  return {
    resize(){
      if(media.matches){stop();paint(0);}
      else {paint(amount);if(!manual)scroll();}
    },
    source(){source();this.resize();},
    clean(){cancelAnimationFrame(queued);}
  };
}

// Cuts move in opposite directions and meet along a single broken edge.
function cut({tray,view,photos,labels,make,picture,on,media,clamp,tween,stop,drag}) {
  const count=photos.length;
  const still=picture(view,0,photos[0].alt);
  still.setAttribute('aria-live','polite');
  const controls=make('div',tray,'titles');
  const keys=labels.map((text,i)=>{
    const button=make('button',controls,'work');
    picture(button,i);
    make('span',button,'name',text);
    on(button,'click',()=>select(i));
    on(button,'keydown',e=>{
      const to={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-1,ArrowDown:i+1,Home:0,End:count-1}[e.key];
      if(to==null)return;
      e.preventDefault();select(to);keys[chosen].focus();
    });
    return button;
  });
  const panels=Array.from({length:5},()=>{
    const part=make('div',view,'cut');
    const ink=picture(part,0);
    part.setAttribute('aria-hidden','true');
    return [part,ink];
  });
  let chosen=0,next=0,p=0,sign=1,origin=0;
  function paint(value){
    p=value;
    panels.forEach(([part,ink],i)=>{
      const t=clamp(value*1.38-Math.abs(2-i)*.185);
      const u=sign*(i%2?1:-1);
      const a=100*(1-t),b=Math.max(0,a-Math.sin(t*Math.PI)*18);
      const h=u>0?[a,b,100,100]:[0,0,100-b,100-a];
      const y=i*20,z=(i+1)*20+.04;
      part.style.clipPath='polygon('+h[0]+'% '+y+'%,'+h[2]+'% '+y+'%,'+h[3]+'% '+z+'%,'+h[1]+'% '+z+'%)';
      ink.style.transform='translateX('+(u*(1-t)*18)+'%) scale('+(1+.23*(1-t))+')';
    });
    if(value===0 || value===1){
      if(value===1)origin=next;
      still.src=photos[origin].currentSrc;
      still.alt=photos[origin].alt;
      still.style.transform='';
      for(const [part] of panels)part.hidden=true;
      p=0;
    }else still.style.transform='scale('+(1+value*.06)+')';
  }
  function stage(to){
    next=(to+count)%count;
    if(media.matches)return;
    sign=to<origin?-1:1;
    for(const [part,ink] of panels){
      if(ink.src!==photos[next].currentSrc)ink.src=photos[next].currentSrc;
      part.hidden=false;
    }
  }
  function mark(i){
    chosen=i;
    keys.forEach((key,j)=>key.setAttribute('aria-pressed',String(i===j)));
  }
  function settle(){
    stop();origin=chosen;paint(0);
  }
  function select(to){
    settle();stage(to);mark(next);
    if(next===origin){settle();return;}
    paint(.001);
    tween(.001,1,740,paint);
  }
  drag(settle,dx=>{
    stage(origin+(dx<0?1:-1));
    if(!media.matches)paint(Math.min(.999,Math.max(.001,Math.abs(dx)*1.6)));
    else p=Math.abs(dx)*1.6;
  },cancel=>{
    const yes=!cancel&&p>.2;
    if(yes)mark(next);
    tween(p,yes?1:0,460,paint);
  });
  mark(0);
  settle();
  return {resize(){if(media.matches)settle();},
    source(){keys.forEach((key,i)=>key.firstChild.src=photos[i].currentSrc);settle();}
  };
}

// Keep one set of real buttons as the rail flattens into a contact sheet.
function wall({host,tray,view,photos,labels,make,picture,on,media,clamp,tween,stop,drag}) {
  const n=photos.length;
  view.setAttribute('aria-label',host.dataset.group||'Choose a picture');
  const row=make('div',tray,'rail');
  const back=make('button',row,'back',host.dataset.prev||'Previous');
  const title=make('output',row,'caption');
  title.setAttribute('aria-live','polite');
  const forward=make('button',row,'next',host.dataset.next||'Next');
  const toggle=make('button',row,'toggle');
  let chosen=0,at=0,dest=0,base,spread=0,open=false;
  const cards=photos.map((img,i)=>{
    const card=make('button',view,'print');
    card.setAttribute('aria-label',img.alt&&img.alt!==labels[i]?labels[i]+', '+img.alt:labels[i]);
    picture(card,i,img.alt);
    on(card,'click',()=>!open&&i===chosen?toggle.click():show(i));
    on(card,'keydown',e=>{
      const to={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:n-1}[e.key];
      if(to==null)return;
      e.preventDefault();
      if(open)cards[(to+n)%n].focus();
      else show(to);
    });
    return card;
  });
  function paint(){
    const w=view.clientWidth;
    const small=w<600,cols=Math.min(n,small?2:Math.min(5,Math.ceil(Math.sqrt(n*1.6))));
    const gap=w*.018,cell=(w-2*gap)/cols;
    const rows=Math.ceil(n/cols);
    const h=Math.max(80,Math.min(small?w*.97:w*.49,innerHeight*.72));
    const flat=rows*cell+gap*2;
    const blend=(a,b)=>a*(1-spread)+b*spread;
    view.style.height=blend(h,flat)+'px';
    view.style.perspective=Math.max(490,w)+'px';
    const width=Math.min(w*(small?.68:.38),h*.94);
    const arc=Math.min(1.38,Math.PI*2/n);
    cards.forEach((card,i)=>{
      const d=(i-at)-n*Math.round((i-at)/n);
      const t=Math.max(-2.2,Math.min(2.2,d)),dist=Math.abs(t);
      const x=w/2+width*t*(1.04-.105*dist);
      const y=h*(.5+.03*Math.abs(t));
      const a=blend(x,gap+cell*(i%cols+.5)),b=blend(y,gap+cell*(Math.floor(i/cols)+.5));
      const z=-(1-spread)*width*.36*dist**1.6;
      const turn=blend(-t*arc*.54,0);
      card.style.width=blend(width,cell-gap)+'px';
      card.style.height=blend(h*.88,cell-gap)+'px';
      card.style.opacity=blend(clamp((n/2-Math.abs(d))*3)*clamp(2.35-dist),1);
      card.style.zIndex=String(30-Math.round(10*dist));
      card.style.transform='translate3d('+a+'px,'+b+'px,'+z+'px) translate(-50%,-50%) rotateY('+turn+'rad) rotateZ('+(-turn*.08)+'rad)';
    });
  }
  function mark(to){
    chosen=(to%n+n)%n;
    view.setAttribute('role',open?'group':'toolbar');
    toggle.setAttribute('aria-expanded',String(open));
    dest=to;
    cards.forEach((c,i)=>{
      c.tabIndex=open||i===chosen?0:-1;
      c.setAttribute('aria-pressed',String(i===chosen));
    });
    if(!open&&view.contains(document.activeElement))cards[chosen].focus({preventScroll:true});
    title.textContent=labels[chosen];
    toggle.textContent=open?host.dataset.one||'View one':host.dataset.all||'View all';
  }
  const move=value=>{at=value;paint();};
  function show(i){
    const target=i+n*Math.round((at-i)/n);
    if(open){
      open=false;at=target;mark(target);
      tween(spread,0,690,v=>{spread=v;paint();});
    }else{
      spread=0;mark(target);tween(at,target,610,move);
    }
  }
  on(back,'click',()=>show(dest-1));
  on(forward,'click',()=>show(dest+1));
  on(toggle,'click',()=>{
    open=!open;at=dest;mark(dest);
    tween(spread,+open,680,v=>{spread=v;paint();});
  });
  let wanted;
  drag(()=>{if(!open){stop();spread=0;wanted=base=at;}},
    dx=>{
      if(open)return;
      wanted=base-dx*(view.clientWidth<600?2:3.2);
      if(!media.matches)move(wanted);
    },
    cancel=>{if(!open)show(cancel?dest:Math.round(wanted));});
  mark(0);
  return {
    resize(){if(media.matches){stop();spread=+open;at=dest;}paint();},
    source(){cards.forEach((c,i)=>c.firstChild.src=photos[i].currentSrc);}
  };
}

const base=`[data-taste-scene] {
  --ts-scenes: 1;
  container-type: inline-size;
  position: relative;
  min-inline-size: 0;
  overflow-wrap: anywhere;
}
[data-taste-scene] > figure { margin: 0 0 1rem; }
[data-taste-scene] > figure :is(img,picture) { display: block; inline-size: 100%; block-size: auto; }
[data-taste-scene] .ts-tray[hidden], [data-taste-scene] .ts-tray [hidden] { display: none; }
[data-taste-scene] .ts-tray { isolation: isolate; }
[data-taste-scene] .ts-tray * { box-sizing: border-box; }
[data-taste-scene] .ts-stage {
  position: relative;
  touch-action: pan-y pinch-zoom;
  user-select: none;
  cursor: grab;
}
[data-taste-scene] .ts-stage:active { cursor: grabbing; }
[data-taste-scene] .ts-image { display: block; width: 100%; max-width: none; height: 100%; object-fit: cover; pointer-events: none; }
[data-taste-scene] .ts-tray button {
  appearance: none; border: 0; color: inherit; background: transparent;
  padding: .5em .25em; font: inherit; line-height: 1.15; cursor: pointer;
  min-height: 44px; min-width: 44px; text-decoration: underline; text-underline-offset: .15em;
}
[data-taste-scene] .ts-tray button:focus-visible { outline: 3px solid currentColor; outline-offset: -3px; }
`;
const rules={
  fold:`[data-taste-scene="fold"][data-ts-enhanced] > figure > :is(img,picture) {
  position: absolute; width: 1px; height: 1px; clip-path: inset(50%);
}
[data-taste-scene="fold"] { display: flex; flex-direction: column-reverse; }
[data-taste-scene="fold"] .ts-stage { margin-block: 4cqi; }
[data-taste-scene="fold"] .ts-leaf {
  position: absolute; top: 0; left: 0; height: 100%; overflow: hidden;
  transform-origin: left center;
}
[data-taste-scene="fold"] .ts-image { position: absolute; }
[data-taste-scene="fold"] .ts-shade { position: absolute; inset: 0; background: linear-gradient(90deg, #0007, #000); }
[data-taste-scene="fold"] .ts-toggle { display: block; margin-inline: auto; }
@media (prefers-reduced-motion: reduce) {
  [data-taste-scene="fold"] .ts-stage { cursor: auto; touch-action: auto; pointer-events: none; }
}
`,
  cut:`[data-taste-scene="cut"] .ts-tray {
  display: grid; align-items: center;
  grid-template-columns: minmax(0, 3fr) minmax(0, 5fr); gap: 4cqi;
}
[data-taste-scene="cut"] .ts-stage { overflow: hidden; aspect-ratio: var(--crop, 4/3); grid-area: 1/2; }
[data-taste-scene="cut"] .ts-cut {
  position: absolute; inset: 0; overflow: hidden;
}
[data-taste-scene="cut"] .ts-titles { display: grid; grid-template-columns: minmax(0,1fr); align-content: center; }
[data-taste-scene="cut"] .ts-tray .ts-work {
  display: flex; align-items: center; gap: .5em; padding: .32em .16em;
  font-size: clamp(1.25rem,3.8cqi,4rem); text-align: start; text-decoration: none; letter-spacing: -.025em;
}
[data-taste-scene="cut"] .ts-work img { width: 1.4em; height: 1.4em; flex: none; }
[data-taste-scene="cut"] .ts-work:is(:hover,[aria-pressed=true]) .ts-name { text-decoration: underline; text-underline-offset: .12em; }
@container (width < 44rem) {
  [data-taste-scene="cut"] .ts-tray { display: block; }
  [data-taste-scene="cut"] .ts-titles { margin-top: .75rem; grid-template-columns: repeat(auto-fit,minmax(min(100%,12em),1fr)); }
}
`,
  wall:`[data-taste-scene="wall"] .ts-stage { overflow: clip; }
[data-taste-scene="wall"] .ts-stage .ts-print {
  position: absolute; top: 0; left: 0; padding: 5px;
  min-height: 0; min-width: 0;
}
[data-taste-scene="wall"] .ts-print img { object-fit: contain; }
[data-taste-scene="wall"] .ts-rail {
  display: grid; align-items: center; gap: .5em;
  grid-template-columns: auto 1fr auto auto; text-align: center;
}
[data-taste-scene="wall"] .ts-caption { font-size: clamp(1.25rem,3.2cqi,3rem); }
@container (width < 36rem) {
  [data-taste-scene="wall"] .ts-rail { grid-template-columns: repeat(3,minmax(0,1fr)); }
  [data-taste-scene="wall"] .ts-caption { grid-area: 1/1/2/-1; }
}
`
};

const samples=['Current','Pitch','Stereo','Arc','Radiant','Loop','Stream','Interval'];
function print(i,wide){
  const [ink,paper]=['13b.ff7','f53.411','fef.50c','111.cfb',
    'd12.fed','ffe.02a','032.fce','cbf.111'][i].split('.');
  let bands='';
  for(let j=0;j<20;j++){
    const a=18*j, radius=130+70*Math.sin((i+1)*j*.32);
    bands+='<ellipse transform="rotate('+a+')" rx="48" ry="'+Math.round(radius)+'" cy="128"/>';
  }
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+(wide?1068:720)+'" height="800">'+
    '<path fill="#'+paper+'" d="M0 0h1068v800H0z"/><g transform="translate('+(wide?174:0)+' 0)">'+
    '<g transform="translate(360 473)" stroke="#'+ink+
    '" stroke-width="9" fill="none">'+bands+'</g><text x="30" y="130" font-family="sans-serif" font-weight="bold" font-size="128" letter-spacing="-8" fill="#'+ink+'">'+samples[i]+'</text></g></svg>';
  return 'data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64');
}

function gallery(mode,pool,stills){
  if(!['fold','cut','wall'].includes(mode))throw Error('Choose fold, cut, wall or ripple.');
  const fx={fold,cut,wall}[mode];
  const count=stills?.length??{fold:1,cut:3,wall:8}[mode];
  const slots=mode==='fold'||!pool?count:Math.max(mode==='wall'?3:2,Math.min(12,pool));
  const css=base+(mode==='fold'?'':'[data-taste-scene="'+mode+'"][data-ts-enhanced] > figure { display: none; }\n')+rules[mode];
  const script="(()=>{\n'use strict';\n"+mount+'\n'+fx+'\n'+
    'for(const host of document.querySelectorAll(\'[data-taste-scene="'+mode+'"]\')) mount(host,'+mode+');\n})();\n';
  const markup=sample=>'<div data-taste-scene="'+mode+'">\n'+Array.from({length:sample?count:slots},(_,i)=>{
    const label=sample?(stills?'Picture '+(i+1):samples[i]):'';
    const alt=sample&&!stills?label+' study':label;
    const src=sample?stills?.[i]??print(i,mode==='cut'):'art-'+(i+1)+'.jpg';
    return '  <figure><img alt="'+alt+'" src="'+src+'">'+
      (mode==='fold'?'':'<figcaption>'+(label||'<!-- Work name -->')+'</figcaption>')+'</figure>\n';
  }).join('')+'</div>\n';
  return {css,markup,script,hint:'Try a horizontal drag or the controls.'};
}

export function sceneFiles(mode,pool,stills){
  if(stills&&(stills.length>4||stills.length<({cut:2,wall:3}[mode]||1)||
    stills.some(src=>!/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(src))))throw Error('Check the WebP previews.');
  const {css,markup,script,hint}=mode==='ripple'?ripple(stills?.[0]??print(3,true),!!stills):gallery(mode,pool,stills);
  const page=`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${mode} study</title>
<link rel="stylesheet" href="scene.css">
<style>
body { margin: 0 }
main { background: #f3f2ef; color: #141412; font: 1.125rem/1.3 system-ui; padding: 4vw; min-height: 100svh; box-sizing: border-box; display: grid; align-content: center; }
[data-taste-scene=fold] { width: min(94%, 68svh); margin: auto; }
[data-taste-scene=ripple] { width: min(94%, 87svh); margin: auto; }
p { max-width: 46ch; margin: 1rem auto; }
</style>
<main>
${markup(true)}
<p>${hint} ${stills?'Private preview. ':''}Put your work in scene-template.html. Load scene.css and defer scene.js.</p>
</main><script defer src="scene.js"></script></html>
`;
  return {'scene.html':page,'scene-template.html':markup(false),'scene.js':script,'scene.css':css};
}
