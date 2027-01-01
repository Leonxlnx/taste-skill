// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f4f0e5",
  "ink": "#183f3b",
  "colors": [
    "#89b2a1",
    "#d5d9c9",
    "#efe2cc"
  ],
  "levels": [
    {
      "name": "Ground",
      "rooms": [
        {
          "name": "Kitchen",
          "area": "24",
          "outline": "0,2 4,2 4,5 0,5"
        },
        {
          "name": "Dining room",
          "area": "15",
          "outline": "0,5 4,5 4,7 0,7"
        },
        {
          "name": "Living room",
          "area": "33",
          "outline": "4,3 9,3 9,7 4,7"
        },
        {
          "name": "Entrance",
          "area": "12",
          "outline": "4,0 6,0 6,3 4,3"
        },
        {
          "name": "Office",
          "area": "19",
          "outline": "6,0 9,0 9,3 6,3"
        },
        {
          "name": "Terrace",
          "area": "18",
          "outline": "9,1 11,1 11,6 9,6"
        }
      ]
    },
    {
      "name": "Mezzanine",
      "rooms": [
        {
          "name": "Studio",
          "area": "30",
          "outline": "0,2 5,2 5,5 0,5"
        },
        {
          "name": "Gallery",
          "area": "17",
          "outline": "5,2 6,2 6,0 9,0 9,4 5,4"
        },
        {
          "name": "Library",
          "area": "15",
          "outline": "6,4 9,4 9,7 6,7"
        },
        {
          "name": "Deck",
          "area": "13",
          "outline": "9,1 11,1 11,6 9,6"
        }
      ]
    },
    {
      "name": "Upper",
      "rooms": [
        {
          "name": "Bedroom",
          "area": "21",
          "outline": "4,0 9,0 9,3 4,3"
        },
        {
          "name": "Bathroom",
          "area": "12",
          "outline": "4,3 6,3 6,6 4,6"
        },
        {
          "name": "Terrace",
          "area": "17",
          "outline": "6,3 9,3 9,6 6,6"
        }
      ]
    }
  ],
  "first": 3,
  "unit": "m²",
  "pitch": 0.39,
  "gap": 0.94,
  "wall": 2.5,
  "labels": true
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"first":[1,80,1],"pitch":[0.2,0.65,0.01],"gap":[0.68,1.3,0.01],"wall":[0.65,5,0.05]}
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
  const host=element('div',root,'view-linked-floor-plan-and-exploded-level-view')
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
    const {txt,cap,width,rect,line,poly,ink,arc}=lettering(ctx,o)
    const num=(n,otherwise=0)=>Number.isFinite(Number(n))?Number(n):otherwise
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const format=(v,d=0)=>v.toLocaleString(o.locale||'en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
    const face=o.font,smallFace=o.captionFont||face
    for(const f of new Set([face,smallFace].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    function cursor(size,initial,hit,label,options={}){
      let active=clamp(round(initial),0,size-1)
      const announce=()=>{
        host.setAttribute('aria-valuenow',String(active+1))
        host.setAttribute('aria-valuetext',label(active))
        options.changed?.(active)
        request()
      }
      const jump=i=>{
        const v=clamp(round(i),0,size-1)
        if(Number.isFinite(v)&&v!==active){active=v;announce()}
      }
      host.tabIndex=0
      host.style.touchAction=options.touch||'pan-y'
      host.setAttribute('role','slider')
      host.setAttribute('aria-label',options.name||'Choose a value')
      host.setAttribute('aria-valuemin','1')
      host.setAttribute('aria-valuemax',String(size))
      const use=e=>{
        const i=hit(...point(e))
        host.style.cursor=i>=0?'pointer':''
        if(i>=0)jump(i)
      }
      on(host,'pointermove',ev=>{if(!options.click||ev.buttons===1)use(ev)})
      on(host,'pointerdown',ev=>{if(ev.button===0)use(ev)})
      on(host,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const keys={Home:0,End:size-1,ArrowRight:active+1,ArrowLeft:active-1,ArrowDown:active-1,ArrowUp:active+1}
        if(Object.hasOwn(keys,e.key)){e.preventDefault();jump(keys[e.key])}
      })
      announce()
      return Object.assign(()=>active,{jump})
    }
    const rooms=[]
    const levels=values('levels',9).map((level,i)=>({
     name:level.name,
     parts:(level.rooms?.length?level.rooms:defaults.levels[0].rooms).slice(0,24).map(s=>{
     const path=String(s.outline).trim().split(/\s+/).slice(0,90).map(p=>p.split(',').map(Number)).filter(p=>p.length===2&&p.every(Number.isFinite))
     const r={...s,index:rooms.length,level:i,path:path.length>=3?path:[[0,0],[1,0],[0,1]]}
     rooms.push(r);return r
     })
    }))
    const all=rooms.flatMap(r=>r.path)
    function bounds(p){
     const xs=p.map(a=>a[0]),ys=p.map(a=>a[1])
     const x=min(...xs),y=min(...ys)
     return {x,y,X:max(...xs),Y:max(...ys),w:max(.01,max(...xs)-x),h:max(.01,max(...ys)-y)}
    }
    const {x,y,w:W,h:H}=bounds(all)
    const fits=(p,x,y)=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit}return hit}
    let areas=[]
    const describe=i=>[levels[rooms[i].level].name,rooms[i].name,rooms[i].area+o.unit].join(' · ')
    const pick=cursor(rooms.length,o.first-1,(x,y)=>areas.find(q=>fits(q.path,x,y))?.index??-1,describe,{name:'Room directory',click:true})
    const list=element('ol',host)
    list.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap'
    for(const r of rooms)element('li',list).textContent=describe(r.index)
    host.style.cursor='pointer'
    return(w,h)=>{
     areas=[]
     rect(0,0,w,h,paper)
     const n=pick(),current=rooms[n],level=levels[current.level],small=w<610
     const f=clamp(w/70,11,20),U=small?w*.91:w*.6,V=small?h*.43:h*.719,X=small?w*.5:w*.343,Y=small?h*.287:h*.464
     const S=min(U/W,V/H),plan=([a,b])=>[X+S*(a-x-W/2),Y+S*(b-y-H/2)]
     const m=(W+H)*.5
     const ax=small?w*.69:w*.812,ay=small?h*.767:h*.462
     const sw=small?w*.46:w*.287,sh=small?h*.383:h*.714
     const sep=sh*o.gap/(levels.length+.64),D=min(sw/(W+H),sh*.46/(o.pitch*(W+H)))
     for(let i=0;i<levels.length;i++){
        const solid=current.level===i
        const ortho=([a,b])=>{
         const dx=a-x-W/2,dy=b-y-H/2
         return [ax+(dx-dy)*D,ay+(dx+dy)*D*o.pitch+((levels.length-1)/2-i)*sep]
        }
        const parts=levels[i].parts.map(r=>r.path.map(ortho))
        for(const p of parts)poly(p.map(([x,y])=>[x,y+max(2,D*.24)]),solid?o.ink:mix(o.ink,c(1),.68),o.ink,.67)
        for(const p of parts){
         poly(p,solid?o.ink:c(1),solid?mix(c(1),o.ink,.74):mix(c(1),o.ink,.57),.88)
         areas.unshift({index:levels[i].parts[0].index,path:p})
        }
     }
     const wall=clamp(w/920,.68,1.3)*o.wall
     for(const room of [...level.parts].sort((a,b)=>(a.index===n)-(b.index===n))){
       const p=room.path.map(plan),hi=room.index===n
       poly(p,hi?c(0):mix(c(2),paper,.63),o.ink,wall)
       areas.push({path:p,index:room.index})
       for(let j=0;j<p.length;j++){
         const [a,b]=p[j],[A,B]=p[(j+1)%p.length]
         if(hypot(a-A,b-B)<f*4)continue
         const along=t=>[lerp(a,A,t),lerp(b,B,t)]
         line(...along(.28),...along(.54),paper,wall*1.8,'butt')
         line(...along(.28),...along(.54),o.ink,wall*.25,'butt')
       }
       const r=bounds(p)
       if(o.labels&&r.h>f*1.1)txt(room.name,r.x+r.w*.5,r.y+r.h*.5,f*.93,o.ink,hi?655:450,'center',r.w*.86)
     }
     const bx=small?w*.054:w*.057,by=small?h*.696:h*.864,bw=small?w*.365:w*.516,bh=small?h*.154:h*.095
     rect(bx,by,bw,bh,o.ink)
     const rx=bx+bw*.06
     txt(level.name,rx,by+bh*(small?.25:.5),f*1.03,c(1),475,'left',small?bw*.84:bw*.24)
     txt(current.name,small?rx:bx+bw*.36,by+bh*(small?.51:.5),f*1.19,paper,630,'left',small?bw*.84:bw*.376)
     cap(current.area+' '+o.unit,small?rx:bx+bw*.947,by+bh*(small?.772:.5),f,paper,small?'left':'right',small?bw*.85:bw*.175)
    }
  }
}
