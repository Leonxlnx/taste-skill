import { reframe } from './reframe.mjs';

// Fit a short photographic sequence into a measured frame. Every cut either
// preserves the subject or shows the entire image. All lengths are CSS pixels.
const near=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
const modes=['spread','strip','single'];
const whole=[0,0,1,1];
function subject(box) {
  if(box==null)return null;
  if(!Array.isArray(box)||box.length!==4||box.some(x=>!Number.isFinite(x)||x<0||x>1)||
      box[2]<box[0]||box[3]<box[1])throw new TypeError('Expected [left, top, right, bottom] from 0 to 1');
  return box;
}

export function printCrop(ratio,frame,keep){
  if(!(ratio>0&&frame>0&&Number.isFinite(ratio)&&Number.isFinite(frame)))throw new RangeError('Bad aspect ratio');
  keep=subject(keep);
  const x=Math.min(1,frame/ratio),y=Math.min(1,ratio/frame);
  // A CSS percentage is a fraction of the *unused* length. Centre the
  // subject if possible and leave a little air on each side.
  const at=(i,k)=>k===1||!keep?0.5:
    near(((keep[i]+keep[i+2])-k)/(2*(1-k)),0,1);
  const fits=(i,k)=>!keep||k>=Math.min(1,keep[i+2]+.025)-Math.max(0,keep[i]-.025)-1e-8;
  return fits(0,x)&&fits(1,y)?{fit:'cover',position:[at(0,x),at(1,y)]}:
    {fit:'contain',position:[.5,.5]};
}

function options(n,{mode='spread',active=0,gap=8,seed=0}={}) {
  if(!Number.isInteger(n)||n<3||n>8)throw new RangeError('Use three to eight photographs');
  if(!Number.isInteger(active)||active<0||active>=n||!modes.includes(mode)||
      !Number.isFinite(gap)||gap<0||gap>64||!Number.isInteger(seed)||seed<0||seed>4294967295)
    throw new RangeError('Check the view, selected index, gap or seed');
  return {mode,active,gap,seed};
}

