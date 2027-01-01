// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Spread the four layers of an audio mixing panel",
  "paper": "#070d12",
  "ink": "#b1c8cc",
  "colors": [
    "#092b32",
    "#197e83",
    "#64ffcd"
  ],
  "grid": true,
  "pitch": 21,
  "density": 0.12,
  "tilt": 29,
  "spread": 1,
  "bodyWidth": 485,
  "slotDepth": 39,
  "selected": 2,
  "callouts": true,
  "caseLabel": "CHASSIS",
  "bezelLabel": "FACEPLATE",
  "trackLabel": "SIGNAL BUS",
  "selectedLabel": "ACTIVE STRIP",
  "items": [
    {
      "name": "IN 01",
      "gain": 0.58,
      "pulses": 5,
      "seed": 10
    },
    {
      "name": "IN 02",
      "gain": 0.98,
      "pulses": 7,
      "seed": 129
    },
    {
      "name": "IN 03",
      "gain": 0.84,
      "pulses": 12,
      "seed": 106
    },
    {
      "name": "IN 04",
      "gain": 0.6,
      "pulses": 3,
      "seed": 56
    },
    {
      "name": "IN 05",
      "gain": 0.78,
      "pulses": 6,
      "seed": 194
    },
    {
      "name": "IN 06",
      "gain": 0.55,
      "pulses": 9,
      "seed": 46
    }
  ]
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
  const limits={"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"pitch":[13,35,1],"density":[0.03,0.25,0.01],"tilt":[21,36,1],"spread":[0.48,1.3,0.01],"bodyWidth":[420,600,1],"slotDepth":[31,56,1],"selected":[0,7,1]}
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
  const host=element('div',root,'view-exploded-selection-schematic')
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
    const initial=[o.pointerX,o.pointerY],aim=initial.slice(),focus=aim.slice()
    const vertical=0===1
    let engaged=0,pressure=0
    function announce(){
     const index=Number(vertical)
     host.setAttribute('aria-valuenow',String(round(aim[index]*100)))
     host.setAttribute('aria-valuetext',round(aim[index]*100)+'%')
    }
    function follow(dt){
     const m=reduced||o.lag===0?1:1-exp(-max(.01,dt)/o.lag)
     focus[0]=lerp(focus[0],aim[0],m);focus[1]=lerp(focus[1],aim[1],m)
     pressure=lerp(pressure,Number(engaged),m)
     if(abs(engaged-pressure)+abs(focus[0]-aim[0])+abs(focus[1]-aim[1])>.00021)animate()
     return [focus[0],focus[1],pressure]
    }
    function destination(x,y,on){
     aim[0]=clamp(x);aim[1]=clamp(y)
     engaged=Number(on)
     announce();request()
    }
    if(o.follow){
     host.setAttribute('role','slider');host.tabIndex=0
     host.setAttribute('aria-label',o.label)
     host.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
     host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100')
     host.style.touchAction=vertical?'pan-x pinch-zoom':'pan-y pinch-zoom'
     announce()
     const trace=e=>{const [x,y]=point(e);destination(x/w,y/h,true)}
     const leave=()=>{if(o.returnHome)destination(initial[0],initial[1],false);else destination(aim[0],aim[1],false)}
     on(host,'pointermove',trace)
     on(host,'pointerdown',trace)
     on(host,'pointerleave',leave)
     on(host,'pointercancel',leave)
     on(host,'blur',leave)
     on(host,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const gap=e.shiftKey?.14:.03
       if(e.key==='Home'||e.key==='End'){const k=Number(e.key==='End');destination(vertical?aim[0]:k,vertical?k:aim[1],true)}
       else if(e.key==='Escape')destination(initial[0],initial[1],false)
       else if(e.key==='ArrowRight')destination(aim[0]+gap,aim[1],true)
       else if(e.key==='ArrowLeft')destination(aim[0]-gap,aim[1],true)
       else if(e.key==='ArrowUp')destination(aim[0],aim[1]-gap,true)
       else if(e.key==='ArrowDown')destination(aim[0],aim[1]+gap,true)
       else return
       e.preventDefault()
     })
    }else description(o.label)
    function field(w,h){
     rect(0,0,w,h,paper)
     const d=max(7,o.pitch*min(1,w/670)),x0=w*.5-Math.floor(w*.5/d)*d,y0=h*.5-Math.floor(h*.5/d)*d
     if(o.grid){
      ctx.fillStyle=rgba(o.ink,o.density)
      ctx.beginPath()
      for(let px=x0;px<w;px+=d)for(let py=y0;py<h;py+=d){
        ctx.moveTo(px+1,py);ctx.arc(px,py,w>500?.82:.61,0,tau)
      }
      ctx.fill()
     }
    }

    const items=values('items',8)
    const strips=items.map((item,k)=>{
     const rnd=random(num(item.seed,k)),n=clamp(num(item.pulses,6),1,24)
     const phase=rnd()*tau
     return range(105,i=>{
      const u=i/104,drum=pow(1-fract(u*n),1.2)
      return min(1,(.19+drum*.62+.18*sin(12*u+phase)+.23*rnd())*(.64+rnd()*.6)*clamp(num(item.gain,.8),.05,1.4))
     })
    })
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt)
     field(w,h)
     const W=o.bodyWidth,H=items.length*o.slotDepth+68
     const dy=sin((o.tilt+(y-.5)*8)*rad)/sqrt(2),dx=1/sqrt(2)
     const z=o.spread*(.53+x*.94),tray=z*91,pop=z*166,frameZ=pop+clamp(.19*H*dy,24,57)+12*z
     const totalY=(W+H)*dy+frameZ+43
     const totalX=(W+H)*dx,small=w<540
     const gutter=o.callouts?(small?36:116):0
     const S=min((w*.94)/(totalX+gutter),(h*.93)/(totalY+(o.callouts?58:0)))
     const row=clamp(o.selected,0,items.length-1)
     const p=(u,v,d)=>[dx*(u-v-(W-H)/2),dy*(u+v-(W+H)/2)+(frameZ-43)*.5-d]
     const plane=(d,fn)=>{
       ctx.save();ctx.transform(dx,dy,-dx,dy,...p(0,0,d));fn();ctx.restore()
     }
     ctx.save();ctx.translate(w*.5,h*.5);ctx.scale(S,S)
     const baseColor=mix(paper,o.ink,.027)
     const K=clamp(1.02/S,.78,2.7),B=rgba(o.ink,.47)
     const screw=(x,y,r,col)=>{
       arc(x,y,r,0,tau,col,K)
       line(x-r*.43,y+r*.43,x+r*.43,y-r*.43,col,K)
     }
     function wall(d,u,v,b,g,th,r,fill,edge,col){
        plane(d-th,()=>rect(u,v,b,g,'',r,edge,K))
        const tr=p(u+b-r,v+r,d),bl=p(u+r,v+g-r,d)
        const begin=[tr[0]+r,tr[1]],end=[bl[0]-r,bl[1]]
        const sweep=(cx,cy,a0,a1)=>range(9,i=>{const theta=lerp(a0,a1,i/8);return p(cx+r*cos(theta),cy+r*sin(theta),d)})
        const lip=[...sweep(u+b-r,v+r,-PI/4,0),...sweep(u+b-r,v+g-r,0,PI/2),...sweep(u+r,v+g-r,PI/2,3*PI/4)]
        poly([...lip,...lip.slice().reverse().map(([x,y])=>[x,y+th])],stops(ctx.createLinearGradient(end[0],0,begin[0],0),[fill,col,fill]),edge,K)
        for(const i of [8,9,17,18]){const [x,y]=lip[i];line(x,y,x,y+th,edge,K*.64)}
     }
     wall(0,0,0,W,H,39,16,paper,rgba(o.ink,.33),mix(paper,o.ink,.059))
     plane(0,()=>{
       rect(0,0,W,H,baseColor,16,B,K)
       rect(12,12,W-24,H-24,paper,9,rgba(o.ink,.27),K)
       for(let i=0;i<4;i++){
         const x=i%2?W-32:32,y=i<2?32:H-32
         rect(x-10,y-10,20,20,baseColor,4,B,K)
         screw(x,y,5,B)
       }
       for(let n=0;n<3;n++)rect(59+n*63,H-35,52,10,'',2,B,K)
     })
     for(const [u,v] of [[15,15],[15,H-15],[W-15,H-15],[W-15,15]]){
       ctx.setLineDash([2*K,4*K])
       line(...p(u,v,0),...p(u,v,frameZ),rgba(o.ink,.21),.8*K)
       ctx.setLineDash([])
     }
     const slot=i=>34+i*o.slotDepth
     const lo=rgba(c(1),.85)
     wall(tray,3,3,W-6,H-6,9,13,c(0),lo,mix(c(0),c(1),.32))
     const strip=(index,active=false)=>{
       const top=slot(index),bh=o.slotDepth-5,mid=top+bh/2
       const color=active?c(0):mix(c(1),c(2),.34)
       const f=active?c(2):c(0)
       rect(16,top,W-32,bh,f,6,active?mix(c(2),'#ffffff',.4):lo,K*.8)
       cap(items[index].name,49,mid,12.5,color,'center',44)
       const length=W-215
       for(let j=0;j<105;j++){
          const m=max(K*.55,strips[index][j]*bh*.47),x=87+length*j/104
          line(x,mid-m,x,mid+m,color,min(length/126,max(1.45,K)),'butt')
       }
       const cutoff=clamp(num(items[index].gain,.8),0,1)
       for(let j=0;j<12;j++)rect(W-102+4.2*j,mid-6,2.7,12,j/12<cutoff?color:rgba(color,.26))
       arc(W-36,mid,6,0,tau,color,K)
       line(W-36,mid,W-36+5*cos(PI*cutoff+PI),mid+5*sin(PI*cutoff+PI),color,K)
     }
     plane(tray,()=>{
       rect(3,3,W-6,H-6,c(0),13,mix(c(1),c(2),.28),K)
       for(let j=0;j<items.length;j++)if(j!==row)strip(j)
       const y=slot(row)
       rect(16,y,W-32,o.slotDepth-5,mix(paper,c(0),.35),5,c(1),K)
       ctx.setLineDash([4,4]);line(28,y+o.slotDepth/2-3,W-28,y+o.slotDepth/2-3,lo,K);ctx.setLineDash([])
     })
     wall(pop,16,slot(row),W-32,o.slotDepth-5,6,6,c(1),c(1),mix(c(1),c(2),.45))
     plane(pop,()=>strip(row,true))
     wall(frameZ,0,0,W,H,6,16,paper,B,baseColor)
     plane(frameZ,()=>{
       ctx.beginPath();ctx.roundRect(0,0,W,H,16);ctx.roundRect(12,30,W-24,H-60,8)
       ctx.fillStyle=baseColor;ctx.fill('evenodd');ink(rgba(o.ink,.74),K)
       for(const u of [16,W-16])for(const v of [15,H-15])screw(u,v,5,B)
       for(let j=0;j<17;j++)rect(43+j*7,10,2.6,10,B,1.3)
       for(let j=0;j<3;j++)rect(W-56-j*23,10,15,10,'',2,B,K)
       for(let j=0;j<3;j++)rect(W-96-j*67,H-21,58,12,'',5,B,K)
       for(let j=0;j<7;j++)circle(ctx,55+j*16,H-15,3.8,j===row?c(2):B)
     })
     if(o.callouts){
      const halfX=w*.465/S,halfY=h*.465/S
      const label=(title,from,side,up,hue=o.ink,placement=.86)=>{
       if(!title)return
       const [x,y]=from
       const fs=clamp((small?9.5:12.2)/S,9,22)
       const xf=side*min(halfX,totalX*.69)
       const yf=up*max(0,min(halfY-fs*.7,totalY*placement*.53))
       const bend=yf-up*fs*1.04
       const end=xf-side*2
       poly([from,[x,bend],[end,bend]],'',rgba(hue,.56),K*.76)
       circle(ctx,x,y,2.35*K,hue)
       const length=min(width(title,fs,500,smallFace,.012),halfX*.58)
       rect(end-(side===1?length:0)-4,yf-.7*fs,length+8,1.4*fs,rgba(paper,.95),1)
       cap(title,end,yf,fs,hue,side<0?'left':'right',halfX*.58)
      }
      label(o.bezelLabel,p(64,15,frameZ),-1,-1)
      label(o.trackLabel,p(69,H-11,tray),-1,1,o.ink,.78)
      label(o.selectedLabel,p(W-60,slot(row)+o.slotDepth*.44,pop),1,-1,c(2),.78)
      label(o.caseLabel,p(W,H*.14,-21),1,1)
     }
     ctx.restore()
    }
  }
}
