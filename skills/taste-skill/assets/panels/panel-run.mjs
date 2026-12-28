// A shared cut is solved once. Adjacent panes always meet at that cut,
// including mid-flight, before browser pixel snapping. All coordinates
// refer to the untransformed content box. No text is scaled.
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const between=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);

export function cut(rows){
  const w=Array.isArray(rows)&&rows[0]?.length,h=rows?.length;
  if(!w||w>24||h>8||rows.some(s=>typeof s!=='string'||s.length!==w||/[^a-h]/.test(s)))throw Error('Use up to eight rows of equal length with letters a to h.');
  const letters=[...new Set(rows.join(''))];
  if(letters.length<3||letters.some((c,i)=>c!=='abcdefgh'[i]))throw Error('Read left to right, then down. Start with a, b and c.');
  const used=new Set();
  function branch(x,y,width,height){
    const first=rows[y][x];
    let whole=true;
    for(let i=y;whole&&i<y+height;i++)whole=rows[i].slice(x,x+width)===first.repeat(width);
    if(whole){
      if(used.has(first))throw Error('Keep each letter in one rectangle.');
      used.add(first);
      const index=letters.indexOf(first);
      return {index,items:[index],width,height};
    }
    // A row boundary goes first when two perfect cuts coexist. This
    // gives the active row room to grow, leaving other columns aligned.
    for(const across of [false,true]){
      const a=across?width:height,b=across?height:width;
      const at=(i,j)=>across?rows[y+j][x+i]:rows[y+i][x+j];
      const cuts=[0];
      next:for(let i=1;i<a;i++){
        for(let j=0;j<b;j++)if(at(i,j)===at(i-1,j))continue next;
        cuts.push(i);
      }
      if(cuts.length===1)continue;
      cuts.push(a);
      const children=cuts.slice(1).map((end,i)=>{
        const start=cuts[i],size=end-start;
        return across?branch(x+start,y,size,height):branch(x,y+start,width,size);
      });
      return {across,children,items:children.flatMap(p=>p.items),width,height};
    }
    throw Error('A row or column needs an unbroken cut.');
  }
  return branch(0,0,w,h);
}

function compact(count,pair){
  const chars='abcdefgh'.slice(0,count);
  if(!pair)return [...chars];
  return [...(count%2?['aa']:[]),...chars.slice(count%2).match(/../g)];
}

function limits(tree,mw,mh,g){
  if(!tree.children)return {...tree,w:mw,h:mh};
  const children=tree.children.map(k=>limits(k,mw,mh,g));
  const size=(k,add)=>add?children.reduce((v,p)=>v+p[k]+g,-g):Math.max(...children.map(p=>p[k]));
  return {...tree,children,w:size('w',tree.across),h:size('h',!tree.across)};
}

// Project a split onto its feasible interval. Reserve minimum sizes for
// small neighbours before sharing the remaining width by track count.
function shares(children,across,span,gap,weights,pull){
  const k=across?'w':'h',unit=across?'width':'height';
  const low=children.map(c=>c[k]);
  const slack=Math.max(0,span-gap*(children.length-1)-low.reduce((a,b)=>a+b,0));
  const mass=children.map(c=>c.items.reduce((v,i)=>v+weights[i],0));
  const strength=pull*mass.reduce((a,b)=>a+b,0);
  let length=span+gap,total=children.reduce((v,c)=>v+c[unit],0);
  const widths=Array(children.length).fill(null);
  while(total>0){
    const index=children.findIndex((c,i)=>widths[i]==null&&length*c[unit]/total<low[i]+gap);
    if(index<0)break;
    widths[index]=low[index];
    length-=low[index]+gap;
    total-=children[index][unit];
  }
  return children.map((c,i)=>{
    const base=widths[i]??length*c[unit]/total-gap;
    return mix(base,low[i],strength)+pull*slack*mass[i];
  });
}

