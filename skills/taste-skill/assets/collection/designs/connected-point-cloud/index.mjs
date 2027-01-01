// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f7f9f4",
  "ink": "#152b2b",
  "colors": [
    "#066c51",
    "#0a9571",
    "#64797b"
  ],
  "axes": [
    {
      "name": "Tempo",
      "unit": "bpm",
      "low": 70,
      "high": 170
    },
    {
      "name": "Warmth",
      "unit": "%",
      "low": 0,
      "high": 100
    },
    {
      "name": "Energy",
      "unit": "%",
      "low": 0,
      "high": 100
    }
  ],
  "items": [
    {
      "id": "a",
      "name": "Dunes",
      "x": 106,
      "y": 78,
      "z": 38
    },
    {
      "id": "b",
      "name": "Sundial",
      "x": 132,
      "y": 62,
      "z": 74
    },
    {
      "id": "c",
      "name": "Glass",
      "x": 78,
      "y": 43,
      "z": 58
    },
    {
      "id": "d",
      "name": "Coral",
      "x": 150,
      "y": 30,
      "z": 48
    },
    {
      "id": "e",
      "name": "Ember",
      "x": 88,
      "y": 85,
      "z": 15
    },
    {
      "id": "f",
      "name": "Polaris",
      "x": 157,
      "y": 71,
      "z": 94
    },
    {
      "id": "g",
      "name": "Frost",
      "x": 68,
      "y": 20,
      "z": 80
    },
    {
      "id": "h",
      "name": "Reeds",
      "x": 121,
      "y": 16,
      "z": 12
    },
    {
      "id": "i",
      "name": "Beacon",
      "x": 104,
      "y": 55,
      "z": 96
    },
    {
      "id": "j",
      "name": "Low Tide",
      "x": 146,
      "y": 55,
      "z": 5
    },
    {
      "id": "k",
      "name": "Moss",
      "x": 98,
      "y": 32,
      "z": 22
    },
    {
      "id": "l",
      "name": "Flare",
      "x": 172,
      "y": 25,
      "z": 68
    },
    {
      "id": "m",
      "name": "Cinder",
      "x": 62,
      "y": 53,
      "z": 29
    },
    {
      "id": "n",
      "name": "Echo",
      "x": 132,
      "y": 19,
      "z": 70
    }
  ],
  "links": [
    {
      "from": "a",
      "to": "b"
    },
    {
      "from": "b",
      "to": "l"
    },
    {
      "from": "i",
      "to": "b"
    },
    {
      "from": "a",
      "to": "e"
    },
    {
      "from": "a",
      "to": "k"
    },
    {
      "from": "d",
      "to": "l"
    },
    {
      "from": "f",
      "to": "l"
    },
    {
      "from": "i",
      "to": "g"
    },
    {
      "from": "c",
      "to": "i"
    },
    {
      "from": "g",
      "to": "m"
    },
    {
      "from": "m",
      "to": "c"
    },
    {
      "from": "j",
      "to": "h"
    },
    {
      "from": "h",
      "to": "k"
    },
    {
      "from": "n",
      "to": "d"
    }
  ],
  "first": 2,
  "angle": 39,
  "tilt": 28,
  "scale": 0.95,
  "radius": 0.022,
  "stroke": 1.28,
  "extensions": 0.093,
  "labels": 10,
  "precision": 1,
  "label": "Track cloud",
  "chooseLabel": "Choose a track",
  "relatedLabel": "Linked",
  "noLinks": "None",
  "empty": "No tracks",
  "resetLabel": "Reset view",
  "help": "Drag to rotate. Arrows select a track. Shift and arrows rotate. Escape restores the view."
}
const { PI, sin, cos, tan, asin, atan2, pow, exp, floor, ceil, round, abs, min, max, sqrt, hypot, log } = Math
const tau=2*PI, rad=PI/180
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
const lerp=(a,b,t)=>a+(b-a)*t
const fract=x=>x-floor(x)
const mod=(n,d)=>(n%d+d)%d
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
function random(seed){
  let s=seed|0
  return ()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296}
}
const rgb=hex=>[1,3,5].map(i=>parseInt(String(hex).slice(i,i+2),16)||0)
const hex=v=>'#'+v.map(x=>round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('')
const mix=(from,to,n)=>{
  const a=rgb(from),b=rgb(to)
  return hex(a.map((x,i)=>lerp(x,b[i],clamp(n))))
}
const rgba=(color,alpha)=>'rgba('+rgb(color).join(',')+','+clamp(alpha)+')'
function colors(o,defaults){
  const valid=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)
  const pal=Array.isArray(o.colors)?o.colors.filter(valid):[]
  const seq=pal.length?pal:defaults.colors
  return i=>seq[mod(i,seq.length)]
}
function stops(paint,list){
  for(let i=0;i<list.length;i++){
    const a=list[i]
    if(typeof a==='string')paint.addColorStop(i/max(list.length-1,1),a)
    else paint.addColorStop(clamp(a[0]),a[1])
  }
  return paint
}
function circle(ctx,x,y,r,fill){
  if(!(r>0))return
  ctx.beginPath();ctx.arc(x,y,r,0,tau)
  ctx.fillStyle=fill;ctx.fill()
}
function lettering(ctx,o){
 const family=o.font||'Inter Tight, sans-serif',face=o.captionFont||family
 function set(size,weight=500,font=family,spacing=-.018){
   ctx.font=weight+' '+max(size,.1)+'px '+font
   ctx.letterSpacing=(size*spacing)+'px'
 }
 function width(str,size,weight,font,spacing){
   set(size,weight,font,spacing)
   return ctx.measureText(String(str)).width
 }
 function txt(str,x,y,size,color,weight=500,align='center',limit=Infinity,font=family,spacing=-.018){
   if(!(size>0&&limit>0)||str==null)return
   const value=String(str)
   set(size,weight,font,spacing)
   if(limit<1e6){
     const n=ctx.measureText(value).width
     if(n>limit)set(size*limit/n,weight,font,spacing)
   }
   ctx.textAlign=align
   ctx.textBaseline='middle'
   ctx.fillStyle=color
   ctx.fillText(value,x,y+size*.012)
   ctx.letterSpacing='0px'
 }
 const cap=(str,x,y,size,color,align='center',limit=Infinity)=>txt(str,x,y,size,color,500,align,limit,face,.012)
 function rect(x,y,w,h,fill,r=0,stroke='',lw=1){
    if(!(w>0&&h>0))return
    ctx.beginPath()
    if(r>0)ctx.roundRect(x,y,w,h,min(r,w*.5,h*.5))
    else ctx.rect(x,y,w,h)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke&&lw>0){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
 }
 const ink=(color,lw=1,end='round')=>{
   if(color&&lw>0){ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap=end;ctx.lineJoin='round';ctx.stroke()}
 }
 const line=(x,y,X,Y,color,lw=1,end='round')=>{
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ink(color,lw,end)
 }
 const poly=(points,fill='',color='',lw=1,close=!!fill)=>{
   ctx.beginPath()
   for(const [x,y] of points)ctx.lineTo(x,y)
   if(close)ctx.closePath()
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(color)ink(color,lw)
 }
 const arc=(x,y,r,start,finish,color,lw=1,end='butt')=>{
   if(!(r>0&&abs(finish-start)>.00001))return
   ctx.beginPath();ctx.arc(x,y,r,start,finish,finish<start);ink(color,lw,end)
 }
 return {txt,cap,width,rect,line,poly,ink,arc}
}
// Orthographic basis in physical units. Depth increases toward the eye.
function axon(ctx,X,Y,k,azimuth,elevation,roll=0){
 const a=cos(azimuth),b=sin(azimuth),s=cos(elevation),d=sin(elevation),p=cos(roll),q=sin(roll)
 const project=(x,y,z=0)=>{
    const u=(x*a-y*b)*k,v=((x*b+y*a)*d-z*s)*k
    return [X+u*p-v*q,Y+v*p+u*q,(x*b+y*a)*s+z*d]
 }
 const basis=[project(1,0,0),project(0,1,0),project(0,0,1)].map(([x,y,z])=>[x-X,y-Y,z])
 const render=(nodes,style,radius=.088)=>{
    const plan=nodes.map(n=>[n,...project(n.x,n.y,n.z)])
    plan.sort((a,b)=>a[3]-b[3]||(a[0].priority||0)-(b[0].priority||0))
    for(const [n,x,y] of plan){
       const w=n.w??n.size??1,h=n.h??n.size??1,d=n.d??n.size??1
       const sides=[w,h,d].map((k,i)=>basis[i].map(v=>v*k*.5))
       ctx.save();ctx.translate(x,y)
       for(let i=0;i<3;i++){
          const side=sides[i]
          if(abs(side[2])<.000021)continue
          const sign=Math.sign(side[2])
          const face=style(n,i,sign)
          if(!face)continue
          const u=sides[(i+1)%3],v=sides[(i+2)%3],dx=side[0]*sign,dy=side[1]*sign
          const r=min(.61,2*(n.radius??radius))
          const at=(a,b)=>[dx+u[0]*a+v[0]*b,dy+u[1]*a+v[1]*b]
          ctx.beginPath();ctx.moveTo(...at(1-r,-1))
          ctx.quadraticCurveTo(...at(1,-1),...at(1,-1+r))
          ctx.lineTo(...at(1,1-r));ctx.quadraticCurveTo(...at(1,1),...at(1-r,1))
          ctx.lineTo(...at(r-1,1));ctx.quadraticCurveTo(...at(-1,1),...at(-1,1-r))
          ctx.lineTo(...at(-1,r-1));ctx.quadraticCurveTo(...at(-1,-1),...at(r-1,-1))
          ctx.closePath()
          const {fill=face,stroke,lw=1}=face
          ctx.fillStyle=fill;ctx.fill()
          if(stroke&&lw>0){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
          if(n.face)n.face(i,sign,at,u,v)
       }
       ctx.restore()
    }
 }
 return {project,render,basis}
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,1,0.005],"angle":[-180,180,1],"first":[1,130,1],"tilt":[-66,66,1],"radius":[0.005,0.045,0.0005],"stroke":[0.6,3,0.02],"extensions":[0,0.28,0.005],"labels":[1,30,1],"precision":[0,5,1]}
  for(const [key,[lo,hi,step]] of Object.entries(limits)){
    let n=Number(o[key])
    if(!Number.isFinite(n))n=defaults[key]
    o[key]=clamp(step===1?round(n):n,lo,hi)
  }
  const element=(tag,parent,name)=>{
    const node=doc.createElement(tag)
    if(name)node.className=name
    if(parent)parent.append(node)
    return node
  }
  const host=element('div',root,'view-connected-point-cloud')
  const canvas=element('canvas',host),ctx=canvas.getContext('2d')
  canvas.setAttribute('aria-hidden','true')
  const off=[],dispose=fn=>off.push(fn)
  const on=(node,type,fn,opts)=>{node.addEventListener(type,fn,opts);dispose(()=>node.removeEventListener(type,fn,opts))}
  const query=win.matchMedia('(prefers-reduced-motion: reduce)')
  const description=s=>{if(s){canvas.setAttribute('role','img');canvas.setAttribute('aria-label',s);canvas.removeAttribute('aria-hidden')}}
  const point=ev=>{
    const box=host.getBoundingClientRect()
    return [(ev.clientX-box.left)*w/max(box.width,.01),(ev.clientY-box.top)*h/max(box.height,.01)]
  }
  let w=1,h=1,ratio=1,reduced=query.matches,alive=true,visible=true,frame=0,last=0,wall=0,t=0
  let dirty=true,again=false,drawing=false
  const speed=()=>reduced?0:clamp(Number(o.speed)||0,0,6)
  // A decoded image or font can arrive after the host leaves the viewport.
  // Allow one static repaint. Never drive animation from an offscreen draw.
  const schedule=()=>{if(alive&&(visible||dirty&&!drawing)&&!doc.hidden&&!frame)frame=win.requestAnimationFrame(update)}
  const request=()=>{dirty=true;schedule()}
  const animate=()=>{if(!reduced){again=true;schedule()}else request()}
  function update(now){
    frame=0
    if(!alive||doc.hidden)return
    if(!visible){if(dirty)paint(0);return}
    if(!dirty&&!again&&!speed())return
    const dt=last?clamp((now-last)/1000,0,.06):0
    if(last&&!dirty&&!again&&dt<1/54){schedule();return}
    t+=dt*speed();wall+=dt;last=now
    paint(dt)
    if(speed()||again||dirty)schedule()
  }
  function paint(dt){
    again=false;dirty=false
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.save()
    drawing=true
    try{draw(w,h,t,dt,ratio)}finally{drawing=false;ctx.restore()}
  }
  const draw=initialize()
  const resize=()=>{
    if(!alive)return
    const x=max(1,host.clientWidth),y=max(1,host.clientHeight)
    const r=min(2,win.devicePixelRatio||1,sqrt(4800000/(x*y)))
    if(x===w&&y===h&&r===ratio&&canvas.width===round(w*r))return
    w=x;h=y;ratio=r
    canvas.width=max(1,round(w*r));canvas.height=max(1,round(h*r))
    paint(0)
    if(speed()||again)schedule()
  }
  const observer=new win.ResizeObserver(resize)
  observer.observe(host)
  if(win.IntersectionObserver){
    const io=new win.IntersectionObserver(entries=>{
      visible=entries.at(-1)?.isIntersecting??true
      last=0
      if(visible&&(dirty||again||speed()))schedule()
    })
    io.observe(host)
    dispose(()=>io.disconnect())
  }
  on(query,'change',()=>{reduced=query.matches;last=0;request()})
  on(doc,'visibilitychange',()=>{last=0;if(!doc.hidden&&(dirty||again||speed()))schedule()})
  resize()
  return ()=>{
    if(!alive)return
    alive=false
    if(frame)win.cancelAnimationFrame(frame)
    observer.disconnect()
    for(const fn of off.reverse())fn()
    host.remove()
    canvas.width=canvas.height=1
  }
  function initialize(){
    const c=colors(o,defaults),paper=o.paper
    const {txt,cap,width,rect,line,poly}=lettering(ctx,o)
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const valid=v=>v!=null&&String(v).trim()!==''&&Number.isFinite(Number(v))
    const axes=values('axes',3,3),records=values('items',130,0)
    const ids=new Map(),rows=[]
    for(const [i,p]of records.entries()){
     const coords=[p?.x,p?.y,p?.z]
     if(!coords.every(valid))continue
     const id=String(p.id??i)
     if(ids.has(id))continue
     const label=String(p.name??'').trim()||id
     ids.set(id,rows.length)
     rows.push({id,label,coords:coords.map(Number),peers:[],radius:clamp(Number(p.radius)||1,.55,2.3)})
    }
    const n=rows.length
    if(!n){
     description(o.empty)
     return (w,h)=>{rect(0,0,w,h,paper);txt(o.empty,w/2,h/2,18,o.ink,500,'center',w-24)}
    }
    const constants=new Set()
    const domains=axes.map((axis,k)=>{
     let a=Number(axis?.low),b=Number(axis?.high)
     if(!Number.isFinite(a)||!Number.isFinite(b)||a===b){
        const data=rows.map(p=>p.coords[k])
        a=min(...data);b=max(...data)
        if(a===b){constants.add(k);a-=.5;b+=.5}
     }
     return [a,b]
    })
    const fmt=(v,j)=>v.toLocaleString('en-US',{maximumFractionDigits:o.precision})+(!axes[j].unit?'':(String(axes[j].unit).startsWith('%')?'':' ')+axes[j].unit)
    for(const row of rows){
     row.coords3=row.coords.map((v,j)=>(v-domains[j][0])/(domains[j][1]-domains[j][0])-.5)
     row.details=row.coords.map((v,j)=>fmt(v,j))
    }
    const edges=[]
    function connect(a,b){
     if(a===b||a==null||b==null||!rows[a]||!rows[b]||rows[a].peers.includes(b))return
     rows[a].peers.push(b);rows[b].peers.push(a)
     edges.push([a,b])
    }
    const pairs=Object.hasOwn(options,'items')&&!Object.hasOwn(options,'links')?[]:values('links',420,0)
    for(const edge of pairs)connect(ids.get(String(edge?.from)),ids.get(String(edge?.to)))
    for(const [i,p]of records.entries()){
     if(!Number.isInteger(p?.link)||p.link<0||!records[p.link])continue
     connect(ids.get(String(p?.id??i)),ids.get(String(records[p.link].id??p.link)))
    }
    const announce=i=>{
     const p=rows[i]
     const other=p.peers.map(j=>rows[j].label)
     return [p.label,...axes.map((a,j)=>a.name+' '+p.details[j]),other.length?o.relatedLabel+' '+other.join(', '):o.noLinks].join('. ')
    }
    host.style.fontFamily=o.font
    host.style.color=o.ink
    for(const f of new Set([o.font,o.captionFont].filter(Boolean))){
     try{doc.fonts?.load('550 16px '+f).then(request,()=>{})}catch{}
    }
    canvas.removeAttribute('aria-hidden')
    canvas.setAttribute('role','slider')
    canvas.tabIndex=0
    canvas.setAttribute('aria-label',o.label)
    canvas.setAttribute('aria-valuemin','1')
    canvas.setAttribute('aria-valuemax',String(n))
    canvas.setAttribute('aria-description',o.help)
    const reset=element('button',host,'reset')
    reset.type='button';reset.hidden=true
    reset.textContent=o.resetLabel
    reset.style.background=rgba(paper,.95)
    const base=element('div',host,'base'),row=element('div',base,'row'),current=element('div',row,'current')
    current.style.color=c(0)
    const menu=element('select',current)
    menu.setAttribute('aria-label',o.chooseLabel)
    const facts=element('ul',host,'hidden')
    facts.setAttribute('aria-label',o.label)
    for(const [i,p]of rows.entries()){
     const choice=element('option',menu)
     choice.textContent=p.label
     choice.value=String(i)
     element('li',facts).textContent=announce(i)
    }
    const metrics=axes.map(a=>{
     const m=element('div',row,'metric')
     element('span',m).textContent=a.name
     return element('b',m)
    })
    const rel=element('div',base,'relations')
    element('span',rel).textContent=o.relatedLabel
    const links=element('div',rel,'links')
    links.style.color=c(0)
    const status=element('div',host,'hidden')
    status.setAttribute('role','status')
    let active=-1,hover=-1,drag=null,views=[],boxes=[],angle=o.angle,tilt=o.tilt
    function select(i){
     const next=clamp(round(i),0,n-1)
     if(next===active||!Number.isFinite(next))return
     active=next
     const p=rows[active]
     menu.value=String(active)
     menu.title=p.label
     for(const [k,m]of metrics.entries()){
        m.textContent=p.details[k]
        m.parentElement.title=axes[k].name+' '+m.textContent
     }
     links.replaceChildren()
     links.scrollLeft=0
     if(!p.peers.length)element('span',links).textContent=o.noLinks
     for(const k of p.peers){
        const b=element('button',links)
        b.type='button';b.dataset.index=String(k)
        b.textContent=rows[k].label
        b.title=rows[k].label
     }
     const text=announce(active)
     canvas.setAttribute('aria-valuenow',String(active+1))
     canvas.setAttribute('aria-valuetext',text)
     if(doc.activeElement!==canvas)status.textContent=text
     hover=-1
     request()
    }
    select(o.first-1)
    on(menu,'change',()=>select(menu.selectedIndex))
    on(canvas,'focus',request);on(canvas,'blur',request)
    on(links,'click',e=>{
     const b=e.target.closest('button')
     if(!b)return
     const keyboard=e.detail===0
     select(Number(b.dataset.index))
     if(keyboard)menu.focus({preventScroll:true})
    })
    function turn(a,b){
     angle=mod(a+180,360)-180
     tilt=clamp(b,-66,66)
     reset.hidden=abs(mod(angle-o.angle+180,360)-180)<.05&&abs(tilt-o.tilt)<.05
     hover=-1
     request()
    }
    on(reset,'click',()=>{
     const key=doc.activeElement===reset
     turn(o.angle,o.tilt)
     if(key)canvas.focus({preventScroll:true})
    })
    on(canvas,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     const keys={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,6],ArrowDown:[0,-6]}
     if(e.shiftKey&&Object.hasOwn(keys,e.key)){
        e.preventDefault()
        const [x,y]=keys[e.key]
        turn(angle+x,tilt+y)
        return
     }
     const steps={Home:0,End:n-1,ArrowLeft:active-1,ArrowRight:active+1,ArrowUp:active+1,ArrowDown:active-1}
     if(Object.hasOwn(steps,e.key)){e.preventDefault();select(steps[e.key])}
     else if(e.key==='Escape'){e.preventDefault();turn(o.angle,o.tilt)}
    })
    function hit(x,y,touch=false){
     const label=boxes.find(b=>b.i>=0&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)
     if(label)return label.i
     const candidates=views.map(p=>({p,d:hypot(p.x-x,p.y-y)}))
        .filter(({p,d})=>d<=max(p.r+5,touch?21:13))
        .sort((a,b)=>a.d-b.d||b.p.depth-a.p.depth)
     if(!candidates.length)return -1
     const same=candidates.filter(t=>t.d<candidates[0].d+1).map(t=>t.p.i)
     return same[(same.indexOf(active)+1)%same.length]
    }
    on(canvas,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary||drag)return
     const [x,y]=point(e)
     drag={x,y,angle,tilt,id:e.pointerId,hit:hit(x,y,e.pointerType!=='mouse'),moving:false}
     canvas.setPointerCapture(e.pointerId)
    })
    on(canvas,'pointermove',e=>{
     const [x,y]=point(e)
     if(drag&&drag.id===e.pointerId){
        const dx=x-drag.x,dy=y-drag.y
        if(hypot(dx,dy)>4)drag.moving=true
        if(drag.moving){
           canvas.style.cursor='grabbing'
           turn(drag.angle+dx*200/max(220,w),drag.tilt-dy*140/max(220,h))
        }
     }else if(!drag&&e.pointerType==='mouse'){
        const index=hit(x,y)
        canvas.style.cursor=index<0?'grab':'pointer'
        if(index!==hover){hover=index;request()}
     }
    })
    on(canvas,'pointerup',e=>{
     if(drag?.id!==e.pointerId)return
     if(!drag.moving&&drag.hit>=0)select(drag.hit)
     drag=null
     canvas.style.cursor='grab'
     request()
    })
    for(const event of ['pointercancel','lostpointercapture'])on(canvas,event,e=>{
     if(drag?.id===e.pointerId){drag=null;hover=-1;request()}
    })
    on(canvas,'pointerleave',()=>{if(!drag&&hover!==-1){hover=-1;request()}})
    const corner=i=>[1,2,4].map(f=>(i&f)?.5:-.5)
    const corners=range(8,corner)
    const sides=[]
    for(let i=0;i<8;i++)for(const f of [1,2,4])if(!(i&f))sides.push([i,i+f])
    const clip=(str,size,maxWidth,font,weight=550)=>{
     const letters=Array.from(String(str)).slice(0,125)
     if(width(str,size,weight,font)<=maxWidth)return String(str)
     while(letters.length&&width(letters.join('')+'…',size,weight,font)>maxWidth)letters.pop()
     return letters.join('')+'…'
    }
    return (frameWidth,h)=>{
     const side=frameWidth>=625&&frameWidth/h>1.76
     const w=side?frameWidth-clamp(frameWidth*.383,254,362):frameWidth
     const compact=w<580||h<440
     const pad=clamp(w*.045,12,35)
     const foot=round(clamp(h*.192,compact?94:104,146))
     const H=side?h:max(80,h-foot)
     base.classList.toggle('side',side)
     reset.style.right=(frameWidth-w+pad*.62)+'px'
     Object.assign(base.style,{left:(side?w:pad)+'px',right:pad+'px',top:(side?14:H)+'px',height:(side?h-28:h-H)+'px',backgroundColor:paper})
     rect(0,0,frameWidth,h,paper)
     const raw=axon(ctx,0,0,1,angle*rad,tilt*rad).project
     const cloud=[...corners,...rows.map(p=>p.coords3)].map(p=>raw(...p))
     const W=2*max(...cloud.map(p=>abs(p[0]))),V=2*max(...cloud.map(p=>abs(p[1])))
     const D=min((w-2*clamp(w*.102,29,92))/W,(H-2*clamp(H*.086,19,49))/V)*o.scale
     const project=axon(ctx,w/2,H*.5,D,angle*rad,tilt*rad).project
     const cube=corners.map(p=>project(...p))
     const accent=c(0),related=c(1),neutral=c(2)
     const s=clamp(D/275,.7,1.3)
     const weight=max(1.09,o.stroke*s)
     const extent=clamp(D*o.radius,4.2,12)
     const peers=rows[active].peers
     const dot=(p,r,col)=>circle(ctx,p[0],p[1],r,col)
     const join=(p,q,col,px)=>line(p[0],p[1],q[0],q[1],col,px)
     views=rows.map((p,i)=>{
        const [x,y,depth]=project(...p.coords3)
        const r=extent*clamp(p.radius,.55,2.1)*(i===active?1.31:peers.includes(i)?1.05:.79)
        return {i,x,y,depth,r,point:[x,y]}
     })
     const origin=cube[0]
     ctx.save()
     ctx.beginPath();ctx.rect(0,0,w,H);ctx.clip()
     poly([cube[0],cube[1],cube[3],cube[2]],rgba(accent,.038))
     if(D>115){
        ctx.setLineDash([1,4])
        for(const f of [-.25,0,.25]){
           join(project(f,-.5,-.5),project(f,.5,-.5),rgba(o.ink,.21),.9)
           join(project(-.5,f,-.5),project(.5,f,-.5),rgba(o.ink,.21),.9)
        }
        ctx.setLineDash([])
     }
     const axisEnds=[cube[1],cube[2],cube[4]]
     for(const [a,b]of sides){
        const p=cube[a],q=cube[b],front=p[2]+q[2]>.001
        const focused=hover>=0||drag?.moving||doc.activeElement===canvas
        const color=front?mix(o.ink,accent,focused?.95:.63):o.ink
        join(p,q,rgba(color,front?(focused?.94:.71):.38),weight*(front?1:.76))
     }
     const [a,b]=rows[active].coords3,basePoint=project(a,b,-.5),current=views[active]
     ctx.setLineDash([3,5])
     join(current.point,basePoint,rgba(accent,.66),weight)
     if(!compact){
        join(basePoint,project(a,-.5,-.5),rgba(accent,.49),1)
        join(basePoint,project(-.5,b,-.5),rgba(accent,.49),1)
     }
     ctx.setLineDash([])
     dot(basePoint,compact?3:4.7,paper)
     dot(basePoint,compact?1.75:3.1,accent)
     const axisPoints=[]
     for(const [j,end]of axisEnds.entries()){
        const u=end[0]-origin[0],v=end[1]-origin[1],len=max(1,hypot(u,v))
        const dx=u/len,dy=v/len
        const extension=clamp(D*o.extensions,0,compact?10:21)
        const tip=[end[0]+extension*dx,end[1]+extension*dy]
        if(extension>3){
           join(end,tip,rgba(o.ink,.56),1.25)
           const t=compact?4:6
           poly([[tip[0]-t*dx-.5*t*dy,tip[1]-t*dy+.5*t*dx],tip,[tip[0]-t*dx+.5*t*dy,tip[1]-t*dy-.5*t*dx]],'',rgba(o.ink,.76),1.25)
        }
        axisPoints.push({i:-1-j,x:tip[0],y:tip[1],r:3,dx,dy})
     }
     ctx.setLineDash([3,5])
     for(const [a,b]of edges)if(a!==active&&b!==active){
        join(views[a].point,views[b].point,rgba(neutral,.78),max(1.3,weight*1.08))
     }
     ctx.setLineDash([])
     for(const i of peers){
        const dest=views[i].point
        join(current.point,dest,paper,clamp(weight*3.5,4.4,8))
        join(current.point,dest,accent,clamp(weight*1.94,2.35,4.85))
     }
     const order=[...views].sort((a,b)=>a.depth-b.depth)
     const priority=p=>p.i===active?3:p.i===hover?2:peers.includes(p.i)?1:0
     for(const p of order.sort((a,b)=>priority(a)-priority(b))){
        const main=p.i===active,on=peers.includes(p.i),glow=main||p.i===hover
        const color=main?accent:on?related:neutral
        if(glow)dot(p.point,p.r+(compact?5:8),rgba(color,.18))
        dot(p.point,p.r+1.9,paper)
        dot(p.point,p.r,color)
        if(main)dot(p.point,p.r*.36,paper)
        else if(!on)dot(p.point,p.r*.47,paper)
     }
     boxes=[]
     if(!reset.hidden)boxes.push({x:w-reset.offsetWidth-pad*.6-3,y:0,w:reset.offsetWidth+6,h:47,i:-7})
     const collides=(b,q,d=2)=>b.x+b.w+d>q.x&&q.x+q.w+d>b.x&&b.y+b.h+d>q.y&&q.y+q.h+d>b.y
     const axisFont=o.captionFont
     const labelPoint=(p,priority)=>{
        const axis=p.i<0,main=p.i===active,strong=main||p.i===hover||peers.includes(p.i)
        const size=axis?clamp(D*.047,12,15):clamp(D*.049,12,16)+(main?1:0)
        const font=axis?axisFont:o.font,weight=main?650:axis?500:550
        const j=-p.i-1
        const name=axis?axes[j].name+(compact||constants.has(j)?'':' '+fmt(domains[j][1],j)):rows[p.i].label
        const str=clip(name,size,min(w*(compact?.29:.255),axis?181:166),font,weight)
        const ww=ceil(width(str,size,weight,font))+10,hh=ceil(size*1.36)+2
        const left=p.x<w*.5?-1:1,up=p.y<H*.5?-1:1
        const gap=p.r+(main?6:3)
        const dirs=[[left,0],[-left,0],[0,up],[0,-up],[left,up],[left,-up],[-left,up],[-left,-up]]
        if(axis)dirs.sort(([x,y],[a,b])=>(a-x)*p.dx+(b-y)*p.dy)
        let best=null,score=Infinity
        for(const d of [0,hh*.96,hh*1.92]){
           for(const [rank,[dx,dy]]of dirs.entries()){
              const dx0=p.x+dx*(gap+ww*.5+d),dy0=p.y+dy*(gap+hh*.5+d)
              const b={x:clamp(dx0-ww*.5,3,w-ww-3),y:clamp(dy0-hh*.5,2,H-hh-2),w:ww,h:hh,i:p.i}
              if(boxes.some(o=>collides(o,b)))continue
              let cost=d+rank*2.4+abs(dx0-ww*.5-b.x)+abs(dy0-hh*.5-b.y)
              for(const node of views){
                 const distance=hypot(node.x-clamp(node.x,b.x,b.x+ww),node.y-clamp(node.y,b.y,b.y+hh))
                 if(distance<node.r+2)cost+=220
              }
              if(cost<200)for(const peer of peers.slice(0,20)){
                 const dest=views[peer]
                 let cross=false
                 for(let step=1;step<16;step++){
                    const x=lerp(current.x,dest.x,step/16),y=lerp(current.y,dest.y,step/16)
                    if(x>b.x&&x<b.x+ww&&y>b.y&&y<b.y+hh){cross=true;break}
                 }
                 if(cross)cost+=42
              }
              if(cost<score){score=cost;best=b}
              if(score<2)break
           }
           if(score<25)break
        }
        if(!best||score>=200||!priority&&score>23)return
        const b=best
        boxes.push(b)
        const X=b.x+b.w*.5,Y=b.y+b.h*.5
        const x=clamp(p.x,b.x,b.x+ww),y=clamp(p.y,b.y,b.y+hh)
        const length=hypot(p.x-x,p.y-y)
        if(length>gap+7&&priority)line(p.x+(x-p.x)*p.r/length,p.y+(y-p.y)*p.r/length,x,y,rgba(o.ink,.57),1)
        rect(b.x,b.y,b.w,b.h,main?accent:rgba(paper,.94),main?5:3)
        const col=main?paper:axis?mix(o.ink,paper,.16):strong?accent:mix(o.ink,paper,.13)
        txt(str,X,Y+.4,size,col,weight,'center',Infinity,font,axis?-.022:-.012)
     }
     for(const i of new Set([active,hover].filter(i=>i>=0)))labelPoint(views[i],true)
     for(const p of axisPoints)labelPoint(p,true)
     const total=compact?min(side?6:4,o.labels):o.labels
     const byName=[...new Set([...peers,...views.map(p=>p.i)])].filter(i=>i!==active&&i!==hover)
     for(const i of byName.slice(0,total-1))labelPoint(views[i],peers.includes(i))
     ctx.restore()
    }
  }
}
