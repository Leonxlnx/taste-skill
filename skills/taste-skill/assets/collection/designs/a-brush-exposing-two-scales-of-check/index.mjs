// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.064,
  "follow": true,
  "returnHome": true,
  "label": "Paint once for fine check, again for a large woven pattern",
  "paper": "#dbcbae",
  "ink": "#d42a0d",
  "colors": [
    "#122031",
    "#fff6cd",
    "#2759ad",
    "#c9dfef"
  ],
  "title": "Double weave",
  "weight": 667,
  "spacing": -0.05,
  "brush": 0.157,
  "detail": 57,
  "repeat": 11,
  "warp": 0.451,
  "stroke": 0.027,
  "size": 0.137,
  "seed": 312,
  "grain": 0.314,
  "demo": true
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
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"weight":[200,900,10],"spacing":[-0.116,0.01,0.001],"brush":[0.043,0.31,0.002],"detail":[15,98,1],"repeat":[2,36,1],"warp":[0,1.3,0.005],"stroke":[0,0.09,0.001],"size":[0.034,0.215,0.001]}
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
  const host=element('div',root,'view-a-brush-exposing-two-scales-of-check')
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

    const base=element('canvas'),one=element('canvas'),two=element('canvas'),before=element('canvas'),target=element('canvas'),texture=element('canvas')
    let last='',start=null,marked=false
    function weave(tile,coarse){
     const g=tile.getContext('2d')
     const a=tile.width,b=tile.height
     const d=max(a,b)/(coarse?o.repeat:o.detail)
     if(!coarse){
       g.fillStyle=c(1);g.fillRect(0,0,a,b);g.fillStyle=c(0)
       for(let j=0;j*d<b;j++)for(let i=j%2;i*d<a;i+=2){
        g.fillRect(round(i*d),round(j*d),round((i+1)*d)-round(i*d),round((j+1)*d)-round(j*d))
       }
       return
     }
     const pixels=g.createImageData(a,b),dta=pixels.data,A=rgb(c(2)),B=rgb(c(3)),k=o.warp
     for(let j=0,h=0;j<b;j++)for(let i=0;i<a;i++){
        const x=i/a-.5,y=j/b-.5
        const u=i/d+k*(1.16*sin(x*5.49+y*5.41)+.339*cos(11*y-3.23*x))
        const v=j/d+k*(1.2*sin(x*7.262+y*3.721)+.476*sin(y*7.849))
        const tone=mod(floor(u)+floor(v),2)===0?A:B
        const fold=clamp(.798+.15*cos(y*8.01+x*7.11)+.097*sin(13*x-6*y))
        dta[h++]=tone[0]*fold;dta[h++]=tone[1]*fold;dta[h++]=tone[2]*fold;dta[h++]=255
     }
     g.putImageData(pixels,0,0)
    }
    function stroke(tile,a,b,r){
     const g=tile.getContext('2d')
     g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineCap='round';g.lineWidth=r*2;g.stroke()
    }
    function mark(x,y){
     const X=one.width,Y=one.height,R=min(X,Y)*o.brush
     if(!start){
       const f=before.getContext('2d');f.clearRect(0,0,X,Y);f.drawImage(one,0,0);start=[x,y]
     }
     const pos=[x,y]
     stroke(one,start,pos,R)
     const p=target.getContext('2d');p.clearRect(0,0,X,Y)
     stroke(target,start,pos,R*.77)
     p.globalCompositeOperation='destination-in';p.drawImage(before,0,0);p.globalCompositeOperation='source-over'
     two.getContext('2d').drawImage(target,0,0)
     start=pos;marked=true
    }
    function reset(){
     for(const tile of [one,two,before])tile.getContext('2d').clearRect(0,0,tile.width,tile.height)
     start=null;marked=false;request()
    }
    if(o.follow){
     on(host,'dblclick',reset)
     for(const evt of ['pointerup','pointerdown','pointerleave','pointercancel','blur'])on(host,evt,()=>{start=null})
     on(host,'keydown',e=>{if(e.key==='Escape')reset();if(e.key==='Enter'||e.key===' '){e.preventDefault();start=null}})
    }
    return (w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt)
     const q=min(ratio,sqrt(1680000/w/h)),W=max(1,round(w*q)),H=max(1,round(h*q)),key=W+'/'+H
     if(key!==last){
       last=key
       for(const tile of [base,one,two,before,target,texture]){
         const tmp=marked&&(tile===one||tile===two)?element('canvas'):null
         if(tmp){tmp.width=tile.width;tmp.height=tile.height;tmp.getContext('2d').drawImage(tile,0,0)}
         tile.width=W;tile.height=H
         if(tmp)tile.getContext('2d').drawImage(tmp,0,0,W,H)
       }
       weave(base,false);weave(texture,true);start=null
       if(o.demo&&!marked){
         for(let i=0;i<=62;i++)mark((i/62*1.14-.07)*W,(.484+.211*sin(i/62*tau*1.84+.391))*H)
         start=null
         for(let i=0;i<=61;i++)mark((1.14-i/61*1.19)*W,(.527+.203*sin(i/61*tau+.174))*H)
         start=null
       }
     }
     if(engaged&&a>.03)mark(x*W,y*H)
     rect(0,0,w,h,paper)
     const g=target.getContext('2d')
     for(const [tile,mask] of [[base,one],[texture,two]]){
       g.clearRect(0,0,W,H);g.drawImage(tile,0,0)
       g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);g.globalCompositeOperation='source-over'
       ctx.drawImage(target,0,0,w,h)
     }
     const S=min(w*o.size,h*.284)
     const fontSize=min(S,S*w*.86/max(1,width(o.title,S,o.weight,face,o.spacing)))
     ctx.font=o.weight+' '+fontSize+'px '+face;ctx.textBaseline='middle';ctx.textAlign='center'
     ctx.letterSpacing=o.spacing*fontSize+'px'
     if(o.stroke){ctx.lineJoin='round';ctx.lineWidth=fontSize*o.stroke*2;ctx.strokeStyle=paper;ctx.strokeText(o.title,w*.5,h*.5)}
     ctx.fillStyle=o.ink;ctx.fillText(o.title,w*.5,h*.5)
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