/** Allocate one responsive sheet. Reuse frame() until width or options change. */
export function sheet(rows,width,options={}){
  let tree=cut(rows);
  const {minWidth=154,minHeight=132,gap=12,ratio,pull=.74,picture}=options;
  if(!between(width,1,1e6)||!between(minWidth,32,4096)||!between(minHeight,32,4096)||!between(gap,0,100)||!between(pull,0,1)||ratio!=null&&!between(ratio,.1,8)||picture!=null&&!between(picture,.05,20))throw Error('Check the sheet dimensions, gap and pull.');
  const n=tree.items.length,mw=Math.min(width,minWidth);
  let root=limits(tree,mw,minHeight,gap);
  const small=root.w>width;
  if(small){
    tree=cut(compact(n,2*mw+gap<=width));
    root=limits(tree,mw,minHeight,gap);
  }
  const height=Math.ceil(Math.max(root.h,small?Math.min(width/tree.width*.9,minHeight*1.35)*tree.height+gap*(tree.height-1):width/(ratio||Math.min(3,3.55/tree.height))));
  // Match object-fit: cover, retaining the original coordinate system.
  // A phone can still reach a detail that starts outside its crop.
  const artWidth=picture?Math.max(width,height*picture):width;
  const artHeight=picture?Math.max(height,width/picture):height;
  const x0=(width-artWidth)/2,y0=(height-artHeight)/2;
  function frame(open=1,weights=[]){
    if(!Number.isFinite(open))throw Error('Use a finite progress value.');
    const t=clamp(open,0,1),g=gap*ease(clamp(t*1.4,0,1));
    const values=Array.from({length:n},(_,i)=>between(weights[i],0,1)?weights[i]:0);
    const total=Math.max(1,values.reduce((a,b)=>a+b,0));
    const active=values.map(v=>v/total);
    const out=Array(n);
    function layout(node,x,y,w,h){
      const {children,across,index}=node;
      if(!children){
        out[index]={x,y,w,h};
        return;
      }
      const sizes=shares(children,across,across?w:h,g,active,pull);
      for(const [i,c] of children.entries()){
        const size=sizes[i];
        if(across){layout(c,x,y,size,h);x+=size+g}
        else {layout(c,x,y,w,size);y+=size+g}
      }
    }
    layout(root,0,0,width,height);
    return out;
  }
  const base=frame(0);
  // A single photo, canvas or SVG occupies the entire field initially.
  // A target gives the centre on the original picture, then a magnification.
  function crop(i,box,open,weight=0,target){
    if(target&&(!Array.isArray(target)||target.length!==3||!between(target[0],0,1)||!between(target[1],0,1)||!between(target[2],1,6)))throw Error('Give x and y from 0 to 1 and zoom from 1 to 6.');
    const t=ease(clamp(open,0,1)),a=clamp(weight,0,1),r=base[i];
    if(t===0)return {x:x0-box.x,y:y0-box.y,scale:1};
    const [u,v,z]=target||[(r.x+r.w/2-x0)/artWidth,(r.y+r.h/2-y0)/artHeight,1.18];
    const scale=mix(1,z,t)*(1+.12*a);
    const x=clamp(mix(x0-box.x,box.w/2-artWidth*scale*u,t),box.w-artWidth*scale,0);
    const y=clamp(mix(y0-box.y,box.h/2-artHeight*scale*v,t),box.h-artHeight*scale,0);
    return {x,y,scale};
  }
  return {width,height,artWidth,artHeight,small,frame,crop};
}

