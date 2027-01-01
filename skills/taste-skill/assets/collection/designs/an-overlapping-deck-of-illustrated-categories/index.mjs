// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "label": "The reef by night",
  "first": 3,
  "wrap": true,
  "swipe": 0.28,
  "duration": 0.8,
  "items": [
    {
      "name": "Seals",
      "src": "media/fluent-reef/seal.png"
    },
    {
      "name": "Turtles",
      "src": "media/fluent-reef/turtle.png"
    },
    {
      "name": "Jellies",
      "src": "media/fluent-reef/jellyfish.png"
    },
    {
      "name": "Dolphins",
      "src": "media/fluent-reef/dolphin.png"
    },
    {
      "name": "Reef fish",
      "src": "media/fluent-reef/tropical-fish.png"
    },
    {
      "name": "Shrimps",
      "src": "media/fluent-reef/shrimp.png"
    },
    {
      "name": "Crabs",
      "src": "media/fluent-reef/crab.png"
    }
  ],
  "paper": "#d4e5e4",
  "ink": "#f6f7f9",
  "colors": [
    "#467c83",
    "#5bad91",
    "#6b69b0",
    "#268bbf",
    "#4260b7",
    "#c68576",
    "#a44961"
  ],
  "showType": true,
  "count": 5,
  "aspect": 0.738,
  "size": 0.743,
  "shoulder": 0.63,
  "radius": 0.117,
  "artSize": 1.04,
  "vivid": 1.5,
  "haze": 0.62,
  "shadow": 0.37,
  "drift": 0.022,
  "speed": 0.43,
  "lineup": false,
  "transparent": false,
  "narrowColumns": 2,
  "lean": 0.104,
  "lift": 0.098,
  "intro": true,
  "rowPitch": 0.73,
  "weight": 600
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
  const limits={"speed":[0,4,0.05],"first":[1,25,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"size":[0.34,0.83,0.01],"aspect":[0.53,1.44,0.01],"count":[1,11,1],"shoulder":[0.2,1.13,0.01],"radius":[0,0.48,0.001],"artSize":[0.6,1.72,0.01],"vivid":[0.53,2.1,0.01],"haze":[0,1,0.01],"shadow":[0,0.94,0.01],"drift":[0,0.08,0.001],"lean":[0,0.27,0.001],"lift":[0,0.19,0.001],"rowPitch":[0.62,1,0.01],"narrowColumns":[1,6,1],"weight":[100,950,1]}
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
  const host=element('div',root,'view-an-overlapping-deck-of-illustrated-categories')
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
    const imageCache=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(imageCache.has(src))return imageCache.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     imageCache.set(src,picture)
     picture.src=src
     return picture
    }
    function show(image,x,y,w,h,fit='cover',posX=.5,posY=.5,context=ctx){
     if(!(image?.naturalWidth&&image.naturalHeight&&w>0&&h>0))return false
     const iw=image.naturalWidth,ih=image.naturalHeight
     const k=(fit==='contain'?min:max)(w/iw,h/ih)
     const a=min(w/k,iw),b=min(h/k,ih)
     context.drawImage(image,(iw-a)*posX,(ih-b)*posY,a,b,x+(w-a*k)*posX,y+(h-b*k)*posY,a*k,b*k)
     return true
    }
    function corner(x,y,w,h,r=0,context=ctx){
     context.beginPath()
     if(r>0)context.roundRect(x,y,w,h,min(r,w*.5,h*.5))
     else context.rect(x,y,w,h)
    }
    function crop(image,x,y,w,h,r=0,fit='cover',posX=.5,posY=.5){
     if(!(w>0&&h>0))return
     ctx.save();corner(x,y,w,h,r);ctx.clip();show(image,x,y,w,h,fit,posX,posY);ctx.restore()
    }
    const items=values('items',25).map((s,i)=>({...s,art:load(s),i}))
    const N=items.length

    // A second presentation keeps every category addressable. Transparent subjects
    // share a shelf instead of each inheriting a full card. Rows close from the back.
    if(o.lineup&&N){
      let active=-1,phase=0,px=0,py=0,tx=0,ty=0
      host.setAttribute('role','group')
      host.setAttribute('aria-label',o.label||'Subjects')
      const actors=items.map((s,i)=>{
        const b=element('button',host,'lineup-part')
        b.type='button'; b.dataset.item=String(i)
        b.setAttribute('aria-label',s.name||String(i+1))
        const tag=element('span',b)
        tag.textContent=s.name||'';tag.hidden=!o.showType
        tag.style.fontFamily=o.font;tag.style.color=o.ink;tag.style.background=c(i)
        const entering=()=>{active=i;request()},leaving=()=>{if(active===i){active=-1;request()}}
        on(b,'pointerenter',e=>{if(e.pointerType!=='touch')entering()})
        on(b,'pointerleave',leaving);on(b,'focus',entering);on(b,'blur',leaving)
        on(b,'click',()=>host.dispatchEvent(new win.CustomEvent('deck:choose',{bubbles:true,detail:{index:i,name:s.name}})))
        on(b,'keydown',e=>{
          const dir=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0
          if(dir){e.preventDefault();actors[mod(i+dir,N)].b.focus()}
        })
        return {i,s,b,tag,rise:0,velocity:0}
      })
      on(host,'pointermove',e=>{
        if(e.pointerType==='touch'||reduced)return
        const [x,y]=point(e);tx=clamp(x/w-.5,-.5,.5);ty=clamp(y/h-.5,-.5,.5);request()
      })
      on(host,'pointerleave',()=>{tx=ty=0;request()})
      on(root,'deck:travel',e=>{
        const p=e.detail?.progress
        if(Number.isFinite(p)){phase=clamp(p);request()}
      })
      const oscillate=(a,point,dt)=>{
        if(reduced){a.rise=a.velocity=0;return}
        const m=Math.max(1,Math.ceil(dt*120)),step=dt/m
        for(let i=0;i<m;i++){
          a.velocity+=((point-a.rise)*219-a.velocity*23)*step
          a.rise+=a.velocity*step
        }
        if(abs(a.rise-point)+abs(a.velocity)*.03>.002)animate()
        else{a.rise=point;a.velocity=0}
      }
      return(w,h,t,dt)=>{
        if(!o.transparent)rect(0,0,w,h,paper)
        const maxCols=w/h<1.38?o.narrowColumns:o.count
        const rows=Math.ceil(N/maxCols),cols=Math.ceil(N/rows)
        const v=reduced?1:1-exp(-11*dt)
        px=lerp(px,reduced?0:tx,v);py=lerp(py,reduced?0:ty,v)
        if(!reduced&&(abs(tx-px)+abs(ty-py))>.001)animate()
        const frontToBack=1+(rows-1)*o.rowPitch,H=h/frontToBack
        for(const a of actors){
          const {b,i,s,tag}=a,row=Math.floor(i/cols),col=i%cols
          const entries=min(cols,N-row*cols),slot=w/entries
          const photoRatio=s.art?.naturalWidth/s.art?.naturalHeight||o.aspect
          const higher=(col+row)%2===0
          const parity=higher?-1:1
          const undulate=sin(13.45*i+.3)
          oscillate(a,active===i?1:0,dt)
          const focus=a.rise
          const par=reduced?0:phase
          const cut=smooth(0,1,clamp((wall/(o.duration||.8)-i/max(1,N)*.31)*1.25))
          const enter=reduced||!o.intro?1:cut
          if(enter<1)animate()
          const recoil=1-enter
          const scale=1+focus*o.lift*.46
          const baseSize=clamp(min(w/cols*.122,H*.118),12,38)
          const rowsize=o.showType?max(1,H*(rows>1&&row+1<rows?o.rowPitch:1)-baseSize*1.6):H*1.12
          const height=min(slot*o.artSize/photoRatio,rowsize)*(higher?1:.91)*scale
          const width=height*photoRatio
          const top=row*o.rowPitch*H
          const bottom=top+H
          const allowance=o.showType?max(.074*H,baseSize*1.25)+max(0,H-baseSize*1.6-height/scale)*.44:0
          const dx=slot*(.035*undulate+px*o.drift*2.7*(1+i%3))
          const dy=H*o.drift*(reduced?0:sin(t*3.1+i*3.9)*.58+py*parity)
          const angle=o.lean*parity*(.28+cos(i*13.9)*.38+focus*.6+recoil)
          const x=slot*(.5+col)+dx+par*parity*slot*.18
          const y=bottom-allowance+height*(.135+recoil*.53+par*(.17+.24*(1+undulate)) -focus*o.lift*.84)+dy
          ctx.save()
          ctx.translate(x,y)
          ctx.rotate(angle)
          if(s.art?.naturalWidth)ctx.drawImage(s.art,-width*.5,-height,width,height)
          ctx.restore()
          // Base the hit area on the resting portrait. Neither a spring nor the entrance may move a keyboard target away from the visitor.
          const touchTop=clamp(bottom-allowance-.865*height/scale,top,bottom-H*.27)
          const touchBottom=row+1===rows?bottom:top+H*(o.rowPitch+.11)
          const tagLift=height*(.11+.45*focus*o.lift)
          b.style.left=(100*col/entries)+'%';b.style.width=(100/entries)+'%'
          b.style.top=touchTop+'px';b.style.height=max(24,touchBottom-touchTop)+'px'
          if(o.showType){
            const weight=o.weight||600
            const title=tag.textContent||''
            const original=ctx.font
            ctx.font=weight+' 100px '+o.font
            const em=ctx.measureText(title).width/100+1.6
            ctx.font=original
            const labelSize=min(baseSize,slot*.9/em)
            const extra=max(0,(slot-em*labelSize)*.46)
            const shift=clamp(slot*parity*.09+dx*.53,-extra,extra)
            const pad=clamp(max(tagLift*.59,labelSize*1.43),0,H*.32)
            tag.style.transform='translate(calc(-50% + '+shift+'px),50%) rotate('+((-parity*4)+focus*parity*6)+'deg)'
            tag.style.bottom=(touchBottom-bottom+allowance+pad*.28)+'px'
            tag.style.fontSize=labelSize+'px';tag.style.fontWeight=String(weight)
          }
        }
      }
    }

    let now=clamp(round(o.first)-1,0,N-1),target=now,position=now,previous=now,down=null,dragged=false,progress=1
    const within=(i,n=N)=>mod(i+n/2,n)-n/2
    const offset=(i,v=position)=>o.wrap?within(i-v):i-v
    let hitAreas=[]
    function hit(i,x,y,W,H,rotation=0){
      if(!(W>0&&H>0))return
      const ca=cos(rotation),sa=sin(rotation)
      hitAreas.push([i,(a,b)=>abs((a-x)*ca+(b-y)*sa)<=W*.5&&abs((b-y)*ca-(a-x)*sa)<=H*.5])
    }
    function under(x,y){
     for(let i=hitAreas.length-1;i>=0;i--)if(hitAreas[i][1](x,y))return hitAreas[i][0]
     return -1
    }
    function announce(){
      host.setAttribute('aria-valuenow',String(now+1))
      host.setAttribute('aria-valuetext',(now+1)+' / '+N+' · '+String(items[now].name||''))
    }
    function seek(k,exact=false){
     const step=round(k)
     const old=now
     now=o.wrap?mod(step,N):clamp(step,0,N-1)
     if(now!==old){previous=old;progress=reduced?1:0;announce()}
     target=o.wrap?(exact?step:position+within(now-position)):now
     if(reduced)position=target
     request()
    }
    function move(delta){seek(round(target)+delta,true)}
    function advance(dt){
     const ease=reduced?1:1-exp(-8*dt/o.duration)
     if(!down||!dragged)position=lerp(position,target,ease)
     progress=reduced?1:clamp(progress+dt/o.duration)
     if((!down&&abs(position-target)>.00025)||progress<1)animate()
     else if(!down){position=now;target=now}
     hitAreas=[]
     return smooth(0,1,progress)
    }
    host.tabIndex=0
    host.style.cursor='pointer'
    host.style.touchAction='pan-y'
    host.setAttribute('role','slider')
    host.setAttribute('aria-label',o.label||'Gallery')
    host.setAttribute('aria-valuemin','1');host.setAttribute('aria-valuemax',String(N))
    announce()
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     if(e.key==='End'||e.key==='Home')seek(e.key==='Home'?0:N-1)
     else if(e.key==='ArrowRight'||e.key==='ArrowUp'||e.key===' ')move(1)
     else if(e.key==='ArrowLeft'||e.key==='ArrowDown')move(-1)
     else return
     e.preventDefault()
    })
    on(host,'pointerdown',e=>{
     if(e.button!==0||down)return
     const [x,y]=point(e)
     down={p:e.pointerId,x,y,pos:position}
     dragged=false
     host.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e),dx=x-down.x
     if(!dragged&&abs(dx)<6)return
     dragged=true;host.style.cursor='grabbing'
     const v=down.pos-dx/max(54,w*o.swipe)
     position=o.wrap?v:clamp(v,0,N-1)
     seek(round(position),true)
     if(!reduced)position=o.wrap?v:clamp(v,0,N-1)
     request()
    })
    on(host,'pointerup',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e)
     down=null;host.style.cursor='pointer'
     if(dragged)seek(round(position),true)
     else{
       const i=under(x,y)
       if(i>=0&&i!==now)seek(i)
       else if(!o.wrap&&now===N-1&&x>=w*.5)move(-1)
       else if(!o.wrap&&now===0&&x<w*.5)move(1)
       else move(x<w*.5?-1:1)
     }
    })
    on(host,'lostpointercapture',e=>{if(down&&down.p===e.pointerId){down=null;host.style.cursor='pointer';seek(round(position),true)}})
    const plates=new Map()
    function ambience(art,strength=1){
     if(!art?.naturalWidth||strength<=.001)return
     if(!plates.has(art)){
       const tile=element('canvas'),s=tile.getContext('2d')
       tile.width=66;tile.height=46
       show(art,0,0,tile.width,tile.height,'cover',.5,.5,s)
       const glass=element('canvas'),e=glass.getContext('2d')
       glass.width=66;glass.height=46
       e.filter='blur(8px) saturate('+o.vivid+')'
       e.drawImage(tile,-6,-6,78,58)
       plates.set(art,glass)
     }
     ctx.save();ctx.globalAlpha*=strength
     ctx.drawImage(plates.get(art),0,0,w,h)
     ctx.restore()
    }
    return(w,h,t,dt)=>{
     const v=advance(dt),D=min(w,h),X=w*.5,Y=h*.5
     rect(0,0,w,h,paper)
     if(v<1)ambience(items[previous].art,(1-v)*o.haze)
     ambience(items[now].art,v*o.haze)
     const H=min(h*o.size,w*.543/o.aspect),half=(o.count-1)*.5
     for(const s of [...items].sort((a,b)=>abs(offset(b.i))-abs(offset(a.i)))){
       const k=offset(s.i),d=abs(k),alpha=1-smooth(half,half+.81,d)
       if(alpha<.002)continue
       const W=H*o.aspect,depth=1/(1+d*.221),sw=depth*W,sh=depth*H
       const x=X+W*o.shoulder*(Math.sign(k)*pow(d,.849)),y=Y+.017*d*sh
       const radius=sw*o.radius,bg=c(s.i),inset=sh*.047
       const shift=sin(t*2.53+s.i*.891)*o.drift*sh
       hit(s.i,x,y,sw,sh)
       if(x-sw*.5>w||x+sw*.5<0)continue
       ctx.save();ctx.translate(x,y)
       ctx.globalAlpha=alpha
       const paint=stops(ctx.createLinearGradient(0,-sh*.5,0,sh*.5),[mix(bg,'#ffffff',.47),bg,mix(bg,'#050528',.751)])
       ctx.shadowBlur=H*.074*ratio;ctx.shadowOffsetY=H*.038*ratio;ctx.shadowColor=rgba('#141038',o.shadow)
       rect(-sw*.5,-sh*.5,sw,sh,paint,radius)
       ctx.shadowColor='transparent'
       ctx.save();corner(-sw*.5,-sh*.5,sw,sh,radius);ctx.clip()
       const left=clamp(k,-1,1)*sw*.068
       const K=sw*o.artSize,L=sh*.736*o.artSize
       show(s.art,-K*.5+left,-L*.5-(o.showType?inset:0)+shift,K,L,'contain')
       const shade=stops(ctx.createLinearGradient(0,.15*sh,0,.53*sh),[rgba('#060723',0),rgba('#060723',.432)])
       rect(-sw*.5,-sh*.5,sw,sh,shade)
       ctx.restore()
       rect(-sw*.5,-sh*.5,sw,sh,'',radius,rgba('#ffffff',.418),1)
       if(o.showType)txt(s.name,left*1.3,sh*.372,sh*.082,o.ink,525,'center',sw*(d<.5?.92:.61))
       ctx.restore()
     }
    }
  }
}
