// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/receiver/boombox.webp",
  "eyes": [
    {
      "name": "Left speaker",
      "x": 0.145,
      "y": 0.503,
      "width": 0.179,
      "height": 0.293,
      "angle": 15,
      "skew": 0.12,
      "pupil": 0.63,
      "travelX": 0.86,
      "travelY": 0.76,
      "delay": 0,
      "lashCount": 0
    },
    {
      "name": "Right speaker",
      "x": 0.749,
      "y": 0.751,
      "width": 0.179,
      "height": 0.293,
      "angle": 15,
      "skew": 0.12,
      "pupil": 0.63,
      "travelX": 0.86,
      "travelY": 0.76,
      "delay": 0.033,
      "lashCount": 0
    }
  ],
  "artwork": "image",
  "fit": "contain",
  "scale": 0.934,
  "focusX": 0.5,
  "focusY": 0.5,
  "label": "Move the eyes",
  "paper": "#F8D247",
  "transparent": false,
  "shadow": 0.37,
  "white": "#FFFDF5",
  "ink": "#17130E",
  "lid": "#FFFDF5",
  "iris": "#2862E7",
  "irisWidth": 0.18,
  "glint": 0.18,
  "outline": 0.027,
  "roundness": 0.94,
  "word": "LOOK",
  "font": "\"Anton\", Impact, sans-serif",
  "wordColor": "#131316",
  "autoLetters": true,
  "pointerX": 0.71,
  "pointerY": 0.37,
  "lag": 0.082,
  "follow": true,
  "returnHome": true,
  "convergence": 0.26,
  "blink": 0,
  "interval": 4.7,
  "duration": 0.32,
  "decoration": false,
  "headroom": 0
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
  const limits={"scale":[0.25,1,0.005],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"shadow":[0,1,0.01],"irisWidth":[0,0.9,0.01],"glint":[0,0.41,0.01],"outline":[0,0.13,0.001],"roundness":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.6,0.005],"convergence":[0,1,0.01],"blink":[0,1,0.005],"interval":[0,18,0.1],"duration":[0.12,1.4,0.01],"headroom":[0,1.3,0.005]}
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
  const host=element('div',root,'view-tracking-eyes')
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
    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const word=(s,d='')=>typeof s==='string'&&s.trim()||d
    const num=(n,d=0)=>Number.isFinite(Number(n))?Number(n):d
    const eyes=values('eyes',12,1).map((s,i)=>({
     name:word(s?.name,'Eye '+(i+1)),
     x:clamp(num(s?.x,.5)),y:clamp(num(s?.y,.5)),
     width:clamp(num(s?.width,.16),.005,1),height:clamp(num(s?.height,.24),.005,1),
     angle:num(s?.angle)*rad,skew:clamp(num(s?.skew),-.8,.8),
     delay:clamp(num(s?.delay),0,.45),lashCount:clamp(round(num(s?.lashCount)),0,9),
     pupil:clamp(num(s?.pupil,.6),.04,1),
     travelX:clamp(num(s?.travelX,.8)),travelY:clamp(num(s?.travelY,.8))
    }))
    const button=element(o.decoration?'span':'button',host,'gaze')
    if(!o.decoration){
    button.type='button';button.setAttribute('aria-label',word(o.label,defaults.label))
    button.setAttribute('aria-description','Use the arrow keys to direct the gaze. Press Space to blink or a number to wink. Use the bracket keys to wink each eye in turn.')
    }else{host.setAttribute('aria-hidden','true');button.style.cssText='cursor:inherit;pointer-events:none'}
    const status=element('span',button,'answer')
    status.setAttribute('role','status')
    const art=new win.Image()
    let imageReady=false,useWord=o.artwork==='word'||!word(o.image),dirtyLayout=true
    if(!useWord){
     host.setAttribute('aria-busy','true')
     const ready=()=>{
       imageReady=art.naturalWidth>0
       if(!imageReady)useWord=true
       host.removeAttribute('aria-busy');dirtyLayout=true;request()
     }
     on(art,'load',ready);on(art,'error',ready)
     dispose(()=>art.removeAttribute('src'))
     art.src=o.image
    }
    const face=word(o.font,defaults.font),copy=word(o.word,defaults.word).slice(0,170)
    const font='400 320px '+face
    const glyph=element('canvas'),mask=glyph.getContext('2d',{willReadFrequently:true})
    dispose(()=>{glyph.width=glyph.height=1})
    if(doc.fonts){
     const ready=()=>{if(alive){dirtyLayout=true;request()}}
     try{doc.fonts.load(font,copy).then(ready,ready)}catch{}
    }
    const start=[o.pointerX,o.pointerY],aim=start.slice(),look=start.slice()
    let timer=0,lastEye=-1,closure=null,drag=null,items=[],frame,lastW=0,lastH=0
    function clear(){
     if(timer){win.clearTimeout(timer);timer=0}
    }
    dispose(clear)
    function blink(index=-1){
     clear()
     if(!reduced){closure={index,elapsed:-1};request()}
     if(index>=0){lastEye=index;status.textContent=items[index].name}
     else status.textContent='Blink'
     host.dispatchEvent(new win.CustomEvent('eyeblink',{bubbles:true,detail:{
       index,name:items[index]?.name||''
     }}))
    }
    function plan(){
     if(timer||!visible||reduced||closure||!o.interval||o.blink>=1||doc.hidden)return
     timer=win.setTimeout(()=>{
       timer=0
       if(alive&&!reduced&&!doc.hidden&&visible){closure={index:-1,elapsed:-1};request()}
     },o.interval*1000)
    }
    on(doc,'visibilitychange',()=>{
     if(doc.hidden){clear();closure=null}
     else request()
    })
    if(win.IntersectionObserver){
     const observe=new win.IntersectionObserver(records=>{
       if(records.at(-1)?.isIntersecting)request()
       else{clear();closure=null}
     })
     observe.observe(host);dispose(()=>observe.disconnect())
    }
    function target(x,y){
     aim[0]=clamp(x);aim[1]=clamp(y)
     request()
    }
    function rest(){if(o.returnHome)target(...start)}
    function trace(e){
     if(!o.follow)return
     const [x,y]=point(e);target(x/w,y/h)
    }
    function hit(x,y){
     let id=-1,dist=Infinity
     for(const [i,s] of items.entries()){
       const [u,v]=local(s,x-s.cx,y-s.cy)
       const d=hypot(u/(s.rx+6),v/(s.ry+6))
       if(d<1&&d<dist){id=i;dist=d}
     }
     return id
    }
    on(root,'gaze:aim',e=>{
       const {x,y}=e.detail||{}
       if(reduced||!Number.isFinite(x)||!Number.isFinite(y))rest()
       else target(x,y)
    })
    if(!o.decoration){
    on(button,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary||drag)return
     const [x,y]=point(e);drag={id:e.pointerId,x,y}
     trace(e);button.setPointerCapture(e.pointerId)
    })
    on(button,'pointermove',e=>{if(e.isPrimary&&(drag||e.pointerType!=='touch'))trace(e)})
    on(button,'pointerleave',e=>{if(!drag&&e.pointerType!=='touch')rest()})
    on(button,'pointerup',e=>{
     if(drag?.id!==e.pointerId)return
     const [x,y]=point(e),tap=hypot(x-drag.x,y-drag.y)<8
     drag=null
     if(tap)blink(hit(x,y))
     if(e.pointerType==='touch'||x<0||x>w||y<0||y>h)rest()
    })
    for(const type of ['pointercancel','lostpointercapture'])on(button,type,e=>{
     if(drag?.id!==e.pointerId)return
     drag=null;rest()
    })
    on(button,'click',e=>{if(!e.detail)blink()})
    on(button,'blur',rest)
    on(button,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     const step=e.shiftKey ? .04 : .15
     if(/^[1-9]$/.test(e.key)&&Number(e.key)<=items.length)blink(Number(e.key)-1)
     else if(items.length&&(e.key==='['||e.key===']')){
       const dir=e.key===']'?1:-1
       blink(mod(lastEye<0&&dir<0?-1:lastEye+dir,items.length))
     }
     else if(e.key==='Escape'||e.key==='Home')target(...start)
     else if(e.key==='End')target(.5,.5)
     else if(e.key==='ArrowRight')target(aim[0]+step,aim[1])
     else if(e.key==='ArrowLeft')target(aim[0]-step,aim[1])
     else if(e.key==='ArrowUp')target(aim[0],aim[1]-step)
     else if(e.key==='ArrowDown')target(aim[0],aim[1]+step)
     else return
     e.preventDefault()
    })
    // Fill the counter with the original type color so it closes with the eye.
    // Trace between the two stems of the actual glyph, leaving its outer edge intact.
    }
    function counter(char,gw,gh,m){
     glyph.width=ceil(gw)+4;glyph.height=ceil(gh)+4
     mask.font=font;mask.fillText(char,m.actualBoundingBoxLeft+2,m.actualBoundingBoxAscent+2)
     const alpha=mask.getImageData(0,0,glyph.width,glyph.height).data
     const rows=[]
     for(let j=0;j<glyph.height;j++){
       let x0=0,x1=glyph.width-1,off=j*glyph.width*4+3
       while(x0<x1&&alpha[off+4*x0]<200)x0++
       while(x1>x0&&alpha[off+4*x1]<200)x1--
       if(x1>x0+4)rows.push([x0+1,j,x1-1])
     }
     return rows
    }
    function letters(){
     ctx.font=font;ctx.textBaseline='alphabetic';ctx.textAlign='left'
     const m=ctx.measureText(copy)
     const ascent=m.actualBoundingBoxAscent||230,descent=max(0,m.actualBoundingBoxDescent)
     const width=max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight||m.width),height=ascent+descent
     const targets=[],masks=[]
     for(const match of copy.matchAll(/[Oo0]/g)){
       if(masks.length===12)break
       const glyph=ctx.measureText(match[0])
       const left=ctx.measureText(copy.slice(0,match.index+1)).width-glyph.width+m.actualBoundingBoxLeft-glyph.actualBoundingBoxLeft
       const top=ascent-glyph.actualBoundingBoxAscent
       const gw=glyph.actualBoundingBoxLeft+glyph.actualBoundingBoxRight,gh=glyph.actualBoundingBoxAscent+glyph.actualBoundingBoxDescent
       if(gw<=0||gh<=0)continue
       const x=(left+gw/2)/width,y=(top+gh/2)/height
       // Keep the counter covered if a visitor nudges an automatic socket by hand.
       if(!o.autoLetters&&!eyes.some(s=>abs(x-s.x)*width<gw*.33&&abs(y-s.y)*height<gh*.37))continue
       masks.push({x:left-2,y:top-2,rows:counter(match[0],gw,gh,glyph)})
       if(o.autoLetters)targets.push({
         name:'Eye '+(targets.length+1),x,y,width:gw*.675/width,height:gh*.74/height,angle:0,skew:0
       })
     }
     return {width,height,ascent,left:m.actualBoundingBoxLeft,targets,masks}
    }
    function layout(W,H){
     dirtyLayout=false;lastW=W;lastH=H
     const text=useWord?letters():null
     if(useWord)button.setAttribute('aria-label',copy+' · '+word(o.label,defaults.label))
     const iw=text?.width||art.naturalWidth,ih=text?.height||art.naturalHeight
     const auto=text?.targets?.length>0
     const sockets=auto?text.targets.map((t,i)=>({...eyes[i%eyes.length],...t})).slice(0,12):eyes
     let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
     items=sockets.map(s=>{
       const cx=s.x*iw,cy=(s.y-(text?0:o.headroom))*ih,rx=s.width*iw/2,ry=s.height*ih/2
       const c=cos(s.angle),d=sin(s.angle),a=c*s.skew-d,b=d*s.skew+c
       const dx=hypot(rx*c,ry*a),dy=hypot(rx*d,ry*b)
       const pad=min(rx,ry)*(o.outline+.04)+(s.lashCount?rx*.32:0)
       left=min(left,cx-dx-pad);right=max(right,cx+dx+pad)
       top=min(top,cy-dy-pad);bottom=max(bottom,cy+dy+pad)
       return {...s,cx,cy,rx,ry,c,d,a,b}
     })
     const cover=!useWord&&o.fit==='cover'
     const L=cover?left:min(0,left),R=cover?right:max(iw,right)
     const T=cover?top:min(0,top),B=cover?bottom:max(ih,bottom)
     const scale=min(W/max(1,R-L),H/max(1,B-T),cover?max(W/iw,H/ih):min(W/iw,H/ih))*o.scale
     const x=clamp((W-iw*scale)*o.focusX,-L*scale,W-R*scale)
     const y=clamp((H-ih*scale)*o.focusY,-T*scale,H-B*scale)
     frame={iw,ih,scale,x,y,text}
     for(const s of items){
       s.cx=x+s.cx*scale;s.cy=y+s.cy*scale;s.rx*=scale;s.ry*=scale
     }
    }
    function local(s,x,y){
     const v=-s.d*x+s.c*y
     return [s.c*x+s.d*y-s.skew*v,v]
    }
    function subject(){
     const {iw,ih,scale,x,y,text}=frame
     ctx.save();ctx.translate(x,y);ctx.scale(scale,scale)
     if(o.shadow&&!text){
       const size=min(w,h)*ratio
       ctx.shadowBlur=size*.041;ctx.shadowOffsetY=size*.036
       ctx.shadowColor=rgba('#121118',o.shadow)
     }
     if(text){
       ctx.font=font;ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.fillStyle=o.wordColor
       ctx.fillText(copy,text.left,text.ascent)
       for(const {x,y,rows} of text.masks){
         ctx.beginPath()
         for(const [l,j] of rows)ctx.lineTo(x+l,y+j)
         for(let i=rows.length-1;i>=0;i--)ctx.lineTo(x+rows[i][2],y+rows[i][1])
         ctx.closePath();ctx.fill()
       }
     }else ctx.drawImage(art,0,0,iw,ih)
     ctx.restore()
    }
    function drawEye(s,i){
     const {rx,ry,c,d,a,b,cx,cy}=s
     let closed=o.blink
     if(closure&&(closure.index===i||closure.index<0)){
       const beat=(closure.elapsed-(closure.index<0?s.delay:0))/o.duration
       closed=max(closed,smooth(0,.29,beat)*(1-smooth(.39,1,beat)))
     }
     const dy=look[1]-.5
     const touch=lerp(.24,.43,clamp(.5+dy))
     const upper=lerp(-ry,ry*touch,closed),lower=lerp(ry,ry*touch,closed)
     const k=lerp(.16,.55228475,o.roundness),slope=lerp(.035,.55228475,o.roundness)
     const line=min(rx,ry)*o.outline*2
     ctx.save();ctx.transform(c,d,a,b,cx,cy)
     function arc(side,height){
       ctx.bezierCurveTo(-side*rx,height*slope,-side*rx*k,height,0,height)
       ctx.bezierCurveTo(side*rx*k,height,side*rx,height*slope,side*rx,0)
     }
     function socket(){
       ctx.beginPath();ctx.moveTo(-rx,0);arc(1,upper);arc(-1,lower);ctx.closePath()
     }
     ctx.lineJoin=ctx.lineCap='round'
     if(closed<.999){
       socket()
       ctx.fillStyle=o.white;ctx.fill()
       ctx.save();ctx.clip()
       const r=min(rx,ry)*s.pupil
       const [u,v]=local(s,lerp((look[0]-.5)*w,look[0]*w-cx,o.convergence),lerp(dy*h,look[1]*h-cy,o.convergence))
       const A=u/(w*.34),B=v/(h*.34),gain=max(1,hypot(A,B))
       const x=A/gain*(rx-r)*s.travelX,y=B/gain*(ry-r)*s.travelY
       if(o.irisWidth)circle(ctx,x,y,r,o.iris)
       circle(ctx,x,y,r*(1-o.irisWidth),o.ink)
       if(o.glint)circle(ctx,x-.29*r,y-.32*r,r*o.glint,o.white)
       ctx.restore()
     }
     ctx.strokeStyle=o.ink
     if(line>0&&closed<.999){socket();ctx.lineWidth=line;ctx.stroke()}
     ctx.beginPath();ctx.moveTo(-rx,0);arc(1,upper)
     if(line>0){ctx.lineWidth=line*1.36;ctx.stroke()}
     if(line>0&&closed>.55){
       ctx.globalAlpha=smooth(.55,.93,closed)
       ctx.lineWidth=line*1.04;ctx.strokeStyle=o.lid;ctx.stroke()
       ctx.globalAlpha=1
     }
     if(s.lashCount&&line>0){
       const side=s.x<=.5?-1:1
       const curve=t=>{
         const u=1-t
         return [side*rx*(3*u*u*t*k+3*u*t*t+t*t*t),upper*(u*u*u+3*u*u*t+3*u*t*t*slope)]
       }
       for(let j=0;j<s.lashCount;j++){
         const t=.18+.67*(j+.5)/s.lashCount
         const [x,y]=curve(t),[u,v]=curve(t+.0001)
         const angle=atan2((v-y)*side,(u-x)*side)-PI/2+side*.36
         const l=min(rx,ry)*.315
         ctx.beginPath();ctx.moveTo(x,y)
         ctx.quadraticCurveTo(x+l*.54*cos(angle),y+l*.54*sin(angle),x+l*cos(angle+side*.18),y+l*sin(angle+side*.18))
         ctx.lineWidth=line*.89;ctx.stroke()
       }
     }
     ctx.restore()
    }
    return(W,H,t,dt)=>{
     if(!imageReady&&!useWord)return
     if(dirtyLayout||lastW!==W||lastH!==H)layout(W,H)
     if(!o.transparent){ctx.fillStyle=o.paper;ctx.fillRect(0,0,W,H)}
     if(reduced){clear();closure=null}
     if(closure){
       closure.elapsed=closure.elapsed<0?0:closure.elapsed+dt
       if(closure.elapsed>=o.duration+max(...eyes.map(s=>s.delay)))closure=null
     }
     subject()
     const f=reduced||!o.lag?1:1-exp(-max(.008,dt)/o.lag)
     look[0]=lerp(look[0],aim[0],f);look[1]=lerp(look[1],aim[1],f)
     items.forEach(drawEye)
     if(!reduced&&(closure||abs(look[0]-aim[0])+abs(look[1]-aim[1])>.0003))animate()
     plan()
    }
  }
}
