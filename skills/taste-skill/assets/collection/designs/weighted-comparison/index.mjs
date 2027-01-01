// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Citrus blend",
  "unit": "g",
  "locale": "en-US",
  "decimals": 0,
  "items": [
    {
      "name": "Grapefruit",
      "value": 225,
      "group": "Pink",
      "detail": "Strain out the seeds.",
      "color": "#eb4931",
      "src": "media/scroll/blush.webp",
      "focusX": 0.443,
      "focusY": 0.538,
      "zoom": 1.666,
      "drop": 0.44,
      "shortName": "",
      "picture": true
    },
    {
      "name": "Orange",
      "value": 175,
      "group": "Golden",
      "detail": "Keep a little pulp.",
      "color": "#ef7924",
      "src": "media/scroll/blood.webp",
      "focusX": 0.439,
      "focusY": 0.43,
      "zoom": 1.742,
      "drop": 0.055,
      "shortName": "",
      "picture": true
    },
    {
      "name": "Lemon",
      "value": 100,
      "group": "Golden",
      "detail": "Add just before serving.",
      "color": "#f4c335",
      "src": "media/scroll/yellow.webp",
      "focusX": 0.492,
      "focusY": 0.497,
      "zoom": 3.093,
      "drop": 0.32,
      "shortName": "",
      "picture": true
    }
  ],
  "branching": "Weight",
  "face": "Pictures",
  "display": "Amounts",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f8f6ee",
  "ink": "#26321e",
  "hardware": "#94713b",
  "cord": "#54482d",
  "accent": "#aa481e",
  "weight": 620,
  "scale": 1,
  "stroke": 1,
  "depth": 1,
  "tilt": 6.7,
  "stiffness": 48,
  "damping": 5.7,
  "grain": 0.11,
  "seed": 811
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
  const limits={"scale":[0.75,1.025,0.005],"seed":[0,4294967295,1],"grain":[0,0.52,0.005],"decimals":[0,5,1],"weight":[350,850,1],"stroke":[0.54,1.75,0.01],"depth":[0,1.65,0.01],"tilt":[0,14,0.1],"stiffness":[12,88,0.5],"damping":[2.1,14,0.1]}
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
  const host=element('div',root,'view-weighted-comparison')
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
    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const numeric=(n,d=0)=>Number.isFinite(Number(n))?Number(n):d
    const px=n=>round(n*100)/100+'px'
    const {txt,width,rect,line}=lettering(ctx,o)
    const style=host.style
    style.fontFamily=o.font;style.color=o.ink
    style.setProperty('--caption',o.captionFont)
    style.setProperty('--heavy',o.weight);style.setProperty('--accent',o.accent)
    host.setAttribute('role','group');host.setAttribute('aria-label',o.label)
    const summary=element('div',host,'summary')
    summary.setAttribute('role','status');summary.setAttribute('aria-atomic','true')
    const reading=element('div',summary,'reading'),subject=element('span',reading),stat=element('span',reading)
    const note=element('div',summary,'note')
    const intl=options=>{
     try{return new Intl.NumberFormat(o.locale,options)}catch{return new Intl.NumberFormat('en-US',options)}
    }
    const numbers=intl({maximumFractionDigits:o.decimals})
    const precision=intl({maximumSignificantDigits:4})
    const small=intl({notation:'compact',maximumFractionDigits:1})
    const fractions=intl({style:'percent',maximumFractionDigits:max(1,o.decimals)})
    const wholeShare=intl({style:'percent',maximumFractionDigits:0})
    const unit=o.unit?'\u202f'+o.unit:''
    const amount=n=>(n>0&&n<.5*pow(10,-o.decimals)?precision:numbers).format(n)+unit
    const percentage=p=>p==null?'—':p>0&&p<.001?'<'+fractions.format(.001):p<1&&p>.999?'>'+fractions.format(.999):fractions.format(p)
    const shortShare=p=>p>0&&p<.01?'<'+wholeShare.format(.01):p<1&&p>.99?'>'+wholeShare.format(.99):wholeShare.format(p)
    const leaf=values('items',6,2).map((obj,i)=>{
     const s=obj||{}
     const name=String(s.name||i+1),value=clamp(numeric(s.value),0,Number.MAX_VALUE/8)
     const color=/^#[\da-f]{6}$/i.test(s.color)?s.color:defaults.items[i%defaults.items.length].color
     const button=element('button',host,'load')
     button.type='button'
     const label=element('span',button,'amount'),sub=element('span',button,'item')
     sub.textContent=name
     const img=element('img')
     if(s.src&&s.picture!==false&&o.face==='Pictures'){
       if(/^https?:\/\//i.test(s.src))img.crossOrigin='anonymous'
       img.decoding='async'
       on(img,'load',request);on(img,'error',request)
       dispose(()=>img.removeAttribute('src'))
       img.src=s.src
     }
     return {s,name,value,color,i,img,button,label,sub,group:s.group||'',lo:i,hi:i+1,depth:0}
    })
    const count=leaf.length,total=leaf.reduce((a,b)=>a+b.value,0)
    const high=max(...leaf.map(n=>n.value))
    for(const n of leaf){
     n.mass=high?n.value/high:0
     n.share=total?n.value/total:null
     n.text=o.display==='Shares'&&total?percentage(n.share):amount(n.value)
     n.button.setAttribute('aria-label',[n.name,amount(n.value),percentage(n.share)].join(' · '))
    }
    const joints=[]
    // Keep the incoming order. Prefer cuts between named runs, then minimize the difference in load.
    function group(lo,hi){
     if(hi-lo===1)return leaf[lo]
     const mass=leaf.slice(lo,hi).reduce((a,b)=>a+b.mass,0)
     let cut=lo+1,best=Infinity,left=0
     for(let i=lo+1;i<hi;i++){
       left+=leaf[i-1].mass
       const gap=abs(2*(i-lo)/(hi-lo)-1)
       const splits=leaf[i-1].group&&leaf[i-1].group===leaf[i].group
       const err=mass&&o.branching==='Weight'?abs(2*left/mass-1)+gap*.035:gap
       const score=err+(splits?1.1:0)
       if(score<best){best=score;cut=i}
     }
     const a=group(lo,cut),b=group(cut,hi)
     const node={a,b,lo,hi,mass,depth:max(a.depth,b.depth)+1,angle:0,v:0}
     joints.push(node)
     return node
    }
    const tree=group(0,count)
    let active=-1,hover=-1,drag=null,dirty=true,box=null,rest=true,suppress=false
    for(const [weight,font] of [[o.weight,o.font],[500,o.captionFont],[450,o.font]]){
     try{doc.fonts?.load(weight+' 16px '+font).then(()=>{dirty=true;request()},()=>{})}catch{}
    }
    function annotation(n){
     if(!n)return ''
     const figure=o.display==='Shares'&&total?percentage(n.share):total?amount(n.value)+' / '+amount(total):amount(0)
     return [figure,n.s.detail].filter(Boolean).join(' · ')
    }
    function show(index){
     active=index
     const n=leaf[active]
     for(const item of leaf)item.button.setAttribute('aria-pressed',String(item===n))
     subject.textContent=n?n.name:o.label
     stat.textContent=n?(o.display==='Amounts'&&total?percentage(n.share):amount(n.value)):amount(total)
     note.textContent=annotation(n)
     note.scrollTop=0
     dirty=true
     request()
     if(box)host.dispatchEvent(new win.CustomEvent('comparisonchange',{bubbles:true,detail:{
       index:active,name:subject.textContent,value:n?n.value:total,total,share:n?n.share:total?1:null
     }}))
    }
    show(-1)
    const toward=(joint,i)=>i<joint.lo||i>=joint.hi?0:i<joint.a.hi?-1:1
    function impulse(i){
     if(reduced||!o.tilt)return
     for(const j of joints)j.v+=toward(j,i)*j.cap*sqrt(o.stiffness)*1.21
     request()
    }
    for(const {button,i} of leaf){
     on(button,'click',()=>{
       if(suppress){suppress=false;return}
       impulse(i);show(i===active?-1:i)
     })
     on(button,'pointerenter',e=>{if(e.pointerType==='mouse'&&!drag){hover=i;request()}})
     on(button,'pointerleave',()=>{hover=-1;request()})
     on(button,'pointerdown',e=>{
       suppress=false
       if(!e.isPrimary||e.button!==0||e.pointerType==='touch'||reduced||!o.tilt)return
       button.setPointerCapture(e.pointerId)
       drag={id:e.pointerId,i,start:point(e)[1],pull:0}
     })
     on(button,'pointermove',e=>{
       if(drag?.id!==e.pointerId)return
       const distance=point(e)[1]-drag.start
       if(abs(distance)>5)suppress=true
       drag.pull=clamp(distance/max(32,h*.102),-1,1);request()
     })
     const release=e=>{if(drag?.id===e.pointerId){drag=null;request()}}
     on(button,'lostpointercapture',release);on(button,'pointercancel',release);on(button,'pointerup',release)
     on(button,'keydown',e=>{
       suppress=false
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const k=({ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:count-1})[e.key]
       if(!Number.isFinite(k))return
       e.preventDefault()
       const to=clamp(k,0,count-1)
       leaf[to].button.focus({preventScroll:true})
       impulse(to);show(to)
     })
    }
    on(host,'keydown',e=>{if(e.key==='Escape'&&active>=0){e.preventDefault();show(-1)}})
    on(canvas,'click',()=>{if(active>=0)show(-1)})
    function layout(){
     const W=min(w*.969,max(46*count,min(w*.921,h*1.77)*o.scale))
     const cell=W/count
     const smallSize=clamp(min(h*.031,cell*.103),11.5,33)
     const numberSize=clamp(min(h*.059,cell*.166),14,78)
     const labelH=1.11*numberSize+smallSize*1.54
     const nominal=clamp(min(w*.059,h*.054),19,72)
     const normal=clamp(min(h*.027,w*.038),13,28)
     const full=leaf[active]?.name||o.label
     const narrow=name=>width(name+' '+stat.textContent,14,o.weight,o.font,-.043)>w*.868
     const compact=narrow(full)&&leaf[active]?.s.shortName
     subject.textContent=compact||full
     const wrap=narrow(subject.textContent)
     subject.classList.toggle('wrap',wrap)
     const span=width(subject.textContent+' '+stat.textContent,nominal,o.weight,o.font,-.043)
     const heading=max(14,min(nominal,nominal*w*.869/max(1,span)))
     style.setProperty('--small',px(smallSize));style.setProperty('--heading',px(heading))
     style.setProperty('--normal',px(normal))
     const longNotes=leaf.some(n=>width(n.s.detail||'',normal,450,o.font,-.01)>w*1.12)
     const head=max(nominal*3.15,h*.186)+(longNotes?min(2.5*normal,h*.08):0)+(wrap?14:0)
     summary.style.height=px(head-3)
     note.style.maxHeight=px(head-heading*(wrap?2.54:1.48)-6)
     const y=head+max(14,h*.04),extra=clamp(h*.028,6,25)
     const room=max(16,h-y-labelH-2.6*extra)
     const flexible=min(48,cell*.94)
     const sum=leaf.reduce((a,n)=>a+sqrt(n.mass)+.78,0)
     let x=(w-W)*.5
     let radius=high?room*min(.387,1/(2+tree.depth*.425)):0
     for(const n of leaf){
       n.slot=flexible+(W-flexible*count)*(sqrt(n.mass)+.78)/sum
       n.base=x+n.slot/2;x+=n.slot
       if(n.mass>0)radius=min(radius,.426*n.slot/sqrt(n.mass))
     }
     const pitch=max(2,(room-radius*2)/(tree.depth+.34))
     for(const n of leaf){
       n.r=radius*sqrt(n.mass)
       n.drop=pitch*(.99+.35*clamp(numeric(n.s.drop,.2)))
       const nameWidth=n.slot*.943-4
       const trimmed=width(n.name,smallSize,500,o.captionFont,.01)>nameWidth
       n.sub.textContent=trimmed&&n.s.shortName?n.s.shortName:n.name
       if(trimmed)n.sub.title=n.name
       else n.sub.removeAttribute('title')
       const label=n.label
       label.textContent=n.text
       let size=min(numberSize,numberSize*nameWidth/max(1,width(n.text,numberSize,o.weight,o.font,-.04)))
       if(size<12&&o.display==='Amounts'){
         const short=small.format(n.value)+unit
         label.textContent=short
         size=min(numberSize,numberSize*nameWidth/max(1,width(short,numberSize,o.weight,o.font,-.04)))
       }
       label.style.fontSize=px(max(11.5,size));label.style.lineHeight=px(numberSize*1.11)
       n.button.style.width=px(max(44,n.slot*.943))
       n.button.style.height=px(max(44,2*n.r+extra*1.42+labelH))
     }
     // The fulcrum is the mass-weighted position of the two child suspensions.
     for(const j of joints){
       const {a,b}=j,span=b.base-a.base
       j.base=a.base+span*(j.mass?b.mass/j.mass:.5)
       j.left=j.base-a.base;j.right=b.base-j.base
       j.extent=max(j.left+(a.extent||0),j.right+(b.extent||0))
       j.drop=pitch
       j.cap=min(o.tilt*rad,asin(min(1,extra*1.384/max(1,span))))
     }
     const maxTravel=extra*1.61
     const cap=min(o.tilt*rad,asin(min(1,maxTravel/max(1,tree.extent))))
     for(const j of joints)j.cap=min(j.cap,cap)
     if((compact||wrap)&&active>=0){
       const n=leaf[active]
       note.textContent=[n.name,amount(n.value),n.s.detail].filter(Boolean).join(' · ')
     }else if(active>=0)note.textContent=annotation(leaf[active])
     note.tabIndex=note.scrollHeight>note.clientHeight+1?0:-1
     dirty=false
     const narrowNumbers=leaf.some(n=>n.r>0&&width(percentage(n.share),10,o.weight,o.font,-.043)>n.r*1.61)
     return {w,h,y,head,extra,labelH,pitch,narrowNumbers,rod:clamp(min(h*.0081,cell*.036),2.65,10)*o.stroke}
    }
    const light='#fff9e6',dark=mix(o.hardware,o.ink,.75)
    function stud(x,y,r,center){
     const sheen=stops(ctx.createLinearGradient(x-r,y-r,x+r,y+r),[
       [0,dark],[.24,mix(o.hardware,light,.8)],[.6,o.hardware],[.88,dark],[1,light]
     ])
     circle(ctx,x,y,r*1.08,dark)
     circle(ctx,x,y,r,sheen)
     circle(ctx,x,y,r*.54,center)
    }
    function bar(j,x,y){
     const t=box.rod*(j===tree?1:.86)
     const left=-j.left-t*.84,right=j.right+t*.84
     ctx.save();ctx.translate(x,y);ctx.rotate(j.angle)
     const alloy=stops(ctx.createLinearGradient(0,-t*.54,0,t*.54),[
       [0,dark],[.16,mix(o.hardware,light,.69)],[.41,mix(o.hardware,light,.26)],[.74,o.hardware],[1,dark]
     ])
     rect(left,-t*.61,right-left,t*1.22,alloy,t*.58,rgba(o.ink,.61),max(.48,t*.083))
     for(const at of [-j.left,j.right]){
       if(abs(at)>2.6*t)stud(at,0,t*.79,o.cord)
     }
     rect(-t*1.07,-t*1.23,2.14*t,2.45*t,alloy,t*.56,rgba(o.ink,.52),max(.5,t*.085))
     stud(0,0,t*.782,o.ink)
     ctx.restore()
    }
    function photograph(n){
     const {img,r}=n
     if(!img.naturalWidth||!img.complete)return false
     const side=min(img.naturalWidth,img.naturalHeight)/clamp(numeric(n.s.zoom,1),1,12)
     const x=clamp(img.naturalWidth*numeric(n.s.focusX,.5)-side*.5,0,img.naturalWidth-side)
     const y=clamp(img.naturalHeight*numeric(n.s.focusY,.5)-side*.5,0,img.naturalHeight-side)
     ctx.drawImage(img,x,y,side,side,-r,-r,r*2,r*2)
     return true
    }
    function weight(n,x,top){
     const {r,color,button}=n,{rod,extra,labelH}=box
     const y=top+r
     button.style.left=px(x-max(44,n.slot*.943)*.5)
     button.style.top=px(top+2*r+extra+labelH-max(44,2*r+extra*1.42+labelH))
     if(!r){
       stud(x,y,rod*.83,o.paper)
       return
     }
     ctx.save();ctx.translate(x,y)
     const shaded=mix(color,o.ink,.57)
     const thickness=clamp(r*.05,0,rod*1.35)*o.depth
     ctx.save();ctx.shadowBlur=min(r*.24,box.extra*1.3)*ratio*o.depth
     ctx.shadowColor=rgba(o.ink,.23);ctx.shadowOffsetX=r*.042*ratio*o.depth;ctx.shadowOffsetY=r*.083*ratio*o.depth
     circle(ctx,0,thickness,r,shaded);ctx.restore()
     circle(ctx,0,0,r,color);ctx.clip()
     const picture=photograph(n)
     const gloss=stops(ctx.createRadialGradient(-r*.018,-r*.035,r*.79,0,0,r),[
       [0,rgba(o.ink,0)],[.78,rgba(o.ink,.036*o.depth)],[1,rgba(o.ink,.26*o.depth)]
     ])
     circle(ctx,0,0,r,gloss)
     if(!picture&&r>=9.6){
       const [u,v,w]=rgb(color).map(x=>x<=10?x/3294.6:pow((x/255+.055)/1.055,2.4))
       const contrast=(.2126*u+.7152*v+.0722*w)>.185?'#10160d':'#fffef9'
       const figure=o.display==='Shares'?amount(n.value):box.narrowNumbers?shortShare(n.share):percentage(n.share)
       if(width(figure,10,o.weight,o.font,-.043)<=r*1.61)txt(figure,0,0,max(10.5,r*.519),contrast,o.weight,'center',r*1.61,o.font,-.043)
     }
     ctx.restore()
     if(r>rod*1.87){
       const hole=top+min(r*.089,rod*1.57)
       line(x,top-rod*.38,x,hole,o.cord,max(.82,rod*.22))
       stud(x,hole,min(r*.058,rod*.85),o.ink)
     }
    }
    function descend(n,x,y){
     if(!n.a){weight(n,x,y);return}
     for(const [child,d] of [[n.a,-n.left],[n.b,n.right]]){
       const X=x+d*cos(n.angle),Y=y+d*sin(n.angle)
       const lit=active>=child.lo&&active<child.hi
       line(X,Y,X,Y+child.drop,lit?o.accent:o.cord,max(.94,box.rod*(lit?.34:.24)))
       descend(child,X,Y+child.drop)
     }
     bar(n,x,y)
    }
    function physics(dt){
     for(const [i,j] of joints.entries()){
       if(reduced||!j.cap){j.angle=0;j.v=0;continue}
       if(rest)j.angle=(i%2?-1:1)*j.cap*.82
       const goal=j.cap*(drag?toward(j,drag.i)*drag.pull:toward(j,hover)*.24)
       const frequency=o.stiffness/(.83+.18*j.mass)
       const steps=max(1,ceil(dt*90)),step=dt/steps
       for(let s=0;s<steps;s++){
         j.v+=((goal-j.angle)*frequency-j.v*o.damping)*step
         j.angle=clamp(j.angle+j.v*step,-j.cap,j.cap)
       }
       if(abs(goal-j.angle)+abs(j.v)>.00022)animate()
       else{j.angle=goal;j.v=0}
     }
     rest=false
    }
    return(w,h,t,dt,ratio)=>{
     if(dirty||box?.w!==w||box?.h!==h)box=layout()
     physics(dt)
     rect(0,0,w,h,o.paper)
     const top=max(box.head+2,box.y-box.extra*1.43)
     line(tree.base,top,tree.base,box.y,o.cord,max(1,box.rod*.31))
     stud(tree.base,top,box.rod*.829,o.paper)
     descend(tree,tree.base,box.y)
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
