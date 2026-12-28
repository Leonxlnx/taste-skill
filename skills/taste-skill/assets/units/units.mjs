// A mark always stands for one item. Keep its identity when regrouping.
// Shapes are unitless paths centred on 0,0 inside a square of side 100.
// All dimensions are ordinal. Neither angle nor distance measures a value.
export const layouts=['block','seats','spiral','rings','rows'];
export const marks={
  ticket:'M-42-36H42V-10A10 10 0 0 0 42 10V36H-42V10A10 10 0 0 0-42-10Z M15-27H19V-17H15Z M15-12H19V-2H15Z M15 3H19V13H15Z M15 18H19V28H15Z',
  page:'M-36-46H9L36-19V46H-36Z M7-39V-16H30Z M-25 9H24V14H-25Z M-25 22H11V27H-25Z',
  loop:'M-48-48H48V48A96 96 0 0 1-48-48ZM-20-48A68 68 0 0 0 48 20V4A52 52 0 0 1-4-48Z',
  arc:'M-48 48V0A48 48 0 0 1 48 0V48H12V0A12 12 0 0 0-12 0V48Z',
  stem:'M-47-46C-20-46-9-33-4-14V-44H4V-14Q12-46 47-46Q47-4 4 0V11Q14-16 47-16Q47 27 4 28V46H-4V28Q-47 27-47-16Q-14-16-4 11V0Q-47-4-47-46Z',
  shuttle:'M-48 0Q-22-47 0-47Q22-47 48 0Q22 47 0 47Q-22 47-48 0Z M-30 0Q0-25 30 0Q0 25-30 0Z',
  splice:'M-46-30A16 16 0 0 1-14-30V-14H14V-30A16 16 0 0 1 46-30V30A16 16 0 0 1 14 30V14H-14V30A16 16 0 0 1-46 30Z',
  reel:'M0-48A48 48 0 1 1 0 48A48 48 0 1 1 0-48ZM-9-29H9V29H-9Z'
};
const phrase=(s,max=80)=>typeof s==='string'&&s.trim().length&&s.length<=max&&!/[\u0000-\u001f\u007f]/u.test(s);
const own=(o,k)=>Object.hasOwn(o,k);
export function inspect(data){
  if(!data||!phrase(data.title,140)||!phrase(data.all,48))
    throw Error('Name the figure and the group containing every item.');
  const {axes,items}=data;
  if(!Array.isArray(axes)||axes.length>3||axes.some(a=>!phrase(a,48))||
      new Set([data.all,...axes].map(a=>a.trim())).size!==axes.length+1)
    throw Error('Give the groupings different names. Use up to three.');
  if(!Array.isArray(items)||items.length<1||items.length>240)
    throw Error('Supply 1 to 240 items.');
  const ids=new Set(),sets=axes.map(()=>new Set());
  for(const item of items){
    if(!item||typeof item.id!=='string'||!/^[a-zA-Z0-9._-]{1,48}$/.test(item.id)||ids.has(item.id))
      throw Error('Use a unique short ID for each item. Use letters, digits, dot, dash or underscore.');
    ids.add(item.id);
    if(!phrase(item.name,120)||!Array.isArray(item.by)||item.by.length!==axes.length||
        item.by.some(q=>!phrase(q,56)||q.trim()!==q))
      throw Error('Give each item a name and a group for every axis.');
    item.by.forEach((v,i)=>sets[i].add(v));
  }
  if(sets.some(set=>set.size>8))throw Error('Use up to eight groups per view.');
  return data;
}

const bounds=p=>{
  const x=p.map(e=>e.x),y=p.map(e=>e.y);
  const a=Math.min(...x),b=Math.max(...x),t=Math.min(...y),u=Math.max(...y);
  return {a,t,w:b-a,h:u-t};
};
const tau=2*Math.PI;
const spin=i=>((i+180)%360+360)%360-180;
const around=a=>({x:Math.sin(a),y:-Math.cos(a),r:a*360/tau});
const sample=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));

// Layout in cell units first. Cell centres in the grid are one unit
// apart. Rotated squares in the other layouts get a full diagonal.
function bank(n,half) {
  const turn=half?Math.PI*.87:tau;
  let best,score=0;
  // Try arcs with different inner radii. Require at least one mark on
  // every ring. Redistribute the last few seats across the rings.
  for(const base of [1.1,1.8,2.7,3.8,5.1,6.6,8.3,10]){
    let cap=[],sum=0;
    for(let i=0;sum<n;i++){
      const count=Math.floor(turn/(2*Math.asin(.5/(base+i))))+(half?1:0);
      cap.push(count);
      sum+=count;
    }
    const parts=cap.map(q=>Math.max(1,Math.floor(q*n/sum)));
    const full=()=>parts.reduce((s,x)=>s+x,0);
    while(full()<n){
      let next=-1;
      for(let j=parts.length-1;j>=0;j--)
        if(parts[j]<cap[j]&&(next<0||parts[j]/cap[j]<parts[next]/cap[next]))next=j;
      parts[next]++;
    }
    while(full()>n){
      let next=0;
      for(let j=1;j<parts.length;j++)if(parts[j]>parts[next])next=j;
      parts[next]--;
    }
    const points=parts.flatMap((m,i)=>sample(m,k=>{
      const a=half?(m<2?0:(k/(m-1)-.5)*turn):turn*(k+(i%2)/2)/m;
      const {x,y,r}=around(a);
      return {x:x*(base+i),y:y*(base+i),r};
    }));
    const {w,h}=bounds(points),q=Math.min((half?1.88:1)/(w+1),1/(h+1));
    if(q>score){best=points;score=q}
  }
  return best;
}

