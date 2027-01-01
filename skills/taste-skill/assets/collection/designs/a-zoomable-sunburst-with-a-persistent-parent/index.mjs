// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#fffefb",
  "ink": "#282422",
  "colors": [
    "#75aeab",
    "#f4be55",
    "#ee9274",
    "#c396c5",
    "#a0a9d8",
    "#92c47a"
  ],
  "rows": [
    {
      "name": "Living",
      "parent": 0,
      "count": 0
    },
    {
      "name": "Furniture",
      "parent": 1,
      "count": 0
    },
    {
      "name": "Tables",
      "parent": 2,
      "count": 15
    },
    {
      "name": "Chairs",
      "parent": 2,
      "count": 32
    },
    {
      "name": "Sofas",
      "parent": 2,
      "count": 12
    },
    {
      "name": "Lighting",
      "parent": 1,
      "count": 0
    },
    {
      "name": "Lamps",
      "parent": 6,
      "count": 24
    },
    {
      "name": "Shades",
      "parent": 6,
      "count": 9
    },
    {
      "name": "Rugs",
      "parent": 1,
      "count": 0
    },
    {
      "name": "Wool",
      "parent": 9,
      "count": 12
    },
    {
      "name": "Cotton",
      "parent": 9,
      "count": 13
    },
    {
      "name": "Linen",
      "parent": 9,
      "count": 5
    },
    {
      "name": "Kitchen",
      "parent": 0,
      "count": 0
    },
    {
      "name": "Glass",
      "parent": 13,
      "count": 0
    },
    {
      "name": "Cups",
      "parent": 14,
      "count": 28
    },
    {
      "name": "Jugs",
      "parent": 14,
      "count": 10
    },
    {
      "name": "Tools",
      "parent": 13,
      "count": 0
    },
    {
      "name": "Knives",
      "parent": 17,
      "count": 16
    },
    {
      "name": "Boards",
      "parent": 17,
      "count": 20
    },
    {
      "name": "Tins",
      "parent": 17,
      "count": 5
    },
    {
      "name": "Pottery",
      "parent": 13,
      "count": 0
    },
    {
      "name": "Cups",
      "parent": 21,
      "count": 12
    },
    {
      "name": "Bowls",
      "parent": 21,
      "count": 10
    },
    {
      "name": "Office",
      "parent": 0,
      "count": 0
    },
    {
      "name": "Office",
      "parent": 24,
      "count": 0
    },
    {
      "name": "Tables",
      "parent": 25,
      "count": 22
    },
    {
      "name": "Drawers",
      "parent": 25,
      "count": 8
    },
    {
      "name": "Paper",
      "parent": 24,
      "count": 0
    },
    {
      "name": "Sketch",
      "parent": 28,
      "count": 13
    },
    {
      "name": "Writing",
      "parent": 28,
      "count": 19
    },
    {
      "name": "Storage",
      "parent": 24,
      "count": 0
    },
    {
      "name": "Trays",
      "parent": 31,
      "count": 28
    },
    {
      "name": "Shelves",
      "parent": 31,
      "count": 21
    },
    {
      "name": "Outdoor",
      "parent": 0,
      "count": 0
    },
    {
      "name": "Planters",
      "parent": 34,
      "count": 0
    },
    {
      "name": "Clay",
      "parent": 35,
      "count": 18
    },
    {
      "name": "Stone",
      "parent": 35,
      "count": 9
    },
    {
      "name": "Textiles",
      "parent": 34,
      "count": 0
    },
    {
      "name": "Linen",
      "parent": 38,
      "count": 7
    },
    {
      "name": "Canvas",
      "parent": 38,
      "count": 11
    },
    {
      "name": "Decor",
      "parent": 0,
      "count": 0
    },
    {
      "name": "Wall art",
      "parent": 41,
      "count": 0
    },
    {
      "name": "Paint",
      "parent": 42,
      "count": 23
    },
    {
      "name": "Print",
      "parent": 42,
      "count": 20
    },
    {
      "name": "Objects",
      "parent": 41,
      "count": 0
    },
    {
      "name": "Wood",
      "parent": 45,
      "count": 12
    },
    {
      "name": "Stone",
      "parent": 45,
      "count": 17
    }
  ],
  "rootName": "Collection",
  "unit": "items",
  "gap": 2.1,
  "hole": 0.253,
  "levels": 3,
  "angle": -90,
  "duration": 0.639,
  "lighten": 0.213,
  "showCount": true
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
  const limits={"angle":[-180,180,1],"gap":[0,7,0.1],"hole":[0.114,0.488,0.001],"levels":[1,6,1],"duration":[0.15,1.9,0.005],"lighten":[0,0.54,0.001]}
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
  const host=element('div',root,'view-a-zoomable-sunburst-with-a-persistent-parent')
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
    const rootNode={name:o.rootName,k:0,depth:0,children:[],parent:null,sum:0,a:0,b:1}
    const nodes=[rootNode]
    for(let raw of values('rows',480)){
     const parent=nodes[round(num(raw.parent))]||rootNode
     const v={name:raw.name,depth:parent.depth+1,k:nodes.length,parent,children:[],sum:max(0,num(raw.count)),branch:parent===rootNode?parent.children.length:parent.branch,a:0,b:1}
     parent.children.push(v);nodes.push(v)
    }
    for(let v of nodes.slice().reverse())if(v.children.length)v.sum=v.children.reduce((s,u)=>s+u.sum,0)
    for(let v of nodes){
     let a=v.a
     for(const q of v.children){
       q.a=a
       a+=(v.b-v.a)*(v.sum>0?q.sum/v.sum:1/v.children.length)
       q.b=a
     }
    }
    let target=rootNode,selected=rootNode,progress=1
    const view=v=>({a:v.a,b:v.b,depth:v.depth,levels:min(o.levels,max(1,...nodes.filter(q=>q.a>=v.a&&q.b<=v.b).map(q=>q.depth-v.depth)))})
    let from=view(target),now=from,to=from,hits=[],radius=1
    host.setAttribute('role','group');host.tabIndex=0;host.style.touchAction='pan-y'
    const label=()=>{
     const chain=[]
     for(let v=selected;v;v=v.parent)chain.push(v.name)
     host.setAttribute('aria-label',chain.reverse().join(', ')+', '+selected.sum+' '+o.unit+'. Use arrows to explore, Enter to open and Backspace to return.')
     request()
    }
    function go(next){
     if(!next||next.b===next.a)return
     selected=next
     if(next.children.length&&target!==next){
        target=next
        from=now;to=view(target);progress=0
     }
     label()
    }
    const at=(x,y)=>{
     const r=hypot(x-w/2,y-h/2)/radius
     if(r<o.hole)return target
     const a=mod(atan2(y-h/2,x-w/2)-o.angle*rad,tau)
     return hits.find(v=>a>=v.a&&a<v.b&&r>=v.low&&r<v.high)?.node
    }
    on(host,'pointermove',ev=>{
     const next=at(...point(ev))
     host.style.cursor=next?'pointer':''
     if(progress>=1&&next&&next!==selected){selected=next;label()}
    })
    on(host,'pointerleave',()=>{selected=target;label()})
    on(host,'click',ev=>{
     const picked=at(...point(ev))
     if(picked)go(picked===target?target.parent||rootNode:picked)
    })
    on(host,'keydown',ev=>{
     const key=ev.key
     if(ev.altKey||ev.ctrlKey||ev.metaKey)return
     if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(key)){
        const list=selected===target?target.children:selected.parent.children
        if(!list.length)return
        const d=['ArrowRight','ArrowDown'].includes(key)?1:-1
        selected=list[mod(selected===target?d>0?0:-1:list.indexOf(selected)+d,list.length)]
        label()
     }else if(key==='Enter'||key===' '){go(selected===target?target.children[0]:selected)}
     else if(key==='Backspace'||key==='Escape')go(target.parent||rootNode)
     else if(key==='Home')go(rootNode)
     else return
     ev.preventDefault()
    })
    label()
    return (w,h,t,dt)=>{
     progress=reduced?1:min(1,progress+dt/o.duration)
     const u=smooth(0,1,progress)
     now=Object.fromEntries(['a','b','depth','levels'].map(k=>[k,lerp(from[k],to[k],u)]))
     if(progress<1)animate()
     const R=radius=min(w,h)*.451,step=(1-o.hole)/now.levels,theta=o.angle*rad
     const focus=selected===target?target:selected
     hits=[]
     rect(0,0,w,h,paper)
     const labels=[]
     for(let q of nodes.slice(1)){
       const a=tau*clamp((q.a-now.a)/(now.b-now.a)),b=tau*clamp((q.b-now.a)/(now.b-now.a))
       const low=clamp(o.hole+(q.depth-now.depth-1)*step,o.hole,1),high=clamp(o.hole+(q.depth-now.depth)*step,o.hole,1)
       if(b<=a||high-low<1e-5)continue
       const middle=R*(high+low)*.5,depth=R*(high-low)
       const f=min(.79,o.lighten*max(0,q.depth-1))
       let color=mix(c(q.branch),paper,f)
       if(focus!==target&&focus===q)color=mix(color,o.ink,.215)
       const gap=min(o.gap/middle,(b-a)*.64)
       arc(w*.5,h*.5,middle,a+theta+gap*.5,b+theta-gap*.5,color,max(.3,depth-o.gap))
       hits.push({node:q,low,high,a,b})
       const size=min(R*.056,depth*.375),space=middle*(b-a-gap)
       if(progress>.849&&size>=8&&space>size*1.6){
         const label=width(q.name,size,543)
         if(label<=space*.811)labels.push({text:q.name,size,angle:theta+(a+b)*.5,middle})
         else if(depth>label*1.129)labels.push({text:q.name,size,angle:theta+(a+b)*.5,middle,normal:true})
       }
     }
     for(let l of labels){
        const a=l.angle,b=a+(l.normal?0:PI*.5)
        ctx.save();ctx.translate(w*.5+cos(a)*l.middle,h*.5+sin(a)*l.middle)
        ctx.rotate(b+(cos(b)<0?PI:0))
        txt(l.text,0,0,l.size,o.ink,543)
        ctx.restore()
     }
     const size=R*o.hole*.31
     const parts=String(focus.name).split(/\s+/),span=R*o.hole*1.64
     const split=parts.length>1&&width(focus.name,9.5,589)>span
     if(split){
       const cut=ceil(parts.length/2),top=h*.5-size*(o.showCount?1.13:.544)
       txt(parts.slice(0,cut).join(' '),w*.5,top,size,o.ink,589,'center',span)
       txt(parts.slice(cut).join(' '),w*.5,top+size*1.12,size,o.ink,589,'center',span)
     }else txt(focus.name,w*.5,h*.5-(o.showCount?size*.41:0),size,o.ink,589,'center',span)
     if(o.showCount)cap(format(focus.sum)+' '+o.unit,w*.5,h*.5+size*(split?1.244:.835),min(size*.835,max(9,size*.58)),o.ink,'center',R*o.hole*1.57)
    }
  }
}
