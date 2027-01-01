// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "R",
      "src": "",
      "color": "#e93512",
      "ink": "#fef1d9",
      "phase": 0.11,
      "angle": -11
    },
    {
      "name": "A",
      "src": "",
      "color": "#ffd42d",
      "ink": "#191614",
      "phase": 1,
      "angle": 7
    },
    {
      "name": "L",
      "src": "",
      "color": "#163bca",
      "ink": "#fff6e2",
      "phase": 0.41,
      "angle": 11
    },
    {
      "name": "L",
      "src": "",
      "color": "#e93512",
      "ink": "#fff6df",
      "phase": 0.13,
      "angle": -10
    },
    {
      "name": "Y",
      "src": "",
      "color": "#ffd42d",
      "ink": "#191614",
      "phase": 0.96,
      "angle": 12
    }
  ],
  "font": "\"Archivo\", Arial, sans-serif",
  "weight": 900,
  "paper": "#f1efdf",
  "transparent": false,
  "arc": 0.74,
  "inset": 0.052,
  "spacing": 0.05,
  "printSize": 0.74,
  "curve": 0.95,
  "light": 1.07,
  "grain": 0.31,
  "shine": 0.7,
  "shadow": 0.92,
  "tempo": 0,
  "damping": 0.59,
  "spin": 0.63,
  "interactive": true,
  "label": "RALLY",
  "action": "Toss",
  "wrapBelow": 0,
  "splitAfter": 0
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
  const limits={"grain":[0,1,0.01],"weight":[200,950,1],"arc":[0,0.95,0.01],"inset":[0,0.25,0.005],"spacing":[0,0.6,0.01],"printSize":[0.14,1.08,0.01],"curve":[0,1,0.01],"light":[0,1.7,0.01],"shine":[0,1,0.01],"shadow":[0,1,0.01],"tempo":[0,1.8,0.01],"damping":[0.2,0.78,0.01],"spin":[0,2,0.01],"wrapBelow":[0,2000,1],"splitAfter":[0,13,1]}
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
  const host=element('div',root,'view-bounce-lettering')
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
    const images=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(images.has(src))return images.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     images.set(src,picture)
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
    // Browsers can expose dimensions before the pixels are available.
    function decodedPixels(img) {
      let available=false
      const mark=()=>{if(alive&&img.complete&&img.naturalWidth&&img.naturalHeight){available=true;request()}}
      if(img) {
        if(typeof img.decode==='function')img.decode().then(mark,()=>{if(img.complete)mark();else if(alive)on(img,'load',mark,{once:true})})
        else if(img.complete)mark()
        else on(img,'load',mark,{once:true})
      }
      return ()=>available
    }

    const values=(key,n)=>Array.isArray(o[key])?o[key].slice(0,n):[]
    const records=values('items',14)
    if(!records.length)records.push(...defaults.items)
    const chars=records.map((item,i)=>String(item?.name||i+1).slice(0,80))
    const group=String(o.label||chars.join(''))
    const paint=(key,fallback)=>/^#[0-9a-f]{6}$/i.test(key)?key:fallback
    const metric=(key,lo,hi,base)=>Number.isFinite(+key)?clamp(+key,lo,hi):base
    const font=o.weight+' 160px '+o.font
    let measured=0
    try{doc.fonts?.load(font,chars.join('')).then(()=>{if(alive){measured=1;request()}},()=>{})}catch{}
    const make=size=>{const el=element('canvas');el.width=el.height=size;return el}
    const bodies=records.map((entry,i)=>{
      const item=entry||{},fallback=defaults.items[i%defaults.items.length]
      const im=load(item.src)
      return {i,name:chars[i],image:im,ready:decodedPixels(im),base:paint(item.color,fallback.color),
        ink:paint(item.ink,fallback.ink),phase:metric(item.phase,0,1,fallback.phase),lean:metric(item.angle,-180,180,0)*rad,
        y:0,velocity:0,turn:0,manual:0,catchup:0,button:null,active:false}
    })
    // Cache the sphere normals and the light field separately from rotating ink.
    let size=0,lit=null,lookup=null,disk=null
    function surfaces(n) {
      size=n;lit=make(n);disk=make(n);lookup=new Int32Array(n*n)
      const g=lit.getContext('2d'),key=g.createImageData(n,n),d=key.data
      const base=disk.getContext('2d')
      base.fillStyle='#fff';base.beginPath();base.arc(n/2,n/2,n*.498,0,tau);base.fill()
      const rnd=random(314)
      for(let row=0,i=0;row<n;row++){
        const y=2*(row+.5)/n-1
        for(let col=0;col<n;col++,i++){
          const x=2*(col+.5)/n-1,r2=x*x+y*y
          if(r2>=1){lookup[i]=-1;continue}
          const r=sqrt(r2),z=sqrt(1-r2),uv=lerp(1,asin(r)/max(r,.0001),o.curve)/o.printSize
          const u=floor((x*uv+1)*n*.5),v=floor((y*uv+1)*n*.5)
          lookup[i]=u>=0&&u<n&&v>=0&&v<n?4*(v*n+u):-1
          const texture=(rnd()+rnd()+rnd()-1.5)*o.grain
          const dot=-x*.445-y*.702+z*.556+texture*.14
          const spec=max(0,-x*.321-y*.465+z*.824)
          const glint=(pow(spec,19)*.20+pow(spec,140)*.21)*o.shine
          const fresnel=pow(1-z,3)*.33
          const sky=pow(max(0,-y),3)*.047
          const shade=(.04+.56*pow(clamp(.58-dot*.63),1.85)+.055*r2)*o.light
          const rim=.25*pow(clamp(y*.695-z*.52+.32),5)
          const s=clamp(glint+sky+fresnel+rim+texture*.114-shade,-.9,.87)
          const j=4*i
          d[j]=s>0?255:10;d[j+1]=s>0?253:5;d[j+2]=s>0?247:1
          d[j+3]=255*abs(s)*clamp((1-r)*n*.5)
        }
      }
      g.putImageData(key,0,0)
      for(const b of bodies)b.cache=''
    }
    function lettering(b) {
      const ok=b.ready(),token=[size,ok,measured].join('-')
      if(b.cache===token)return
      b.cache=token
      const n=size,photo=b.image,c=make(n),g=c.getContext('2d',{willReadFrequently:true})
      const ds=make(n),base=ds.getContext('2d')
      base.drawImage(disk,0,0);base.globalCompositeOperation='source-in';base.fillStyle=b.base;base.fillRect(0,0,n,n)
      b.disk=ds
      const type=()=>{
        g.fillStyle=b.ink;g.font=font;g.textAlign='left';g.textBaseline='alphabetic'
        const t=g.measureText(b.name),L=t.actualBoundingBoxLeft||0,R=t.actualBoundingBoxRight||t.width,A=t.actualBoundingBoxAscent||113,D=t.actualBoundingBoxDescent||0
        const scale=.94*n/max(A+D,L+R,1)
        g.save();g.translate(n*.5,n*.5);g.scale(scale,scale);g.fillText(b.name,(L-R)/2,(A-D)/2);g.restore()
      }
      if(ok)show(photo,n*.04,n*.04,n*.92,n*.92,'contain',.5,.5,g)
      else type()
      let pixels
      try{pixels=g.getImageData(0,0,n,n).data}
      catch{c.width=n;type();pixels=g.getImageData(0,0,n,n).data}
      const out=g.createImageData(n,n),ink=out.data
      for(let i=0;i<lookup.length;i++){
        const src=lookup[i],k=i*4
        if(src<0)continue
        ink[k]=pixels[src];ink[k+1]=pixels[src+1];ink[k+2]=pixels[src+2];ink[k+3]=pixels[src+3]
      }
      g.putImageData(out,0,0);b.print=c
    }
    const N=bodies.length
    let diameter=1,travel=1,floorY=0,clock=0
    const gravity=6.9
    function announce(b){
      host.dispatchEvent(new win.CustomEvent('bouncepick',{bubbles:true,detail:{index:b.i,name:b.name,src:records[b.i]?.src||''}}))
    }
    function release(b,toss){
      b.drag=null
      if(!reduced&&travel>=.5){
        b.manual=1;b.catchup=0;b.velocity=toss?sqrt(2*gravity*max(.01,1-b.y))*.96:clamp(b.velocity,-2.8,sqrt(2*gravity*max(.001,1-b.y)))
        b.turn=(b.i%2?1:-1)*o.spin
      }
      b.highlight=reduced||travel<.5
      for(const other of bodies)if(other!==b)other.highlight=false
      request();announce(b)
    }
    host.setAttribute('role',o.interactive?'group':'img')
    host.setAttribute('aria-label',group)
    if(o.interactive)for(const b of bodies){
      const button=b.button=element('button',host,'bounce')
      button.type='button';button.setAttribute('aria-label',String(o.action||'')+' '+b.name)
      on(button,'pointerdown',e=>{
        if(e.button!==0||b.drag)return
        const [,py]=point(e)
        button.setPointerCapture(e.pointerId)
        b.drag={id:e.pointerId,start:py,py,stamp:e.timeStamp,y:b.y}
        b.velocity=0;b.highlight=true;b.manual=0;b.turn=0
        request()
      })
      on(button,'pointermove',e=>{
        const d=b.drag
        if(!d||d.id!==e.pointerId)return
        const [,py]=point(e)
        b.velocity=clamp((d.py-py)*1000/max(8,e.timeStamp-d.stamp)/max(travel,1),-4,4)
        d.py=py;d.stamp=e.timeStamp
        if(abs(py-d.start)>3)d.moved=true
        b.y=clamp(d.y+(d.start-py)/max(travel,1))
        request()
      })
      on(button,'pointerup',e=>{
        const d=b.drag
        if(!d||d.id!==e.pointerId)return
        if(e.timeStamp-d.stamp>65)b.velocity=0
        release(b,!d.moved)
      })
      const cancel=e=>{
        if(!b.drag||b.drag.id!==e.pointerId)return
        b.drag=null;b.manual=0;b.highlight=false;b.turn=0;request()
      }
      on(button,'pointercancel',cancel)
      on(button,'lostpointercapture',cancel)
      on(button,'click',e=>{if(e.detail===0&&!b.drag)release(b,true)})
      on(button,'keydown',e=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
        const i=e.key==='Home'?0:e.key==='End'?N-1:mod(b.i+(e.key==='ArrowRight'?1:-1),N)
        e.preventDefault();bodies[i].button.focus({preventScroll:true})
      })
    }
    // External positions are absolute so a scroll reversal replays the same arc.
    let run=null
    on(root,'bounce:phase',ev=>{
     if(ev.target!==root)return
     if(ev.detail==null)run=null
     else{
      const {cycles,stagger=0}=ev.detail
      if(!Number.isFinite(cycles)||!Number.isFinite(stagger))return
      run={cycles,stagger:clamp(stagger,-1,1)}
     }
     request()
    })
    function advance(b,dt){
      const phase=fract(b.phase+(run&&!reduced?run.cycles+run.stagger*b.i:clock*o.tempo))
      const target=4*phase*(1-phase)
      if(b.drag)return
      if(!b.manual||reduced||travel<.5){
        b.manual=0;b.y=target;b.turn=0;return
      }
      if(b.manual===1){
        b.y+=(b.velocity-.5*gravity*dt)*dt
        b.velocity-=gravity*dt
        if(b.y<0){
          b.velocity*=-o.damping
          b.y=0;b.turn*=-o.damping
          if(b.velocity<.34)b.manual=2
        }
        if(b.y>1){b.y=1;b.velocity=min(0,b.velocity)}
      }else{
        b.catchup=min(1,b.catchup+dt*2.35)
        b.y=target*smooth(0,1,b.catchup)
        b.turn*=exp(-dt*12)
        if(b.catchup>=1)b.manual=0
      }
      if(b.manual)animate()
    }
    function shadow(x,y,rx,ry,c,alpha){
      ctx.save();ctx.translate(x,y);ctx.scale(max(.1,rx),max(.1,ry))
      const grad=ctx.createRadialGradient(0,0,0,0,0,1)
      grad.addColorStop(0,rgba(c,alpha))
      grad.addColorStop(.35,rgba(c,.67*alpha))
      grad.addColorStop(.7,rgba(c,.18*alpha))
      grad.addColorStop(1,rgba(c,0))
      ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
    }
    dispose(()=>{for(const b of bodies){if(b.disk)b.disk.width=b.print.width=1}if(lit)lit.width=disk.width=1;lookup=null})
    return (width,height,time,dt,pixelRatio)=>{
      if(!reduced)clock+=dt
      const breakAt=o.splitAfter>0&&o.splitAfter<N?o.splitAfter:ceil(N/2)
      const stacked=o.wrapBelow>0&&w<o.wrapBelow&&N>1&&h/w>.435
      const rows=stacked?2:1,columns=stacked?max(breakAt,N-breakAt):N,rowHeight=h/rows
      const side=w*(1-o.inset*2),full=columns+o.spacing*(columns-1)
      diameter=min(side/full,rowHeight*.72)
      const r=diameter*.5,total=diameter*full,step=diameter*(1+o.spacing)
      const air=max(0,rowHeight-diameter-2*min(w,rowHeight)*.08)
      travel=air*o.arc
      floorY=(rowHeight+diameter+travel)*.5
      const wanted=clamp(ceil(diameter*pixelRatio*1.35/32)*32,96,672)
      if(wanted!==size)surfaces(wanted)
      if(!o.transparent){
        const c=paint(o.paper,defaults.paper)
        const grad=ctx.createLinearGradient(0,0,0,h)
        grad.addColorStop(0,mix(c,'#4e4a3e',.058*o.light));grad.addColorStop(.7,c)
        grad.addColorStop(1,mix(c,'#fffdf4',.14*o.light));ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
      }
      for(const b of bodies){
        advance(b,dt);lettering(b)
        const row=stacked&&b.i>=breakAt?1:0,runSize=stacked?(row?N-breakAt:breakAt):N
        const width=diameter+(runSize-1)*step,contact=floorY+rowHeight*row
        b.x=(w-width)*.5+r+(b.i-row*breakAt)*step
        b.cy=contact-r-travel*b.y
        const z=travel*b.y/max(1,r)
        if(o.shadow){
          const amount=o.shadow/(1+.53*z)
          shadow(b.x+r*(.26+.2*z),contact-r*.063,r*(1.16+.38*z),r*(.255+.17*z),'#28191a',.39*amount)
          shadow(b.x+r*.07,contact,r*.72,r*.133,b.base,.28*amount*exp(-z))
          shadow(b.x+r*.01,contact-r*.015,r*.53,r*.094,'#27140b',.86*o.shadow*exp(-z*4.5))
        }
      }
      for(const b of bodies){
        const angle=b.lean+(reduced?0:(b.i%2?1:-1)*o.spin*.29*(b.y-.48)+b.turn*b.y)
        ctx.save();ctx.translate(b.x,b.cy)
        for(const layer of [b.disk,b.print,lit]){
          if(layer===b.print)ctx.rotate(angle)
          ctx.drawImage(layer,-r,-r,diameter,diameter)
          if(layer===b.print)ctx.rotate(-angle)
        }
        if(b.highlight){
          ctx.beginPath();ctx.arc(0,0,r*.91,0,tau);ctx.strokeStyle=b.ink;ctx.lineWidth=max(1,r*.029);ctx.stroke()
        }
        ctx.restore()
        if(b.button){
          const hit=max(diameter,min(step,42))
          b.button.style.width=b.button.style.height=hit+'px'
          b.button.style.transform='translate3d('+(b.x-hit*.5)+'px,'+(b.cy-hit*.5)+'px,0)'
        }
      }
      if(!reduced&&o.tempo>0&&travel>.2)animate()
    }
  }
}
