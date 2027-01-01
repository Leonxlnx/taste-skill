// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#fce3a9",
  "colors": [
    "#112142",
    "#79648b",
    "#fb946a",
    "#90b7ca",
    "#ced8da",
    "#e67356"
  ],
  "hour": 17.65,
  "zone": "studio",
  "useLocalTime": false,
  "angle": 0,
  "horizon": 0.76,
  "radius": 0.36,
  "arc": 41,
  "labels": [
    {
      "hour": 0,
      "text": "Night"
    },
    {
      "hour": 6.25,
      "text": "First light"
    },
    {
      "hour": 12,
      "text": "High sun"
    },
    {
      "hour": 17.6,
      "text": "Golden hour"
    },
    {
      "hour": 20,
      "text": "Blue hour"
    }
  ],
  "font": "Arial, sans-serif",
  "caption": true,
  "interactive": true,
  "seed": 273,
  "grain": 0.25,
  "speed": 0,
  "scale": 1,
  "strength": 1,
  "minuteStep": 0,
  "timeLabel": "Time of day"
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
// A tile of stationary dither keeps fine tints smooth without temporal noise.
function dither(ctx,w,h,opacity,seed=1){
  if(!(opacity>0))return
  const doc=ctx.canvas.ownerDocument
  const cache=ctx.canvas.__paper
  let pattern=cache?.seed===seed?cache.pattern:null
  if(!pattern){
    const tile=doc.createElement('canvas'),s=173
    tile.width=tile.height=s
    const d=tile.getContext('2d'),pic=d.createImageData(s,s),r=random(seed)
    for(let i=0;i<pic.data.length;i+=4){
      const v=r()>.5?255:0
      pic.data[i]=pic.data[i+1]=pic.data[i+2]=v
      pic.data[i+3]=floor(255*r())
    }
    d.putImageData(pic,0,0);pattern=ctx.createPattern(tile,'repeat')
    ctx.canvas.__paper={seed,pattern}
  }
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.globalAlpha=clamp(opacity)*.155
  ctx.fillStyle=pattern
  ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)
  ctx.restore()
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"hour":[0,24,0.01],"horizon":[0.2,0.95,0.01],"radius":[0.16,0.52,0.01],"arc":[6,182,1],"minuteStep":[0,60,1]}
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
  const host=element('div',root,'view-daylight-dial')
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
    const dye=colors(o,defaults)
    let override=null,drag=null,clockMinute=-1
    function table(hour){
     const colors=[dye(0),dye(1),dye(2),dye(3),dye(4),dye(5)]
     const times=[[0,0,1,1],[4.4,0,1,5],[6.3,1,2,-1],[9,3,4,-1],[13,3,4,4],[17.6,3,-1,2],[19.9,1,5,0],[22,0,1,0],[24,0,1,1]]
     const k=times.findIndex(q=>q[0]>hour)
     const a=times[k-1],b=times[k],f=smooth(a[0],b[0],hour)
     return [1,2,3].map(i=>mix(colors[a[i]]||o.paper,colors[b[i]]||o.paper,f))
    }
    function timeOfDay(t){
     if(override!==null)return override
     if(o.useLocalTime){const d=new Date();return d.getHours()+d.getMinutes()/60}
     return mod(o.hour+t*.49,24)
    }
    // A surrounding timeline can advance or reverse the sky without pointer controls.
    on(root,'daylight:seek',event=>{
     if(event.target!==root)return
     const q=event.detail
     if(q===null)override=null
     else{
      const time=typeof q==='number'?q:q?.hour
      if(!Number.isFinite(time))return
      override=mod(time,24)
     }
     request()
    })
    if(o.useLocalTime){
     const timer=win.setInterval(()=>{if(override===null)request()},30000)
     dispose(()=>win.clearInterval(timer))
    }
    if(o.interactive){
     canvas.removeAttribute('aria-hidden');canvas.setAttribute('role','slider');canvas.setAttribute('aria-label',o.timeLabel||'Time of day')
     canvas.setAttribute('aria-valuemin','0');canvas.setAttribute('aria-valuemax','24')
     canvas.tabIndex=0;canvas.style.cursor='crosshair';canvas.style.touchAction='pan-y pinch-zoom'
     const step=o.minuteStep||0
     const cut=step?floor((1440-1)/step)*step:1439
     if(step)canvas.setAttribute('aria-valuemax',String(round(cut/60*100)/100))
     const choose=(hour,action)=>{
       const m=mod(hour,24)*60
       const target=step?(m>(cut+1440)/2?0:min(cut,round(m/step)*step)):m
       if(override===target/60)return
       override=target/60
       root.dispatchEvent(new win.CustomEvent('daylight:change',{bubbles:true,detail:{hour:override,minutes:floor(target+1e-8),action}}))
       request()
     }
     const seek=e=>{
       const [x,y]=point(e)
       choose((atan2(y-h/2,x-w/2)-PI*.5-o.angle*rad)*24/tau,'pointer')
     }
     // A finger can start a page scroll anywhere on the sky. Wait for a tap
     // or an intentional horizontal scrub before committing a time change.
     on(canvas,'pointerdown',e=>{
       if(e.button!==0||e.isPrimary===false||drag)return
       drag={id:e.pointerId,x:e.clientX,y:e.clientY,active:e.pointerType!=='touch',scroll:false}
       canvas.setPointerCapture(e.pointerId)
       if(drag.active)seek(e)
     })
     on(canvas,'pointermove',e=>{
       if(drag?.id!==e.pointerId||drag.scroll)return
       if(!drag.active){
         const x=abs(e.clientX-drag.x),y=abs(e.clientY-drag.y)
         if(max(x,y)<8)return
         if(y>=x){drag.scroll=true;return}
         drag.active=true
       }
       seek(e)
     })
     on(canvas,'pointerup',e=>{
       if(drag?.id!==e.pointerId)return
       if(!drag.scroll&&(drag.active||max(abs(e.clientX-drag.x),abs(e.clientY-drag.y))<8))seek(e)
       drag=null
     })
     const release=e=>{if(drag?.id===e.pointerId)drag=null}
     on(canvas,'pointercancel',release)
     on(canvas,'lostpointercapture',release)
     on(canvas,'keydown',ev=>{
       if(ev.altKey||ev.ctrlKey||ev.metaKey)return
       const u=(step||15)/60
       const next={ArrowLeft:-u,ArrowDown:-u,ArrowUp:u,ArrowRight:u,Home:0,End:24}[ev.key]
       if(next===undefined)return
       ev.preventDefault()
       const now=timeOfDay(t)
       const forward=step&&next>0&&now>=cut/60?0:now+next
       const moved=step&&next<0&&now<u?cut/60:forward
       choose(next===0?0:next===24?cut/60:moved,'keyboard')
     })
    }
    return (w,h,t)=>{
     const now=timeOfDay(t),c=table(now),s=min(w,h),r=min(.477,o.radius*o.scale)*s
     const x=w/2,y=h/2,a=now*tau/24+PI*.5+o.angle*rad
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
     ctx.globalAlpha=clamp(o.strength)
     ctx.fillStyle=stops(ctx.createLinearGradient(0,0,0,h),[[0,c[0]],[o.horizon,c[1]],[1,c[2]]])
     ctx.fillRect(0,0,w,h);ctx.globalAlpha=1
     const px=x+r*cos(a),py=y+r*sin(a)
     ctx.fillStyle=stops(ctx.createRadialGradient(px,py,0,px,py,r*.59),['#ffffffaa','#ffffff17','#ffffff00'])
     ctx.fillRect(0,0,w,h)
     ctx.strokeStyle='#ffffff7b';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.stroke()
     for(let i=0;i<48;i++){
       const k=i*tau/48+o.angle*rad,mark=r*(i%6?.984:.947)
       ctx.beginPath();ctx.moveTo(x+mark*cos(k),y+mark*sin(k));ctx.lineTo(x+r*cos(k),y+r*sin(k));ctx.stroke()
     }
     ctx.lineCap='round';ctx.lineWidth=max(1.42,s*.004)
     for(let i=-48;i<48;i++){
       ctx.strokeStyle=rgba('#ffffff',1-abs(i)/48)
       ctx.beginPath();ctx.arc(x,y,r,a+o.arc*rad*i/96,a+o.arc*rad*(i+1)/96);ctx.stroke()
     }
     ctx.shadowColor='#ffeebe';ctx.shadowBlur=.051*s*ratio;circle(ctx,px,py,s*.014,'#ffffff');ctx.shadowBlur=0
     const minutes=min(1439,floor(now*60+1e-8)),stamp=String(floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
     let lab='',nearest=1e5
     for(const e of o.labels){const d=abs(mod(e.hour-now+12,24)-12);if(d<nearest){nearest=d;lab=e.text}}
     if(o.interactive&&clockMinute!==minutes){clockMinute=minutes;canvas.setAttribute('aria-valuenow',String(round(now*100)/100));canvas.setAttribute('aria-valuetext',stamp+' '+lab)}
     if(o.caption){
       const sum=rgb(mix(c[0],c[1],clamp(.5/o.horizon))).reduce((a,v,i)=>a+v*[.25,.65,.1][i],0)
       ctx.fillStyle=sum<137?'#ffffff':'#252427'
       ctx.textAlign='center';ctx.textBaseline='middle'
       ctx.font='500 '+max(9,r*.073)+'px '+o.font
       ctx.fillText((o.zone||'').toUpperCase(),x,y-.231*r,1.3*r)
       ctx.font='400 '+max(21,r*.28)+'px '+o.font
       ctx.fillText(stamp,x,y,.99*r)
       ctx.font='400 '+max(11,r*.095)+'px '+o.font
       ctx.fillText(lab,x,y+.237*r,1.44*r)
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
