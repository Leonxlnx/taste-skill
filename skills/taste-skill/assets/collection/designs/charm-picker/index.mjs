// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Choose your charms",
  "leadImage": "media/clasp/climbing-clip.webp",
  "showLead": true,
  "surfaceImage": "media/textiles/rough-linen.webp",
  "linkImage": "",
  "paper": "#ffe3df",
  "ink": "#352220",
  "accent": "#932846",
  "metal": "#dcdad8",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "items": [
    {
      "name": "Strawberry",
      "src": "media/fluent-garden/strawberry.png",
      "id": "strawberry",
      "fill": "#e8283d",
      "tone": "#28713b",
      "price": 16,
      "selected": true,
      "size": 1,
      "angle": -7
    },
    {
      "name": "Daisy",
      "src": "media/fluent-garden/blossom.png",
      "id": "blossom",
      "fill": "#ffffff",
      "tone": "#f2a719",
      "price": 14,
      "selected": true,
      "size": 0.91,
      "angle": 9
    },
    {
      "name": "Butterfly",
      "src": "media/fluent-garden/butterfly.png",
      "id": "butterfly",
      "fill": "#7c9afa",
      "tone": "#3d4d7b",
      "price": 22,
      "selected": true,
      "size": 1.08,
      "angle": -7
    },
    {
      "name": "Sunrise",
      "src": "media/fluent-garden/sun.png",
      "id": "sun",
      "fill": "#ffc82e",
      "tone": "#fc821a",
      "price": 14,
      "selected": false,
      "size": 0.92,
      "angle": 6
    },
    {
      "name": "Tulip",
      "src": "media/fluent-garden/tulip.png",
      "id": "tulip",
      "fill": "#de3683",
      "tone": "#4c8b51",
      "price": 16,
      "selected": true,
      "size": 1.03,
      "angle": -4
    },
    {
      "name": "Honeybee",
      "src": "media/fluent-garden/honeybee.png",
      "id": "honeybee",
      "fill": "#ffc322",
      "tone": "#373539",
      "price": 18,
      "selected": false,
      "size": 1,
      "angle": 7
    }
  ],
  "finish": "auto",
  "rail": "chain",
  "selection": "multiple",
  "showPrices": true,
  "currency": "USD",
  "locale": "en-US",
  "countLabel": "selected",
  "previousLabel": "Previous pieces",
  "nextLabel": "Next pieces",
  "leadAngle": -90,
  "leadSize": 1,
  "spacing": 1,
  "size": 0.99,
  "sag": 0.275,
  "gauge": 0.98,
  "shadow": 0.34,
  "texture": 0.22,
  "gloss": 1,
  "motion": 0.95,
  "entrance": true,
  "seed": 181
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
  const limits={"seed":[0,4294967295,1],"leadAngle":[-180,180,1],"leadSize":[0.4,1.8,0.01],"spacing":[0.75,1.7,0.01],"size":[0.5,1.16,0.01],"sag":[0,0.42,0.005],"gauge":[0.4,1.8,0.01],"shadow":[0,0.9,0.01],"texture":[0,1,0.01],"gloss":[0,1.5,0.01],"motion":[0,1.8,0.01]}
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
  const host=element('div',root,'view-charm-picker')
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
    const str=v=>typeof v==='string'?v.trim():''
    const num=(n,f=0)=>Number.isFinite(n)?n:f
    const valid=c=>/^#[\da-f]{6}$/i.test(c)
    const metal=rgb(valid(o.metal)?o.metal:defaults.metal)
    const textured=o.surfaceImage&&o.texture>0
    const buffers=[],loadedImages=[],pending=[],releaseLoads=[]
    const bitmap=(W,H=W)=>{
     const c=element('canvas');c.width=max(1,ceil(W));c.height=max(1,ceil(H))
     buffers.push(c);return c
    }
    const load=(url,callback)=>{
     if(!url)return null
     const img=element('img');img.decoding='async'
     if(/^https?:\/\//i.test(url))img.crossOrigin='anonymous'
     loadedImages.push(img)
     pending.push(new Promise(resolve=>{
      releaseLoads.push(resolve)
      on(img,'load',()=>{if(alive){callback(img);request()}resolve()})
      on(img,'error',()=>resolve())
     }))
     img.src=url
     return img
    }
    dispose(()=>{
     for(const done of releaseLoads)done()
     for(const img of loadedImages)img.removeAttribute('src')
     for(const c of buffers)c.width=c.height=1
     releaseLoads.length=pending.length=buffers.length=loadedImages.length=0
    })
    function shadowOf(source,blur){
     const inset=ceil(blur*3)
     const c=bitmap(source.width+2*inset,source.height+2*inset),g=c.getContext('2d')
     g.filter='blur('+blur+'px)';g.drawImage(source,inset,inset);g.filter='none'
     g.globalCompositeOperation='source-in';g.fillStyle='#271421';g.fillRect(0,0,c.width,c.height)
     return {c,inset}
    }
    function sprite(c,left,top,width,height,anchor=.5,joint=0){
     return {c,left,top,width,height,anchor,joint,shadow:shadowOf(c,max(2,c.width*.032))}
    }
    // Find the voids bounded by the uploaded silhouette. A two-pass distance
    // transform gives every edge a polished metal seat and a raised enamel face.
    function cast(pixels,size,fill,tone){
     const px=pixels.data,N=size*size,kinds=new Uint8Array(N),dist=new Float32Array(N)
     const todo=new Int32Array(N)
     let head=0,tail=0
     for(let i=0;i<N;i++)kinds[i]=px[i*4+3]>90?1:2
     const visit=i=>{if(kinds[i]===2){kinds[i]=0;todo[tail++]=i}}
     visit(0)
     while(head<tail){
      const i=todo[head++]
      if(i%size)visit(i-1)
      if(i%size!==size-1)visit(i+1)
      if(i>=size)visit(i-size)
      if(i<N-size)visit(i+size)
     }
     dist.fill(100)
     const step=(i,j,c)=>{dist[i]=min(dist[i],kinds[i]===kinds[j]?dist[j]+c:.5)}
     for(let i=size+1;i<N-size-1;i++){step(i,i-1,1);step(i,i-size,1);step(i,i-size-1,1.414);step(i,i-size+1,1.414)}
     for(let i=N-size-2;i>size;i--){step(i,i+1,1);step(i,i+size,1);step(i,i+size+1,1.414);step(i,i+size-1,1.414)}
     const front=rgb(fill),edge=rgb(tone)
     const gloss=o.gloss
     for(let i=size+1;i<N-size-1;i++){
      const k=kinds[i],d=dist[i],q=i<<2
      if(k===0&&d>3.5){px[q+3]=0;continue}
      const x=(i%size)/size,y=floor(i/size)/size
      const dx=(dist[i+1]-dist[i-1])*.5,dy=(dist[i+size]-dist[i-size])*.5
      const rim=d<3.5
      let factor,specular
      if(rim){
       const f=d*.42
       const qx=dx*1.35+(dist[i+1-size]+dist[i+1+size]-dist[i-1-size]-dist[i-1+size])*.25
       const qy=dy*1.35+(dist[i+1+size]+dist[i-1+size]-dist[i+1-size]-dist[i-1-size])*.25
       const g=cos(f)/sqrt(qx*qx+qy*qy+.0001)
       const nx=qx*g,ny=qy*g,nz=sin(f)
       const z=ny*.79+nx*.49+nz*.54
       factor=.64+.32*z+.17*cos(z*10)+.09*sin(z*23)
       specular=(130*pow(max(0,z),14)+184*pow(max(0,-ny),15)+75*pow(max(0,-nx),18))*gloss
      }else{
       const light=(dx*.54+dy*.79)*exp(-(d-3.5)/6)
       const level=1-exp(-(d-3.5)/2.8)
       factor=.66+level*.31+light*.32+.08*cos((x*.55+y)*3.25)
       const band=(y+.32*x-.27-.06*sin(x*3.1))/.074
       specular=(17*exp(-band*band)+90*pow(max(0,light),4)+16*pow(max(0,-light),3)+7*level)*gloss
      }
      const shade=rim?metal:k===2?front:edge
      for(let j=0;j<3;j++)px[q+j]=shade[j]*factor+specular
      px[q+3]=255*(k===0?clamp(3.92-d):1)
     }
    }
    function makeArt(img,item){
     const size=item?328:420
     const plate=bitmap(size),g=plate.getContext('2d',{willReadFrequently:true})
     const s=(size-24)/max(img.naturalWidth,img.naturalHeight)
     const W=img.naturalWidth*s,H=img.naturalHeight*s
     g.drawImage(img,(size-W)*.5,(size-H)*.5,W,H)
     let pixels
     try{pixels=g.getImageData(0,0,size,size)}catch{return null}
     const px=pixels.data
     let l=size,r=-1,t=size,b=-1,count=0,plain=true
     const topAt=new Int16Array(size).fill(size)
     for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const i=(y*size+x)*4
      if(px[i+3]<60)continue
      if(max(px[i],px[i+1],px[i+2])>72)plain=false
      topAt[x]=min(y,topAt[x]);l=min(l,x);r=max(r,x);t=min(t,y);b=max(b,y);count++
     }
     if(!count)return null
     const width=r-l+1,height=b-t+1
     const enamel=!!item&&(o.finish==='enamel'||o.finish==='auto'&&plain&&count<width*height*.92)
     if(enamel){cast(pixels,size,item.fill,item.tone);g.putImageData(pixels,0,0)}
     let best=Infinity,anchor=l
     for(let x=l;x<=r;x++){
      const score=topAt[x]+abs(x-(r+l)*.5)*.37
      if(score<best){best=score;anchor=x}
     }
     const pad=enamel?4:0
     return sprite(plate,l-pad,t-pad,width+2*pad,height+2*pad,(anchor-l+pad)/(width+2*pad),(topAt[anchor]-t+pad)/(height+2*pad))
    }
    // Precompute a rounded steel link from its distance to a short segment.
    // The thinner alternating view slips inside the opening of the wide link.
    function link(open){
     const c=bitmap(208,144),g=c.getContext('2d'),img=g.createImageData(208,144),p=img.data
     const r=open?38:14,a=78-r,tube=open?15:13
     for(let y=0;y<144;y++)for(let x=0;x<208;x++){
      const X=x-104,Y=y-72,x1=X-clamp(X,-a,a)
      const d=hypot(x1,Y),v=(d-r)/tube
      if(abs(v)>=1)continue
      const z=sqrt(1-v*v),nx=x1*v/max(.001,d),ny=Y*v/max(.001,d)
      const u=nx*.55+ny*.78-z*.33
      const gain=.64-.22*u+.23*cos(10*u)+.13*sin(21*u)+.085*sin(X*.071)
      const light=(185*pow(max(0,-u),24)+100*pow(max(0,-ny),9)+40*pow(max(0,nx),6))*o.gloss
      const q=(y*208+x)*4
      for(let j=0;j<3;j++)p[q+j]=gain*metal[j]+light
      p[q+3]=255*clamp((1-abs(v))*tube)
     }
     g.putImageData(img,0,0)
     return sprite(c,11,72-r-tube,186,2*(r+tube))
    }
    const openLink=link(true),flatLink=link(false)
    let lead=null,unit=null
    if(o.showLead)load(str(o.leadImage),img=>lead=makeArt(img))
    load(str(o.linkImage),img=>unit=makeArt(img))
    let ground=null
    if(textured){
     ground=element('img',host,'ground')
     ground.alt='';ground.draggable=false;ground.style.opacity=String(o.texture)
     pending.push(new Promise(resolve=>{
      releaseLoads.push(resolve);on(ground,'load',resolve)
      on(ground,'error',()=>{ground.hidden=true;resolve()})
     }))
     loadedImages.push(ground);ground.src=o.surfaceImage
    }

    for(const [k,v] of Object.entries({face:o.font,ink:o.ink,paper:o.paper,accent:o.accent}))host.style.setProperty('--'+k,v)
    host.setAttribute('role','group');host.setAttribute('aria-label',str(o.label)||defaults.label)
    const config=values('items',24,1)
    const N=config.length,single=o.selection==='single',unique=new Set()
    function identity(v,i){
     const base=str(v.id)||String(i+1)
     let id=base,n=1
     while(unique.has(id))id=base+'-'+(++n)
     unique.add(id);return id
    }
    const rnd=random(o.seed)
    let money
    try{money=new win.Intl.NumberFormat(o.locale||undefined,{style:'currency',currency:o.currency,trailingZeroDisplay:'stripIfInteger'})}catch{}
    const format=n=>money?money.format(n):String(round(n*100)/100)
    const meta=element('div',host,'meta'),title=element('span',meta,'title'),output=element('output',meta)
    title.textContent=str(o.label);output.setAttribute('aria-live','polite');output.setAttribute('aria-atomic','true')
    const button=(kind,label,fn)=>{
     const b=element('button',host,kind);b.type='button';b.setAttribute('aria-label',label)
     // Some touch browsers suppress the click immediately after a fast drag.
     // Commit a stationary release directly and consume its compatibility click.
     let tap=null,lastTap=-Infinity
     on(b,'pointerdown',e=>{
      if(e.pointerType==='touch'&&e.isPrimary)tap={id:e.pointerId,x:e.clientX,y:e.clientY}
      else lastTap=-Infinity
     })
     on(b,'pointercancel',()=>{tap=null})
     on(b,'pointerup',e=>{
      if(e.pointerId!==tap?.id)return
      const p=tap;tap=null
      if(b.disabled||suppressed||hypot(e.clientX-p.x,e.clientY-p.y)>7)return
      lastTap=e.timeStamp;fn()
     })
     on(b,'click',e=>{
      if(e.detail&&(suppressed||e.timeStamp-lastTap<800))return
      fn()
     })
     return b
    }
    let track={step:1,end:0,perPage:1},offset=0,target=0,velocity=0,drag=null,suppressed=false
    let viewKey='',arrive=o.entrance?0:1
    try{doc.fonts?.load('580 17px '+o.font).then(()=>{if(alive){viewKey='';request()}},()=>{})}catch{}
    const prev=button('arrow prev',str(o.previousLabel)||defaults.previousLabel,()=>move(target-track.perPage))
    const next=button('arrow',str(o.nextLabel)||defaults.nextLabel,()=>move(target+track.perPage))
    function move(n){
     target=clamp(n,0,track.end)
     if(reduced||!o.motion)offset=target
     request()
    }
    const chosen=single?max(0,config.findIndex(v=>v?.selected)):-1
    const pieces=config.map((raw,i)=>{
     const v=raw||{},name=str(v.name)||String(i+1)
     const price=clamp(num(v.price),0,1e9)
     const selected=single?i===chosen:!!v.selected
     const label=name+(o.showPrices?' · '+format(price):'')
     const b=button('part',label,()=>toggle(p.index))
     b.setAttribute('aria-keyshortcuts','Shift+ArrowLeft Shift+ArrowRight')
     b.setAttribute('aria-pressed',String(selected));b.title=label
     const mark=element('i',b);mark.setAttribute('aria-hidden','true')
     const text=element('strong',b);text.textContent=name
     if(o.showPrices)element('small',b).textContent=format(price)
     const p={b,name,id:identity(v,i),price,selected,index:i,source:i,slide:0,level:Number(selected),rise:0,
      turn:0,spin:0,hover:0,over:false,angle:clamp(num(v.angle),-28,28)*rad,weight:.91+.18*rnd(),
      art:null,size:clamp(num(v.size,1),.45,1.4),fill:valid(v.fill)?v.fill:o.accent,tone:valid(v.tone)?v.tone:o.ink}
     b.dataset.id=p.id
     load(str(v.src),img=>p.art=makeArt(img,p))
     on(b,'pointerenter',e=>{if(e.pointerType==='mouse'&&!drag){p.over=true;request()}})
     on(b,'pointerleave',()=>{p.over=false;request()})
     on(b,'focus',()=>{if(!drag)reveal(p.index,true)})
     on(b,'keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey)return
      const i=p.index
      let j=i
      switch(e.key){
       case 'ArrowRight':case 'ArrowDown':j++;break
       case 'ArrowLeft':case 'ArrowUp':j--;break
       case 'Home':j=0;break
       case 'End':j=N-1;break
       case 'PageDown':j+=track.perPage;break
       case 'PageUp':j-=track.perPage;break
       default:return
      }
      e.preventDefault();release();suppressed=false
      j=clamp(j,0,N-1)
      if(e.shiftKey&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
       if(i!==j){
        const order=pieces.map(p=>p.id)
        order.splice(j,0,order.splice(i,1)[0])
        sync({order},'reorder',p)
       }
      }else{
       pieces[j].b.focus({preventScroll:true});reveal(j,true)
      }
     })
     return p
    })
    function reveal(i,immediate=false){
     const center=track.first+i*track.step-target*track.step
     const edge=track.step*.5+4
     if(center>track.w-edge)move(target+(center-track.w+edge)/track.step)
     else if(center<edge)move(target+(center-edge)/track.step)
     if(immediate){arrive=1;offset=target;velocity=0;request()}
    }
    function state(changed=null){
     const chosen=pieces.filter(p=>p.selected)
     const total=round(chosen.reduce((acc,p)=>acc+p.price,0)*100)/100
     const copy=p=>({...config[p.source],index:p.index,id:p.id,price:p.price,selected:p.selected})
     return {index:changed?.index??-1,item:changed?copy(changed):null,order:pieces.map(p=>p.id),selectedIds:chosen.map(p=>p.id),
      indexes:chosen.map(p=>p.index),items:chosen.map(copy),total,currency:o.currency}
    }
    function emit(type,detail){
     if(alive)host.dispatchEvent(new win.CustomEvent(type,{bubbles:true,detail}))
    }
    function details(changed=null,source='initial'){
     const next=state(changed)
     output.textContent=next.items.length+' '+str(o.countLabel)+(o.showPrices?' · '+format(next.total):'')
     output.title=output.textContent
     if(source!=='initial')emit('assemblychange',{...next,source})
    }
    details()
    function toggle(i){
     const p=pieces[i]
     if(single&&p.selected)return
     if(single)for(const one of pieces){one.selected=false;one.b.setAttribute('aria-pressed','false')}
     p.selected=!p.selected
     p.b.setAttribute('aria-pressed',String(p.selected))
     p.spin=(p.selected?1.06:-.91)*(p.angle<0?1:-1)*o.motion
     reveal(i);request();details(p,'select')
    }
    function sync(change,source='host',current=null){
     if(!alive||!change)return
     const byId=new Map(pieces.map(p=>[p.id,p]))
     let changed=false
     const supplied=ids=>Array.from(new Set(ids.map(id=>byId.get(String(id))).filter(Boolean)))
     if(Array.isArray(change.order)){
      const preferred=supplied(change.order)
      const next=preferred.concat(pieces.filter(p=>!preferred.includes(p)))
      if(next.some((p,i)=>p.index!==i)){
       const focused=current||pieces.find(p=>p.b===doc.activeElement)
       release()
       pieces.splice(0,N,...next)
       pieces.forEach((p,i)=>{
        p.slide+=p.index-i;p.index=i
        host.append(p.b)
       })
       if(focused){focused.b.focus({preventScroll:true});reveal(focused.index,true)}
       changed=true
      }
     }
     if(Array.isArray(change.selectedIds)){
      const selected=supplied(change.selectedIds)
      if(!single||selected.length)for(const p of pieces){
       const keep=single?p===selected[0]:selected.includes(p)
       if(keep!==p.selected)changed=true
       p.selected=keep;p.b.setAttribute('aria-pressed',String(keep))
      }
     }
     if(changed){request();details(current,source)}
    }
    on(root,'assemblyset',e=>{if(e.target===root)sync(e.detail)})
    const controller=Object.freeze({
     getState:()=>state(),
     setSelection:ids=>sync({selectedIds:ids}),
     reorder:order=>sync({order}),
     exportPNG:options=>exportPNG(options)
    })
    Promise.resolve().then(()=>emit('assemblyready',controller))
    function release(){
     if(!drag)return
     const d=drag;drag=null
     host.removeAttribute('data-moving')
     if(d.node.hasPointerCapture(d.id))d.node.releasePointerCapture(d.id)
    }
    dispose(release)
    on(host,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary||drag)return
     suppressed=false
     if(e.target.closest('.arrow'))return
     const [x,y]=point(e)
     const node=e.target.closest('button')||host
     drag={x,y,old:x,origin:offset,time:e.timeStamp,speed:0,id:e.pointerId,node}
     target=offset;velocity=0;node.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     if(e.pointerId!==drag?.id)return
     const [x,y]=point(e),dx=x-drag.x,dy=y-drag.y
     if(!suppressed&&hypot(dx,dy)<7)return
     suppressed=true
     if(abs(dy)>abs(dx)&&!host.hasAttribute('data-moving'))return
     host.setAttribute('data-moving','')
     const raw=drag.origin-dx/track.step,inside=clamp(raw,0,track.end)
     const past=raw-inside
     target=inside+(reduced||!o.motion?0:.46*Math.tanh(past*.68))
     const dv=(drag.old-x)*1000/max(8,e.timeStamp-drag.time)/track.step
     drag.speed=clamp(lerp(drag.speed,dv,.62),-12,12)
     drag.old=x;drag.time=e.timeStamp
     if(!reduced&&o.motion){
      const shift=target-offset
      for(const p of pieces)p.spin+=clamp(shift,-.25,.25)*.99*p.weight
     }
     offset=target;request()
    })
    on(host,'pointerup',e=>{
     if(e.pointerId!==drag?.id)return
     const dx=e.timeStamp-drag.time<120?drag.speed:0
     release()
     if(suppressed)move(target+(reduced?0:dx*.125))
    })
    for(const type of ['pointercancel','lostpointercapture'])on(host,type,e=>{
     if(e.pointerId!==drag?.id)return
     const from=drag.origin
     release();suppressed=true;move(from)
    })

    const px=n=>n+'px'
    function place(el,x,y,width,height){
     Object.assign(el.style,{left:px(x),top:px(y),width:px(width),height:px(height)})
    }
    function fit(w,h){
     const inset=clamp(w*.026,10,46)
     const head=clamp(h*.13,42,76)
     const label=clamp(min(h*.039,w*.029),12,19)
     const foot=label*(o.showPrices?5.59:4.34)+clamp(h*.037,4,22)
     const available=max(46,h-head-foot)
     const leader=!!o.showLead&&!!str(o.leadImage)
     const desired=max(88,min(226,available*.55))*o.spacing
     const leadSlots=leader?min(1.12*o.leadSize,w/(max(80,min(226,available*.55))*o.spacing)*.44):0
     const natural=(w-2*inset)/(N+leadSlots)
     const floorWidth=clamp(available*.395,88,168)*o.spacing
     const step=max(80,min(w*.48,max(min(desired,floorWidth),min(desired,natural))))
     const full=step*(N+leadSlots)
     const start=max(inset,(w-full)*.5)
     const first=start+(leadSlots+.5)*step
     const L=leader?max(25,leadSlots*step*.95):0
     const end=max(0,(start+full+inset-w)/step)
     const perPage=max(1,floor((w-inset*2)/step)-1)
     const spacing=step/max(1,o.spacing)
     const size=min(available*.68,spacing*.85)*o.size
     const span=min(o.sag*available,available*.43)*clamp(h/330,.66,1)
     const thickness=clamp(.19*spacing*o.gauge,10,52)
     const top=head+min(available*.28,max(thickness*.68,L*.29))
     const labels=h-foot
     const extent=max(30,labels-top-span)
     const diameter=min(size,(extent-4)*.80,step*.88)
     const ring=clamp(diameter*.234,9,min(42,step*.35))
     const descent=max(diameter*.34,min(diameter*.38,extent-diameter-ring*.92-4))
     const home={step,end,perPage,w,h,top,labels,first,L,span,diameter,ring,thickness,descent,head,leadSlots}
     const fs=max(12,min(label,step*.155))
     host.style.setProperty('--label',px(fs))
     host.style.setProperty('--head',px(clamp(min(w*.047,h*.046),16,29)))
     const nav=end>.01
     title.hidden=!str(o.label)||nav&&w<560
     const gap=nav?46:inset
     place(meta,gap,0,w-gap*2,head)
     meta.style.justifyContent=title.hidden?'center':'space-between'
     output.style.maxWidth=title.hidden?'100%':'60%'
     prev.hidden=next.hidden=!nav
     place(prev,1,0,44,head);place(next,w-45,0,44,head)
     for(const p of pieces){
      place(p.b,0,max(head,top-ring*.6),step-4,h-max(head,top-ring*.6)-max(2,(foot-fs*(o.showPrices?5.1:4.1))*.6))
     }
     for(const p of pieces)p.labelHalf=max(...Array.from(p.b.children,node=>node.offsetWidth))*.5+2
     if(drag)release()
     offset=target=clamp(target,0,end);velocity=0
     track=home
     const focused=pieces.find(p=>p.b===doc.activeElement)
     if(focused)reveal(focused.index,true)
    }
    function spriteAt(ctx,a,x,y,W,H,rotation,shade=0){
     if(!a||!(W>0&&H>0))return
     const sx=W/a.width,sy=H/a.height
     ctx.save();ctx.translate(x,y)
     if(shade)ctx.translate(shade*.34,shade)
     ctx.rotate(rotation);ctx.scale(sx,sy)
     if(shade){
      const inset=a.shadow.inset
      ctx.globalAlpha=o.shadow
      ctx.drawImage(a.shadow.c,-a.left-inset-a.width*.5,-a.top-inset-a.height*.5)
     }else ctx.drawImage(a.c,-a.left-a.width*.5,-a.top-a.height*.5)
     ctx.restore()
    }
    function solve(dt){
     if(reduced||o.motion===0){
      arrive=1;velocity=0;offset=target
      for(const p of pieces){p.level=+p.selected;p.rise=p.spin=p.turn=p.hover=p.slide=0}
      return
     }
     const speed=o.motion
     let pending=false
     const slices=ceil(dt/.012)
     for(let k=0;k<slices;k++){
      const d=dt/slices
      arrive=min(1,arrive+d*(1.17+.15*speed))
      const a=velocity
      if(!drag){velocity+=((target-offset)*195-velocity*24)*d;offset+=velocity*d}
      const jolt=clamp(velocity-a,-6,6)
      for(const p of pieces){
       p.slide*=exp(-14*d)
       const goal=Number(p.selected)
       p.rise+=((goal-p.level)*198-p.rise*22)*d
       p.level+=p.rise*d
       const aim=Number(p.over&&!drag)
       p.hover=lerp(p.hover,aim,1-exp(-d*19))
       const travel=arrive<1?sin(PI*arrive)*.34:0
       p.spin+=((jolt*speed*1.25)-(p.turn+travel)*92*p.weight-8.3*p.spin)*d
       p.turn=clamp(p.turn+p.spin*d,-.37,.37)
      }
     }
     if(!drag&&abs(offset-target)+abs(velocity)<.001){offset=target;velocity=0}
     else if(!drag)pending=true
     for(const p of pieces){
      if(abs(p.slide)+abs(p.turn)+abs(p.spin)+abs(p.level-Number(p.selected))+abs(p.rise)+abs(p.hover-Number(p.over&&!drag))<.0013){
       p.turn=p.spin=p.rise=p.slide=0;p.level=+p.selected;p.hover=Number(p.over&&!drag)
      }else pending=true
     }
     if(arrive<1||pending)animate()
    }
    function drawScene(ctx,track,pieces,offset,travel,controls){
     const {w,h,step,end,top,labels,first,L,span,diameter,ring,thickness,descent,head,leadSlots}=track
     const N=pieces.length
     const X=i=>first+(i-offset)*step+travel
     let payload=0
     for(const p of pieces)payload+=p.level*max(0,1-abs(X(p.index)-w*.5)/w)
     const sag=span*(.79+.21*min(1,payload/max(1,min(N,w/step)*.47)))
     const Y=x=>{const s=clamp(x/w);return top+sag*4*s*(1-s)}
     const angle=x=>Math.atan(4*sag/w*(1-2*clamp(x/w)))
     const leadX=X(0)-(leadSlots+.99)*step*.5
     const leadY=Y(leadX),theta=angle(leadX)
     const turn=o.leadAngle*rad,theta0=theta+turn
     const ratio=lead?lead.width/lead.height:1
     const ax=abs(cos(theta0))*ratio+abs(sin(theta0)),ay=abs(cos(theta0))+abs(sin(theta0))*ratio
     const leadHeight=lead&&L?min(L/ax,2*max(12,leadY-head+3)/ay,max(1,(labels-leadY)*1.8)/ay):0
     const reach=.43*leadHeight*min(1/max(.001,abs(sin(turn))),ratio/max(.001,abs(cos(turn))))
     const origin=leadHeight?leadX+cos(theta)*reach:controls?mod(X(0),2*thickness)-2*thickness:X(0)-step*.4
     const stride=thickness*.728
     const cable=o.rail==='cable'&&!unit
     const edge=controls?w+2*stride:X(N-1)+step*.31
     const start=origin+max(0,floor((-origin-2*stride)/(2*stride)))*2*stride
     if(cable){
      const width=max(2.2,thickness*.24)
      ctx.beginPath();ctx.moveTo(start,Y(start))
      for(let x=start+2;x<edge+4;x+=3)ctx.lineTo(x,Y(x))
      ctx.lineCap='round'
      for(const [dy,col,f] of [[width*.55,rgba(o.ink,o.shadow*.35),1.2],[0,mix(o.metal,'#000000',.44),1],[-width*.09,o.metal,.79],[-width*.23,mix(o.metal,'#ffffff',.42),.16]]){
       ctx.save();ctx.translate(0,dy);ctx.strokeStyle=col;ctx.lineWidth=width*f;ctx.stroke();ctx.restore()
      }
     }else{
      for(const shade of [thickness*.19,0]){
       for(let j=0,x=start;x<=edge;x+=stride,j++){
        const a=unit||(j%2?flatLink:openLink)
        const W=unit?min(thickness,thickness*a.width/a.height):thickness
        spriteAt(ctx,a,x,Y(x),W,W*a.height/a.width,angle(x),shade)
       }
      }
     }
     if(leadHeight){
      for(const shade of [leadHeight*.048,0])spriteAt(ctx,lead,leadX,leadY,leadHeight*ratio,leadHeight,theta0,shade)
     }
     for(const p of pieces){
      const x=X(p.index+p.slide),y=Y(x)
      const b=p.b
      if(controls){
       b.style.transform='translate3d('+px(x-step*.5+2)+',0,0)'
       b.style.opacity=String(smooth(p.labelHalf,p.labelHalf+5,min(x,w-x)))
      }
      if(x+step<0||x-step>w)continue
      const f=clamp(p.level)
      const a=p.art
      const rotation=p.angle*(.49+.51*f)+p.turn+(p.hover*.036)
      const aspect=a?a.width/a.height:1
      const W=abs(cos(rotation))*aspect+abs(sin(rotation)),H=abs(cos(rotation))+abs(sin(rotation))*aspect
      const extra=(1-f)*descent
      const port=cable?ring*.9:0
      const anchor=y+extra+ring*.87+port-p.hover*diameter*.024
      const height=min(diameter*p.size*(.87+.13*f+.04*p.hover)/max(1,aspect),(step-5)*.88/W,max(14,labels-anchor-5)/H)
      const width=height*aspect
      const off=a?clamp(.5-a.anchor,-.14,.14)*width:0
      const joint=a?min(.38,a.joint)*height:0
      const cx=x+off-sin(rotation)*height*.40,cy=anchor+height*.5-joint*.64
      const shade=diameter*(.035+.045*f+.017*p.hover)
      if(a)spriteAt(ctx,a,cx,cy,width,height,rotation,shade)
      const gap=max(4,anchor-y-extra+joint*.42)
      const linkX=cx-off*cos(rotation)+sin(rotation)*(height*.5-joint)
      const alpha=PI*.5-Math.atan((linkX-x)/gap)
      if(cable){
       const wire=clamp(thickness*.16,2,ring*.23)
       ctx.save();ctx.translate(x,y+extra);ctx.rotate(alpha-PI*.5)
       ctx.lineCap='round'
       const bottom=gap+wire*.27
       const elbow=wire*1.65*(p.index%2?1:-1)
       ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(elbow,gap*.42,-elbow,gap*.57,0,bottom)
       for(const [u,col,f] of [[0,mix(o.metal,'#000000',.44),1.16],[0,o.metal,.89],[-wire*.2,mix(o.metal,'#ffffff',.68),.15]]){
        ctx.save();ctx.translate(u,0);ctx.strokeStyle=col;ctx.lineWidth=wire*f;ctx.stroke();ctx.restore()
       }
       for(const [at,n] of [[0,1],[bottom,-1]]){
        ctx.save();ctx.translate(0,at);ctx.scale(wire,n*wire)
        ctx.fillStyle='#414042';ctx.fillRect(-.99,-.2,1.98,2.1)
        ctx.fillStyle='#858384';ctx.fillRect(-.73,-.2,.39,2.1)
        ctx.fillStyle='#222224';ctx.fillRect(-1,.11,2,.48)
        ctx.fillStyle='#f8c071';ctx.fillRect(-.72,-.49,1.44,.68)
        ctx.restore()
       }
       ctx.restore()
      }else for(const drop of [ring*.15,0])spriteAt(ctx,openLink,(x+linkX)*.5,y+extra+gap*.5,gap+ring*.48,ring*.66,alpha,drop)
      if(a)spriteAt(ctx,a,cx,cy,width,height,rotation)
      else{
       ctx.save();ctx.fillStyle=o.ink;ctx.font='500 '+max(14,diameter*.36)+'px '+o.font
       ctx.textAlign='center';ctx.textBaseline='middle'
       ctx.fillText(Array.from(p.name)[0]||'·',cx,cy,width);ctx.restore()
      }
     }
     if(controls){
      if(target<.01&&doc.activeElement===prev)next.focus({preventScroll:true})
      else if(target>end-.01&&doc.activeElement===next)prev.focus({preventScroll:true})
      prev.disabled=target<.01;next.disabled=target>end-.01
     }
    }
    async function exportPNG({width=1600,height,transparent=true,showLead=o.showLead,padding=.055}={}){
     if(!alive)throw Error('The picker has been unmounted.')
     const chosen=pieces.filter(p=>p.selected).map((p,i)=>({p,i}))
     if(!chosen.length)throw Error('Select at least one piece to export.')
     await Promise.all(pending)
     if(!alive)throw Error('The picker has been unmounted.')
     const group=chosen.map(({p,i})=>({...p,level:1,turn:0,hover:0,slide:0,index:i}))
     const leadSlots=showLead&&lead?1.12*o.leadSize:0
     const slots=leadSlots+group.length
     const W=round(num(width,1600)),H=round(num(height,max(100,W*2.08/slots)))
     if(W<64||H<64||W>4096||H>4096||W*H>8400000)throw Error('Choose a PNG size from 64 to 4096 pixels per side, up to 8.4 megapixels.')
     const step=min(W*.94/slots,H*.44)
     const first=(W-step*slots)*.5+(leadSlots+.5)*step
     const L=leadSlots*step*.95
     const diameter=min(step*.85*o.size/max(1,o.spacing),step*.9)
     const ring=diameter*.234,thickness=step*.19*o.gauge,span=step*1.58*o.sag
     const top=H*.5-(span+diameter+ring)*.5+min(step*(o.rail==='cable'?.16:.06),L*.18)
     const layout={step,end:0,w:W,h:H,top,labels:H*.96,first,L,span,diameter,ring,thickness,descent:0,head:H*.03,leadSlots}
     const c=element('canvas'),g=c.getContext('2d')
     c.width=W;c.height=H
     try{
      if(!transparent){
       g.fillStyle=o.paper;g.fillRect(0,0,W,H)
       if(ground?.naturalWidth){
        const s=max(W/ground.naturalWidth,H/ground.naturalHeight),a=ground.naturalWidth*s,b=ground.naturalHeight*s
        g.save();g.globalCompositeOperation='multiply';g.globalAlpha=o.texture
        g.drawImage(ground,(W-a)*.5,(H-b)*.5,a,b);g.restore()
       }
      }
      // Center the true footprint, including soft shadows. A small measuring pass
      // avoids a full-size readback and keeps custom aspect ratios predictable.
      const plate=element('canvas'),probe=plate.getContext('2d',{willReadFrequently:true})
      const k=min(1,420/max(W,H))
      const pw=plate.width=max(64,round(W*k)),ph=plate.height=max(64,round(H*k))
      probe.scale(pw/W,ph/H);drawScene(probe,layout,group,0,0,false)
      const data=probe.getImageData(0,0,pw,ph).data
      let l=pw,r=-1,t=ph,b=-1
      for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){
       if(data[(y*pw+x)*4+3]<8)continue
       l=min(l,x);r=max(r,x);t=min(t,y);b=max(b,y)
      }
      plate.width=plate.height=1
      const factor=1-2*clamp(num(padding,.055),0,.3)
      const zoom=min(pw/max(1,r-l+1),ph/max(1,b-t+1),3)*factor
      g.translate(W*.5,H*.5);g.scale(zoom,zoom)
      g.translate(-W*(l+r+1)*.5/pw,-H*(t+b+1)*.5/ph)
      drawScene(g,layout,group,0,0,false)
      return await new Promise((ok,no)=>c.toBlob(blob=>blob?ok(blob):no(Error('Could not export this image.')),'image/png'))
     }finally{c.width=c.height=1}
    }
    return(w,h,time,dt)=>{
     const key=w+'/'+h
     if(viewKey!==key){viewKey=key;fit(w,h)}
     solve(dt)
     drawScene(ctx,track,pieces,offset,track.step*(1-arrive)**3*1.52*o.motion,true)
    }
  }
}
