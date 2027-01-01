// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Explore",
      "period": "Monday",
      "description": "Ask new customers where they get stuck.",
      "outcome": "Interview notes",
      "image": "",
      "trace": "Tangle",
      "peak": 0.98
    },
    {
      "name": "Sketch",
      "period": "Tuesday",
      "description": "Draw a shorter route through the first setup.",
      "outcome": "Flow sketch",
      "image": "",
      "trace": "Coil",
      "peak": 0.92
    },
    {
      "name": "Build",
      "period": "Wed–Thu",
      "description": "Turn the sketch into a working prototype.",
      "outcome": "Prototype",
      "image": "",
      "trace": "Orbit",
      "peak": 0.83
    },
    {
      "name": "Test",
      "period": "Friday",
      "description": "Watch people try it and record what needs work.",
      "outcome": "Revision list",
      "image": "",
      "trace": "Wave",
      "peak": 0.66
    }
  ],
  "label": "Design sprint",
  "input": "Project brief",
  "inputImage": "",
  "from": "Input",
  "to": "Output",
  "previous": "Previous stage",
  "next": "Next stage",
  "empty": "No stages",
  "first": 2,
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f8f6ee",
  "ink": "#152042",
  "colors": [
    "#2144cf",
    "#7786a6",
    "#c44224",
    "#ffffff"
  ],
  "duration": 600,
  "follow": true,
  "steps": true,
  "stroke": 4.7,
  "gap": 0.014,
  "folds": 4,
  "amplitude": 1,
  "weight": 540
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"first":[1,9,1],"duration":[0,1600,10],"gap":[0,0.04,0.001],"stroke":[1.2,9,0.05],"folds":[2,7,1],"amplitude":[0.4,1.15,0.01],"weight":[300,850,10]}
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
  const host=element('div',root,'view-process-handoffs')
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
    const palette=defaults.colors.map((v,i)=>/^#[0-9a-f]{6}$/i.test(o.colors?.[i])?o.colors[i]:v)
    const c=i=>palette[i]
    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const stages=values('items',9,0).map((s,i)=>({...s,name:String(s?.name||i+1),peak:Number.isFinite(+s?.peak)?clamp(+s.peak,0,1):.8}))
    const n=stages.length
    const no=i=>String(i+1).padStart(2,'0')
    const figure=element('figure',host)
    figure.dataset.picture=''
    figure.setAttribute('aria-label',o.label)
    host.style.color=o.ink
    host.style.fontFamily=o.font
    host.style.background=o.paper
    for(const [key,value]of Object.entries({accent:c(0),active:c(2),on:c(3),muted:mix(o.paper,o.ink,.78),count:n,mono:o.captionFont,weight:o.weight}))host.style.setProperty('--'+key,value)
    if(!n){
     figure.className='empty'
     figure.textContent=o.empty
     return ()=>{}
    }
    const trail=element('ol',figure)
    const readout=element('div',figure,'readout')
    const copy=element('div',readout,'compactCopy')
    const summary=element('b',copy)
    const description=element('span',copy)
    const footer=element('div',figure,'info')
    const pair=element('div',footer,'pair')
    function fact(label){
     const box=element('div',pair,'piece')
     const image=element('img',box)
     image.alt=''
     image.hidden=true
     on(image,'error',()=>{image.hidden=true})
     on(image,'load',()=>{image.hidden=!image.naturalWidth})
     const type=element('div',box,'output')
     element('small',type).textContent=label
     const value=element('span',type)
     return (name,src)=>{
       value.textContent=name||''
       value.title=name||''
       if(src){
          if(image.getAttribute('src')!==src){
             image.hidden=true
             image.src=src
          }else image.hidden=!image.naturalWidth
       }else{
          image.hidden=true
          image.removeAttribute('src')
       }
     }
    }
    const before=fact(o.from)
    element('span',pair,'bridge').setAttribute('aria-hidden','true')
    const after=fact(o.to)
    const controls=element('div',footer,'controls')
    const announce=element('span',figure,'hidden')
    announce.setAttribute('role','status')
    let active=-1,layout=null,drag=null,elapsed=1,start=0,current=0
    for(const f of new Set([o.font,o.captionFont].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(()=>{layout=null;request()},()=>{})}catch{}
    }
    const stepButton=(name,k)=>{
     const el=element('button',controls)
     el.type='button';el.setAttribute('aria-label',name)
     element('span',el,'turn')
     on(el,'click',()=>select(clamp(active+k,0,n-1)))
     return el
    }
    const previous=stepButton(o.previous,-1)
    const number=element('span',controls,'counter')
    const next=stepButton(o.next,1)
    if(n<2)controls.hidden=true
    const input=i=>i?stages[i-1].outcome:o.input
    const announced=i=>{
     const s=stages[i]
     return [no(i),s.name,s.period,s.description,o.from+' '+(input(i)||''),o.to+' '+(s.outcome||'')].filter(Boolean).join('. ')
    }
    function summaryFor(i,withName){
     const s=stages[i]
     return [withName?s.name:'',s.period].filter(Boolean).join(' · ')
    }
    function select(i){
     if(active===i||!stages[i])return
     const old=active
     active=i
     const s=stages[i]
     if(old>=0){
        stages[old].button.tabIndex=-1
        stages[old].button.setAttribute('aria-pressed','false')
     }
     s.button.tabIndex=0
     s.button.setAttribute('aria-pressed','true')
     previous.setAttribute('aria-disabled',String(i===0))
     next.setAttribute('aria-disabled',String(i===n-1))
     if(trail.contains(doc.activeElement)&&doc.activeElement!==s.button)s.button.focus({preventScroll:true})
     before(input(i),i?stages[i-1].image:o.inputImage)
     after(s.outcome,s.image)
     number.textContent=no(i)+' / '+String(n).padStart(2,'0')
     summary.textContent=summaryFor(i,layout?.namesHidden)
     summary.title=summary.textContent
     description.textContent=s.description||''
     description.scrollTop=0
     announce.textContent=announced(i)
     if(layout&&old>=0&&o.duration>0&&!reduced){
        elapsed=0;start=current
     }else elapsed=1
     request()
    }
    for(const [i,s]of stages.entries()){
     const cell=element('li',trail)
     const button=element('button',cell,'stage')
     button.type='button'
     button.setAttribute('aria-label',announced(i))
     button.setAttribute('aria-pressed','false')
     button.tabIndex=-1
     const stamp=element('span',button,'stamp')
     stamp.textContent=s.period||''
     const caption=element('span',button,'caption')
     const title=element('strong',caption)
     title.textContent=s.name
     const text=element('span',caption,'description')
     text.textContent=s.description||''
     Object.assign(s,{button,stamp,caption,title,text})
     on(button,'click',()=>select(i))
     on(button,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const keys={Home:0,End:n-1,ArrowLeft:i-1,ArrowUp:i-1,ArrowRight:i+1,ArrowDown:i+1}
       if(Object.hasOwn(keys,e.key)){
         e.preventDefault()
         const j=clamp(keys[e.key],0,n-1)
         select(j);stages[j].button.focus({preventScroll:true})
       }
     })
    }
    select(min(o.first,n)-1)
    function dragTo(e){
     const [x]=point(e)
     select(clamp(floor(x/w*n),0,n-1))
    }
    on(trail,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary)return
     drag=e.pointerId
     trail.setPointerCapture(drag)
     dragTo(e)
    })
    on(trail,'pointermove',e=>{if(e.pointerId===drag||e.pointerType==='mouse'&&o.follow)dragTo(e)})
    for(const event of ['pointerup','pointercancel','lostpointercapture'])on(trail,event,e=>{if(drag===e.pointerId)drag=null})
    function type(values){
     for(const [key,value]of Object.entries(values))host.style.setProperty('--'+key,value+'px')
    }
    function measure(text,size,font=o.font,weight=o.weight){
     ctx.font=weight+' '+size+'px '+font
     return ctx.measureText(text).width
    }
    // All segments start and end at the same height with a horizontal tangent.
    function signature(trace,t){
     const e=sin(PI*t)**1.4
     if(trace==='Tangle'){
       const a=tau*t
       return [t+e*(.245*sin(3.21*a)+.184*sin(1.71*a-.7)),e*(.57*cos(5.27*a-.6)+.38*sin(2.42*a+.31)+.115*sin(8*a))]
     }
     if(trace==='Coil'){
       const f=tau*t*o.folds
       return [t-e*.77/o.folds*sin(f),e*cos(f)]
     }
     if(trace==='Orbit'){
       const curves=[
         [[0,0],[.31,0],[.94,1.08],[.87,-.085]],
         [[.87,-.085],[.8,-1.24],[.2,-1.24],[.13,-.085]],
         [[.13,-.085],[.06,1.08],[.69,0],[1,0]]
       ]
       const j=min(2,floor(t*3)),a=t*3-j,b=1-a
       const [D,E,F,G]=curves[j]
       return [0,1].map(k=>D[k]*b*b*b+3*E[k]*b*b*a+3*F[k]*b*a*a+G[k]*a*a*a)
     }
     if(trace==='Level')return [t,0]
     return [t,e*sin(tau*t*min(o.folds*.5,2.4))]
    }
    function route(w,top,bottom){
     const step=w/n,mid=(top+bottom)*.5
     const diameter=clamp(min(step*.19,(bottom-top)*.34),min(28,step*.68),61)
     const radius=diameter*.5
     const amp=min((bottom-top)*.482,step*.44,146)*o.amplitude
     const path=[],stops=[]
     let length=0
     function add(x,y){
        const prev=path.at(-1)
        if(prev)length+=hypot(x-prev.x,y-prev.y)
        path.push({x,y,length})
     }
     add(0,mid)
     for(const [i,s]of stages.entries()){
        const origin=step*i
        if(step<59){
           const x=origin+step*.5
           add(x,mid)
           stops.push({x,y:mid,length})
           if(i<n-1)add(origin+step,mid)
           continue
        }
        const end=origin+step-max(step*.13,radius+4)
        const begin=origin+step*.042
        const extent=max(1,end-radius-step*.041-begin)
        const count=max(96,round(min(320,step)))
        const height=min(amp*s.peak,(bottom-top)*.482)
        for(let j=0;j<=count;j++){
           const [x,y]=signature(s.trace,j/count)
           add(begin+extent*x,mid+height*y)
        }
        add(end,mid)
        stops.push({x:end,y:mid,length})
        if(i<n-1)add(origin+step,mid)
     }
     return {path,stops,length,radius,mid}
    }
    function arrange(w,h,forced=false){
     const step=w/n
     const pad=clamp(step*.093,10,36)
     const small=forced||w<665||step<154||h<324
     const titleHeight=clamp(min(step*.163,h*.094),22,64)
     const room=small?step-6:step-2*pad
     const longest=max(...stages.map(s=>measure(s.name,40)))
     const title=min(small?clamp(step*.187,15,27):titleHeight,room*40/max(1,longest))
     const namesHidden=small&&title<13.7
     const body=small?clamp(min(w*.04,h*.056),14,18):clamp(min(step*.072,h*.044),15,23)
     const tagSize=clamp(min(step*.066,h*.038),13,18)
     const dates=small&&!namesHidden&&h>=300&&stages.every(s=>s.period&&measure(s.period,tagSize,o.captionFont,500)<=step-6)
     figure.className=(small?'small ':'')+(namesHidden?'hiddenNames ':'')+(dates?'compactDates':'')
     const inset=small?clamp(w*.041,13,22):pad
     type({pad:inset,title:max(small?14:20,title),body,small:tagSize})
     const foot=clamp(h*(small?.22:.208),small?66:76,146)
     footer.style.height=foot+'px'
     if(controls.parentElement!==(small?readout:footer))(small?readout:footer).appendChild(controls)
     for(const s of stages){
        s.caption.style.left=s.caption.style.right=small?'2px':pad+'px'
        s.caption.style.top='0px'
     }
     summary.textContent=summaryFor(active,namesHidden)
     summary.title=summary.textContent
     if(small){
        readout.style.height=h+'px'
        const content=description.textContent
        let need=0
        for(const [i,s]of stages.entries()){
           description.textContent=s.description||''
           summary.textContent=summaryFor(i,namesHidden)
           need=max(need,copy.offsetHeight)
        }
        summary.textContent=summaryFor(active,namesHidden)
        description.textContent=content
        const info=clamp(14+need,54,max(68,h*.365))
        readout.style.height=info+'px'
     }
     const H=trail.clientHeight
     const captionHeight=namesHidden?0:max(...stages.map(s=>s.caption.offsetHeight))
     const cy=H-captionHeight-(small?7:clamp(h*.064,16,44))
     for(const s of stages)s.caption.style.top=cy+'px'
     const stampEnd=max(...stages.map(s=>s.stamp.offsetTop+s.stamp.offsetHeight))
     if(!small&&(cy-stampEnd<max(94,h*.27)||title<19||stages.some(s=>s.stamp.scrollWidth>s.stamp.clientWidth+1)))return arrange(w,h,true)
     const top=small&&!dates?10:stampEnd+clamp(h*.04,8,36)
     const bottom=max(top+20,cy-(small?10:clamp(h*.057,14,44)))
     const routeData=route(w,top,bottom)
     elapsed=1
     return {w,h,step,H,top,bottom,small,namesHidden,...routeData}
    }
    function draw(box,dt){
     const {w,h,H,step,radius,stops,path,top,bottom,small}=box
     const stroke=clamp(o.stroke*clamp(step/278,.48,1.15),1.25,max(2,radius*.32))
     const end=stops[active]
     const gap=o.gap*w
     ctx.fillStyle=rgba(o.ink,.21)
     for(let i=1;i<n;i++)ctx.fillRect(round(step*i),gap,1,max(0,H-gap*2))
     if(elapsed<1&&!reduced&&o.duration){
       elapsed=min(1,elapsed+dt*1000/o.duration)
       current=lerp(start,end.length,smooth(0,1,elapsed))
       if(elapsed<1)animate()
     }else{elapsed=1;current=end.length}
     const strokeRun=(color,limit)=>{
        ctx.lineWidth=stroke
        ctx.strokeStyle=color
        ctx.lineCap=ctx.lineJoin='round'
        ctx.beginPath();ctx.moveTo(path[0].x,path[0].y)
        let bead=path.at(-1)
        for(let j=1;j<path.length;j++){
           const p=path[j],a=path[j-1]
           if(p.length>limit){
              const k=clamp((limit-a.length)/max(.001,p.length-a.length))
              bead={x:lerp(a.x,p.x,k),y:lerp(a.y,p.y,k)}
              ctx.lineTo(bead.x,bead.y)
              break
           }
           ctx.lineTo(p.x,p.y)
        }
        ctx.stroke()
        return bead
     }
     strokeRun(c(1),box.length)
     const bead=strokeRun(c(0),current)
     for(const [i,p]of stops.entries()){
        const selected=i===active&&elapsed>=1
        const R=radius*(selected?1:.86)
        const tone=selected?c(2):p.length<=current?c(0):c(1)
        circle(ctx,p.x,p.y,R,tone)
        if(!selected)circle(ctx,p.x,p.y,max(1,R-max(1.65,stroke*.6)),o.paper)
        if(o.steps){
           ctx.fillStyle=selected?c(3):p.length<=current?c(0):o.ink
           ctx.font='550 '+clamp(radius*.76,12,24)+'px '+o.captionFont
           ctx.textAlign='center';ctx.textBaseline='middle'
           ctx.fillText(String(i+1),p.x,p.y+.5)
        }
     }
     if(elapsed<1){
        const d=max(4,radius*.42)
        circle(ctx,bead.x,bead.y,d+2,o.paper)
        circle(ctx,bead.x,bead.y,d,c(2))
     }
    }
    return (w,h,t,dt,ratio)=>{
     if(!layout||layout.w!==w||layout.h!==h)layout=arrange(w,h)
     draw(layout,dt)
    }
  }
}
