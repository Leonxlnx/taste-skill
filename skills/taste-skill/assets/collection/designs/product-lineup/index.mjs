// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Cobalt rosette",
      "src": "media/ceramics/met-452208.webp",
      "alt": "Blue and white dish with a central rosette and a scalloped border.",
      "detail": "16th century",
      "crop": "auto",
      "x": 0.5,
      "y": 0.5,
      "diameter": 1,
      "backImage": "",
      "backAlt": ""
    },
    {
      "name": "Red carnation",
      "src": "media/ceramics/met-444878.webp",
      "alt": "A red carnation, blue flowers and leaves on a white dish.",
      "detail": "Late 16th century",
      "crop": "auto",
      "x": 0.5,
      "y": 0.5,
      "diameter": 1,
      "backImage": "",
      "backAlt": ""
    },
    {
      "name": "Tulip wreath",
      "src": "media/ceramics/met-451065.webp",
      "alt": "A wreath of red and green tulips around a cream dish.",
      "detail": "17th century",
      "crop": "auto",
      "x": 0.5,
      "y": 0.5,
      "diameter": 1,
      "backImage": "",
      "backAlt": ""
    },
    {
      "name": "Blue petals",
      "src": "media/ceramics/met-452297.webp",
      "alt": "Large blue flowers fill the center of a pale dish.",
      "detail": "Second half of the 16th century",
      "crop": "auto",
      "x": 0.5,
      "y": 0.5,
      "diameter": 1,
      "backImage": "",
      "backAlt": ""
    },
    {
      "name": "Paired flowers",
      "src": "media/ceramics/met-444886.webp",
      "alt": "Two flower stems form an arch around a pair of white blossoms.",
      "detail": "Early 17th century",
      "crop": "auto",
      "x": 0.5,
      "y": 0.5,
      "diameter": 1,
      "backImage": "",
      "backAlt": ""
    }
  ],
  "label": "Painted dishes",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"Inter Tight\", Arial, sans-serif",
  "first": 1,
  "wrap": true,
  "swipe": 0.13,
  "duration": 0.64,
  "paper": "#f5f2ea",
  "ink": "#28251f",
  "angle": 39,
  "turn": 9,
  "depth": 0.11,
  "size": 0.884,
  "perspective": 4.85,
  "gap": 0.043,
  "edge": 0.015,
  "shade": 0.1,
  "shadow": 0.42,
  "radius": 0,
  "previews": 4,
  "compareLabel": "Compare",
  "exitLabel": "Done",
  "otherLabel": "Second piece",
  "frontLabel": "Front",
  "backLabel": "Back"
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
  const limits={"angle":[0,62,1],"first":[1,17,1],"swipe":[0.06,0.4,0.01],"duration":[0,1.3,0.01],"turn":[0,18,1],"depth":[0,0.23,0.01],"size":[0.6,0.96,0.001],"perspective":[2.8,12,0.05],"gap":[0.02,0.08,0.001],"edge":[0,0.035,0.001],"shade":[0,0.42,0.01],"shadow":[0,0.76,0.01],"radius":[0,0.18,0.001],"previews":[1,7,1]}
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
  const host=element('div',root,'view-product-lineup')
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
    const hostLabel=word(o.label,defaults.label)
    host.setAttribute('role','region')
    host.setAttribute('aria-label',hostLabel)
    host.style.background=o.paper;host.style.color=o.ink
    host.style.fontFamily=word(o.font,defaults.font)
    const stand=element('div',host,'lineup'),footer=element('div',host,'caption')
    stand.setAttribute('role','group');stand.setAttribute('aria-label',hostLabel)
    footer.style.setProperty('--small',word(o.captionFont,defaults.captionFont))
    const source=values('items',17,1).filter(d=>word(d?.src))
    function panel(item,i){
     const name=word(item.name,String(i+1))
     const node=element('button',stand,'piece')
     node.type='button'
     node.title=name
     node.setAttribute('aria-label',name)
     const face=element('span',node,'picture')
     const pictures=[item.src,item.backImage].map((src,j)=>{
       if(!word(src))return null
       const art=element('img',face)
       art.draggable=false;art.hidden=true
       art.alt=word(j?item.backAlt:item.alt,name)
       art.decoding='async'
       on(art,'load',ready)
       on(art,'error',ready)
       dispose(()=>art.removeAttribute('src'))
       art.src=src
       return {art}
     })
     return {name,item,node,face,pictures,side:0,turn:0,angle:0}
    }
    const catalog=source.map(panel)
    let list=catalog.slice(),N=list.length,selected=clamp(o.first-1,0,max(0,N-1)),pinned=-1
    let order=range(N,i=>mod(selected+i,N)),current=[],last=[],progress=1
    let pending=false,drag=null,block=-Infinity,previousW=0,previousH=0
    const button=(caption,cls)=>{
     const b=element('button',footer,cls)
     b.type='button';b.textContent=caption
     return b
    }
    function picker(cls,which){
     const group=element('div',footer,'picker '+cls)
     const title=element('span',element('span',group,'title'),'value'),detail=element('span',group,'detail')
     const select=element('select',group)
     select.setAttribute('aria-label',which)
     return {group,title,detail,select}
    }
    const primary=picker('primary',hostLabel),secondary=picker('secondary',word(o.otherLabel,'Second product'))
    const swap=button(word(o.backLabel,'Back'),'turn')
    const compare=button(word(o.compareLabel,'Compare'),'compare')
    const status=element('span',host,'spoken')
    status.setAttribute('role','status')
    function showChoice(group,index){
     const p=list[index]
     group.group.hidden=!p
     if(!p)return
     group.title.textContent=p.name
     group.title.title=p.name
     group.detail.textContent=word(p.item.detail)
     group.detail.hidden=!group.detail.textContent
     const menu=group.select
     if(menu.options.length!==N){
        menu.replaceChildren()
        for(const entry of list)element('option',menu).textContent=entry.name
     }
     menu.selectedIndex=index
     menu.hidden=N===1
     group.group.classList.toggle('only',N===1)
    }
    function describe(){
     const pair=pinned>=0,a=pair?pinned:selected
     showChoice(primary,a)
     showChoice(secondary,pair?selected:-1)
     footer.classList.toggle('double',pair)
     compare.hidden=N<2
     compare.setAttribute('aria-pressed',String(pair))
     compare.textContent=pair?word(o.exitLabel,'Done'):word(o.compareLabel,'Compare')
     const subject=list[selected]
     swap.hidden=pair||!subject?.pictures[1]?.art.naturalWidth
     swap.textContent=subject?.turn?word(o.frontLabel,'Front'):word(o.backLabel,'Back')
     footer.hidden=!N
     for(const [i,p]of list.entries()){
        p.node.disabled=N===1&&!p.pictures[1]?.art.naturalWidth
        p.node.tabIndex=i===selected?0:-1
        p.node.setAttribute('aria-pressed',String(i===selected||i===pinned))
        p.node.classList.toggle('chosen',i===selected||i===pinned)
     }
     status.textContent=[pair&&list[pinned]?.name,subject?.name,subject?.turn&&o.backLabel].filter(Boolean).join(' · ')
    }
    function ready(){
     if(!alive)return
     const valid=catalog.filter(d=>!d.pictures[0].art.complete||d.pictures[0].art.naturalWidth)
     if(valid.length!==N){
       const keep=list[selected]
       for(const p of list)if(!valid.includes(p))p.node.remove()
       list=valid;N=list.length
       selected=valid.includes(keep)?valid.indexOf(keep):clamp(selected,0,max(0,N-1))
       pinned=-1;progress=1;current=[];last=[]
       order=range(N,i=>mod(selected+i,N))
     }
     for(const p of list)for(const v of p.pictures)if(v&&!v.data&&v.art.naturalWidth){
        v.data=inspect(v.art,p.item)
        const {x,y,a,b}=v.data
        Object.assign(v.art.style,{width:100/a+'%',height:100/b+'%',left:-100*x/a+'%',top:-100*y/b+'%'})
     }
     if(catalog.every(p=>p.pictures.every(v=>!v||v.art.complete)))stand.removeAttribute('aria-busy')
     describe();request()
    }
    stand.setAttribute('aria-busy','true')
    ready()
    const regular=i=>o.wrap?mod(i,N):clamp(i,0,N-1)
    function start(){
     last=current.map(box=>box&&{...box})
     progress=!o.duration||reduced?1:0
     describe();request()
     const item=list[selected]
     if(!item)return
     host.dispatchEvent(new win.CustomEvent('productchange',{bubbles:true,detail:{
       index:selected,name:item.name,comparing:pinned>=0,pinned:pinned>=0?pinned:null,back:!!item.turn
     }}))
    }
    function choose(index,focus=false,primarySide=false){
     if(!N)return
     const i=regular(index)
     if(pinned>=0){
        if(primarySide){
           if(i===pinned)return
           if(i===selected)selected=pinned
           pinned=i
        }else{
           if(i===selected)return
           if(i===pinned)pinned=selected
           selected=i
        }
     }else{
        if(i===selected)return
        const slot=order.indexOf(i)
        order[slot]=order[0];order[0]=i;selected=i
     }
     pending=focus||stand.contains(doc.activeElement)
     start()
    }
    function step(n){
     if(N<2)return
     let i=regular(selected+n)
     if(i===pinned&&N>2){
        const j=regular(i+n)
        if(i===j)return
        i=j
     }
     choose(i,true)
    }
    function pair(){
     if(N<2)return
     if(pinned<0){
        pinned=selected
        selected=order[1]
        for(const p of list)p.turn=0
     }else{
        selected=pinned;pinned=-1
        const k=order.indexOf(selected)
        order[k]=order[0];order[0]=selected
     }
     start()
    }
    function flip(){
     const p=list[selected]
     if(pinned>=0||!p?.pictures[1]?.art.naturalWidth)return
     p.turn=1-p.turn;start()
    }
    on(primary.select,'change',()=>choose(primary.select.selectedIndex,false,true))
    on(secondary.select,'change',()=>choose(secondary.select.selectedIndex))
    on(compare,'click',pair)
    on(swap,'click',flip)
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey||!N)return
     if(e.key==='Escape'&&pinned>=0){pair();compare.focus({preventScroll:true});e.preventDefault();return}
     if(e.target.localName==='select')return
     if(e.key==='ArrowRight'||e.key==='ArrowDown')step(1)
     else if(e.key==='ArrowLeft'||e.key==='ArrowUp')step(-1)
     else if(e.key==='Home')choose(0,true)
     else if(e.key==='End')choose(N-1,true)
     else return
     e.preventDefault()
    })

    // Fit a circle only when radial edge samples agree around the full perimeter.
    // The default for an ordinary photograph, transparent product or screenshot is its original rectangle.
    function inspect(img,item){
     const iw=img.naturalWidth,ih=img.naturalHeight
     const raw={x:0,y:0,a:1,b:1,aspect:iw/ih,circle:false,alpha:false}
     function roundCrop(x,y,d){
        const crop=min(iw,ih)*d
        return {x:clamp(x-crop/iw/2,0,1-crop/iw),y:clamp(y-crop/ih/2,0,1-crop/ih),a:crop/iw,b:crop/ih,aspect:1,circle:true,alpha:false}
     }
     if(item.crop==='round')return roundCrop(clamp(num(item.x)),clamp(num(item.y)),clamp(num(item.diameter,1),.1,1))
     const tile=element('canvas')
     const scale=min(1,270/max(iw,ih))
     const W=tile.width=max(1,round(iw*scale)),H=tile.height=max(1,round(ih*scale))
     let pixels
     try{
        const g=tile.getContext('2d',{willReadFrequently:true})
        g.drawImage(img,0,0,W,H)
        pixels=g.getImageData(0,0,W,H).data
     }catch{return raw}
     finally{tile.width=tile.height=1}
     let empty=0
     for(let k=3;k<pixels.length;k+=4)empty+=Number(pixels[k]<240)
     raw.alpha=empty>W*H*.015
     if(raw.alpha&&item.crop!=='original'){
        // Empty pixels around a cutout are padding, not the physical contact surface.
        let x0=W,y0=H,x1=0,y1=0
        for(let i=3;i<pixels.length;i+=4)if(pixels[i]>6){
           const x=(i>>2)%W,y=floor((i>>2)/W)
           x0=min(x0,x);y0=min(y0,y);x1=max(x1,x+1);y1=max(y1,y+1)
        }
        if(x1>x0&&y1>y0){
           const x=max(0,x0-1)/W,y=max(0,y0-1)/H
           const a=min(W,x1+1)/W-x,b=min(H,y1+1)/H-y
           return {x,y,a,b,aspect:a*iw/(b*ih),circle:false,alpha:true}
        }
     }
     if(raw.alpha||item.crop==='original'||min(W,H)<70||raw.aspect<.78||raw.aspect>1.3)return raw
     const D=min(W,H)
     const at=(x,y)=>(clamp(floor(x),0,W-1)+clamp(floor(y),0,H-1)*W)*4
     const bg=[0,1,2].map(c=>[at(2,2),at(2,H-2),at(W-2,2),at(W-2,H-2)].map(i=>pixels[i+c]).sort((a,b)=>a-b).slice(1,3).reduce((a,b)=>a+b)/2)
     function distance(x,y){
        const i=at(x,y)
        return abs(pixels[i]-bg[0])+abs(pixels[i+1]-bg[1])+abs(pixels[i+2]-bg[2])
     }
     const edges=[]
     for(let j=0;j<180;j++){
        const dx=cos(tau*j/180),dy=sin(tau*j/180)
        const limit=min((W*.5-1)/abs(dx),(H*.5-1)/abs(dy),D*.61)
        for(let r=limit;r>D*.31;r--){
           const x=W/2+dx*r,y=H/2+dy*r
           if(distance(x,y)>148&&distance(x-dx,y-dy)>126){edges.push([x,y]);break}
        }
     }
     if(edges.length<168)return raw
     let points=edges
     const median=v=>v.slice().sort((a,b)=>a-b)[floor(v.length/2)]
     for(let k=0;k<3;k++){
       let x=0,y=0,xx=0,yy=0,xy=0,rx=0,ry=0
       for(const [a,b]of points){x+=a;y+=b}
       x/=points.length;y/=points.length
       for(const [a,b]of points){
           const u=a-x,v=b-y,r=(u*u+v*v)/2
           xx+=u*u;yy+=v*v;xy+=u*v;rx+=r*u;ry+=r*v
       }
       const det=xx*yy-xy*xy
       if(det<=0)return raw
       x+=(rx*yy-ry*xy)/det
       y+=(ry*xx-rx*xy)/det
       const radii=edges.map(([a,b])=>hypot(a-x,b-y))
       const r=median(radii)
       points=edges.filter((_,i)=>abs(radii[i]-r)<D*(k===0?.04:.018))
       if(points.length<152)return raw
       if(k===2){
         const error=median(radii.map(z=>abs(z-r)))
         if(error>D*.009||abs(x/W-.5)>.08||abs(y/H-.5)>.08||r<.325*D||r>.499*D)return raw
         return roundCrop(x/W,y/H,(r-1.6*error-.45)*2/D)
       }
     }
     return raw
    }

    function pick(i){
     if(i<0)return
     if(pinned>=0){
        pinned=i;pair()
     }else if(i!==selected)choose(i)
     else if(!swap.hidden)flip()
     else pair()
    }
    on(stand,'click',e=>{
     if(e.detail&&abs(e.timeStamp-block)<570)return
     const i=list.findIndex(p=>p.node.contains(e.target))
     pick(i)
    })
    on(stand,'pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||drag||!N)return
     if(e.pointerType==='mouse')block=-Infinity
     drag={x:e.clientX,y:e.clientY,id:e.pointerId,item:list.findIndex(p=>p.node.contains(e.target)),motion:false}
    })
    on(stand,'pointermove',e=>{
     if(drag?.id!==e.pointerId)return
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y
     if(!drag.motion&&abs(dx)>7&&abs(dx)>abs(dy)){
       drag.motion=true
       stand.setPointerCapture(e.pointerId)
       stand.classList.add('dragging')
     }
    })
    function cancel(e){
     if(!drag||e&&e.pointerId!==drag.id)return
     drag=null
     stand.classList.remove('dragging')
    }
    on(stand,'pointerup',e=>{
     if(drag?.id!==e.pointerId)return
     const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y
     cancel(e)
     if(d.motion){
        block=e.timeStamp
        if(abs(dx)>min(68,w*o.swipe))step(-Math.sign(dx))
     }else if(e.pointerType==='touch'&&hypot(dx,dy)<10){
        block=e.timeStamp
        pick(d.item)
     }
    })
    on(stand,'pointercancel',cancel)
    on(stand,'lostpointercapture',e=>{if(e.target===stand)cancel(e)})
    on(win,'pointerup',cancel)
    on(win,'blur',()=>cancel())

    const view=p=>p.pictures[p.turn]?.data||p.pictures[0]?.data
    const aspect=i=>view(list[i])?.aspect||1
    // Per-panel perspective uses the actual projected near and far edges to reserve space.
    function shape(i,height,yaw){
     const width=height*aspect(i)
     const distance=max(height,width)*o.perspective
     const q=width*.5*sin(yaw*rad)/distance
     const half=width*cos(yaw*rad)/2
     const left=half/(1-q),right=half/(1+q)
     return {i,height,yaw,width,left,right,span:left+right,alpha:1}
    }
    function single(i,cx,cy,W,H){
     return {...shape(i,min(H,W/aspect(i)),0),cx,cy}
    }
    function arrange(W,H){
     const boxes=Array(N).fill(null)
     const pad=max(10,min(W,H)*.06)
     const gutter=clamp(min(W,H)*o.gap,10,W*.095)
     if(pinned>=0){
       const ratio=max(aspect(selected),aspect(pinned))
       const vertical=W/H<min(1.43,ratio*.85)&&ratio>1.15
       const cW=vertical?W-2*pad:(W-2*pad-gutter)/2
       const cH=vertical?(H*.92-gutter)/2:H*o.size
       const use=min(cH,cW/ratio)
       const gap=gutter
       const half=gap/2
       for(const [j,i]of [pinned,selected].entries()){
          const x=vertical?W/2:W/2+(j?1:-1)*(use*aspect(i)/2+half)
          const y=vertical?H/2+(j?1:-1)*(use/2+gutter/2):H*.5
          boxes[i]=single(i,x,y,cW,use)
       }
       return boxes
     }
     if(N===1){
        boxes[selected]=single(selected,W/2,H*.5,W-2*pad,H*o.size)
        return boxes
     }
     const stacked=W/H<1.38||W<520
     const main=shape(selected,min(H*(stacked?.67:o.size),(W-2*pad)*(stacked?.99:N===2?.55:.45)/aspect(selected)),0)
     boxes[selected]=main
     let limit=min(N-1,o.previews)
     const gap=stacked?min(gutter,W*.038):gutter
     const bankWidth=stacked?W-2*pad:W-2*pad-main.width-gap*1.72
     const slot=span=>stacked?max(44,span):span
     let group,stretch=1
     while(limit>0){
       group=order.slice(1,1+limit).map((id,j)=>{
          const yaw=stacked?lerp(-17,17,(j+.5)/limit):min(73,o.angle+o.turn*j)
          const base=H*(stacked?.204:.708)*pow(1-o.depth,stacked?0:j)
          return shape(id,base,yaw)
       })
       const total=group.reduce((sum,d)=>sum+d.span,0)
       stretch=min(1,(bankWidth-(limit-1)*gap)/max(1,total))
       if(stacked){
         let SP=group.reduce((sum,d)=>sum+slot(d.span*stretch),0)+(limit-1)*gap
         if(SP>bankWidth+.1&&limit>1){limit--;continue}
       }
       const last=group.at(-1)
       if(limit===1||stretch===1||last.span*stretch>=min(42,W*.104)&&last.height*stretch>=min(74,H*.17))break
       limit--
     }
     const bank=group.reduce((sum,v)=>sum+slot(v.span*stretch),0)+(limit-1)*gap
     if(stacked){
       const top=min(H*.29,H*.227)+gap*.25
       main.cx=W/2;main.cy=(H-top)*.5
     }else{
       main.cx=(W-main.width-bank-gap*1.72)*.5+main.width/2
       main.cy=H*.49
     }
     let cursor=stacked?(W-bank)/2:main.cx+main.width/2+gap*1.72
     for(const [j,v]of group.entries()){
        const item=shape(v.i,v.height*stretch,v.yaw)
        item.cx=cursor+item.left+(slot(item.span)-item.span)*.5
        item.cy=stacked?H*.858:H*(.494-.014*j)
        boxes[item.i]=item
        cursor+=slot(item.span)+gap
     }
     return boxes
    }
    function change(a,b,i,t,W,H){
     if(!a&&!b)return null
     if(!a)a={...b,cx:b.cx+(W*.5-b.cx)*.15,height:b.height*.72,width:b.width*.72,alpha:0}
     if(!b)b={...a,cx:a.cx+(W*.5-a.cx)*.15,height:a.height*.72,width:a.width*.72,alpha:0}
     const v={i}
     for(const key of ['cx','cy','height','width','yaw','alpha'])v[key]=lerp(a[key],b[key],t)
     if(pinned<0&&abs(a.cx-b.cx)>W*.12){
        const movingIn=i===selected
        const lift=sin(PI*t)
        const s=movingIn?1.015:.73
        v.width*=lerp(1,s,lift);v.height*=lerp(1,s,lift)
        v.cy+=lift*H*(movingIn?.048:-.114)
     }
     return v
    }

    function ground(x,y,a,b,s,turn=0){
     if(!(a>0&&b>0&&s>.002))return
     ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(a,b)
     const shadow=ctx.createRadialGradient(0,0,0,0,0,1)
     shadow.addColorStop(0,rgba(o.ink,s))
     shadow.addColorStop(.34,rgba(o.ink,s*.67))
     shadow.addColorStop(1,rgba(o.ink,0))
     ctx.fillStyle=shadow
     ctx.fillRect(-1,-1,2,2)
     ctx.restore()
    }
    function place(p,box,t,dt){
     const node=p.node
     if(!box||box.alpha<.003){node.hidden=true;return}
     const dest=p.turn
     if(reduced||!o.duration)p.angle=dest
     else if(dest!==p.angle){
        const sign=Math.sign(dest-p.angle)
        p.angle=clamp(p.angle+sign*dt/max(.18,o.duration))
        if(p.angle!==dest)animate()
     }
     const side=p.angle>=.5&&p.pictures[1]?.data?1:0
     const art=p.pictures[side]
     if(!art.data){node.hidden=true;return}
     const {aspect,circle,alpha}=art.data
     const A=min(box.width,box.height*aspect),B=A/aspect
     const {cx,cy,yaw,alpha:opacity}=box
     const turn=yaw+(smooth(0,1,p.angle)-side)*180
     const lens=max(A,B)*o.perspective
     const q=A*.5*sin(turn*rad)/lens
     const reach=cos(turn*rad)*A
     const depth=abs(sin(turn*rad))
     node.hidden=false
     node.classList.toggle('round',circle)
     node.classList.toggle('cutout',alpha)
     for(const [j,v]of p.pictures.entries())if(v)v.art.hidden=j!==side
     const z=round(B)+(p===list[selected]?10000:p===list[pinned]?5000:0)
     const s=node.style
     s.width=A+'px';s.height=B+'px'
     s.left=(cx-A/2)+'px';s.top=(cy-B/2)+'px'
     s.zIndex=String(z)
     s.opacity=opacity
     s.transform=abs(turn)<.0001?'none':'perspective('+lens+'px) rotateY('+turn+'deg)'
     s.pointerEvents=opacity<.45?'none':'auto'
     s.setProperty('--edge',(depth*min(A,B)*o.edge)+'px')
     s.setProperty('--shade',depth*o.shade)
     s.setProperty('--radius',(circle?min(A,B):min(A,B)*o.radius)+'px')
     const x=cx-reach*q/(2*(1-q*q))
     const floorY=cy+B/2
     const slope=circle||alpha?0:atan2(-q*B,max(.1,reach))
     const W=abs(reach)/(1-q*q)
     const shadow=o.shadow*opacity
     const base=min(A,B)
     ground(cx+base*.026,floorY+base*.008,max(base*.13,W*.79),base*.051,shadow*.44)
     ground(circle||alpha?cx:x,circle||alpha?floorY:cy+B/(2*(1-q*q)),max(4,W*(circle?.34:.65)),base*.018,shadow*.91,slope)
    }
    return (W,H,t,dt)=>{
     const compact=W<520
     const foot=clamp(H*.145,compact?58:64,86)
     const band=max(1,H-foot)
     footer.style.height=foot+'px'
     stand.style.height=band+'px'
     if(!N)return
     if(W!==previousW||H!==previousH){
       previousW=W;previousH=H;progress=1
     }
     progress=reduced||!o.duration?1:clamp(progress+dt/o.duration)
     const u=progress*progress*(3-2*progress)
     const target=arrange(W,band)
     current=progress===1?target:list.map((p,i)=>change(last[i],target[i],i,u,W,band))
     for(const [i,p]of list.entries())place(p,current[i],u,dt)
     if(pending&&!list[selected].node.hidden){list[selected].node.focus({preventScroll:true});pending=false}
     if(progress<1)animate()
    }
  }
}
