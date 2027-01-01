// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#09171c",
  "ink": "#edf4ef",
  "colors": [
    "#67ebc4",
    "#ff9973"
  ],
  "leftLabel": "Left input",
  "rightLabel": "Right input",
  "unit": "mV",
  "timeUnit": "s",
  "samples": [
    {
      "time": 0,
      "left": 19,
      "right": 58
    },
    {
      "time": 0.25,
      "left": 27,
      "right": 64
    },
    {
      "time": 0.5,
      "left": 43,
      "right": 82
    },
    {
      "time": 0.75,
      "left": 34,
      "right": 68
    },
    {
      "time": 1,
      "left": 26,
      "right": 49
    },
    {
      "time": 1.25,
      "left": 35,
      "right": 43
    },
    {
      "time": 1.5,
      "left": 45,
      "right": 62
    },
    {
      "time": 1.75,
      "left": 68,
      "right": 80
    },
    {
      "time": 2,
      "left": 77,
      "right": 58
    },
    {
      "time": 2.25,
      "left": 69,
      "right": 43
    },
    {
      "time": 2.5,
      "left": 86,
      "right": 27
    },
    {
      "time": 2.75,
      "left": 51,
      "right": 41
    },
    {
      "time": 3,
      "left": 35,
      "right": 74
    },
    {
      "time": 3.25,
      "left": 64,
      "right": 91
    },
    {
      "time": 3.5,
      "left": 72,
      "right": 78
    },
    {
      "time": 3.75,
      "left": 90,
      "right": 56
    },
    {
      "time": 4,
      "left": 81,
      "right": 46
    },
    {
      "time": 4.25,
      "left": 60,
      "right": 33
    },
    {
      "time": 4.5,
      "left": 50,
      "right": 41
    },
    {
      "time": 4.75,
      "left": 39,
      "right": 57
    },
    {
      "time": 5,
      "left": 68,
      "right": 72
    },
    {
      "time": 5.25,
      "left": 73,
      "right": 89
    },
    {
      "time": 5.5,
      "left": 55,
      "right": 68
    },
    {
      "time": 5.75,
      "left": 34,
      "right": 45
    },
    {
      "time": 6,
      "left": 57,
      "right": 53
    },
    {
      "time": 6.25,
      "left": 42,
      "right": 38
    },
    {
      "time": 6.5,
      "left": 38,
      "right": 22
    },
    {
      "time": 6.75,
      "left": 27,
      "right": 36
    },
    {
      "time": 7,
      "left": 44,
      "right": 56
    },
    {
      "time": 7.25,
      "left": 29,
      "right": 68
    },
    {
      "time": 7.5,
      "left": 16,
      "right": 47
    },
    {
      "time": 7.75,
      "left": 23,
      "right": 28
    },
    {
      "time": 8,
      "left": 11,
      "right": 12
    }
  ],
  "first": 16,
  "ceiling": 100,
  "history": 6,
  "reach": 0.93,
  "height": 0.91,
  "stroke": 2.55,
  "outerStroke": 1.04,
  "opacity": 0.115,
  "guide": true,
  "guideInk": "#83a3a1",
  "spacing": 5.8,
  "stop": 8.6,
  "duration": 8,
  "label": "Signal timeline",
  "playLabel": "Play measurements",
  "pauseLabel": "Pause measurements",
  "differenceLabel": "Difference",
  "missing": "No reading",
  "precision": 0,
  "empty": "No measurements"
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
  const limits={"first":[1,240,1],"ceiling":[0,100000,0.01],"history":[0,12,1],"reach":[0.5,0.985,0.005],"height":[0.35,1,0.005],"stroke":[0.75,5,0.05],"outerStroke":[0.35,2.4,0.01],"opacity":[0,0.6,0.005],"spacing":[2.5,16,0.1],"stop":[3,17,0.1],"duration":[1,90,0.1],"precision":[0,4,1]}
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
  const host=element('div',root,'view-signal-comparison')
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
    const read=v=>v!=null&&String(v).trim()&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null
    const times=new Map()
    for(const [i,p]of values('samples',240,0).entries()){
     const time=Number.isFinite(Number(p?.time))?Number(p.time):i
     times.set(time,[read(p?.left),read(p?.right)])
    }
    const records=[...times.entries()].sort((a,b)=>a[0]-b[0]).map(([time,pair])=>({time,pair}))
    if(!records.length){
     description(o.empty)
     return (w,h)=>{rect(0,0,w,h,paper);txt(o.empty,w/2,h/2,17,o.ink,500,'center',w-20)}
    }
    const n=records.length,t0=records[0].time,t1=records.at(-1).time
    const maxReading=max(o.ceiling,...records.flatMap(p=>p.pair.map(v=>v??0)))||1
    const labels=[o.leftLabel,o.rightLabel]
    const fmt=(v,places)=>v.toLocaleString('en-US',{maximumFractionDigits:places})
    const stamp=i=>fmt(records[i].time,6)+' '+o.timeUnit
    const amount=v=>v==null?'—':(v>0&&v<.5/10**o.precision?'<'+fmt(1/10**o.precision,o.precision):fmt(v,o.precision))+(o.unit?' '+o.unit:'')
    const diff=i=>{
     const [a,b]=records[i].pair
     return a==null||b==null?null:abs(a-b)
    }
    const note=i=>[stamp(i),...records[i].pair.map((v,j)=>labels[j]+' '+(v==null?o.missing:amount(v))),o.differenceLabel+' '+amount(diff(i))].join(', ')
    host.style.fontFamily=o.font
    host.style.color=o.ink
    for(const f of new Set([o.font,o.captionFont].filter(Boolean))){
     try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    const readings=labels.map((label,j)=>{
     const row=element('div',host,'reading')
     row.style.textAlign=j?'right':'left'
     element('span',row).textContent=label
     const value=element('b',row)
     value.style.color=c(j)
     return {row,value}
    })
    const time=element('div',host,'stamp'),delta=element('div',host,'delta')
    time.style.fontFamily=delta.style.fontFamily=o.captionFont
    const clock=element('span',time),difference=element('span',delta)
    const play=element('button',host,'play')
    play.type='button'
    play.disabled=n<=1
    const slider=element('div',host,'timeline')
    slider.tabIndex=0
    slider.setAttribute('role','slider')
    slider.setAttribute('aria-label',o.label)
    slider.setAttribute('aria-valuemin','1')
    slider.setAttribute('aria-valuemax',String(n))
    const history=element('ol',host,'spoken')
    history.setAttribute('aria-label',o.label)
    for(let i=0;i<n;i++)element('li',history).textContent=note(i)
    let active=-1,playing=false,progress=0,drag=null,track=null
    const fraction=i=>n===1?.5:(records[i].time-t0)/(t1-t0)
    function select(i){
     const next=clamp(round(i),0,n-1)
     if(next===active||!Number.isFinite(next))return
     active=next
     const p=records[active]
     for(const [j,obj]of readings.entries()){
        obj.value.textContent=amount(p.pair[j])
        obj.row.title=labels[j]+' '+(p.pair[j]==null?o.missing:amount(p.pair[j]))
     }
     clock.textContent=stamp(active)
     difference.textContent='Δ '+amount(diff(active))
     delta.title=o.differenceLabel+' '+amount(diff(active))
     slider.setAttribute('aria-valuenow',String(active+1))
     slider.setAttribute('aria-valuetext',note(active))
     request()
    }
    function run(enabled){
     playing=enabled&&n>1
     if(playing&&active===n-1)select(0)
     progress=fraction(active)
     const name=playing?o.pauseLabel:o.playLabel
     play.title=name
     play.setAttribute('aria-pressed',String(playing))
     play.setAttribute('aria-label',name)
     request()
    }
    select(o.first-1)
    run(false)
    on(play,'click',()=>run(!playing))
    on(query,'change',()=>run(false))
    on(slider,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     const keys={Home:0,End:n-1,ArrowRight:active+1,ArrowUp:active+1,ArrowLeft:active-1,ArrowDown:active-1,PageUp:active+5,PageDown:active-5}
     if(Object.hasOwn(keys,e.key)){e.preventDefault();run(false);select(keys[e.key])}
     else if(e.key===' '&&!e.repeat){e.preventDefault();run(!playing)}
    })
    function scrub(e){
     if(!track)return
     const [x]=point(e),u=clamp((x-track.left)/track.span)
     let best=Infinity,index=0
     for(let i=0;i<n;i++){
       const distance=abs(fraction(i)-u)
       if(distance<best){best=distance;index=i}
     }
     select(index)
    }
    on(slider,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary)return
     run(false)
     drag=e.pointerId
     slider.setPointerCapture(drag)
     scrub(e)
    })
    on(slider,'pointermove',e=>{if(e.pointerId===drag||e.pointerType==='mouse'&&!playing)scrub(e)})
    for(const event of ['pointerup','pointercancel','lostpointercapture'])on(slider,event,e=>{if(e.pointerId===drag)drag=null})
    function place(node,x,y,W,H){
     Object.assign(node.style,{left:x+'px',top:y+'px',width:W+'px',height:H+'px'})
    }
    function endpoint(j,x,y,r,tone){
     if(!j)circle(ctx,x,y,r,tone)
     else {
        const d=r*1.14
        poly([[x,y-d],[x+d,y],[x,y+d],[x-d,y]],tone)
     }
    }
    function drawLoop(j,cx,cy,reach,amplitude){
     const direction=j?1:-1
     const outline=c(j)
     const path=(rx,ry)=>{
        ctx.beginPath()
        ctx.moveTo(cx,cy)
        const steps=clamp(ceil(rx*1.35),70,450)
        for(let i=1;i<steps;i++){
           const q=PI*i/steps
           ctx.lineTo(cx+direction*rx*sin(q),cy-ry*sin(2*q))
        }
        ctx.lineTo(cx,cy)
        ctx.closePath()
     }
     ctx.save()
     ctx.lineJoin=ctx.lineCap='round'
     const previous=min(o.history,active)
     const lineWeight=clamp(min(reach/240,amplitude/93),.66,1.3)
     for(let age=previous;age>0;age--){
        const value=records[active-age].pair[j]
        if(value==null)continue
        const d=age/(o.history+1)
        path(reach*(1-d*.4),amplitude*value/maxReading)
        ctx.strokeStyle=rgba(outline,.13+.52*(1-d))
        ctx.lineWidth=max(.78,lineWeight*o.outerStroke)
        ctx.stroke()
     }
     const value=records[active].pair[j]
     const x=cx+direction*reach
     if(value!=null){
        const y=amplitude*value/maxReading
        path(reach,y)
        ctx.fillStyle=rgba(outline,o.opacity)
        ctx.fill()
        ctx.strokeStyle=outline
        ctx.lineWidth=max(1.3,o.stroke*lineWeight)
        ctx.shadowColor=rgba(outline,.32)
        ctx.shadowBlur=6*lineWeight
        ctx.stroke()
        ctx.shadowBlur=0
        const r=clamp(o.stop*lineWeight*.55,3,7.5)
        endpoint(j,x,cy,r+2,paper)
        endpoint(j,x,cy,r,outline)
     }else{
        endpoint(j,x,cy,4.2,outline)
        endpoint(j,x,cy,2.7,paper)
     }
     ctx.restore()
    }
    function drawTrace(x,y,W,H,small){
     place(slider,x-6,y-2,W+12,H+3)
     const allTime=stamp(n-1)
     const px=W>540?13:12
     const pad=clamp(max(width(allTime,px,500,o.captionFont),width(stamp(0),px,500,o.captionFont))*.52,12,W*.18)
     const maxText=fmt(maxReading,maxReading<1?4:o.precision)
     const gutter=W>=480&&o.guide?max(pad,min(width(maxText,px,500,o.captionFont)+14,W*.17)):pad
     const left=x+gutter,span=W-gutter-pad
     track={left,span}
     const top=y+5,bottom=y+H-20,axis=bottom-top
     const X=i=>left+span*fraction(i),Y=v=>bottom-axis*v/maxReading
     if(o.guide){
        if(W>=480){
           for(const [text,at]of [[maxText,top],['0',bottom]])cap(text,left-11,at,px,mix(paper,o.ink,.72),'right',gutter-10)
        }
        line(left,bottom,left+span,bottom,rgba(o.guideInk,.43),1)
        ctx.setLineDash([1,o.spacing])
        line(left,top,left+span,top,rgba(o.guideInk,.35),1)
        ctx.setLineDash([])
     }
     const labels=n===1?[0]:W>660&&n>=10?[0,round((n-1)*.25),round((n-1)*.5),round((n-1)*.75),n-1]:[0,n-1]
     let last=-Infinity
     for(const i of labels){
        const half=width(stamp(i),px,500,o.captionFont)*.5
        if(i>0&&i!==n-1&&(X(i)-half<last+20||X(i)+half>left+span-pad-12))continue
        cap(stamp(i),X(i),bottom+13,px,mix(paper,o.ink,.72),'center',pad*2+2)
        last=X(i)+half
     }
     for(let j=0;j<2;j++){
        ctx.beginPath()
        let down=false
        for(let i=0;i<n;i++){
           const value=records[i].pair[j]
           if(value==null){down=false;continue}
           const x=X(i),y=Y(value)
           if(!down)ctx.moveTo(x,y)
           else ctx.lineTo(x,y)
           down=true
           if((records[i-1]?.pair[j]??null)==null&&(records[i+1]?.pair[j]??null)==null){
              ctx.moveTo(x-1,y);ctx.lineTo(x+1,y)
           }
        }
        ctx.lineWidth=small?1.5:1.85
        ctx.lineJoin=ctx.lineCap='round'
        ctx.strokeStyle=rgba(c(j),.92)
        if(j===1)ctx.setLineDash(W>=400?[6,3]:[3,2])
        ctx.stroke()
        ctx.setLineDash([])
     }
     const needle=X(active)
     line(needle,top-3,needle,bottom+1,o.ink,1.35)
     for(const j of [0,1]){
        const value=records[active].pair[j]
        if(value==null)continue
        endpoint(j,needle,Y(value),small?4.25:5.2,paper)
        endpoint(j,needle,Y(value),small?2.75:3.55,c(j))
     }
    }
    return (w,h,t,dt)=>{
     if(playing){
        progress=min(1,progress+dt/o.duration)
        let next=active
        while(next+1<n&&fraction(next+1)<=progress+1e-8)next++
        select(next)
        if(active===n-1)run(false)
        else animate()
     }
     rect(0,0,w,h,paper)
     const compact=w<680||w/h<1.6
     const pad=clamp(min(w*.04,h*.073),12,48)
     const timelineH=clamp(h*.215,54,102)
     const baseline=h-timelineH-clamp(h*.048,8,26)
     const top=clamp(h*.026,4,19)
     const header=compact?clamp(h*.195,44,69):0
     const graphTop=top+header,graphBottom=baseline-clamp(h*.043,7,24)
     const cx=w*.5,cy=(graphTop+graphBottom)*.5
     const labelWidth=compact?(w-2*pad)*.352:min(w*.177,193)
     const span=(w*.5-pad-(compact?0:labelWidth))*o.reach
     const amplitude=max(1,(graphBottom-graphTop)*.5*o.height)
     const labelH=compact?header:100
     for(const [j,obj]of readings.entries())place(obj.row,j?w-pad-labelWidth:pad,compact?top:cy-labelH*.5,labelWidth,labelH)
     const centerWidth=compact?w-2*(pad+labelWidth):min(245,w*.28)
     const centerX=cx-centerWidth*.5
     place(time,centerX,compact?top:graphTop,centerWidth,compact?header*.5:32)
     place(delta,centerX,compact?top+header*.5:graphBottom-32,centerWidth,compact?header*.5:32)
     if(o.guide){
        ctx.save()
        ctx.setLineDash([1,o.spacing])
        const offset=compact?span+4:span+min(34,max(8,w*.5-pad-span-labelWidth*.75))
        line(cx-offset,cy,cx+offset,cy,rgba(o.guideInk,.77),1.25)
        line(cx,cy-amplitude*.6,cx,cy+amplitude*.6,rgba(o.guideInk,.56),1)
        ctx.restore()
     }
     for(let j=0;j<2;j++)drawLoop(j,cx,cy,span,amplitude)
     circle(ctx,cx,cy,3.8,paper)
     circle(ctx,cx,cy,2.1,o.ink)
     const button=clamp(timelineH*.61,44,55)
     place(play,pad,baseline+(timelineH-button)*.5,button,button)
     const trackX=pad+button+clamp(w*.029,9,38)
     drawTrace(trackX,baseline,w-pad-trackX,timelineH,w<610)
    }
  }
}
