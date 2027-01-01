// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Airports",
      "src": "media/prints/airport.webp",
      "detail": "New York City municipal airports",
      "line": "A"
    },
    {
      "name": "Fountain",
      "src": "media/prints/fountain.webp",
      "detail": "Buckingham Fountain",
      "line": "A"
    },
    {
      "name": "Stars",
      "src": "media/prints/planetarium.webp",
      "detail": "Adler Planetarium",
      "line": "A"
    },
    {
      "name": "Skiing",
      "src": "media/prints/winter.webp",
      "detail": "They like winter in New York State",
      "line": "A"
    },
    {
      "name": "Deer",
      "src": "media/prints/wildlife.webp",
      "detail": "The national parks preserve wild life",
      "line": "B"
    },
    {
      "name": "Songbirds",
      "src": "media/prints/birds.webp",
      "detail": "Protect birds",
      "line": "B"
    },
    {
      "name": "Hawks",
      "src": "media/prints/hawks.webp",
      "detail": "Know your birds",
      "line": "B"
    },
    {
      "name": "Fire",
      "src": "media/prints/fire.webp",
      "detail": "Prevent forest fire",
      "line": "B"
    },
    {
      "name": "Parks",
      "src": "media/prints/parks.webp",
      "detail": "Protect your parks",
      "line": "C"
    },
    {
      "name": "Trees",
      "src": "media/prints/trees.webp",
      "detail": "Spare our trees",
      "line": "C"
    },
    {
      "name": "Farmland",
      "src": "media/prints/plains.webp",
      "detail": "Plains farms need trees",
      "line": "C"
    },
    {
      "name": "Flowers",
      "src": "media/prints/grow.webp",
      "detail": "Let them grow",
      "line": "C"
    }
  ],
  "routes": [
    {
      "name": "Travel",
      "color": "#F04930"
    },
    {
      "name": "Wildlife",
      "color": "#1B60C4"
    },
    {
      "name": "Plants",
      "color": "#05835A"
    }
  ],
  "label": "Public domain posters",
  "indexLabel": "Index",
  "closeLabel": "Map",
  "selected": 0,
  "paper": "#F9F6EB",
  "ink": "#141714",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "diameter": 14,
  "station": 0.85,
  "scale": 1,
  "tilt": -3,
  "shadow": 0.46,
  "rounding": 0.35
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
  const limits={"scale":[0.56,1.14,0.01],"selected":[0,35,1],"diameter":[5,28,0.5],"station":[0.5,1.3,0.01],"tilt":[-12,12,0.5],"shadow":[0,1,0.01],"rounding":[0,1,0.01]}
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
  const host=element('div',root,'view-route-index')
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
    const px=v=>v+'px',pos=(node,x,y)=>{node.style.left=px(x);node.style.top=px(y)}
    const button=(parent,cls,label)=>{
     const b=element('button',parent,cls)
     b.type='button';b.setAttribute('aria-label',label)
     return b
    }
    host.setAttribute('role','region')
    host.setAttribute('aria-label',word(o.label,defaults.label))
    host.style.backgroundColor=o.paper
    host.style.color=o.ink
    host.style.fontFamily=word(o.font,defaults.font)
    host.style.setProperty('--mono',word(o.captionFont,defaults.captionFont))
    host.style.setProperty('--paper',o.paper)
    host.style.setProperty('--ink',o.ink)
    const stage=element('div',host,'route-map')
    stage.setAttribute('role','group');stage.setAttribute('aria-label',word(o.label,defaults.label))
    const plate=element('div',stage,'artwork')
    const stops=element('div',stage,'stops')
    const indexList=element('div',host,'route-list')
    indexList.setAttribute('role','group');indexList.setAttribute('aria-label',word(o.indexLabel,defaults.indexLabel))
    const footer=element('div',host,'route-footer')
    const caption=element('div',footer,'work'),title=element('span',caption)
    caption.setAttribute('aria-live','polite');caption.setAttribute('aria-atomic','true')
    const toggle=button(footer,'index-button',word(o.indexLabel,defaults.indexLabel))
    element('span',toggle,'list-mark').setAttribute('aria-hidden','true')
    const toggleText=element('span',toggle)
    const counter=element('div',footer,'position')
    const prev=button(counter,'prev','Previous stop'),page=element('span',counter),next=button(counter,'next','Next stop')
    const fmt=v=>String(v+1).padStart(2,'0')
    const routes=values('routes',4,1).map((r,i)=>{
     const key='ABCD'[i]
     return {key,name:word(r?.name,key),color:word(r?.color,defaults.routes[i%3].color),nodes:[]}
    })
    const entries=values('items',36,1).map((item,i)=>{
     const r=routes.find(r=>r.key===word(item?.line).toUpperCase())||routes[0]
     const name=word(item?.name,String(i+1)),detail=word(item?.detail,name)
     const node={item,name,detail,r,index:i,local:r.nodes.length}
     r.nodes.push(node)
     return node
    })
    const lines=routes.filter(r=>r.nodes.length),all=lines.flatMap(r=>r.nodes),N=all.length
    let selected=entries[min(N-1,o.selected)],index=all.indexOf(selected),open=false
    let previousW=0,previousH=0,dirtyLayout=true,compact=false
    for(const r of lines){
     const link=r.link=button(stops,'line-selector',r.key+' '+r.name)
     link.textContent=r.key;link.title=r.name
     link.style.setProperty('--rail',r.color)
     on(link,'click',()=>choose(r.nodes[min(selected.local,r.nodes.length-1)]))
     const group=element('div',indexList,'route')
     group.style.setProperty('--rail',r.color)
     const heading=element('h3',group)
     const badge=element('span',heading,'route-badge')
     badge.textContent=r.key
     element('span',heading).textContent=r.name
     const rows=element('ol',group)
     rows.setAttribute('aria-label',r.key+' '+r.name)
     for(const node of r.nodes){
       const {item,name,detail}=node
       const label=[r.name,name,detail!==name?detail:'',fmt(all.indexOf(node))+' / '+N].filter(Boolean).join(', ')
       const b=node.pin=button(stops,'stop',label)
       b.title=detail
       b.style.setProperty('--rail',r.color)
       element('span',b,'stop-ring').setAttribute('aria-hidden','true')
       const text=element('span',b,'stop-name')
       text.textContent=name
       const pick=node.pick=button(element('li',rows),'pick',label)
       element('span',pick,'number').textContent=fmt(all.indexOf(node))
       const pic=node.thumb=element('img',pick)
       pic.alt='';pic.draggable=false
       const meta=element('span',pick,'meta')
       element('strong',meta).textContent=name
       if(detail!==name)element('span',meta).textContent=detail
       on(b,'click',()=>choose(node))
       on(pick,'click',()=>{choose(node);if(alive)display(false,true)})
       node.src=word(item?.src)
     }
    }
    function picture(node){
     if(node.face)return
     const face=node.face=element('img',plate)
     face.alt=node.detail;face.draggable=false;face.hidden=true
     const ready=()=>{
       node.failed=!face.naturalWidth
       if(node===selected){
         stage.removeAttribute('aria-busy')
         showPicture()
       }
     }
     on(face,'load',ready)
     on(face,'error',ready)
     dispose(()=>face.removeAttribute('src'))
     if(node.src)face.src=node.src
     else ready()
    }
    const missing=element('span',plate,'missing')
    function showPicture(){
     const {face,failed}=selected
     if(!face)return
     face.hidden=!!failed||!face.naturalWidth
     missing.hidden=!failed
     missing.textContent=failed?selected.name:''
    }
    function describe(){
     for(const r of lines)r.link.setAttribute('aria-pressed',String(r===selected.r))
     for(const n of all){
       const is=n===selected
       n.pin.setAttribute('aria-pressed',String(is))
       n.pick.setAttribute('aria-pressed',String(is))
       n.pin.tabIndex=n.pick.tabIndex=is?0:-1
       if(n.face)n.face.hidden=!is
     }
     picture(selected)
     if(selected.face.complete)stage.removeAttribute('aria-busy')
     else stage.setAttribute('aria-busy','true')
     showPicture()
     title.textContent=selected.detail
     title.title=selected.detail
     page.textContent=fmt(index)+' / '+fmt(N-1)
     prev.disabled=next.disabled=N<2
     dirtyLayout=true;request()
    }
    function choose(node,focus=false){
     if(!alive)return
     if(node!==selected){
       index=all.indexOf(node);selected=node;describe()
       host.dispatchEvent(new win.CustomEvent('routechange',{bubbles:true,detail:{
         index:node.index,position:index+1,line:node.r.key,name:node.name
       }}))
       if(!alive)return
       if(!reduced&&!open){
         plate.getAnimations().forEach(x=>x.cancel())
         plate.animate([{translate:'0 3%',opacity:.46},{translate:'0 0',opacity:1}],{duration:280,easing:'cubic-bezier(.2,.8,.2,1)'})
       }
     }
     if(focus)focusSelected()
    }
    function focusSelected(){
     if(!open&&dirtyLayout)layout(w,h)
     const b=open?selected.pick:selected.pin
     b.focus({preventScroll:true})
     if(open){
       const box=b.getBoundingClientRect(),list=indexList.getBoundingClientRect()
       if(box.y<list.y||box.bottom>list.bottom)indexList.scrollTop+=box.y-list.y-(list.height-box.height)/2
     }
    }
    function display(value,focus=false){
     open=value;stage.hidden=open;canvas.hidden=open;indexList.hidden=!open
     const label=open?word(o.closeLabel,defaults.closeLabel):word(o.indexLabel,defaults.indexLabel)
     toggleText.textContent=label
     toggle.setAttribute('aria-label',label);toggle.setAttribute('aria-expanded',String(open))
     if(open)for(const {thumb,src} of all){
       if(!src){thumb.hidden=true;continue}
       if(!thumb.hasAttribute('src')){
         on(thumb,'error',()=>thumb.hidden=true)
         dispose(()=>thumb.removeAttribute('src'));thumb.src=src
       }
     }
     dirtyLayout=true;request()
     if(focus)focusSelected()
    }
    on(toggle,'click',()=>display(!open,true))
    on(prev,'click',()=>{choose(all[mod(index-1,N)]);if(open)focusSelected()})
    on(next,'click',()=>{choose(all[mod(index+1,N)]);if(open)focusSelected()})
    on(host,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey)return
     let node
     if(e.key==='Escape'&&open){e.preventDefault();display(false,true);return}
     if(e.key==='Home')node=all[0]
     if(e.key==='End')node=all[N-1]
     const step=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0
     if(step){
       if(!open&&lines.length>1&&(e.key==='ArrowDown'||e.key==='ArrowUp')){
         const r=lines[mod(lines.indexOf(selected.r)+step,lines.length)]
         node=r.nodes[min(selected.local,r.nodes.length-1)]
       }else node=all[mod(index+step,N)]
     }
     if(node){e.preventDefault();choose(node,true)}
    })
    let drag=null
    on(plate,'pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||N===1)return
     drag={id:e.pointerId,x:e.clientX,y:e.clientY}
     plate.setPointerCapture(e.pointerId)
    })
    on(plate,'pointerup',e=>{
     if(drag?.id!==e.pointerId)return
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null
     if(abs(dx)>max(18,abs(dy)*1.25))choose(all[mod(index-Math.sign(dx),N)])
    })
    for(const type of ['pointercancel','lostpointercapture'])on(plate,type,e=>{if(drag?.id===e.pointerId)drag=null})
    dispose(()=>plate.getAnimations().forEach(a=>a.cancel()))
    describe();display(false)
    let paths=[]
    function layout(W,H){
     dirtyLayout=false;previousW=W;previousH=H
     compact=W<550||W/H<1.38||H<(lines.length>=4?316:268)
     const U=clamp(min(W/1060,H/496),.62,1.8)
     const foot=compact?clamp(H*.14,42,60):clamp(H*.125,50,84),top=H-foot
     const reach=compact?clamp(top*.267,62,94):0
     const fullTitle=compact&&top>295
     host.classList.toggle('has-title',fullTitle)
     const area=top-reach-(fullTitle?18:0)
     const diameter=clamp(o.diameter*U,5,min(38,area*.07,top*.095/lines.length*2.35))
     const ring=clamp(diameter*1.52*o.station,12,min(38,compact?reach*.34:top*.079)),active=min(max(23,ring*1.7),compact?reach*.54:top*.14)
     const font=clamp(18*U,12,28)
     host.style.setProperty('--diameter',px(diameter))
     host.style.setProperty('--dot',px(ring));host.style.setProperty('--active',px(active))
     host.style.setProperty('--unit',px(font))
     host.style.setProperty('--bottom',px(foot))
     host.style.setProperty('--label-y',px(foot+reach-2))
     host.style.setProperty('--shade',rgba('#161404',o.shadow*.59))
     host.style.setProperty('--blur',px(clamp(U*11,4,22)))
     host.style.setProperty('--tilt',o.tilt+'deg')
     host.classList.toggle('compact',compact)
     indexList.style.setProperty('--columns',min(W<460?1:W<784?2:W<1040?3:4,lines.length))
     const cx=W*.5,cy=area*.51
     const artW=compact?W*.625:W*.333
     const artH=area*(compact?.812:.866)
     const sy=abs(sin(o.tilt*rad)),sx=abs(cos(o.tilt*rad))
     const scale=min(o.scale,area*.927/(artH*sx+artW*sy),W*(compact?.733:.393)/(artW*sx+artH*sy))
     const AW=artW*scale,AH=max(18,artH*scale)
     pos(plate,cx,cy)
     plate.style.width=px(AW);plate.style.height=px(AH)
     paths=[]
     for(const n of all)n.pin.hidden=true
     function pin(n,x,y,labelWidth,below){
       const b=n.pin
       b.hidden=false;pos(b,x,y)
       b.classList.toggle('up',!below)
       b.style.width=px(labelWidth)
       const size=clamp(font,compact?13:12,compact?16:24)
       b.style.fontSize=px(size)
     }
     const colors=lines.map(r=>r.color),count=lines.length
     const pad=diameter*1.36
     const offset=i=>i-(count-1)/2
     for(const [i,r] of lines.entries()){
       const side=offset(i),fraction=side/max(1,(count-1)/2)
       let points=[]
       const lineGap=clamp(area*.219,34,72)
       const hasSwitch=compact&&count>1&&(count-1)*lineGap+32<=area
       r.link.hidden=!hasSwitch
       if(compact){
         const y=cy+side*pad*1.14,y1=cy+side*(hasSwitch?lineGap:min(lineGap,area*.205))
         const start=W*.122,x1=start+min(W*.185,abs(y1-y))
         points=[[-30,y1],[start,y1],[x1,y],[W-x1,y],[W-start,y1],[W+30,y1]]
         pos(r.link,W*.091,y1)
       }else{
         const spread=count===2?.51:.306
         const a=top*(.506+fraction*spread-(side===0?.054:0)),b=top*(.506+fraction*spread+(side===0?.054:0))
         const center=top*.506+side*pad
         const x=W*.233,join=v=>min(W*.444,x+abs(v-center))
         points=[[-W*.1,a],[x,a],[join(a),center],[W-join(b),center],[W-x,b],[W*1.1,b]]
         const maxSide=max(1,floor(W*.29/max(60,font*5.1)))
         const available=maxSide*2
         const n=r.nodes.length,start=r===selected.r?clamp(selected.local-floor(available/2),0,max(0,n-available)):0
         const subset=r.nodes.slice(start,start+available)
         const lhs=ceil(subset.length/2),rhs=subset.length-lhs
         const xs=(j,q)=>q>1?lerp(.071,.222,j/(q-1)):.153
         subset.forEach((node,j)=>{
           const left=j<lhs,q=left?lhs:rhs
           const x=left?xs(j,q):1-xs(subset.length-1-j,q)
           pin(node,W*x,left?a:b,W*(q===1?.245:min(.14,.143/(q-1))),side>0||side===0&&!left)
         })
       }
       paths.push({points,color:colors[i],diameter})
     }
     if(compact){
       const y=top-reach*.645
       const r=selected.r
       paths.push({points:[[-32,y],[W+32,y]],color:r.color,diameter})
       const n=r.nodes.length,available=max(1,floor(W/74))
       const start=clamp(selected.local-floor(available/2),0,max(0,n-available))
       const subset=r.nodes.slice(start,start+available)
       const step=W/subset.length
       subset.forEach((node,j)=>pin(node,step*(j+.5),y,step-4,true))
     }
    }
    function rail(points,diameter,color){
     ctx.lineWidth=diameter;ctx.strokeStyle=color;ctx.lineJoin='round'
     ctx.beginPath()
     ctx.moveTo(...points[0])
     for(let i=1;i<points.length-1;i++){
       const [x,y]=points[i],a=points[i-1],b=points[i+1]
       const la=hypot(a[0]-x,a[1]-y),lb=hypot(b[0]-x,b[1]-y)
       if(la<.1||lb<.1){ctx.lineTo(x,y);continue}
       const d=min(diameter*4*o.rounding,min(la,lb)*.42)
       ctx.lineTo(lerp(x,a[0],d/la),lerp(y,a[1],d/la))
       ctx.quadraticCurveTo(x,y,lerp(x,b[0],d/lb),lerp(y,b[1],d/lb))
     }
     ctx.lineTo(...points.at(-1));ctx.stroke()
    }
    return(W,H)=>{
     if(dirtyLayout||W!==previousW||H!==previousH)layout(W,H)
     if(!open)for(const path of paths)rail(path.points,path.diameter,path.color)
    }
  }
}