function pack(n,layout,ratio,cols){
  if(n===2&&(layout==='seats'||layout==='rings'))
    return [{x:-.5,y:0,r:-24},{x:.5,y:0,r:24}];
  if(n===1)return [{x:0,y:0,r:0}];
  if(layout==='seats'||layout==='rings')return bank(n,layout==='seats');
  if(layout==='spiral'){
    const p=sample(n,i=>{
      const {x,y,r}=around(i*Math.PI*(3-Math.sqrt(5)));
      return {x:x*Math.sqrt(i+.65),y:y*Math.sqrt(i+.65),r:r+45};
    });
    let d=Infinity;
    for(const [i,s]of p.entries())for(let j=0;j<i;j++)
      d=Math.min(d,Math.hypot(s.x-p[j].x,s.y-p[j].y));
    return p.map(e=>({x:e.x/d,y:e.y/d,r:e.r}));
  }
  if(!cols){
    let fit=0;
    for(let j=1;j<=n;j++){
      const rows=Math.ceil(n/j);
      const q=Math.min(ratio/j,1/rows)*(.9+.1*n/(j*rows));
      if(q>fit){fit=q;cols=j}
    }
  }
  const lines=Math.ceil(n/cols);
  return sample(n,i=>{
    const row=Math.floor(i/cols),col=i%cols;
    let x=col;
    if(layout==='block'&&row===lines-1)x+=(cols-(n-1)%cols-1)/2;
    return {x,y:row,r:0};
  });
}
function step(key,seed){
  let n=seed^2166136261;
  for(let i=0;i<key.length;i++)n=Math.imul(n^key.charCodeAt(i),16777619);
  n=Math.imul(n^(n>>>16),0x7feb352d);
  return (n^(n>>>15))>>>0;
}
const tidy=n=>Math.round(n*1e4)/1e4;

// All panels share the same viewBox. Give them the same CSS width.
// Counts never change with a resize. Group order is first occurrence.
export function plan(data,options={}){
  inspect(data);
  const {axis=-1,seed=0,layout='block',mark='arc'}=options;
  if(!Number.isInteger(axis)||axis< -1||axis>=data.axes.length)
    throw Error('Choose an axis from this set or -1 to see every item.');
  if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Use an unsigned 32-bit seed.');
  if(!layouts.includes(layout)||typeof mark!=='string'||!own(marks,mark))throw Error('Unknown layout or mark.');
  const flat=layout==='block'||layout==='rows';
  const map=new Map();
  for(const item of data.items){
    const group=axis<0?data.all:item.by[axis];
    if(!map.has(group))map.set(group,[]);
    map.get(group).push(item);
  }
  const peak=Math.max(...Array.from(map.values(),a=>a.length));
  const ratio=layout==='rows'?3.5:map.size===1?1.8:1.26;
  const cols=layout==='rows'?Math.min(peak,Math.ceil(Math.sqrt(peak*ratio))):0;
  const panels=Array.from(map,([name,items])=>{
    const cells=pack(items.length,layout,ratio,cols);
    return {name,items,cells,...bounds(cells)};
  });
  const w=Math.max(...panels.map(g=>g.w))+1,h=Math.max(...panels.map(g=>g.h))+1;
  const span=flat?100:Math.SQRT2*100;
  const width=tidy(w*span),height=tidy(h*span);
  const groups=panels.map(g=>({
    label:g.name,count:g.items.length,
    points:g.cells.map((p,i)=>{
      const item=g.items[i];
      const turn=layout==='block'&&['loop','arc','splice','shuttle','reel'].includes(mark)?step(item.id,seed)%4*90:0;
      const a=layout==='rows'?0:(w-g.w-1)/2;
      const t=layout==='rows'?0:(h-g.h-1)/2;
      const x=tidy((p.x-g.a+a+.5)*span),y=tidy((p.y-g.t+t+.5)*span);
      const angle=tidy(spin(p.r+turn));
      return {id:item.id,x,y,angle,pose:'translate('+x+' '+y+') rotate('+angle+')'};
    })
  }));
  return {width,height,path:marks[mark],groups};
}