// Attach to one group of real elements. Only its direct [data-pane]
// children participate. Keep controls in the document and in tab order.
export function panels(host,options={}){
  const {rows,duration=630,onSelect,open=1}=options;
  const win=host?.ownerDocument?.defaultView;
  if(!win||host.hasAttribute('data-ts-panes'))throw Error('Use an unbound panel group.');
  const panes=Array.from(host.children).filter(el=>el.hasAttribute('data-pane'));
  const n=panes.length;
  if(n!==cut(rows).items.length||!between(duration,0,5000)||!between(open,0,1))throw Error('Match the direct panes to the layout and check progress and duration.');
  const sources=panes.map(el=>{
    const v=el.getAttribute('data-view');
    return v==null?undefined:v.trim().split(/[ ,]+/).map(Number);
  });
  const control=panes.map(p=>p.matches('button[data-panel-toggle]')?p:p.querySelector('button[data-panel-toggle]'));
  const before=control.map(b=>b?.getAttribute('aria-pressed'));
  // Validate even if the group starts in a hidden dialog.
  const test=sheet(rows,320,options),rest=test.frame(0);
  sources.forEach((v,i)=>test.crop(i,rest[i],0,0,v));
  const motion=win.matchMedia('(prefers-reduced-motion: reduce)');
  let stopped=false,layout,frameId=0,tween=null,current=-1,held=false,pointer=null;
  let demand=open,previous=motion.matches?1:demand;
  let weights=panes.map(()=>0);
  const css=(el,key,value)=>el.style.setProperty('--ts-'+key,value);
  const px=v=>Math.round(v*1000)/1000+'px';
  const saved=[];
  function take(el,keys){
    for(const k of keys){
      const prop='--ts-'+k,val=el.style.getPropertyValue(prop),priority=el.style.getPropertyPriority(prop);
      saved.push(()=>val?el.style.setProperty(prop,val,priority):el.style.removeProperty(prop));
    }
  }
  take(host,['sheet-width','sheet-height','field-height','split']);
  for(const p of panes)take(p,['left','top','width','height','crop','weight','corner']);
  function draw(){
    const boxes=layout.frame(previous,weights);
    css(host,'split',previous);
    for(let i=0;i<n;i++){
      const b=boxes[i],art=layout.crop(i,b,previous,weights[i],sources[i]);
      const el=panes[i];
      css(el,'left',px(b.x));css(el,'top',px(b.y));
      css(el,'width',px(b.w));css(el,'height',px(b.h));
      css(el,'corner',ease(previous));
      css(el,'weight',weights[i]);
      css(el,'crop','translate('+px(art.x)+','+px(art.y)+') scale('+art.scale+')');
    }
  }
  function fit(width){
    if(stopped||width<1||width===layout?.width)return;
    const next=sheet(rows,width,options);
    layout=next;
    css(host,'sheet-width',px(layout.artWidth));
    css(host,'sheet-height',px(layout.height));
    css(host,'field-height',px(layout.artHeight));
    host.setAttribute('data-ts-panes',layout.small?'compact':'full');
    draw();
  }
  let reflow=0;
  function cancelFit(){
    if(reflow)win.cancelAnimationFrame(reflow);
    reflow=0;
  }
  function refresh(){cancelFit();fit(host.clientWidth)}
  function stop(){
    if(frameId)win.cancelAnimationFrame(frameId);
    frameId=0;tween=null;
  }
  function advance(time){
    frameId=0;
    if(stopped||pointer!=null||!tween)return;
    const r=tween;
    const t=ease(clamp((time-r.at)/duration,0,1));
    previous=mix(r.progress,1,t);
    weights=r.from.map((v,i)=>mix(v,Number(i===current),t));
    if(layout)draw();
    if(t<1)frameId=win.requestAnimationFrame(advance);
    else tween=null;
  }
  function settle(){
    stop();previous=1;
    weights=panes.map((_,i)=>Number(i===current));
    if(layout)draw();
  }
  function select(index=-1,immediate=false){
    if(stopped)return;
    if(!Number.isInteger(index)||index< -1||index>=n)throw Error('Use a zero-based pane number or -1.');
    const changed=current!==index;
    current=index;held=true;
    for(const [i,b] of control.entries()){
      b?.setAttribute('aria-pressed',String(i===index));
      panes[i].toggleAttribute('data-ts-selected',i===index);
    }
    stop();
    if(immediate||motion.matches||!duration||host.ownerDocument.hidden)settle();
    else{
      tween={at:win.performance.now(),progress:previous,from:weights};
      frameId=win.requestAnimationFrame(advance);
    }
    if(changed)onSelect?.(index);
  }
  function seek(value){
    if(held||stopped)return false;
    if(!Number.isFinite(value))throw Error('Use a finite progress value.');
    demand=clamp(value,0,1);
    if(pointer!=null)return true;
    const next=motion.matches?1:demand;
    if(next!==previous){previous=next;if(layout)draw()}
    return true;
  }
  function release(){
    if(stopped)return;
    if(current!==-1)select(-1);
    held=false;demand=1;settle();
  }
  function view(index,target){
    if(stopped)return;
    if(!Number.isInteger(index)||index<0||index>=n)throw Error('Use a zero-based pane number.');
    test.crop(index,rest[index],0,0,target);
    sources[index]=target?[...target]:undefined;
    if(layout)draw();
  }
  const listeners=[];
  function listen(target,name,fn,opts=false){
    target.addEventListener(name,fn,opts);
    listeners.push(()=>target.removeEventListener(name,fn,opts));
  }
  // The target stays under a pressed finger. A rapid second click must
  // reach the same control even when its neighbours were still opening.
  function unpin(e){
    if(pointer==null||e.pointerId!=null&&e.pointerId!==pointer)return;
    pointer=null;
    if(!held)seek(demand);
    if(tween){
      if(frameId)win.cancelAnimationFrame(frameId);
      tween={at:win.performance.now(),progress:previous,from:weights};
      frameId=win.requestAnimationFrame(advance);
    }
  }
  function visibility(){
    if(host.ownerDocument.hidden){
      pointer=null;
      if(tween)settle();
    }else if(!held)seek(demand);
  }
  function change(){if(held)settle();else seek(demand)}
  refresh();
  host.setAttribute('data-ts-panes',layout?.small?'compact':'full');
  const observer=new win.ResizeObserver(entries=>{
    const r=entries[entries.length-1];
    // A compact sheet can change its own height. Writing that height
    // inside its resize callback loses notifications in WebKit.
    cancelFit();
    const width=r?.contentRect.width;
    if(width>=1&&width!==layout?.width)
      reflow=win.requestAnimationFrame(()=>{reflow=0;fit(width)});
  });
  observer.observe(host);
  listen(host,'keydown',e=>{
    if(e.key==='Escape'&&!e.defaultPrevented&&current!==-1&&control.includes(e.target)){
      e.preventDefault();select(-1);
    }
  });
  for(const [i,b] of control.entries())if(b){
    b.setAttribute('aria-pressed','false');
    listen(b,'click',event=>{
      if(event.detail)b.focus({preventScroll:true});
      select(current===i?-1:i);
    });
  }
  listen(host,'pointerdown',e=>{if(e.isPrimary&&e.button===0)pointer=e.pointerId},true);
  listen(win,'pointerup',unpin,true);
  listen(win,'pointercancel',unpin,true);
  listen(win,'blur',unpin);
  listen(motion,'change',change);
  listen(host.ownerDocument,'visibilitychange',visibility);
  function destroy(){
    if(stopped)return;
    stopped=true;stop();cancelFit();observer.disconnect();
    for(const off of listeners)off();
    for(const undo of saved)undo();
    host.removeAttribute('data-ts-panes');
    panes.forEach((p,i)=>{
      p.removeAttribute('data-ts-selected');
      if(!control[i])return;
      if(before[i]==null)control[i].removeAttribute('aria-pressed');
      else control[i].setAttribute('aria-pressed',before[i]);
    });
  }
  return {seek,select,view,release,refresh,destroy,get current(){return current},get progress(){return previous}};
}
