// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f4f3ed",
  "ink": "#28251f",
  "colors": [
    "#d95221",
    "#28251f",
    "#526658",
    "#656061"
  ],
  "unit": "steps",
  "steps": 64,
  "division": 8,
  "playhead": 23,
  "runtime": 12,
  "autoplay": false,
  "weight": 1.55,
  "tracks": [
    {
      "name": "Clips",
      "mode": "cells",
      "period": 16,
      "offset": 0,
      "size": 15,
      "values": "1 1 1 1 .5 .5 .2 .3 0 0 0 1 .5 .4 .3 .2"
    },
    {
      "name": "Field",
      "mode": "wave",
      "period": 16,
      "offset": 4,
      "size": 14,
      "values": "-0.53,-0.44,0.87,0.82,0.37,0.34,0.33,0.82,-0.53,-0.66,-0.17,0.83,-0.25,-0.44,-0.44,-0.34,0.81,0.07,-0.75,-0.76,-0.12,-0.23,0.64,0.49,0.25,-0.66,-0.25,0.06,-0.46,-0.28,0.05,0.55,-0.43,-0.41,-0.51,0.05,0.11,0.35,0.26,0.37,-0.33,0.37,-0.19,0.02,0.07,0.04,0.12,-0.26,-0.35,0.08,-0.24,0.12,0.07,-0.09,0.27,0.05,0.09,-0.16,-0.11,-0.06,-0.19,-0.18,-0.05,0.02,0.06,0.01,-0.02,0.09,0.07,0.01,-0.01,-0.01"
    },
    {
      "name": "Level",
      "mode": "line",
      "period": 32,
      "offset": 4,
      "size": 26,
      "values": "0 .04 .3 .6 .9 1 .81 .66 .58 .7 .28 .18 .27 .065 .1 0"
    },
    {
      "name": "Cut",
      "mode": "wave",
      "period": 12,
      "offset": 7,
      "size": 9,
      "values": "0,0.41,0.49,0.67,0.16,0.04,-0.09,-0.56,-0.55,-0.6,-0.07,0.11,0.8,0.47,0.81,0.36,-0.09,-0.49,-0.38,-0.83,-0.12,-0.05,0.34,0.5,0.49,0.46,0.05,-0.07,-0.48,-0.19,-0.46,-0.15,0.12,0.38,0.38,0.41,0.1,-0.01,-0.09,-0.44,-0.25,-0.36,-0.04,0.11,0.53,0.13,0.25,0.16,-0.04,-0.13,-0.26,-0.15,-0.2,0.03,0.21,0.16,0.44,0.07,0,-0.21,-0.33,-0.27,-0.07,-0.06,0.09,0.22,0.18,0.24,0.08,-0.05,-0.18,-0.24,-0.18,-0.1,0.01,0.13,0.23,0.13,0.04,0.01,-0.06,-0.14,-0.05,-0.03,-0.01,0.02,0.06,0.04,0.03,0.02,-0.01,-0.02,-0.02,-0.01"
    },
    {
      "name": "Markers",
      "mode": "hits",
      "period": 24,
      "offset": 3,
      "size": 22,
      "values": "1 0 0 0 1 0 0 1 0 0 1 0 0 1 0 0"
    }
  ],
  "layout": "Tracks",
  "notes": "0:48+60 0.5:67 1.5:65 2:47+62 2.5:72 3:71 4:45+65 5:69 5.5:71 6:43+67 7:64 8:43+59 9:62 10:60 10.5:62 11:64",
  "eventLabel": "attacks",
  "lowNote": 36,
  "highNote": 78,
  "split": 59,
  "keyboard": 0.38,
  "lookAhead": 6.8,
  "depth": 0.88,
  "shade": 0.19,
  "roundness": 0.3,
  "guides": 0.08,
  "bloom": 0.32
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
function readSamples(data,signed=false,otherwise='0,1,0'){
  const parse=v=>Array.isArray(v)?v.slice(0,100000):String(v??'').trim().slice(0,2000000).split(/[\s,;]+/)
  const samples=parse(data).map(Number).filter(x=>Number.isFinite(x)).map(x=>signed?x:abs(x))
  if(samples.length<2)return parse(otherwise).map(Number)
  return samples
}
function sampleAt(arr,u,wrap=false){
  const n=arr.length,a=wrap?mod(u,n):clamp(u,0,n-1),i=floor(a)
  return lerp(arr[i],arr[(i+1)%n],a-i)
}
function reduceSamples(arr,n,mode='peak'){
  return range(n,i=>{
    if(n>=arr.length)return sampleAt(arr,i*(arr.length-1)/max(1,n-1))
    const a=floor(i*arr.length/n),b=floor((i+1)*arr.length/n)
    let sum=0,peak=0
    for(let j=a;j<b;j++){
      sum+=arr[j]*arr[j]
      if(abs(arr[j])>abs(peak))peak=arr[j]
    }
    return mode==='rms'?sqrt(sum/(b-a)):peak
  })
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"steps":[8,200,1],"division":[1,32,1],"playhead":[0,200,0.01],"runtime":[3,42,0.5],"weight":[0.57,3.8,0.01],"lowNote":[0,120,1],"highNote":[7,127,1],"split":[0,127,1],"keyboard":[0,0.93,0.01],"lookAhead":[0.5,65,0.1],"depth":[0,1,0.01],"shade":[0,1,0.01],"roundness":[0,1,0.01],"guides":[0,0.6,0.01],"bloom":[0,1,0.01]}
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
  const host=element('div',root,'view-a-drawn-timeline-with-nested-repeats')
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
    // Pitch lanes. An optional external transport controls this clock in seconds.
    // "0:48+60 0.5:67 1.5:65" places a chord and two attacks, in seconds.
    if(o.layout==='Piano roll'){
     const field=o.paper
     const pitchClass=m=>[1,3,6,8,10].includes(mod(m,12))
     const first=o.lowNote-(pitchClass(o.lowNote)?1:0)
     const last=max(o.highNote+(pitchClass(o.highNote)?1:0),first+7)
     const whites=[],blacks=[],keys=new Map()
     for(let n=first;n<=last;n++){
      const dark=pitchClass(n)
      const offset=[0,-.082,0,.082,0,0,-.104,0,0,0,.104,0]
      const at=whites.length+(dark?offset[mod(n,12)]:.5)
      const d={at,n,dark}
      ;(dark?blacks:whites).push(d)
      keys.set(n,d)
     }
     let score=[],length=max(1,o.runtime),time=clamp(o.playhead,0,length),driven=false,paused=false
     function read(value){
       const rows=Array.isArray(value)?value:String(value||'').trim().split(/[\s,;]+/).map(entry=>{
          const [beat,group]=entry.split(':')
          return [Number(beat),String(group||'').split('+').map(Number)]
       })
       const list=[]
       for(const event of rows.slice(0,20000)){
         if(!Array.isArray(event)||!Number.isFinite(+event[0])||event[0]<0||!Array.isArray(event[1]))continue
         const pitches=event[1].slice(0,24).map(v=>keys.get(Number(v))).filter(Boolean)
         if(pitches.length)list.push({time:+event[0],pitches})
       }
       score=list.sort((a,b)=>a.time-b.time)
       score.forEach((v,i)=>{v.hold=clamp((score[i+1]?.time??(v.time+.65))-v.time,.082,1.52)})
     }
     read(o.notes)
     const say=()=>description(o.unit+', '+score.length+' '+o.eventLabel)
     say()
     on(root,'timeline:notes',ev=>{
       const d=ev.detail||{}
       if(d.notes!=null){read(d.notes);say()}
       if(Number.isFinite(d.length))length=max(.02,d.length)
       if(Number.isFinite(d.seconds))time=clamp(d.seconds,0,length)
       driven=d.driven!==false
       request()
     })
     on(root,'timeline:seek',ev=>{
       if(!Number.isFinite(ev.detail?.seconds))return
       time=clamp(ev.detail.seconds,0,length)
       driven=ev.detail.driven!==false
       request()
     })
     on(root,'timeline:pause',ev=>{paused=!!ev.detail?.paused;request()})
     const light=(x1,y1,x2,y2,marks)=>stops(ctx.createLinearGradient(x1,y1,x2,y2),marks)
     const bez=(pts,color)=>{ctx.beginPath();for(let i=0;i<pts.length;i++)i?ctx.lineTo(...pts[i]):ctx.moveTo(...pts[i]);ctx.closePath();ctx.fillStyle=color;ctx.fill()}
     const keyGlow=(x,y,r,pigment,alpha)=>{
        if(r<=0||alpha<=.005)return
        const glow=ctx.createRadialGradient(x,y,0,x,y,r)
        glow.addColorStop(0,rgba(pigment,alpha));glow.addColorStop(1,rgba(pigment,0))
        rect(x-r,y-r,2*r,2*r,glow)
     }
     return (w,h,t,dt)=>{
        if(o.autoplay&&!driven&&!reduced&&!paused){time=mod(time+dt,length);animate()}
        const m=whites.length,unit=w/m
        const keyH=min(clamp(o.keyboard,0,.93)*h,unit*8.15),rail=h-keyH
        const pitch=k=>unit*k.at
        const live=new Map()
        const shade=clamp(o.shade),depth=clamp(o.depth)
        rect(0,0,w,h,field)
        // The metre is independent of the display aspect ratio.
        if(o.guides&&rail>0){
          const lines=rgba(o.ink,o.guides)
          for(let i=0;i<m;i++)line(unit*i,0,unit*i,rail,lines,.72)
        }
        function portion(q){
          if(rail<=0||q<-.16||q>1.08)return 0
          return smooth(0,.29,1-q)
        }
        const show=(event,bias)=>{
          const rel=event.time+bias-time
          if(rel< -1.7||rel>o.lookAhead)return
          const position=rel/o.lookAhead
          const bottom=rail*(1-position),top=bottom-rail*event.hold/o.lookAhead*.86
          const flame=rel>0?0:1-smooth(max(.05,event.hold*.32),event.hold+.29,-rel)
          for(const key of event.pitches){
             const x=pitch(key),pigment=key.n<o.split?c(0):c(1)
             const handle=unit*o.weight*.286
             const lightness=portion(position)
             if(rel<=0&&(live.get(key.n)?.power||0)<flame)live.set(key.n,{power:flame,pigment})
             if(rail>0&&lightness>0&&top<rail){
                const u=clamp(top,0,rail),v=clamp(bottom,0,rail)
                const a=(key.dark?.66:1)*handle
                if(v>u){
                  const d=light(x,u,x,v,[rgba(pigment,lightness*.57),rgba(pigment,lightness)])
                  rect(x-a/2,u,a,v-u,d,min((v-u)/2,o.roundness*a/2))
                  if(o.bloom>.01)keyGlow(x,v,unit*1.35,pigment,o.bloom*.4*lightness)
                }
             }
          }
        }
        const repeat=o.autoplay&&!driven
        const renderSlice=(bias)=>{
           let a=0,b=score.length
           while(a<b){const m=(a+b)>>1;if(score[m].time+bias<time-1.7)a=m+1;else b=m}
           for(let i=a;i<score.length&&score[i].time+bias<=time+o.lookAhead;i++)show(score[i],bias)
        }
        renderSlice(0)
        if(repeat){if(length-time<o.lookAhead)renderSlice(length);if(time<1.7)renderSlice(-length)}
        if(keyH<=0)return
        // Side bevel, raised accidentals and the shadow from the fallboard.
        const bottom=h-min(unit*.34,keyH*.06)*depth
        const base=rail+min(unit*.13,keyH*.03)
        const ivory=o.ink,ebony=c(2),radius=min(unit*.06,keyH*.026)
        const gap=min(unit*.11,max(.76,unit*.024)),edge=min(keyH*.035,unit*.126)*depth
        rect(0,rail,w,keyH,ebony)
        rect(0,rail,w,base-rail,c(3))
        for(const key of whites){
          const x=pitch(key),start=x-unit*.5+.5*gap
          const {power=0,pigment=ivory}=live.get(key.n)||{}
          const fall=power*depth*min(unit*.19,keyH*.09),end=bottom+fall
          const face=mix(ivory,pigment,power*.94)
          const width=unit-gap
          rect(start,base,width,h-base,light(0,end,0,h,[mix(face,ebony,.52),mix(face,ebony,.24),mix(face,ebony,.43)]),radius)
          rect(start,base,width,end-base,light(0,base,0,end,[
            [0,mix(face,ebony,.44*depth)],[.095,mix(face,ebony,.19*depth)],[.47,mix(face,ebony,.08*depth)],
            [.69,face],[.88,mix(face,'#ffffff',.056)],[.998,mix(face,ebony,.08*depth)],[1,mix(face,ebony,.22*depth)]
          ]),radius)
          if(unit>6){
            line(start+width-1.05,base+1,start+width-1.05,end-radius,rgba(ebony,.17*depth),min(.9,gap))
            line(start+.75,base+1,start+.75,end-radius,rgba('#ffffff',.42*depth),min(.9,gap))
            line(start+radius,end-1,start+width-radius,end-1,rgba('#ffffff',.54*depth),.86)
          }
        }
        for(const key of blacks){
          const {power=0,pigment=ebony}=live.get(key.n)||{}
          const x=pitch(key),ww=unit*.58,side=min(ww*.145,edge*.65)
          const top=base-radius*.19,start=x-ww*.5
          const len=(bottom-base)*.639
          const lift=depth*(1-.59*power)
          const end=top+len+min(unit*.136,keyH*.062)*depth*power
          const point=end-min(unit*.47,keyH*.088)*lift
          const face=mix(ebony,pigment,power*.96)
          const glint=mix(face,ivory,.176*depth)
          if(depth>.01){
            ctx.shadowOffsetX=unit*.07*lift;ctx.shadowOffsetY=unit*.128*lift
            ctx.shadowBlur=unit*.168*lift;ctx.shadowColor=rgba(ebony,.68)
          }
          rect(start,top,ww,end-top,ebony,radius)
          ctx.shadowColor='transparent'
          if(depth>.01){
            bez([[start+side,point],[start+ww-side,point],[start+ww,end-radius*.59],[start,end-radius*.59]],light(0,point,0,end,[face,glint,face]))
            bez([[start+side,top],[start+side,point],[start,end-radius*.61],[start,top]],glint)
            bez([[start+ww-side,top],[start+ww-side,point],[start+ww,end-radius*.6],[start+ww,top]],face)
          }
          rect(start+side,top,ww-2*side,point-top,light(0,top,0,point,[
            [0,face],[.31,glint],[.59,mix(face,ivory,.051*depth)],[.88,face],[.985,glint],[1,mix(face,ivory,.29*depth)]
          ]),radius*.64)
          line(start+side,top+radius,start+side,point-radius,rgba(ivory,.23*depth),min(1.05,ww*.08))
          if(power>.01)rect(start,end-1.5,ww,1.5,pigment)
        }
        if(shade>.005)rect(0,rail,w,keyH,light(0,0,w,0,[
          [0,rgba(field,shade)],[.18,rgba(field,.31*shade)],[.48,rgba(field,0)],[.63,rgba(field,.02*shade)],[1,rgba(field,.87*shade)]
        ]))
        if(o.bloom>.01)for(const [n,{power,pigment}] of live)keyGlow(pitch(keys.get(n)),base,unit*2.7,pigment,power*o.bloom*.69)
     }
    }
    function timeline(total,initial=0,autoplay=true){
     const el=element('div',host,'time-bar')
     const begin=element('button',el,'time-toggle'),scrub=element('input',el,'time-range'),reset=element('button',el,'time-start')
     const duration=max(1,total)
     scrub.type='range'
     scrub.min='0'
     scrub.max=duration
     scrub.step=String(duration/1000)
     scrub.setAttribute('aria-label',o.timeLabel||'Elapsed time')
     begin.type=reset.type='button'
     begin.style.color=reset.style.color=o.ink
     el.style.setProperty('--tone',o.ink)
     el.style.setProperty('--light',c(0))
     let time=clamp(initial,0,duration),playing=autoplay&&!reduced
     const ui=()=>{
       begin.setAttribute('aria-label',playing?'Pause':'Play')
       begin.dataset.state=playing?'pause':'play'
       reset.setAttribute('aria-label','Rewind to start')
       scrub.value=String(time)
       scrub.setAttribute('aria-valuetext',round(time)+' '+(o.unit||''))
       scrub.style.setProperty('--played',(time/duration*100)+'%')
     }
     on(begin,'click',()=>{if(!playing&&time>=duration)time=0;playing=!playing;ui();request()})
     on(reset,'click',()=>{time=0;playing=false;ui();request()})
     on(scrub,'input',()=>{time=Number(scrub.value);playing=false;ui();request()})
     on(query,'change',()=>{if(query.matches)playing=false;ui();request()})
     ui()
     return dt=>{
       if(playing){
         time=mod(time+dt*duration/max(.5,o.runtime||7),duration)
         ui()
         if(!reduced)animate()
         else request()
       }
       return time
     }
    }
    const rows=values('tracks',9).map(d=>({...d,data:readSamples(d.values,true).slice(0,1400),period:clamp(round(num(d.period,8)),1,512)}))
    const clock=timeline(o.steps,o.playhead,o.autoplay)
    description(o.steps+' '+o.unit+'. '+rows.map(v=>v.name).join(', '))
    return (w,h,t,dt)=>{
     const fs=min(max(10.5,w*.026),h*.038),weight=o.weight,stroke=weight*.556
     const labelWidth=max(...rows.map(row=>width(row.name,min(10.5,fs),500,smallFace,.012)))
     const pos=clock(dt),X=clamp(labelWidth+.091*w,w*.162,w*.334),Y=h*.215,H=h*.557,W=w*.93-X,dH=H/rows.length,u=W/o.steps
     rect(0,0,w,h,paper)
     const left=w*.065
     const tickSize=min(u*o.division*.396,fs*.919)
     for(let j=0;j<=o.steps;j++){
        const x=X+j*u,major=j%o.division===0
        line(x,Y-h*(major?.046:.021),x,Y,major?o.ink:rgba(o.ink,.497),stroke)
        if(major&&tickSize>5)cap(j,x,Y-h*.104,tickSize,o.ink)
     }
     cap(o.unit,left,Y-h*.104,max(9,fs*.78),o.ink,'left',X-left-fs*.5)
     for(let i=0;i<rows.length;i++){
        const row=rows[i],y=Y+dH*i,center=y+.5*dH
        const tone=c(1+i%3)
        const period=row.period,delay=clamp(round(num(row.offset)),0,o.steps)
        const span=clamp(round(num(row.size,period)),1,period)
        if(i>0)line(left,y,X+W,y,o.ink,stroke)
        cap(row.name,left+.011*w,center,min(fs,dH*.387),o.ink,'left',X-left-.023*w)
        const block=dH*.746,top=y+dH*.127
        ctx.save();ctx.beginPath();ctx.rect(X,y,W,dH);ctx.clip()
        for(let start=delay;start<o.steps;start+=period){
           const x=X+u*start,a=u*span,step=a/row.data.length
           rect(x,top,a,block,'',0,tone,stroke)
           if(row.mode==='wave'||row.mode==='line'){
              const wave=row.mode==='wave'
              if(wave)line(x,center,x+a,center,tone,stroke*.794)
              const data=reduceSamples(row.data,min(row.data.length,ceil(a*1.55)))
              const points=data.map((v,j)=>[x+j*a/max(1,data.length-1),center-(wave?clamp(v,-1,1)*.43:(clamp(v)-.5)*.823)*block])
              poly(points,'',tone,stroke*1.328)
           }else{
              row.data.forEach((v,j)=>{
                 const x0=x+j*step
                 if(row.mode==='hits'){
                   if(v>.01)rect(x0,top,step*.548,block,tone)
                 }else{
                   rect(x0,top,step,block,rgba(tone,.056+.528*clamp(v)))
                   line(x0,top,x0,top+block,tone,stroke*.766)
                 }
              })
           }
        }
        ctx.restore()
     }
     rect(left,Y,W+X-left,H,'',0,o.ink,weight)
     line(X,Y,X,Y+H,o.ink,weight)
     const x=X+u*pos
     line(x,Y-h*.043,x,Y+H+h*.02,c(0),weight*1.392)
     poly([[x,Y-h*.018],[x-fs*.461,Y-h*.058],[x+fs*.461,Y-h*.058]],c(0))
    }
  }
}