export function compose(width,height,photos,settings={}) {
  const {active,mode,gap:requested,seed}=options(photos?.length,settings);
  const w=Math.floor(width),h=Math.floor(height);
  if(!Number.isFinite(w)||!Number.isFinite(h)||Math.min(w,h)<44||Math.max(w,h)>65536)return null;
  const n=photos.length,wide=w>=h,area=w*h;
  const ratios=photos.map(p=>{
    if(!p||![p.width,p.height].every(v=>Number.isFinite(v)&&v>0))throw new TypeError('Check the photograph dimensions');
    subject(p.keep);
    return p.width/p.height;
  });
  const fav=(Math.imul(seed,2654435761)>>>0)%((n===5)?5:n>3?4:2);
  const gap=Math.min(Math.round(requested),Math.floor(Math.min(w,h)*.04));
  const paper={x:0,y:0,width:w,height:h};
  const each=photos.map((_,i)=>i);
  const others=each.filter(i=>i!==active);
  const side=(s,across)=>across?s.width:s.height;

  // Integer cumulative edges keep every shared gutter the same width.
  function divide(s,across,weights){
    const len=side(s,across)-gap*(weights.length-1);
    const total=weights.reduce((a,b)=>a+b,0);
    let sum=0,start=0;
    return weights.map((k,i)=>{
      sum+=k;
      const end=Math.round(len*sum/total),size=end-start,offset=start+i*gap;
      start=end;
      return across?{...s,x:s.x+offset,width:size}:{...s,y:s.y+offset,height:size};
    });
  }
  function cells(space,across,list,lines){
    const groups=[];
    let i=0;
    for(let b=0;b<lines;b++){
      const end=Math.round(list.length*(b+1)/lines);
      groups.push(list.slice(i,end));i=end;
    }
    const bands=divide(space,!across,groups.map(g=>Math.sqrt(g.length)));
    const parts=[];
    for(const [j,g] of groups.entries()){
      const cuts=divide(bands[j],across,g.map(i=>near((across?ratios[i]:1/ratios[i])**.42,.78,1.28)));
      parts.push(...cuts);
    }
    return parts;
  }

  let best=null,low=Infinity,state=(seed^0x9e3779b9)>>>0;
  // Rank real photographs ahead of slits. On extreme screens where
  // every choice needs one, keep the controls usable.
  const slit=s=>s.height>h*.46&&s.width<s.height*.5||
    s.width>w*.5&&s.width>s.height*2.7;
  function offer(slots,order,priority=0,family=0){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    if(slots.some(s=>Math.min(s.width,s.height)<44))return;
    const slits=slots.filter(slit).length;
    if(slits)priority+=120+slits*25;
    const out=[];
    let cost=priority+(state/4294967296)*(mode==='spread'? .54:.04);
    if(mode==='spread'&&family===fav)cost-=family===4?3.5:1.55;
    for(const [j,s] of slots.entries()){
      const i=order[j],lead=i===active;
      const frame=s.width/s.height,ratio=ratios[i],portion=s.width*s.height/area;
      const lock=mode==='single'&&lead;
      const cut=printCrop(ratio,frame,lock?whole:photos[i].keep);
      const loss=1-Math.min(frame/ratio,ratio/frame);
      // A missed keep box or an overly thin strip costs more than moving a
      // split. A quiet photograph may still occupy a small secondary frame.
      if(cut.fit==='contain'&&!lock)cost+=(lead?18:6)+loss;
      cost+=loss*loss*(lock?32:lead?3.5:1);
      // A sliver of a landscape is not a second view. Penalise a narrow
      // frame only where it cuts across the direction of the photograph.
      const narrow=Math.min(frame,1/frame);
      if(narrow<.51&&loss>.52)cost+=Math.min(.51-narrow,loss-.52)*14;
      const min=Math.min(s.width,s.height);
      if(min<66)cost+=(66-min)/90;
      if(lead){
        const aim=mode==='single'? .77:mode==='strip'? .48:.40+.2/n;
        cost+=Math.abs(portion-aim)*(mode==='single'?6:4);
        if(mode==='spread'&&portion<.29)cost+=.8;
      }
      out[i]={...s,...cut};
    }
    if(cost<low){low=cost;best=out}
  }

  if(mode==='strip'){
    // Keep 'strip' as the file format name for older sets. The middle
    // print now has two groups of neighbours. A small group can keep its
    // own ratio instead of stretching to the full length of the page.
    const left=others.slice(0,Math.ceil(others.length/2)),right=others.slice(left.length);
    const order=[...left,active,...right];
    for(const across of [wide,!wide]){
      const group=(s,ids)=>{
        const ideal=ids.map(i=>side(s,across)*(across?1/ratios[i]:ratios[i]));
        const room=side(s,!across)-gap*(ids.length-1);
        const length=ideal.reduce((a,b)=>a+b,0);
        const inset=Math.floor(Math.max(0,room-Math.max(length,.49*room))/2);
        // Give the edges of a photo wall breathing room. Centre the
        // neighbours as one group, so all visual gaps are deliberate.
        const area=across?{...s,y:s.y+inset,height:s.height-2*inset}
          :{...s,x:s.x+inset,width:s.width-2*inset};
        return divide(area,!across,ideal.map(v=>near(v,room/ids.length*.78,room/ids.length*1.22)));
      };
      for(const focus of [.38,.45,.52,.59,.65])for(const equal of [true,false]){
        const before=(1-focus)*(equal? .5:left.length/others.length);
        const [l,center,r]=divide(paper,across,[before,focus,1-focus-before]);
        const slots=[...group(l,left),center,...group(r,right)];
        const openness=1-slots.reduce((t,s)=>t+s.width*s.height,0)/area;
        offer(slots,order,openness*.65+(across===wide?0:.14));
      }
    }
    if(best&&!best.some(slit))return best;
  }
  const front=[active,...others];
  if(mode==='spread'&&n===5){
    // A continuous windmill around one print. Each joint touches three
    // photographs. The gutter never cuts all the way through the spread.
    for(const a of [.18,.225,.27])for(const b of [.18,.225,.27]){
      const [l,c,r]=divide(paper,true,[a,1-2*a,a]);
      const [t,m,d]=divide(paper,false,[b,1-2*b,b]);
      const middle={...c,y:m.y,height:m.height};
      const pair=[
        {x:0,y:0,width:c.x+c.width,height:t.height},
        {...r,height:m.y+m.height},
        {...d,x:c.x,width:w-c.x},
        {...l,y:m.y,height:h-m.y}
      ];
      for(let j=0;j<4;j++)offer([middle,...pair.slice(j),...pair.slice(0,j)],front,-.12,4);
    }
  }
  for(const across of [wide,!wide]){
    const target=across?ratios[active]*h/w:w/(ratios[active]*h);
    const shares=mode==='single'?[.68,.78,.85,near(target*side(paper,across)/(side(paper,across)-gap),.4,.91)]:[.34,.46,.54];
    for(const share of shares)for(const first of (mode==='single'?[true]:[true,false])){
      const parts=divide(paper,across,first?[share,1-share]:[1-share,share]);
      const focus=parts[first?0:1],area=parts[first?1:0];
      const max=Math.min(n-1,3);
      for(let lines=1;lines<=max;lines++){
        const pieces=cells(area,!across,others,lines);
        offer([focus,...pieces],front,mode==='single'? .13*lines:0,first?0:1);
      }
    }
  }
  if(mode==='spread'&&n>=4){
    // A broad centre, flanked by independently divided columns or rows.
    // Avoid a cross in the middle when both wings have two photographs.
    for(const across of [wide,!wide])for(const share of [.41,.53]){
      const mid=Math.floor(others.length/2),right=others.slice(mid);
      const left=(1-share)*mid/others.length;
      const [a,b,c]=divide(paper,across,[left,share,1-share-left]);
      for(const q of [.5,.38,.62]){
        const leftCuts=divide(a,!across,mid===2?[q,1-q]:Array(mid).fill(1));
        const rightCuts=divide(c,!across,right.length===2?[1-q,q]:right.map(()=>1));
        offer([b,...leftCuts,...rightCuts],front,q===.5? .14:0,3);
      }
    }
    // A smaller print beside the lead gives the second line more width
    // than a regular two-column grid at the same outer size.
    for(const across of [wide,!wide])for(const size of [.55,.68]){
      const [band,rest]=divide(paper,!across,[size,1-size]);
      const [a,b]=divide(band,across,[.67,.33]);
      for(let i=0;i<others.length;i++){
        const other=others.filter(j=>j!==others[i]);
        for(let lines=1;lines<=Math.min(2,other.length);lines++)
          offer([a,b,...cells(rest,across,other,lines)],[active,others[i],...other],0,2);
      }
    }
  }
  if(!best||best.some(slit))for(let k=1;k<=n;k++){
    offer(cells(paper,wide,each,k),each);
    offer(cells(paper,!wide,each,k),each);
  }
  return best;
}