// Mount on a stable container. Call refresh after replacing the marks.
// Track the actual in-flight pose so rapid reversals start where the
// last frame left each item. No animation on the first render.
export function motion(root){
  const win=root.ownerDocument.defaultView;
  const reduce=win.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  let done=false,previous=new Map(),route=[],frame=0,started=null,box;
  const clear=()=>{
    root.removeAttribute('data-unit-moving');
    if(frame)win.cancelAnimationFrame(frame);
    frame=0;started=null;
    for(const t of route){
      t.node.removeAttribute('transform');
      previous.set(t.id,t.goal);
    }
    route=[];
  };
  function measure(){
    const area=root.getBoundingClientRect();
    box=[area.width,area.height];
    const targets=[];
    if(!area.width||!area.height)return targets;
    for(const node of root.querySelectorAll('g[data-unit-key]')){
      const m=node.parentNode.getScreenCTM();
      if(!m||Math.abs(m.a-m.d)>.001||Math.abs(m.b+m.c)>.001)return [];
      const scale=Math.hypot(m.a,m.b);
      if(!Number.isFinite(scale)||scale<.0001)return [];
      const id=node.getAttribute('data-unit-key');
      const goal={x:m.e+win.scrollX,y:m.f+win.scrollY,s:scale,r:Math.atan2(m.b,m.a)*360/tau};
      targets.push({id,node,goal});
    }
    return targets;
  }
  function stop(){
    clear();
    if(!done)previous=new Map(measure().map(t=>[t.id,t.goal]));
  }
  function tick(time){
    frame=0;
    if(done)return;
    if(!root.isConnected||reduce.matches||win.document.hidden)return clear();
    if(started===null)started=time;
    const elapsed=time-started;
    let active=false;
    for(const {node,id,start,goal,lag,ms,bend,rx,ry,angle} of route){
      const u=Math.max(0,Math.min(1,(elapsed-lag)/ms));
      if(u===1){
        if(previous.get(id)!==goal){
          node.removeAttribute('transform');previous.set(id,goal);
        }
        continue;
      }
      active=true;
      const t=u*u*u*(10+u*(6*u-15)),wave=4*t*(1-t);
      const x=start.x+(goal.x-start.x)*t+bend*ry*wave;
      const y=start.y+(goal.y-start.y)*t-bend*rx*wave;
      const prominence=node.hasAttribute('data-unit-current') ? .15:-.4;
      const s=(start.s+(goal.s-start.s)*t)*(1+prominence*wave);
      const r=start.r+angle*t;
      previous.set(id,{x,y,s,r});
      // Express the desired pose in the final, rotated cell's frame.
      const a=goal.r*tau/360,c=Math.cos(a),q=Math.sin(a);
      const dx=(x-goal.x)/goal.s,dy=(y-goal.y)/goal.s;
      node.setAttribute('transform','translate('+tidy(dx*c+dy*q)+' '+tidy(-dx*q+dy*c)+') rotate('+tidy(r-goal.r)+') scale('+tidy(s/goal.s)+')');
    }
    if(active)frame=win.requestAnimationFrame(tick);
    else clear();
  }
  function refresh(duration=790){
    if(done)return;
    if(!Number.isFinite(duration)||duration<0||duration>4000)throw Error('Use 0–4000 milliseconds.');
    const before=new Map(previous);
    clear();
    previous=new Map();
    const targets=measure();
    const play=duration>0&&!reduce.matches&&!win.document.hidden;
    for(const t of targets){
      const {id,goal}=t,start=before.get(id);
      previous.set(id,goal);
      if(!play||!start)continue;
      const dx=goal.x-start.x,dy=goal.y-start.y;
      const d=Math.hypot(dx,dy),angle=spin(goal.r-start.r);
      if(d<.5&&Math.abs(angle)<.2&&Math.abs(goal.s-start.s)<.001)continue;
      if(d>Math.max(win.innerHeight,win.innerWidth)*1.5)continue;
      const clock=step(id,3)/4294967296;
      route.push({...t,start,lag:clock*.2*duration,ms:.8*duration,
        bend:Math.min(d*.16,72),rx:dx/(d||1),ry:dy/(d||1),angle});
    }
    if(route.length){
      root.setAttribute('data-unit-moving','');
      tick(0);
      started=null;
    }
  }
  const resize=()=>{
    if(done||!box)return;
    const r=root.getBoundingClientRect();
    if(Math.abs(r.width-box[0])>.2||Math.abs(r.height-box[1])>.2)stop();
  };
  const observer=win.ResizeObserver&&new win.ResizeObserver(resize);
  const destroy=()=>{
    if(done)return;
    done=true;clear();previous.clear();
    observer?.disconnect();
    reduce.removeEventListener('change',stop);
    win.document.removeEventListener('visibilitychange',stop);
    win.removeEventListener('resize',resize);
  };
  stop();
  observer?.observe(root);
  reduce.addEventListener('change',stop);
  win.document.addEventListener('visibilitychange',stop);
  win.addEventListener('resize',resize);
  return {refresh,stop,destroy};
}

// SVG paints in document order. The selected piece must cross on top.
export function foreground(points,id){
  const at=id?points.findIndex(q=>q.id===id):-1;
  return at<0?points:[...points.slice(0,at),...points.slice(at+1),points[at]];
}
