// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "paper": "#16131c",
  "ink": "#f7f5eb",
  "colors": [
    "#ff6a3d",
    "#dedcff",
    "#a2c3ff",
    "#ce9bea"
  ],
  "flare": "#fff2a1",
  "glow": "#ff793f",
  "items": [
    {
      "name": "Production",
      "value": 684
    },
    {
      "name": "Research",
      "value": 180
    },
    {
      "name": "Publishing",
      "value": 82
    },
    {
      "name": "Other",
      "value": 54
    }
  ],
  "active": 1,
  "thickness": 0.31,
  "separation": 4.7,
  "halo": 0.62,
  "radius": 0.4,
  "start": -91,
  "angle": -46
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
  const limits={"angle":[-180,180,1],"active":[1,20,1],"thickness":[0.08,0.54,0.01],"separation":[0,18,0.1],"halo":[0,1,0.01],"radius":[0.18,0.49,0.005],"start":[-180,180,1]}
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
  const host=element('div',root,'view-glowing-segmented-breakdown')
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
    const list=values('items',20),n=list.length,total=list.reduce((s,t)=>s+max(0,num(t.value)),0)
    let offset=0,zones=[],cx=0,cy=0,outer=0,inner=0
    const pct=i=>total?max(0,num(list[i].value))/total:0
    const segments=list.map((d,i)=>{const a=offset;offset+=pct(i)*tau;return [a,offset]})
    const pick=cursor(n,o.active-1,(x,y)=>{
     for(const [x0,y0,x1,y1,i] of zones)if(x>=x0&&x<x1&&y>=y0&&y<y1)return i
     const d=hypot(x-cx,y-cy)
     if(d>outer+9||d<inner-7)return -1
     const a=mod(atan2(y-cy,x-cx)-o.start*rad,tau)
     return segments.findIndex(([s,e])=>a>=s&&a<e)
    },i=>list[i].name+', '+format(100*pct(i),1)+' percent. '+list[i].value+' of '+total,{name:'Category share'})
    return (w,h)=>{
     rect(0,0,w,h,paper)
     const stack=w<h*1.12,cols=stack?2:1,rows=ceil(n/cols)
     const step=min(stack?h*.28/rows:h*.75/rows,min(w,h)*.081)
     const lh=rows*step
     const H=stack?h-lh-h*.046:h
     cx=stack?w*.5:w*.346;cy=H*.5
     outer=min(stack?w:w*.667,H)*o.radius;inner=outer*(1-o.thickness)
     const chosen=pick()
     for(let k=0;k<n;k++){
       const i=(k+chosen+1)%n,[s,e]=segments[i],df=e-s
       if(df<=0)continue
       const gap=n>1?min(df*.22,o.separation*rad/2):0
       const a=o.start*rad+s+gap,b=o.start*rad+e-gap
       const hot=i===chosen,ri=inner,ro=outer
       const r=min((ro-ri)*.12,.235*ri*(b-a),ro-ri-1)
       const xy=(q,phi)=>[cx+q*cos(phi),cy+q*sin(phi)]
       const e1=r/ro,e2=r/ri
       ctx.beginPath()
       ctx.arc(cx,cy,ro,a+e1,b-e1)
       ctx.quadraticCurveTo(...xy(ro,b),...xy(ro-r,b))
       ctx.lineTo(...xy(ri+r,b));ctx.quadraticCurveTo(...xy(ri,b),...xy(ri,b-e2))
       ctx.arc(cx,cy,ri,b-e2,a+e2,true)
       ctx.quadraticCurveTo(...xy(ri,a),...xy(ri+r,a))
       ctx.lineTo(...xy(ro-r,a));ctx.quadraticCurveTo(...xy(ro,a),...xy(ro,a+e1))
       ctx.closePath()
       if(hot){
         const u=o.angle*rad,g=ctx.createLinearGradient(...xy(ro,u+PI),...xy(ro,u))
         ctx.fillStyle=stops(g,[c(i),mix(c(i),o.flare,.38),o.flare])
         ctx.shadowBlur=o.halo*ro*.22*ratio;ctx.shadowColor=rgba(o.glow,.85)
         ctx.fill();ctx.shadowBlur=o.halo*ro*.035*ratio;ctx.fill();ctx.shadowBlur=0
       }else{ctx.fillStyle=mix(paper,c(i),.48);ctx.fill()}
       ink(rgba(hot?o.ink:c(i),hot?.96:.63),max(.66,outer*.006))
     }
     txt(format(100*pct(chosen))+'%',cx,cy-inner*.066,inner*.575,o.ink,630,'center',inner*1.68,face,-.055)
     txt(list[chosen].name,cx,cy+inner*.346,inner*.168,o.ink,460,'center',inner*1.34)
     zones=[]
     for(let i=0;i<n;i++){
       const x=stack?w*(.096+(i%2)*.43):w*.676
       const y=(stack?H:(h-lh)*.5)+(floor(i/cols)+.5)*step
       const ww=stack?w*.355:w*.256
       const point=min(step*.117,w*.008),size=min(step*.43,ww*.112)
       circle(ctx,x,y,point,c(i))
       const color=i===chosen?o.ink:mix(paper,o.ink,.65)
       txt(list[i].name,x+point*2.7,y,size,color,485,'left',ww*.61)
       txt(format(pct(i)*100)+'%',x+ww,y,size,color,535,'right',ww*.24)
       zones.push([x-point*2,y-step*.5,x+ww+point,y+step*.5,i])
     }
    }
  }
}
