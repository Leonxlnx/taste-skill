// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#fffefb",
  "ink": "#193226",
  "colors": [
    "#185649",
    "#ee904d",
    "#c2eead"
  ],
  "periods": [
    {
      "name": "13 Aug",
      "total": 570,
      "known": true
    },
    {
      "name": "14 Aug",
      "total": 850,
      "known": true
    },
    {
      "name": "15 Aug",
      "total": 770,
      "known": true
    },
    {
      "name": "16 Aug",
      "total": 0,
      "known": true
    },
    {
      "name": "17 Aug",
      "total": 532,
      "known": true
    },
    {
      "name": "18 Aug",
      "total": 621,
      "known": true
    },
    {
      "name": "19 Aug",
      "total": 851,
      "known": true
    }
  ],
  "rates": [
    {
      "name": "Return",
      "percent": 8
    },
    {
      "name": "Repair",
      "percent": 23
    },
    {
      "name": "Reuse",
      "percent": 46
    }
  ],
  "active": 2,
  "angle": 34,
  "capPitch": 6,
  "barWidth": 0.46,
  "unit": " kg",
  "precision": 0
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
  const limits={"angle":[-180,180,1],"active":[1,7,1],"capPitch":[2,16,0.25],"barWidth":[0.09,0.75,0.01],"precision":[0,4,1]}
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
  const host=element('div',root,'view-variable-share-caps-on-daily-bars')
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
    const periods=values('periods',24),rates=values('rates',7),n=periods.length,count=rates.length
    let hits=[],inspection=null,day=0
    const selectDay=i=>{
     const next=clamp(i,0,n-1)
     if(next!==day){day=next;request()}
    }
    const inspect=ev=>{
     if(!inspection)return
     const [x,y]=point(ev),{left,dx,top,base}=inspection
     if(y>=top&&y<=base&&x>=left&&x<=left+n*dx)selectDay(floor((x-left)/dx))
    }
    on(host,'pointermove',inspect);on(host,'pointerdown',inspect)
    on(host,'keydown',ev=>{
     if(!inspection||!['PageUp','PageDown'].includes(ev.key))return
     ev.preventDefault();selectDay(day+(ev.key==='PageUp'?-1:1))
    })
    const select=cursor(count,o.active-1,(x,y)=>hits.findIndex(([X,Y,W,H])=>x>=X&&x<=X+W&&y>=Y&&y<=Y+H),i=>rates[i].name+' '+rates[i].percent+' percent',{name:'Recovery assumption',click:true})
    const total=p=>p.known?max(0,num(p.total)):0,ceiling=max(1,...periods.map(total))
    description(periods.map(p=>p.name+' '+(p.known?p.total+o.unit:'unavailable')).join(', '))
    return (w,h)=>{
     rect(0,0,w,h,paper);hits=[]
     const compact=w<1.38*h,chosen=select(),portion=clamp(num(rates[chosen].percent)/100)
     const gap=clamp(w*.011,5,12),rows=compact?ceil(count/3):count,cols=compact?min(3,count):1
     const W=compact?(w*.88-(cols-1)*gap)/cols:w*.202,H=compact?min(h*.169/rows,61):min(h*.697/count,w*.065)
     for(let i=0;i<count;i++){
       const X=w*.048+(i%cols)*(gap+W),Y=(compact?h*.055:(h-rows*(H+gap)+gap)/2)+floor(i/cols)*(gap+H)
       const size=min(H*.29,W*.121),active=chosen===i
       hits.push([X,Y,W,H])
       rect(X,Y,W,H,active?c(0):paper,5,active?c(0):mix(o.ink,paper,.74),1.25)
       const ink=active?paper:o.ink
       if(compact){
         txt(rates[i].name,X+W*.5,Y+H*.295,size,ink,490,'center',W*.87)
         txt(rates[i].percent+'%',X+W*.5,Y+H*.664,size*1.13,ink,640,'center',W*.87)
       }else{
         txt(rates[i].name,X+.09*W,Y+H*.5,size,ink,525,'left',W*.471)
         txt(rates[i].percent+'%',X+.92*W,Y+H*.5,size*1.06,ink,610,'right',W*.303)
       }
     }
     const left=compact?w*.044:w*.296,dx=(w*.957-left)/n
     const base=h*.8,top=compact?h*.14+rows*(H+gap):h*.17,bh=base-top
     const sz=min(h*.043,dx*.258),bar=dx*o.barWidth
     const dense=sz*.816<9||periods.some(p=>width(p.name,9.5,500)>dx*.856||width(format(total(p),o.precision)+o.unit,9.5,555)>dx*.917)
     inspection=dense?{left,dx,top:top-sz*1.64,base:base+h*.069}:null
     line(left,base,w*.957,base,mix(o.ink,paper,.69))
     for(let i=0;i<n;i++){
       const p=periods[i],x=left+(i+.5)*dx,y=base-bh*total(p)/ceiling,hh=base-y
       if(hh>0){
         ctx.save();ctx.beginPath();ctx.roundRect(x-bar*.5,y,bar,hh,[min(bar*.13,hh*.5),min(bar*.13,hh*.5),0,0]);ctx.clip()
         rect(x-bar*.5,y,bar,hh,c(0))
         const height=hh*portion
         if(height>.001){
           rect(x-bar*.5,y,bar,height,c(2))
           ctx.beginPath();ctx.rect(x-bar*.5,y,bar,height);ctx.clip()
           ctx.translate(x,y+.5*height);ctx.rotate(o.angle*rad)
           const length=hypot(bar,height)*.51
           for(let j=-length;j<length;j+=o.capPitch)line(-length,j,length,j,c(0),o.capPitch*.274)
         }
         ctx.restore()
         if(!dense)txt(format(total(p)*portion,o.precision)+o.unit,x,y-sz*1.07,sz*.945,c(0),580,'center',dx*.89)
       }else if(!p.known)arc(x,base-5,3.8,0,tau,o.ink,1.3)
       else line(x-bar*.5,base,x+bar*.5,base,c(0),3)
       if(dense){
         if(day===i){
           line(x,base+5,x,base+h*.043,c(0),1.6)
           circle(ctx,x,base+h*.043,3.2,c(0))
         }else circle(ctx,x,base+h*.043,1.25,rgba(o.ink,.3))
       }else{
         txt(p.name,x,base+h*.056,sz*.816,mix(o.ink,paper,.28),500,'center',dx*.856)
         txt(p.known?format(total(p),o.precision)+o.unit:'—',x,base+h*.113,sz*.87,o.ink,555,'center',dx*.917)
       }
     }
     if(dense){
       const p=periods[day],span=dx*n,fs=clamp(min(h*.046,span*.048),12,22),y=base+h*.116
       const part=p.known?format(total(p)*portion,o.precision)+o.unit:'—'
       const whole=p.known?format(total(p),o.precision)+o.unit:'—'
       txt(p.name,left,y,fs*.87,o.ink,510,'left',span*.334)
       txt(part+'  /  '+whole,left+span,y,fs,c(0),600,'right',span*.619)
       host.setAttribute('aria-description',p.name+', '+rates[chosen].name+' '+part+' / '+whole)
     }else host.removeAttribute('aria-description')
    }
  }
}
