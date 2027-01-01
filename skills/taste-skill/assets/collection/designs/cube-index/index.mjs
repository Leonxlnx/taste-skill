// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Dahlia",
      "src": "media/transit/pink.webp",
      "byline": "Emily Rooney",
      "alt": "Pink and white dahlia flower",
      "detail": "",
      "initials": "",
      "link": "https://unsplash.com/photos/pink-and-white-dahlia-flower-dep4P8qcufM",
      "fit": "cover",
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "White rose",
      "src": "media/transit/white.webp",
      "byline": "Roman Abramov",
      "alt": "White rose petals in macro view",
      "detail": "",
      "initials": "",
      "link": "https://unsplash.com/photos/a-close-up-of-a-white-rose-flower--M755NuVDSo",
      "fit": "cover",
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Poppy field",
      "src": "media/transit/field.webp",
      "byline": "Agnese Rudzīte",
      "alt": "Field of red poppies at sunset",
      "detail": "",
      "initials": "",
      "link": "https://unsplash.com/photos/field-of-red-poppies-at-sunset-kSxkjuDMY0Q",
      "fit": "cover",
      "x": 0.58,
      "y": 0.5
    },
    {
      "name": "Orange poppy",
      "src": "media/transit/poppy.webp",
      "byline": "Ben Kupke",
      "alt": "Close-up of a vibrant orange poppy flower",
      "detail": "",
      "initials": "",
      "link": "https://unsplash.com/photos/close-up-of-a-vibrant-orange-poppy-flower-Y3fpqj3bsQc",
      "fit": "cover",
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Blood oranges",
      "src": "media/scroll/blood.webp",
      "byline": "John Cameron",
      "alt": "Slices of colorful blood oranges are displayed",
      "detail": "",
      "initials": "",
      "link": "https://unsplash.com/photos/slices-of-colorful-blood-oranges-are-displayed-plH0H-DpA3E",
      "fit": "cover",
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Lemons",
      "src": "media/cuts/lemons.webp",
      "byline": "Leighann Blackwood",
      "alt": "Whole and halved lemons on wood",
      "detail": "",
      "initials": "",
      "link": "https://unsplash.com/photos/shallow-focus-photo-of-sliced-lemon-fruits-OLhKqhnHFEg",
      "fit": "cover",
      "x": 0.81,
      "y": 0.5
    },
    {
      "name": "Half orange",
      "src": "media/cuts/orange.webp",
      "byline": "Mae Mu",
      "alt": "Halved orange on rustic wooden board",
      "detail": "",
      "initials": "",
      "link": "https://unsplash.com/photos/sliced-orange-fruit-on-brown-wooden-table-9002s2VnOAY",
      "fit": "cover",
      "x": 0.5,
      "y": 0.71
    },
    {
      "name": "Lime",
      "src": "media/scroll/green.webp",
      "byline": "Mohamed Marey",
      "alt": "A lime cut in half on a white background",
      "detail": "",
      "initials": "",
      "link": "https://unsplash.com/photos/a-lime-cut-in-half-on-a-white-background-fWMSFEdbO40",
      "fit": "cover",
      "x": 0.95,
      "y": 0.5
    },
    {
      "name": "Blue bloom",
      "src": "media/cuts/swarm.webp",
      "byline": "Zion C",
      "alt": "Many glowing jellyfish swimming in vibrant blue water",
      "detail": "",
      "initials": "",
      "link": "https://unsplash.com/photos/many-glowing-jellyfish-swimming-in-vibrant-blue-water-HwnW0Bq_oSU",
      "fit": "cover",
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Jellyfish pair",
      "src": "media/cuts/pair.webp",
      "byline": "Nuno Alves",
      "alt": "Two orange jellyfish floating in dark water",
      "detail": "",
      "initials": "",
      "link": "https://unsplash.com/photos/two-orange-jellyfish-floating-in-dark-water-DYu7tUmzYdk",
      "fit": "cover",
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Moon jellyfish",
      "src": "media/cuts/moon.webp",
      "byline": "Seongho Jang",
      "alt": "Moon jellyfish glowing in blue light",
      "detail": "",
      "initials": "",
      "link": "https://unsplash.com/photos/moon-jellyfish-glowing-in-blue-light-hh9PDBtCEVI",
      "fit": "cover",
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Jellyfish",
      "src": "media/cuts/deep.webp",
      "byline": "Thanh Nguyen",
      "alt": "Jellyfish swimming in dark blue water",
      "detail": "",
      "initials": "",
      "link": "https://unsplash.com/photos/jellyfish-swimming-in-dark-blue-water-1wckPN3S8zg",
      "fit": "cover",
      "x": 0.5,
      "y": 0.5
    }
  ],
  "first": 4,
  "divisions": 2,
  "angle": 42,
  "pitch": 29,
  "scale": 0.948,
  "gap": 3,
  "shade": 0.1,
  "focus": 0.06,
  "duration": 0.54,
  "paper": "#F4F2ED",
  "ink": "#171818",
  "tile": "#FFFFFF",
  "accent": "#FCFD61",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "weight": 620,
  "showSize": true,
  "label": "Photograph index",
  "listLabel": "List",
  "cubeLabel": "Cube",
  "linkLabel": "Original photo",
  "start": "cube"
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
  const limits={"scale":[0.58,1,0.005],"angle":[24,66,0.5],"first":[0,35,1],"divisions":[1,5,1],"pitch":[17,59,0.5],"gap":[0,12,0.5],"shade":[0,0.5,0.005],"focus":[0,0.2,0.005],"duration":[0,1.3,0.01],"weight":[350,850,10]}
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
  const host=element('div',root,'view-cube-index')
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
    const num=(n,d=.5)=>Number.isFinite(Number(n))?Number(n):d
    const px=v=>v+'px',fmt=v=>String(v+1).padStart(2,'0')
    const pos=(el,x,y,W,H)=>{
     el.style.left=px(x);el.style.top=px(y);el.style.width=px(W);el.style.height=px(H)
    }
    const button=(parent,cls,label)=>{
     const b=element('button',parent,cls)
     b.type='button';b.setAttribute('aria-label',label)
     return b
    }
    const source=values('items',36,1),N=source.length
    host.style.backgroundColor=o.paper;host.style.color=o.ink
    host.style.fontFamily=word(o.font,defaults.font)
    host.style.setProperty('--mono',word(o.captionFont,defaults.captionFont))
    host.style.setProperty('--paper',o.paper);host.style.setProperty('--ink',o.ink)
    host.style.setProperty('--tile',o.tile);host.style.setProperty('--accent',o.accent)
    host.style.setProperty('--weight',String(o.weight))
    host.setAttribute('role','region');host.setAttribute('aria-label',word(o.label,defaults.label))
    const stage=element('div',host,'cube-stage')
    const list=element('ol',host,'flat-index')
    list.setAttribute('aria-label',word(o.label,defaults.label))
    const faces=range(3,i=>({el:element('div',stage,'cube-face'),items:[],n:floor(N/3)+(i<N%3?1:0)}))
    const panel=element('div',host,'work-detail')
    panel.setAttribute('role','group');panel.hidden=true
    const visual=element('div',panel,'full-image')
    const body=element('div',panel,'work-copy')
    const title=element('h3',body),credit=element('p',body,'byline'),detail=element('p',body,'description')
    const dimensions=element('p',body,'dimensions')
    const link=element('a',body,'work-link')
    link.textContent=word(o.linkLabel,defaults.linkLabel)
    link.target='_blank';link.rel='noopener noreferrer'
    const foot=element('div',host,'cube-foot')
    const toggle=button(foot,'toggle','List')
    element('span',toggle,'mode-mark').setAttribute('aria-hidden','true')
    const toggleText=element('span',toggle)
    const bar=element('div',foot,'open-bar')
    const count=element('span',bar,'ordinal')
    const openButton=button(bar,'open-work','Open selection')
    const openTitle=element('span',openButton)
    const browse=element('div',foot,'browse')
    const prev=button(browse,'previous','Previous item'),counter=element('span',browse,'ordinal'),next=button(browse,'next','Next item')
    const announcement=element('div',host,'announcement')
    announcement.setAttribute('role','status')
    let current=min(N-1,o.first),flat=o.start==='list'||N<3,opened=false,drag=null
    let viewW=0,viewH=0,space=0,stale=true,wide=false,loaded=0,leaving=false
    let yaw=o.angle,pitch=o.pitch,aimX=yaw,aimY=pitch,animated=[]
    const destination=s=>{
     if(!word(s))return ''
     try{
       const url=new URL(s,doc.baseURI)
       if(url.username||url.password)return ''
       if(url.protocol==='https:'||url.origin===win.location.origin&&/^https?:$/.test(url.protocol))return url.href
     }catch{}
     return ''
    }
    function load(node,url){
     if(!url)return
     const ready=()=>{
       node.failed=node.photo.naturalWidth===0
       node.photo.hidden=node.thumb.hidden=node.failed
       node.stub.hidden=!node.failed
       if(++loaded===N)host.removeAttribute('aria-busy')
       if(opened&&current===node.i)sync()
       stale=true;request()
     }
     on(node.photo,'load',ready);on(node.photo,'error',ready)
     for(const img of [node.photo,node.thumb,node.full]){
       dispose(()=>img.removeAttribute('src'))
       img.draggable=false;img.src=url
     }
    }
    host.setAttribute('aria-busy','true')
    const records=source.map((item,i)=>{
     const name=word(item?.name,fmt(i)),byline=word(item?.byline),note=word(item?.detail)
     const face=faces.find(f=>f.items.length<f.n)
     const b=button(face.el,'tile',fmt(i)+' '+name)
     b.title=name
     const photo=element('img',b);photo.alt=''
     const stub=element('span',b,'monogram')
     stub.textContent=word(item?.initials,Array.from(name).slice(0,2).join('').toUpperCase())
     const full=element('img',visual)
     full.hidden=true;full.alt=word(item?.alt,note||name)
     const row=button(element('li',list),'row',fmt(i)+' '+name)
     element('span',row,'ordinal').textContent=fmt(i)
     const thumb=element('img',row);thumb.alt=''
     const label=element('span',row,'row-name')
     element('strong',label).textContent=name
     if(byline)element('span',label,'row-byline').textContent=byline
     const fit=['contain','mark'].includes(item?.fit)?item.fit:'cover'
     const x=clamp(num(item?.x)),y=clamp(num(item?.y))
     for(const img of [photo,thumb]){
       img.style.objectFit=fit==='cover'?'cover':'contain'
       img.style.objectPosition=(x*100)+'% '+(y*100)+'%'
     }
     const src=item?.fit==='type'?'':word(item?.src)
     const node={i,name,byline,note,face,b,row,photo,thumb,full,stub,src,x,y,fit,failed:!src,url:destination(item?.link)}
     face.items.push(node)
     stub.hidden=!!src;photo.hidden=thumb.hidden=!src
     if(src)load(node,src)
     else if(++loaded===N)host.removeAttribute('aria-busy')
     return node
    })
    // All three planes use the same orthographic basis and meet at the same projected corner.
    function project(){
     if(N<3)return
     const x=yaw*rad,y=pitch*rad,c=cos(x),s=sin(x),v=cos(y),k=sin(y)
     const side=o.scale*min((viewW-8)/(c+s),(space-8)/(v+(c+s)*k))
     const X=viewW/2+(c-s)*side/2,Y=space/2+((s+c)*k-v)*side/2
     const matrices=[
       [c,s*k,-s,c*k,X+(s-c)*side,Y-(s+c)*k*side],
       [c,s*k,0,v,X-c*side,Y-s*k*side],
       [s,-c*k,0,v,X,Y]
     ]
     for(const [i,f] of faces.entries()){
       const m=matrices[i];f.matrix=m
       const frameSide=420
       const ratio=side/frameSide
       f.el.style.transform='matrix('+m.map((q,j)=>j<4?q*ratio:q).join(',')+')'
       f.el.style.setProperty('--tone',String(o.shade*(i===0?0:i===1?.36:1)))
       f.ratio=ratio
     }
    }
    function layout(W,H){
     stale=false;viewW=W;viewH=H
     const footer=clamp(H*.099,46,74)
     space=max(1,H-footer)
     const unit=clamp(min(W*.025,H*.035),14,23)
     host.style.setProperty('--unit',px(unit));host.style.setProperty('--bar',px(footer))
     host.classList.toggle('compact',W<535)
     // Equal cell borders stay continuous at every zoom. The short row absorbs spare columns.
     const side=420
     for(const f of faces){
       const columns=max(1,min(ceil(sqrt(f.n)),o.divisions))
       const rows=max(1,ceil(f.n/columns))
       const gap=clamp(o.gap*side/max(110,min(space,W)*.71),0,side/max(rows,columns)*.15)
       f.el.style.width=f.el.style.height=px(side)
       let index=0
       for(let j=0;j<rows;j++){
         const n=ceil((f.n-index)/(rows-j))
         for(let q=0;q<n;q++){
           const item=f.items[index++]
           const left=side*q/n+gap*.5,top=j*side/rows+gap*.5,w=side/n-gap,h=side/rows-gap
           const pad=item.fit==='mark'?min(w,h)*.15:0
           pos(item.b,left,top,w,h)
           pos(item.photo,pad,pad,w-2*pad,h-2*pad)
           item.stub.style.fontSize=px(min(w,h)*.37)
           item.rect={left:left+pad,top:top+pad,w:w-2*pad,h:h-2*pad}
         }
       }
     }
     project()
     placeDetail()
    }
    function placeDetail(){
     const item=records[current]
     const W=viewW,H=space,pad=clamp(min(W,H)*.049,9,38)
     const photo=item.photo
     const portrait=photo.naturalHeight>photo.naturalWidth*1.08
     wide=W>555&&W/H>1.15||W>=286&&portrait&&W/H>.97
     host.classList.toggle('wide',wide)
     const block=wide?(W<=555?max(140,W*.486):max(220,W*.346)):min(H*.485,172)
     const x=pad,y=pad
     const areaW=max(10,wide?W-block-2*pad:W-2*pad)
     const areaH=max(10,wide?H-2*pad:H-block-1.6*pad)
     if(item.failed)pos(body,W*.09,pad,W*.82,H-pad*2)
     else if(wide)pos(body,W-block,pad,block-pad,H-pad*2)
     else pos(body,pad,H-block+.4*pad,W-2*pad,block-.4*pad)
     const k=min(areaW/max(photo.naturalWidth,1),areaH/max(photo.naturalHeight,1))
     const iw=max(1,photo.naturalWidth*k),ih=max(1,photo.naturalHeight*k)
     const left=x+(areaW-iw)*.5,top=y+(areaH-ih)*.5
     pos(item.full,left,top,iw,ih)
     item.fullRect={left,top,w:iw,h:ih}
     body.tabIndex=body.scrollHeight>body.clientHeight+1?0:-1
    }
    function flyFrom(node){
     const [a,b,c,d,e,f]=node.face.matrix
     const tile=node.rect,full=node.fullRect
     const scale=(node.fit==='cover'?max:min)(tile.w/full.w,tile.h/full.h)
     const u=max(0,full.w*scale-tile.w),v=max(0,full.h*scale-tile.h)
     const x=tile.left+(tile.w-full.w*scale)*node.x,y=tile.top+(tile.h-full.h*scale)*node.y
     const k=node.face.ratio,m=k*scale
     const matrix=[a*m,b*m,c*m,d*m,e+(a*x+c*y)*k-full.left,f+(b*x+d*y)*k-full.top]
     const inset=[v*node.y,u*(1-node.x),v*(1-node.y),u*node.x].map(n=>px(n/scale)).join(' ')
     return {transform:'matrix('+matrix.join(',')+')',clipPath:'inset('+inset+')'}
    }
    function sync(){
     const r=records[current]
     stage.hidden=flat;list.hidden=!flat
     stage.inert=opened;list.inert=opened
     stage.style.opacity=list.style.opacity=opened?'0':'1'
     panel.hidden=!opened;panel.inert=!opened;body.style.opacity=''
     bar.hidden=opened;browse.hidden=!opened
     toggle.hidden=N<3&&!opened
     const mode=opened?flat?'list':'cube':flat?'cube':'list'
     const label=mode==='list'?word(o.listLabel,defaults.listLabel):word(o.cubeLabel,defaults.cubeLabel)
     toggleText.textContent=label;toggle.title=label;toggle.setAttribute('aria-label',label)
     toggle.dataset.mode=opened?'back':mode
     for(const node of records){
       const currentItem=node===r
       node.b.tabIndex=node.row.tabIndex=currentItem?0:-1
       node.b.classList.toggle('chosen',currentItem);node.row.classList.toggle('chosen',currentItem)
       node.full.hidden=!opened||!currentItem||node.failed
     }
     openTitle.textContent=title.textContent=r.name
     openButton.title=r.name;openButton.setAttribute('aria-label',r.name)
     count.textContent=counter.textContent=fmt(current)+' / '+fmt(N-1)
     prev.disabled=next.disabled=N===1
     credit.textContent=r.byline;credit.hidden=!r.byline
     detail.textContent=r.note;detail.hidden=!r.note
     dimensions.hidden=!o.showSize||!r.photo.naturalWidth||r.failed
     dimensions.textContent=r.photo.naturalWidth+' × '+r.photo.naturalHeight+' px'
     if(r.url)link.href=r.url
     else link.removeAttribute('href')
     link.hidden=!r.url
     panel.setAttribute('aria-label',r.name)
     body.scrollTop=0
     if(opened)announcement.textContent=fmt(current)+' '+r.name
     if(viewW)placeDetail()
    }
    function cancel(){
     for(const a of animated)a.cancel()
     animated.length=0
     leaving=false
    }
    function play(el,frames,duration,delay=0){
     const a=el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.22,.74,.19,1)'})
     animated.push(a)
     return a
    }
    function focusVisible(){
     const node=records[current],b=flat?node.row:node.b
     b.focus({preventScroll:true})
     if(flat){
       const r=b.getBoundingClientRect(),l=list.getBoundingClientRect()
       if(r.y<l.y||r.bottom>l.bottom)list.scrollTop+=r.y-l.y-(l.height-r.height)*.5
     }
    }
    function send(){
     const r=records[current]
     host.dispatchEvent(new win.CustomEvent('cubechange',{bubbles:true,detail:{
       index:current,name:r.name,view:opened?'detail':flat?'list':'cube'
     }}))
    }
    const flatPose={transform:'matrix(1,0,0,1,0,0)',clipPath:'inset(0px 0px 0px 0px)'}
    function open(node){
     cancel();current=node.i;opened=true
     aimX=yaw;aimY=pitch
     sync()
     const duration=reduced?0:o.duration*1000
     if(duration){
       if(!flat&&!node.failed&&node.photo.naturalWidth){
         const start=flyFrom(node)
         play(node.full,[start,flatPose],duration)
         play(node.b,[{opacity:0},{opacity:0}],duration)
       }else play(visual,[{opacity:0},{opacity:1}],duration*.6)
       play(body,[{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],duration*.58,duration*.34)
       play(flat?list:stage,[{opacity:1},{opacity:0}],duration*.55)
     }
     toggle.focus({preventScroll:true});send()
    }
    function close(){
     if(!opened)return
     cancel()
     const node=records[current],duration=reduced?0:o.duration*800
     opened=false
     const destination=flat?list:stage
     if(duration&&!flat&&!node.failed&&node.photo.naturalWidth){
       const to=flyFrom(node)
       sync();focusVisible()
       panel.hidden=false;node.full.hidden=false
       body.style.opacity='0'
       leaving=true
       const a=play(node.full,[flatPose,to],duration)
       play(destination,[{opacity:0},{opacity:1}],duration*.78,duration*.15)
       play(node.b,[{opacity:0},{opacity:0}],duration)
       a.onfinish=()=>{if(alive&&leaving&&animated[0]===a){cancel();sync()}}
     }else{sync();focusVisible()}
     send()
    }
    function step(i,keyboard=false){
     if(leaving){cancel();sync()}
     const old=current
     current=mod(i,N)
     sync()
     if(!opened&&keyboard)focusVisible()
     if(opened&&old!==current){
       cancel()
       if(!reduced&&o.duration)play(panel,[{opacity:.55},{opacity:1}],o.duration*450)
       send()
     }
    }
    dispose(cancel)
    let suppressUntil=0
    for(const r of records){
     on(r.b,'click',e=>{
       if(e.detail&&win.performance.now()<suppressUntil)return
       open(r)
     })
     on(r.b,'pointerenter',e=>{
       if(!drag&&!leaving&&!opened&&!flat&&e.pointerType==='mouse'&&!(stage.contains(doc.activeElement)&&doc.activeElement.matches(':focus-visible'))&&current!==r.i)step(r.i)
     })
     on(r.row,'click',()=>open(r))
    }
    on(toggle,'click',()=>{
     if(opened){close();return}
     cancel();flat=!flat;sync();focusVisible();send()
    })
    on(openButton,'click',()=>open(records[current]))
    on(prev,'click',()=>step(current-1));on(next,'click',()=>step(current+1))
    on(host,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey)return
     if(e.key==='Escape'){
       if(opened)close()
       else if(flat&&N>=3){cancel();flat=false;sync();focusVisible()}
       else{aimX=o.angle;aimY=o.pitch;request()}
       e.preventDefault();return
     }
     if(e.target===body&&(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Home'||e.key==='End'))return
     if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return
     e.preventDefault()
     const plus=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1
     if(e.shiftKey&&!flat&&!opened&&e.key.startsWith('Arrow')){
       if(e.key==='ArrowRight'||e.key==='ArrowLeft')aimX=clamp(aimX+plus*6,20,70)
       else aimY=clamp(aimY+plus*6,16,63)
       request();return
     }
     const delta=!flat&&!opened&&(e.key==='ArrowUp'||e.key==='ArrowDown')?min(o.divisions,ceil(sqrt(records[current].face.n))):1
     step(e.key==='Home'?0:e.key==='End'?N-1:current+plus*delta,true)
    })
    on(stage,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary||drag||opened)return
     const node=records.find(r=>r.b===e.target.closest('.tile'))
     if(!node)return
     suppressUntil=0
     if(leaving){cancel();sync()}
     const [x,y]=point(e)
     drag={id:e.pointerId,x,y,yaw,pitch,node,moved:false}
     node.b.setPointerCapture(e.pointerId)
    })
    on(stage,'pointermove',e=>{
     if(opened||flat||leaving)return
     const [x,y]=point(e)
     if(drag){
       if(e.pointerId!==drag.id)return
       const dx=x-drag.x,dy=y-drag.y
       if(!drag.moved&&hypot(dx,dy)<6)return
       drag.moved=true
       aimX=yaw=clamp(drag.yaw+dx/max(1,viewW)*90,20,70)
       aimY=pitch=clamp(drag.pitch+dy/max(1,space)*80,16,63)
       request()
     }else if(!reduced&&o.focus&&e.pointerType==='mouse'){
       aimX=clamp(o.angle+(x/w-.5)*o.focus*76,20,70)
       aimY=clamp(o.pitch+(y/space-.5)*o.focus*59,16,63)
       request()
     }
    })
    function release(e){
     if(drag?.id!==e.pointerId)return
     const d=drag;drag=null
     if(e.type!=='pointerup'){
       aimX=yaw=d.yaw;aimY=pitch=d.pitch;request()
       return
     }
     if(d.moved){
       suppressUntil=win.performance.now()+230
       step(d.node.i)
     }else if(e.pointerType==='touch'){
       suppressUntil=win.performance.now()+500
       open(d.node)
     }
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])on(stage,type,release)
    let swipe
    on(visual,'pointerdown',e=>{
     if(e.isPrimary&&e.button===0){
       swipe={x:e.clientX,y:e.clientY,id:e.pointerId}
       visual.setPointerCapture(e.pointerId)
     }
    })
    on(visual,'pointerup',e=>{
     if(swipe?.id!==e.pointerId)return
     const x=e.clientX-swipe.x,y=e.clientY-swipe.y;swipe=null
     if(abs(x)>max(25,1.3*abs(y)))step(current-Math.sign(x))
    })
    for(const type of ['pointercancel','lostpointercapture'])on(visual,type,()=>swipe=null)
    sync()
    return(W,H,t,dt)=>{
     if((reduced||W!==viewW||H!==viewH)&&animated.length){cancel();sync()}
     if(stale||W!==viewW||H!==viewH)layout(W,H)
     if(!opened&&!flat){
       const f=reduced||drag?1:1-exp(-max(.012,dt)*13)
       yaw=lerp(yaw,aimX,f);pitch=lerp(pitch,aimY,f);project()
       if(abs(yaw-aimX)+abs(pitch-aimY)>.01)animate()
     }
    }
  }
}
