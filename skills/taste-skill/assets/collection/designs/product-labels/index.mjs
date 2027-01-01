// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Alabastron",
      "value": "10.6 cm",
      "src": "media/ceramics/met-245767.webp",
      "alt": "Glass alabastron (perfume bottle), 5th century BCE",
      "detail": "A glass perfume bottle with a narrow neck and a long, striped body. 5th century BCE.",
      "credit": "The Metropolitan Museum of Art",
      "link": "https://www.metmuseum.org/art/collection/search/245767",
      "size": 0.83,
      "anchor": 0.75,
      "shift": 0
    },
    {
      "name": "Amphoriskos",
      "value": "8.9 cm",
      "src": "media/ceramics/met-249998.webp",
      "alt": "Glass amphoriskos (perfume bottle), late 6th–5th century BCE",
      "detail": "A glass perfume bottle with two small handles and a pointed foot. Late 6th–5th century BCE.",
      "credit": "The Metropolitan Museum of Art",
      "link": "https://www.metmuseum.org/art/collection/search/249998",
      "size": 0.98,
      "anchor": 0.77,
      "shift": 0
    },
    {
      "name": "Striped flask",
      "value": "6.7 cm",
      "src": "media/ceramics/met-253003.webp",
      "alt": "Glass amphoriskos (perfume bottle), 5th century BCE",
      "detail": "A two-handled glass amphoriskos with bands of red, blue and yellow. 5th century BCE.",
      "credit": "The Metropolitan Museum of Art",
      "link": "https://www.metmuseum.org/art/collection/search/253003",
      "size": 0.86,
      "anchor": 0.78,
      "shift": 0
    }
  ],
  "label": "Explore the glass collection",
  "linkLabel": "View at The Met",
  "paper": "#EFEDE6",
  "ink": "#211F1B",
  "tint": "#FCFBF5",
  "shade": "#322C20",
  "opacity": 0.68,
  "blur": 13,
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"Inter\", Arial, sans-serif",
  "weight": 565,
  "depth": 0.22,
  "spacing": 1,
  "size": 0.97,
  "shadow": 0.86,
  "angle": 12,
  "corner": 12,
  "columns": 3,
  "first": 0,
  "duration": 0.48,
  "follow": true,
  "lag": 0.13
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
  const limits={"angle":[-30,30,1],"opacity":[0.42,0.97,0.01],"blur":[0,28,0.25],"weight":[350,850,1],"depth":[0,0.36,0.01],"spacing":[0.68,1.08,0.005],"size":[0.5,1.14,0.005],"shadow":[0,1,0.005],"corner":[0,30,1],"columns":[1,5,1],"first":[0,11,1],"duration":[0,1.2,0.01],"lag":[0,0.7,0.005]}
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
  const host=element('div',root,'view-product-labels')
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
    // Outline data from the three included CC0 photographs. An upload uses its own alpha.
    const masks=[{"file":"media/ceramics/met-249998.webp","base":"data:image/webp;base64,UklGRpqmAABXRUJQVlA4II6mAACw4AGdASpYAlgCPjEY","clip":[360,360,93,35,173,280,"M148 55Q129 38 151 37Q224 32 226 42Q226 48 215 53L216 57Q230 59 234 75L235.5 110Q294 151 238 239L197 289L196 296Q208 315 182 315Q151 312 165 294L167 289C105 236 55 161 131 108Q129 63 148 55ZM148 101Q162 103 159 75L152 68Q140 67 148 101ZM205 78Q208 109 223 97Q228 63 213 65Q208 67 205 78Z"]},{"file":"media/ceramics/met-245767.webp","base":"data:image/webp;base64,UklGRhZsAABXRUJQVlA4IApsAAAQXwGdASpYAlgCPjEY","clip":[360,360,136,58,90,250,"M146 61L217 58Q218 66 196 67L196 84Q205 85 208 108C223 103 237 130 211 131L211 144Q231 151 211 162L212 255C212 288 209 306 182 307C150 306 150 280 151 245L153 131C132 131 131 104 154 107Q155 85 161 81L162 68L145 66ZM146 116Q144 123 151 124L152 112Q147 112 146 116ZM209 119Q214 126 219 120Q217 114 209 114Z"]},{"file":"media/ceramics/met-253003.webp","base":"data:image/webp;base64,UklGRp6tAABXRUJQVlA4IJKtAADw4wGdASpYAlgCPjEY","clip":[360,360,97,46,172,267,"M148 71Q146 64 139 62C131 57 133 47 142 47Q236 43 232 59Q230 64 221 66L216 76C246 60 261 118 240 124Q271 140 268 171Q270 237 204 281Q217 311 184 313Q147 310 168 284C116 266 65 153 126 123C106 113 119 67 148 71ZM146 89Q137 72 128 95Q122 116 144 109ZM216 87Q211 123 234 112Q241 82 222 80L220 88Z"]}]
    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const str=(s,d='')=>typeof s==='string'&&s.trim()||d
    const num=(n,d=0)=>Number.isFinite(Number(n))?Number(n):d
    const length=(n,d,lo,hi)=>clamp(num(n,d),lo,hi)
    const set=(el,text)=>{el.textContent=text;return el}
    const btn=(parent,cls,label)=>{
     const el=element('button',parent,cls)
     el.type='button';el.setAttribute('aria-label',label)
     return el
    }
    const focus=el=>el.focus({preventScroll:true})
    const color=(s,d)=>/^#[\da-fA-F]{6}$/.test(s)?s:d
    const pictureCache=new Map()
    let pending=0,dirty=true
    function surface(w,h){
     const code=element('canvas')
     code.width=max(1,round(w));code.height=max(1,round(h))
     return code
    }
    const release=el=>{el.width=el.height=1}
    const own=el=>{dispose(()=>release(el));return el}
    function load(src){
     if(!src)return {}
     if(pictureCache.has(src))return pictureCache.get(src)
     const img=new win.Image(),shape={img,src}
     pictureCache.set(src,shape)
     pending++;host.setAttribute('aria-busy','true')
     const ready=()=>{
       if(!alive||shape.ready)return
       shape.ready=true
       if(img.naturalWidth)prepare(shape)
       if(--pending===0)host.removeAttribute('aria-busy')
       dirty=true;request()
     }
     on(img,'load',ready);on(img,'error',ready)
     dispose(()=>img.removeAttribute('src'))
     img.src=src
     return shape
    }
    // Ignore transparent margins. Never trace a rectangle around an opaque photograph.
    function prepare(shape){
     const src=shape.src,img=shape.img
     let raw=img,sw=img.naturalWidth,sh=img.naturalHeight
     const meta=masks.find(({file,base})=>src.split(/[?#]/)[0].endsWith('/'+file)||src===file||src.startsWith(base))
     if(meta){
       const [W,H,x,y,width,height,path]=meta.clip
       if(abs(sw/sh-W/H)<.006){
         const zoom=min(5,sh/H)
         raw=own(surface(width*zoom,height*zoom))
         const p=raw.getContext('2d')
         p.scale(zoom,zoom);p.translate(-x,-y)
         p.clip(new win.Path2D(path),'evenodd');p.drawImage(img,0,0,W,H)
         sw=raw.width;sh=raw.height
       }
     }
     const scale=min(1,320/max(sw,sh))
     const sample=surface(sw*scale,sh*scale),g=sample.getContext('2d',{willReadFrequently:true})
     const W=sample.width,H=sample.height
     g.drawImage(raw,0,0,W,H)
     let x0=W,y0=H,x1=0,y1=0,count=0
     try{
        const pixels=g.getImageData(0,0,W,H).data
        for(let i=0;i<W*H;i++)if(pixels[i*4+3]>35){
          const x=i%W,y=floor(i/W)
          x0=min(x0,x);y0=min(y0,y);x1=max(x1,x+1);y1=max(y1,y+1);count++
        }
        
     }catch{x0=y0=0;x1=W;y1=H;count=W*H}
     release(sample)
     if(count===0)return
     const cut=count<(x1-x0)*(y1-y0)*.979
     x0=max(0,x0-1);y0=max(0,y0-1);x1=min(W,x1+1);y1=min(H,y1+1)
     const left=x0*sw/W,top=y0*sh/H,aw=(x1-x0)*sw/W,ah=(y1-y0)*sh/H
     Object.assign(shape,{aspect:aw/ah,cut,width:aw,height:ah,
      draw(context,x,y,w,h){if(w>0&&h>0)context.drawImage(raw,left,top,aw,ah,x,y,w,h)}
     })
    }
    function shadow(x,y,rx,ry,c,alpha,offset=0){
     if(!(rx>0&&ry>0&&alpha>0))return
     ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);ctx.transform(1,0,offset,1,0,0)
     const g=stops(ctx.createRadialGradient(0,0,0,0,0,1),[[0,rgba(c,alpha)],[.32,rgba(c,alpha*.57)],[.72,rgba(c,alpha*.095)],[1,rgba(c,0)]])
     ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
    }
    const safeLink=raw=>{
     const s=str(raw)
     if(!s)return ''
     try{
       const url=new win.URL(s,doc.baseURI)
       if(url.username||url.password)return ''
       if(url.protocol==='https:'||url.protocol==='http:'&&url.origin===win.location.origin)return url.href
     }catch{}
     return ''
    }
    const items=values('items',12).map((v,i)=>({
     name:str(v?.name,'Item '+(i+1)),value:str(v?.value,String(v?.value??'')),
     alt:str(v?.alt),detail:str(v?.detail),credit:str(v?.credit),link:safeLink(v?.link),
     size:length(v?.size,1,.42,1.26),anchor:length(v?.anchor,.8,0,1),shift:length(v?.shift,0,-1,1),
     art:load(str(v?.src))
    }))
    const n=items.length
    host.setAttribute('role','group');host.setAttribute('aria-label',str(o.label,defaults.label))
    const tint=color(o.tint,defaults.tint),shade=color(o.shade,defaults.shade),ink=color(o.ink,defaults.ink)
    host.style.color=ink;host.style.backgroundColor=color(o.paper,defaults.paper)
    host.style.fontFamily=str(o.font,defaults.font)
    const style=(el,k,v)=>{if(el.style.getPropertyValue(k)!==v)el.style.setProperty(k,v)}
    for(const [k,v] of Object.entries({
      '--text':str(o.captionFont,defaults.captionFont),'--weight':String(o.weight),
      '--glass':rgba(tint,o.opacity),'--pane':rgba(tint,max(.82,o.opacity)),'--mist':o.blur+'px',
      '--dim':rgba(shade,.13),'--fine':rgba(shade,.08),'--rim':rgba(mix(tint,'#ffffff',.86),.85),
      '--round':o.corner+'px','--cast':rgba(shade,.055)
    }))style(host,k,v)
    const status=element('span',host,'message')
    status.setAttribute('role','status')
    const arrows=(parent,cls)=>{
     const bar=element('div',parent,'directions '+cls)
     const prev=btn(bar,'previous','Previous '+(cls==='pages'?'group':'item'))
     const count=element('span',bar,'count')
     const next=btn(bar,'next','Next '+(cls==='pages'?'group':'item'))
     for(const [el,step] of [[prev,-1],[next,1]])on(el,'click',()=>jump(step))
     return {bar,prev,count,next}
    }
    let current=clamp(o.first,0,n-1),open=false,per=n,page=0,columns=1
    let boxes=[],layout=[],panel={},travel=null,hot=-1,press=null,hoverX=0,drift=0,layoutW=0,layoutH=0
    const tiles=items.map((item,i)=>{
     const b=btn(host,'plate label',item.name+(item.value?', '+item.value:''))
     if(item.alt)b.setAttribute('aria-description',item.alt)
     b.title=[item.name,item.value].filter(Boolean).join(' · ')
     const name=set(element('span',b,'name'),item.name)
     const amount=set(element('span',b,'amount'),item.value)
     amount.hidden=!item.value
     element('span',b,'plus').setAttribute('aria-hidden','true')
     b.setAttribute('aria-expanded','false')
     on(b,'click',()=>show(i,true,true))
     on(b,'focus',()=>{current=i;setHot(i);updateTabs()})
     on(b,'blur',()=>setHot(-1))
     return b
    })
    const pages=arrows(host,'pages')
    const sheet=element('section',host,'plate sheet')
    const copy=element('div',sheet,'copy')
    const title=element('h3',copy,'title')
    const value=element('p',copy,'value')
    const body=element('p',copy,'detail')
    const credit=element('p',copy,'credit')
    const footer=element('div',sheet,'footer')
    const dest=set(element('a',footer,'destination'),str(o.linkLabel,'View details'))
    dest.rel='noopener noreferrer'
    const exit=btn(sheet,'exit','Back to products')
    element('span',exit,'plus').setAttribute('aria-hidden','true')
    const moves=arrows(footer,'moves')
    sheet.prepend(exit)
    on(exit,'click',()=>show(current,false,true))
    function setHot(i){if(hot!==i){hot=i;request()}}
    function updateTabs(){
     for(const [i,b] of tiles.entries()){
       const visible=!open&&floor(i/per)===page
       b.hidden=!visible;b.tabIndex=visible&&i===current?0:-1
       b.setAttribute('aria-expanded',String(open&&i===current))
     }
     pages.bar.hidden=open||per>=n
     pages.count.textContent=(per===1||n-page*per===1?page*per+1:(page*per+1)+'–'+min((page+1)*per,n))+' / '+n
     sheet.hidden=!open
    }
    function details(){
     const item=items[current]
     for(const [el,s] of [[title,item.name],[value,item.value],[body,item.detail],[credit,item.credit]]){
       set(el,s);el.hidden=!s
     }
     copy.scrollTop=0;copy.tabIndex=copy.scrollHeight>copy.clientHeight?0:-1
     sheet.setAttribute('aria-label',item.name)
     sheet.setAttribute('aria-description',item.alt)
     dest.hidden=!item.link
     if(item.link)dest.href=item.link
     else dest.removeAttribute('href')
     moves.bar.hidden=n<2;moves.count.textContent=current+1+' / '+n
    }
    function jump(step){
     const i=open?mod(current+step,n):mod(page+step,ceil(n/per))*per
     show(i,open,false)
    }
    function show(index,nextOpen,moveFocus){
     const from=boxes.map(b=>({...b}))
     const toggled=open!==nextOpen
     const origin=toggled?(open?sheet:tiles[index]).getBoundingClientRect():null
     host.style.cursor=''
     current=clamp(index,0,n-1)
     open=nextOpen;hot=-1
     place(w,h)
     if(open)details()
     if(moveFocus)focus(open?exit:tiles[current])
     if(!reduced&&o.duration&&from.length===n){
        travel={from,at:0}
        const el=open?sheet:tiles[current]
        el.getAnimations?.().forEach(a=>a.cancel())
        const end=el.getBoundingClientRect()
        const dx=origin?.width?origin.left-end.left:0,dy=origin?.height?origin.top-end.top:0
        const scale=origin?.width&&end.width?clamp(origin.width/end.width,.34,1.58):1
        if(toggled)el.animate?.([{opacity:.55,translate:dx+'px '+dy+'px',scale},{opacity:1,translate:'0 0',scale:1}],{
          duration:o.duration*860,easing:'cubic-bezier(.18,.84,.21,1)'
        })
     }else travel=null
     const item=items[current],view=open?'detail':'group'
     status.textContent=[item.name,item.value].filter(Boolean).join(', ')
     host.dispatchEvent(new win.CustomEvent('productchange',{bubbles:true,detail:{index:current,name:item.name,value:item.value,view}}))
     request()
    }
    function fit(el,x,y,width,height,font){
     for(const [k,v] of Object.entries({left:x,top:y,width,height,'font-size':font}))style(el,k,v.toFixed(2)+'px')
    }
    function limits(W,H){
     const stack=W<520&&W/H<1.38&&o.columns>1
     const cols=stack?1:max(1,min(o.columns,floor(W/168)))
     const band=stack?91:255
     let capacity=cols*max(1,floor(H/band))
     if(n>capacity)capacity=cols*max(1,floor((H-48)/band))
     return {stack,cols,capacity}
    }
    function place(W,H){
     layoutW=W;layoutH=H;dirty=false
     const {stack,cols,capacity}=limits(W,H)
     per=min(capacity,n);page=floor(current/per)
     const start=page*per,count=min(per,n-start)
     columns=min(cols,count)
     const rows=ceil(count/columns),height=H-(per<n?48:0)
     const r=min(W,H),space=clamp(r*.046,8,42),margin=min(space,max(9,W*.03))
     const band=(height-space)/rows
     const F=clamp(min(W*.021,band*.067),15,24)
     const pad=max(11,margin*.7)
     const singleW=W-2*margin
     const base=min(singleW/columns,singleW*o.spacing/columns)
     layout=items.map((item,i)=>{
       const aspect=item.art.aspect||.7
       const j=i-start,visible=j>=0&&j<count
       const row=floor(clamp(j,0,count-1)/columns)
       const size=min(columns,count-columns*row),col=mod(j,columns)
       const middle=(size-1)/2,index=col-middle
       const weight=size===1?0:size===2?col:1-abs(index)/middle
       const reach=o.depth*(size===1?0:size===2?.71*col:1-weight)
       const scale=clamp(1-reach*.84,.53,1)
       const rung=space*.5+(row+.5)*band
       const small=stack&&rows>1
       const side=row%2===0?-1:1
       const step=size===1?singleW:min(singleW/size,base)
       let x=W/2+index*step
       let y=rung+band*(o.depth*.32-reach*.75)
       let maxW=min(step*.99,step*(.975-reach*.68))
       let maxH=band*(size===1?.93:.9)*scale
       if(size===1)y=rung
       if(small){
         x=W/2+side*W*.223;y=rung
         maxW=W*.49;maxH=band*.93
       }
       const unit=min(maxH,maxW/aspect),boost=o.size*(small?clamp(item.size*1.14,.42,1):item.size)
       const bh=min(unit*boost,band*.958,singleW*.98/size/aspect)
       const bw=bh*aspect
       const room=space*.5+row*band
       y=clamp(y,room+bh*.5,room+band-bh*.5)
       x=clamp(x,margin+bw*.5,W-margin-bw*.5)
       let font=small?clamp(min(W*.046,band*.15),14,22):min(F,clamp(step*.085,15,24))
       const tagH=max(47,font*(small?3.43:3.47))
       ctx.font=o.weight+' '+font+'px '+str(o.font,defaults.font)
       const measured=max(ctx.measureText(item.name).width,ctx.measureText(item.value).width*.88)
       const tagW=min(small?W*.57:step-8,max(font*7.9,measured+font*3.65))
       const dz=small?-side*min(bw*.37,W*.122):0
       let tx=small?x+dz-side*tagW*.503:x-tagW*.244
       tx+=item.shift*step*.36
       const left=small?pad:W/2+(index-.5)*step+4,right=small?W-pad:W/2+(index+.5)*step-4
       tx=clamp(tx,left+tagW*.5,right-tagW*.5)
       let ty=y+bh*(item.anchor-.5)*(small?.56:1)
       ty=clamp(ty,room+tagH*.5+3,room+band-tagH*.5-3)
       const button=tiles[i]
       if(visible)fit(button,tx-tagW/2,ty-tagH/2,tagW,tagH,font)
       return {x,y,w:bw,h:bh,z:weight,a:Number(visible)}
     })
     if(open){
       const wide=W>H*1.03&&W>=510
       const inside=min(r*.065,44)
       const pw=wide?clamp(W*.435,236,W*.57):W-2*margin
       const ph=wide?min(H-2*inside,max(248,H*.45)):min(H*.69,max(191,min(290,H*.59)))
       const px=wide?W-pw-max(margin,W*.063):margin
       const py=wide?(H-ph)*.5:H-ph-max(inside*.6,8)
       const font=clamp(min(pw*.046,ph*.076),14,22)
       panel={px,py,pw,ph}
       fit(sheet,px,py,pw,ph,font)
       for(const [k,b] of layout.entries()){
         if(k!==current){b.a=0;b.y-=H*.05;b.w*=.82;b.h*=.82;continue}
         const aspect=items[k].art.aspect||.7
         const roomW=wide?px-inside*.73:W-2*margin
         const roomH=wide?min(H*.75,items[k].art.height*1.32||H):py-inside*.44
         b.h=min(roomH,roomW/aspect);b.w=b.h*aspect
         b.x=wide?px*.535:W*.5;b.y=wide?H*.5:py*.52
       }
     }
     updateTabs()
     if(open)copy.tabIndex=copy.scrollHeight>copy.clientHeight?0:-1
    }
    function hit(e){
     const [x,y]=point(e)
     for(const i of boxes.map((b,i)=>i).sort((a,b)=>boxes[b].z-boxes[a].z)){
       const b=boxes[i]
       if(b.a>.5&&abs(x-b.x)<b.w*.5&&abs(y-b.y)<b.h*.5)return i
     }
     return -1
    }
    on(host,'pointermove',e=>{
     if(open||e.pointerType==='touch'||!e.isPrimary)return
     const i=tiles.indexOf(e.target.closest('.label'))
     const next=i>=0?i:hit(e)
     host.style.cursor=next>=0?'pointer':''
     setHot(next)
     if(o.follow&&!reduced){hoverX=clamp(point(e)[0]/w)-.5;request()}
    })
    on(host,'pointerleave',()=>{hoverX=0;setHot(-1);request()})
    on(host,'pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||e.target.closest('button,a,.copy'))return
     const i=hit(e)
     if(i<0)return
     press={i,id:e.pointerId,x:e.clientX,y:e.clientY}
     host.setPointerCapture(e.pointerId)
    })
    on(host,'pointerup',e=>{
     if(press?.id!==e.pointerId)return
     const {x,y,i}=press;press=null
     if(hypot(x-e.clientX,y-e.clientY)<9)show(i,!open,true)
    })
    for(const type of ['lostpointercapture','pointercancel'])on(host,type,e=>{if(press?.id===e.pointerId)press=null})
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return
     if(e.key==='Escape'&&open){e.preventDefault();show(current,false,true);return}
     if(e.target===copy&&['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
     const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:columns,ArrowUp:-columns,PageDown:per,PageUp:-per}[e.key]
     if(!d&&!['Home','End'].includes(e.key))return
     e.preventDefault()
     const k=e.key==='Home'?0:e.key==='End'?n-1:mod(current+d,n)
     if(k===current)return
     if(open||floor(k/per)!==page)show(k,open,!open||doc.activeElement===dest)
     else {current=k;focus(tiles[current]);updateTabs()}
    })
    on(query,'change',()=>{if(query.matches)for(const el of [sheet,...tiles])el.getAnimations?.().forEach(a=>a.cancel())})
    dispose(()=>{for(const el of [sheet,...tiles])el.getAnimations?.().forEach(a=>a.cancel())})
    if(doc.fonts){
     const done=()=>{if(alive){dirty=true;request()}}
     try{doc.fonts.load(o.weight+' 24px '+str(o.font,defaults.font)).then(done,done)}catch{}
    }
    const heights=items.map(()=>0)
    return(W,H,t,dt,ratio)=>{
     if(layoutW!==W||layoutH!==H||dirty){
       place(W,H);travel=null
     }
     if(reduced)travel=null
     if(travel)travel.at+=dt
     const frac=travel?clamp(travel.at/o.duration):1,ease=1-(1-frac)**4
     if(frac===1)travel=null
     const step=reduced||!o.lag?1:1-exp(-max(.008,dt)/o.lag)
     const target=reduced||open?0:hoverX
     drift=lerp(drift,target,step)
     let active=!!travel||abs(drift-target)>.0005
     boxes=layout.map((goal,i)=>{
       const b={...goal}
       if(travel)for(const k of ['x','y','w','h','a'])b[k]=lerp(travel.from[i][k],goal[k],ease)
       const to=Number(!open&&hot===i&&!reduced)
       heights[i]=lerp(heights[i],to,step)
       if(abs(to-heights[i])>.001)active=true
       b.y-=heights[i]*min(8,b.h*.018)
       const el=tiles[i]
       if(!el.hidden){
         style(el,'--glare',(46+drift*67+4*mod(i,3)).toFixed(2)+'%')
         style(el,'--rise',(-heights[i]*min(3,b.h*.009)).toFixed(2)+'px')
       }
       return b
     })
     const sorted=boxes.map((b,i)=>i).sort((a,b)=>boxes[a].z-boxes[b].z)
     for(const i of sorted){
       const b=boxes[i],art=items[i].art
       if(!art.draw||b.a<.004)continue
       const x=b.x,y=b.y,A=b.w,B=b.h,d=y+B*.5
       const near=min(A,B),fall=clamp(near*.22,4,H*.116)
       ctx.save();ctx.globalAlpha=b.a
       if(art.cut){
         const alpha=o.shadow*(1-heights[i]*.32)
         const shift=tan(o.angle*rad)*B*.72
         shadow(x+shift,d-1,A*.94+abs(shift)*.4,fall,shade,.21*alpha,.45)
         shadow(x+shift*.2,d,A*.505,near*.056,shade,.29*alpha)
         shadow(x,d-1,A*.26,near*.016,shade,.48*alpha)
       }else if(o.shadow){
         ctx.shadowColor=rgba(shade,.17*o.shadow);ctx.shadowBlur=min(32,near*.082)*ratio
         ctx.shadowOffsetY=near*.026*ratio
       }
       art.draw(ctx,x-A*.5,y-B*.5,A,B)
       ctx.restore()
     }
     if(active&&!reduced)animate()
    }
  }
}