// Enhance a fixed list of ordinary image links. Keep the identity and order
// of the links even as the layout changes. Remount to replace the list.
const galleries=new WeakMap();
export function spread(root,initial={}){
  const doc=root?.ownerDocument,win=doc?.defaultView;
  const frame=root?.querySelector?.('[data-spread-frame]');
  if(!win||!frame||galleries.has(root))throw new TypeError('Expected an unused spread root');
  const links=[...frame.querySelectorAll('[data-spread-item]')];
  const photos=links.map(link=>{
    const img=link.querySelector('img[data-reframe]');
    const key=img?.dataset.reframe?.trim();
    if(!key)throw new TypeError('Give each photo a unique data-reframe key');
    const keep=img.getAttribute('data-spread-keep');
    const title=link.dataset.spreadItem||img.alt;
    return {link,img,key,title,keep:subject(keep?keep.trim().split(/\s+/).map(Number):null)};
  });
  const n=photos.length;
  if(new Set(photos.map(p=>p.key)).size!==n)throw new TypeError('Duplicate photograph keys');
  let state=options(n,initial);
  const controls=[...root.querySelectorAll('[data-spread-mode]')];
  const status=root.querySelector('[data-spread-status]');
  const back=root.querySelector('[data-spread-step="back"]');
  const next=root.querySelector('[data-spread-step="next"]');
  const {motion={},onchange}=initial;
  if(motion!==false&&(!motion||typeof motion!=='object'))throw new TypeError('Expected motion settings or false');
  if(onchange!=null&&typeof onchange!=='function')throw new TypeError('Expected a change handler');
  if(motion!==false){
    for(const [key,min,max] of [['duration',0,1800],['stagger',0,120],['arc',-.5,.5],['tilt',-20,20],['layer',0,2147483600]]){
      const x=motion[key];
      if(x!==undefined&&(!Number.isFinite(x)||x<min||x>max||key==='layer'&&!Number.isInteger(x)))
        throw new RangeError('Check motion.'+key);
    }
  }
  const rest=win.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const controller=new win.AbortController(),listen={signal:controller.signal};
  let done=false,request=0,stop=()=>{},stamp='';
  const attrs=new Map(),styles=new Map();
  const original=status?.textContent;
  function attr(node,name,value){
    if(!attrs.has(node))attrs.set(node,new Map());
    const cache=attrs.get(node);
    if(!cache.has(name))cache.set(name,node.getAttribute(name));
    if(value==null)node.removeAttribute(name);
    else if(node.getAttribute(name)!==value)node.setAttribute(name,value);
  }
  function place(node,values){
    if(!styles.has(node))styles.set(node,{empty:!node.hasAttribute('style'),values:new Map()});
    const saved=styles.get(node);
    for(const [key,val] of Object.entries(values)){
      const custom='--spread-'+key;
      if(!saved.values.has(custom))saved.values.set(custom,[node.style.getPropertyValue(custom),node.style.getPropertyPriority(custom)]);
      node.style.setProperty(custom,val);
    }
  }
  function describe(){
    const {mode,active}=state;
    attr(root,'data-spread-current',mode);
    photos.forEach(({link},i)=>attr(link,'aria-current',i===active?'true':null));
    for(const b of controls)attr(b,'aria-pressed',String(b.dataset.spreadMode===mode));
    if(status&&status.textContent!==photos[active].title)status.textContent=photos[active].title;
  }
  function layout(changed=false){
    if(done)return;
    // clientWidth rounds up on fractional grid tracks. Work inside the
    // untransformed content box even when the parent is a scaled preview.
    const style=win.getComputedStyle(frame);
    const w=frame.clientWidth?Math.floor(parseFloat(style.width)):0;
    const h=frame.clientHeight?Math.floor(parseFloat(style.height)):0;
    const dims=photos.map(({img,keep})=>({width:img.naturalWidth,height:img.naturalHeight,keep}));
    const ready=dims.every(p=>p.width&&p.height);
    const key=[w,h,ready,...dims.map(p=>p.width/p.height),...Object.values(state)].join('|');
    if(stamp===key)return;
    stamp=key;
    const slots=ready?compose(w,h,dims,state):null;
    const lead=photos[state.active].key;
    const play=changed&&slots&&motion!==false&&!rest.matches&&root.hasAttribute('data-spread-ready')?
      reframe(frame,{...motion,lead}):null;
    stop();
    describe();
    attr(root,'data-spread-ready',slots?'':null);
    if(!slots)return;
    slots.forEach(({x,y,width,height,fit,position},i)=>{
      place(links[i],{x:x+'px',y:y+'px',w:width+'px',h:height+'px',fit,
        focal:position.map(n=>n*100+'%').join(' ')});
    });
    if(play)stop=play();
  }
  function schedule(){
    if(!done&&!request)request=win.requestAnimationFrame(()=>{request=0;layout()});
  }
  function choose(update) {
    if(done)return;
    const fresh=options(n,{...state,...update});
    if(Object.keys(fresh).every(k=>state[k]===fresh[k]))return;
    state=fresh;
    layout(true);
    onchange?.({...state});
  }
  function turn(step){choose({active:(state.active+step+n)%n})}
  back?.addEventListener('click',()=>turn(-1),listen);
  next?.addEventListener('click',()=>turn(1),listen);
  for(const item of controls){
    const mode=item.dataset.spreadMode;
    if(modes.includes(mode))item.addEventListener('click',()=>choose({mode}),listen);
  }
  photos.forEach(({link,img},i)=>{
    img.addEventListener('load',schedule,listen);
    img.addEventListener('error',schedule,listen);
    link.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||
         !root.hasAttribute('data-spread-ready'))return;
      e.preventDefault();
      link.focus({preventScroll:true});
      if(state.active===i)choose({mode:state.mode==='single'?'spread':'single'});
      else choose({active:i});
    },listen);
  });
  root.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    if(!links.includes(e.target))return;
    if(e.key==='Escape'){
      if(state.mode==='single'){e.preventDefault();choose({mode:'spread'})}
      return;
    }
    const names=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Home','End'];
    if(!names.includes(e.key))return;
    e.preventDefault();
    const i=links.indexOf(e.target);
    const index=e.key==='Home'?0:e.key==='End'?n-1:(i+(names.indexOf(e.key)<2?-1:1)+n)%n;
    choose({active:index});
    links[index].focus({preventScroll:true});
  },listen);
  const watch=win.ResizeObserver?new win.ResizeObserver(schedule):null;
  watch?.observe(frame);
  win.addEventListener('resize',schedule,listen);
  function destroy(){
    if(done)return;
    done=true;
    controller.abort();
    watch?.disconnect();
    win.cancelAnimationFrame(request);
    stop();
    for(const [el,list] of attrs)for(const [name,value] of list){
      if(value==null)el.removeAttribute(name);
      else el.setAttribute(name,value);
    }
    for(const [el,cache] of styles){
      for(const [name,[value,priority]] of cache.values){
        if(!value)el.style.removeProperty(name);
        else el.style.setProperty(name,value,priority);
      }
      if(cache.empty&&!el.style.length)el.removeAttribute('style');
    }
    if(status)status.textContent=original;
    galleries.delete(root);
  }
  function refresh(){
    if(done)return;
    for(const photo of photos){
      const keep=photo.img.getAttribute('data-spread-keep');
      photo.keep=subject(keep?keep.trim().split(/\s+/).map(Number):null);
      photo.title=photo.link.dataset.spreadItem||photo.img.alt;
    }
    stamp='';
    schedule();
  }
  const api={choose,destroy,refresh,get state(){return {...state}}};
  galleries.set(root,api);
  try{layout()}catch(e){destroy();throw e}
  return api;
}
