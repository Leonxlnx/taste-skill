// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#101617",
  "ink": "#f2f7f5",
  "colors": [
    "#69e7ee",
    "#ff9c6a",
    "#cfabff"
  ],
  "labels": [
    "00:00",
    "04:00",
    "08:00",
    "12:00",
    "16:00",
    "20:00"
  ],
  "items": [
    {
      "name": "Harbor",
      "shape": "circle",
      "marker": "diamond",
      "image": "",
      "values": [
        21,
        13,
        52,
        33,
        45,
        38
      ],
      "reference": [
        12,
        15,
        38,
        34,
        54,
        24
      ]
    },
    {
      "name": "Market",
      "shape": "polygon",
      "marker": "hexagon",
      "image": "",
      "values": [
        12,
        34,
        39,
        54,
        30,
        17
      ],
      "reference": [
        19,
        22,
        44,
        31,
        37,
        22
      ]
    },
    {
      "name": "Station",
      "shape": "polygon",
      "marker": "square",
      "image": "",
      "values": [
        24,
        18,
        57,
        21,
        55,
        43
      ],
      "reference": [
        13,
        11,
        45,
        29,
        39,
        26
      ]
    }
  ],
  "unit": "rides/h",
  "seriesLabel": "Tuesday",
  "referenceLabel": "Monday",
  "label": "Compare hourly readings",
  "chooseLabel": "Choose an hour",
  "empty": "No measurements",
  "missing": "No reading",
  "ceiling": 60,
  "first": 3,
  "columns": 3,
  "precision": 1,
  "stroke": 2.55,
  "contrast": 0.77,
  "point": 0.055,
  "scale": 0.98,
  "division": 0.24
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
  const limits={"scale":[0.67,1,0.005],"first":[1,36,1],"columns":[1,6,1],"ceiling":[0,100000,0.01],"precision":[0,5,1],"stroke":[0.8,4.2,0.05],"point":[0.022,0.1,0.001],"contrast":[0.35,1,0.005],"division":[0,0.65,0.005]}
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
  const host=element('div',root,'view-radial-profiles')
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
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const series=data=>(Array.isArray(data)?data:String(data??'').trim().split(/[\s,;]+/).filter(Boolean)).slice(0,36)
     .map(v=>v!=null&&String(v).trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null)
    const profiles=values('items',12,0).map((v,i)=>({
     name:String(v?.name||i+1),shape:v?.shape,marker:v?.marker,image:v?.image,color:c(i),current:series(v?.values),prior:series(v?.reference)
    }))
    const labels=values('labels',36,0)
    const n=profiles.length,m=max(labels.length,...profiles.map(p=>max(p.current.length,p.prior.length)))
    const ceiling=max(o.ceiling,...profiles.flatMap(p=>[...p.current,...p.prior].map(v=>v??0)))||1
    const slot=i=>String(labels[i]??'').trim()||String(i+1)
    const number=v=>v==null?'—':v>0&&v<.5/10**o.precision?'<'+(1/10**o.precision).toLocaleString('en-US',{maximumFractionDigits:o.precision}):v.toLocaleString('en-US',{maximumFractionDigits:o.precision})
    const known=profiles.some(p=>[...p.current,...p.prior].some(v=>v!=null))
    if(!n||!m||!known){
     const {rect,txt}=lettering(ctx,o)
     description(o.empty)
     return (w,h)=>{rect(0,0,w,h,paper);txt(o.empty,w/2,h/2,18,o.ink,500,'center',w-20)}
    }
    const hasPrior=profiles.some(p=>p.prior.some(v=>v!=null))
    const read=v=>v==null?o.missing:number(v)+' '+o.unit
    const note=i=>[slot(i),...profiles.map(p=>p.name+', '+o.seriesLabel+' '+read(p.current[i])+(hasPrior?', '+o.referenceLabel+' '+read(p.prior[i]):''))].join('. ')
    host.style.fontFamily=o.font
    host.style.color=o.ink
    for(const f of new Set([o.font,o.captionFont].filter(Boolean))){
     try{doc.fonts?.load('500 16px '+f).then(()=>{layout='';request()},()=>{})}catch{}
    }
    const deck=element('div',host,'profiles')
    deck.setAttribute('role','slider')
    deck.tabIndex=0
    deck.setAttribute('aria-label',o.label)
    deck.setAttribute('aria-valuemin','1')
    deck.setAttribute('aria-valuemax',String(m))
    const legend=element('div',host,'legend')
    const choose=element('div',legend,'choose')
    const menu=element('select',choose)
    menu.setAttribute('aria-label',o.chooseLabel)
    menu.style.fontFamily=o.captionFont
    const facts=element('ol',host,'hidden')
    facts.setAttribute('aria-label',o.label)
    for(let i=0;i<m;i++){
     const option=element('option',menu)
     option.value=String(i)
     option.textContent=slot(i)
     element('li',facts).textContent=note(i)
    }
    for(const [i,name]of [o.seriesLabel,o.referenceLabel].entries()){
     const key=element('div',legend,i?'prior':'current')
     key.hidden=!!i&&!hasPrior
     element('i',key)
     element('span',key).textContent=name
     key.title=name
    }
    const scaleText=element('div',legend,'units')
    scaleText.style.fontFamily=o.captionFont
    scaleText.title='0–'+number(ceiling)+' '+o.unit
    element('span',scaleText).textContent=scaleText.title
    const live=element('div',host,'hidden')
    live.setAttribute('role','status')
    let active=-1,drag=null,layout='',overflow=false
    const angle=i=>-PI/2+i*tau/m
    function select(i){
     const index=mod(i,m)
     if(index===active)return
     active=index
     menu.selectedIndex=index
     menu.title=slot(index)
     for(const p of profiles){
       p.actual.textContent=number(p.current[index])
       p.reference.textContent=number(p.prior[index])
       p.el.title=[p.name,slot(index),o.seriesLabel+' '+read(p.current[index]),...(hasPrior?[o.referenceLabel+' '+read(p.prior[index])]:[])].join(' · ')
     }
     const text=note(index)
     deck.setAttribute('aria-valuenow',String(index+1))
     deck.setAttribute('aria-valuetext',text)
     if(doc.activeElement!==deck)live.textContent=text
     request()
    }
    on(menu,'change',()=>select(menu.selectedIndex))
    on(deck,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     const keys={Home:0,End:m-1,ArrowRight:active+1,ArrowUp:active+1,ArrowLeft:active-1,ArrowDown:active-1}
     if(Object.hasOwn(keys,e.key)){e.preventDefault();select(keys[e.key])}
     else if(e.key==='PageUp'||e.key==='PageDown'){
        e.preventDefault()
        deck.scrollBy({left:(e.key==='PageDown'?1:-1)*profiles[0].el.clientWidth,behavior:reduced?'instant':'smooth'})
     }
    })
    function chooseAngle(profile,e){
     const b=profile.plot.getBoundingClientRect()
     const x=(e.clientX-b.left)*profile.W/max(.01,b.width)-profile.cx
     const y=(e.clientY-b.top)*profile.H/max(.01,b.height)-profile.cy
     const r=hypot(x,y)
     if(r>profile.R+max(16,profile.outset)||r<4)return
     select(round((atan2(y,x)+PI/2)*m/tau))
    }
    for(const [i,p]of profiles.entries()){
     const el=element('div',deck,'profile')
     if(i&&o.division)el.style.borderLeft='1px solid '+rgba(o.ink,o.division)
     const plot=element('canvas',el)
     plot.setAttribute('aria-hidden','true')
     const name=element('div',el,'name')
     if(p.image){
       const image=element('img',name)
       image.alt=''
       on(image,'error',()=>{image.hidden=true})
       image.src=p.image
       p.icon=image
     }
     element('span',name).textContent=p.name
     const pair=element('div',el,'pair')
     const current=element('div',pair,'reading')
     current.style.color=p.color
     const other=element('div',pair,'reading prior')
     other.hidden=!hasPrior
     const actual=element('b',current),reference=element('b',other)
     const context=plot.getContext('2d')
     Object.assign(p,{el,plot,p:context,heading:name,pair,actual,reference,tools:lettering(context,o)})
     on(plot,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return
        drag={id:e.pointerId,x:e.clientX,y:e.clientY}
        plot.setPointerCapture(e.pointerId)
        if(!overflow||e.pointerType==='mouse')chooseAngle(p,e)
     })
     on(plot,'pointermove',e=>{
        if(e.pointerType==='mouse'||(!overflow&&drag?.id===e.pointerId))chooseAngle(p,e)
     })
     on(plot,'pointerup',e=>{
        if(drag?.id!==e.pointerId)return
        if(hypot(e.clientX-drag.x,e.clientY-drag.y)<6)chooseAngle(p,e)
        drag=null
     })
     for(const event of ['pointercancel','lostpointercapture'])on(plot,event,e=>{if(drag?.id===e.pointerId)drag=null})
    }
    select(o.first-1)
    function place(node,x,y,w,h,size,align){
     Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',fontSize:size+'px',justifyContent:align})
    }
    function arrange(w,h,ratio){
     const foot=round(clamp(h*.162,46,62))
     legend.style.height=foot+'px'
     deck.style.height=max(1,h-foot)+'px'
     const minW=min(268,max(m>14?155:105,...profiles.map(p=>{
        const longest=(series,size)=>max(0,...series.map(v=>p.tools.width(number(v),size,550,o.font)))
        const values=longest(p.current,16)+(hasPrior?longest(p.prior,13)+29:11)+12
        return max(values,p.tools.width(p.name,14,500,o.font)+12)
     })))
     const columns=min(n,o.columns,max(1,floor((w+.1)/minW)))
     overflow=n>columns
     deck.classList.toggle('scroll',overflow)
     for(const p of profiles)p.el.style.width=(w/columns)+'px'
     const widest=(key,size)=>max(0,...profiles.map(p=>max(0,...p[key].map(v=>p.tools.width(number(v),size,550,o.font)))))
     const W=min(...profiles.map(p=>p.el.clientWidth)),H=profiles[0].el.clientHeight
     const small=H<151||W<172
     const pad=clamp(W*.077,8,36)
     const size=clamp(min(W*.066,H*.084),14,24)
     const val=clamp(min(W*.086,H*.109),16,29)
     const needed=widest('current',val)+val*.76+(hasPrior?widest('prior',val*.81)+val*.76+8:0)
     const amount=min((W-2*pad)*.56,(hasPrior?5.9:3.65)*val)
     const nameWidth=max(...profiles.map(q=>q.tools.width(q.name,size,500,o.font)+(q.icon?size*1.1+7:0)))
     const stack=W<245||H<145||nameWidth>W-2*pad-amount||needed*14/val>amount-7
     const hasLabels=W>=185&&H>=160&&m<=12&&m>=3
     const cap=stack?clamp(H*.17,19,34):clamp(H*.19,40,58)
     const below=stack?clamp(H*.19,20,39):5
     const cy=(H-below+cap)*.5
     let limit=W*.5-8
     if(hasLabels)for(let i=0;i<m;i++){
        const dir=abs(cos(angle(i)))
        if(dir<.25)continue
        const labelWidth=profiles[0].tools.width(slot(i),clamp(W*.042,12,14),500,o.captionFont)
        limit=min(limit,max(42,(W*.5-labelWidth-9)/dir-12))
     }
     const R=max(8,min(limit,(H-cap-below)*.5-(hasLabels?20:2))*o.scale)
     for(const p of profiles){
       const {plot,heading:name,pair}=p
       if(p.icon)p.icon.style.display=p.icon.hidden||W<180?'none':''
       if(stack){
          const offset=clamp(cy-R-(hasLabels?22:5)-cap,0,H)
          place(name,4,offset,W-8,cap,small?(H>160?16:14):min(19,size), 'center')
          place(pair,4,min(H-below,cy+R+(hasLabels?22:5)),W-8,below,min(21,max(H>160?18:16,val)),'center')
       }else{
          place(name,pad,0,W-2*pad-amount,cap,size,'start')
          place(pair,W-pad-amount,0,amount,cap,val,'end')
       }
       const valueSpace=stack?W-8:parseFloat(pair.style.width)
       if(needed>valueSpace)pair.style.fontSize=max(13,val*(valueSpace-7)/needed)+'px'
       Object.assign(p,{W,H,cx:W*.5,cy:m===1?cy+R*.5:cy,R,small,hasLabels,outset:hasLabels?42:9})
       plot.width=max(1,round(W*ratio));plot.height=max(1,round(H*ratio))
     }
    }
    function drawProfile(profile){
     const {p,plot,W,H,cx,cy,R,small,hasLabels,color,shape,marker,current,prior,tools}=profile
     const {line,poly,cap,txt,width}=tools
     p.setTransform(plot.width/max(1,W),0,0,plot.height/max(1,H),0,0)
     p.clearRect(0,0,W,H)
     const step=clamp(min(W/290,H/232),.61,1.19)
     const weight=clamp(o.stroke*step,1.35,4)
     const dot=clamp(R*o.point,small?2.6:3.15,min(8,max(3,R*.14)))
     const guide=rgba(o.ink,o.contrast*.64)
     const dim=rgba(o.ink,o.contrast*.33)
     const old=rgba(o.ink,min(.88,o.contrast+.045))
     const at=(i,v=1)=>[cx+R*v*cos(angle(i)),cy+R*v*sin(angle(i))]
     const ring=range(m,i=>at(i))
     const points=arr=>range(m,i=>arr[i]==null?null:at(i,arr[i]/ceiling))
     const drawRail=(d,tone,stroke)=>{
        if(m<3)return
        if(shape==='circle'){
           p.beginPath()
           p.arc(cx,cy,R*d,0,tau)
           p.strokeStyle=tone
           p.lineWidth=stroke
           p.stroke()
        }else poly(range(m,i=>at(i,d)),'',tone,stroke,true)
     }
     const showSeries=(points,color,weight,fill)=>{
        if(m<3)return
        if(points.every(Boolean))poly(points,fill||'',color,weight,true)
        else for(let j=0;j<m;j++){
           const a=points[j],b=points[(j+1)%m]
           if(a&&b)line(...a,...b,color,weight)
        }
     }
     if(!current.some(v=>v!=null)&&!prior.some(v=>v!=null)){
        txt(o.missing,cx,cy,14,o.ink,500,'center',W-12)
        return
     }
     drawRail(1,guide,clamp(1.3*step,1,1.65))
     if(R>56)drawRail(.5,dim,1)
     for(const [j,end]of ring.entries()){
        if(j!==active&&m>18&&j%2)continue
        line(cx,cy,...end,j===active?rgba(color,.88):dim,j===active?clamp(step*1.6,1.3,2):1)
        if(j===active){
           const tick=at(j,1+min(.12,6/R))
           line(...end,...tick,color,2)
        }
     }
     if(m===1){
        const showScale=W>154&&H>140
        for(const v of [0,.5,1]){
           const y=cy-R*v
           line(cx-8,y,cx+8,y,guide,1.3)
           const label=number(ceiling*v)
           if(showScale&&width(label,13,500,o.captionFont)<cx-22)cap(label,cx-18,y,13,mix(paper,o.ink,.78),'right')
        }
        if(showScale&&width(slot(0),13,500,o.captionFont)<cx-22)cap(slot(0),cx+18,cy-R*.5,13,color,'left')
     }
     const live=points(current),base=points(prior)
     showSeries(live,color,weight,rgba(color,.15))
     if(hasPrior){
        p.setLineDash(small?[2,3]:[4,5])
        showSeries(base,old,max(1.1,weight*.6),'')
        p.setLineDash([])
        for(const [i,pt] of base.entries()){
           if(!pt||R<54&&i!==active&&m>10)continue
           const r=(i===active?1.05:.75)*dot
           circle(p,...pt,r+.45,o.ink)
           circle(p,...pt,max(1,r-.95),paper)
        }
     }
     const mark=(x,y,r,shade)=>{
        if(marker==='circle'){circle(p,x,y,r,shade);return}
        const sides=marker==='hexagon'?6:4,turn=marker==='square'?PI/4:0
        const radius=r*(sides===4?1.18:1.04)
        poly(range(sides,i=>[x+radius*cos(turn+tau*i/sides),y+radius*sin(turn+tau*i/sides)]),shade)
     }
     for(const i of [...range(m,i=>i).filter(i=>i!==active),active]){
        const pt=live[i]
        if(!pt)continue
        if(R<54&&m>15&&i!==active)continue
        const r=dot*(i===active?1.34:1)
        if(i===active){
           circle(p,...pt,r+max(3,dot*.8),rgba(color,.26))
           circle(p,...pt,r+1.85,paper)
        }
        mark(...pt,r,color)
        if(i===active&&base[i]&&abs(current[i]-prior[i])<1e-10){
           p.beginPath();p.arc(...pt,r+1.9,0,tau);p.strokeStyle=o.ink;p.lineWidth=1.2;p.stroke()
        }
     }
     if(!live[active]&&ring[active]){
        const [x,y]=ring[active],d=max(2.6,.79*dot)
        circle(p,x,y,d+2,paper)
        line(x-d,y-d,x+d,y+d,color,1.65)
        line(x+d,y-d,x-d,y+d,color,1.65)
     }
     if(hasLabels){
        const size=clamp(W*.042,12,14)
        const shown=[]
        for(const i of [active,...range(m,i=>i).filter(i=>i!==active)]){
           const a=angle(i),x=cx+(R+12)*cos(a),y=cy+(R+14)*sin(a)
           const label=slot(i),ww=width(label,size,500,o.captionFont)
           const align=abs(cos(a))<.25?'center':cos(a)>0?'left':'right'
           const left=align==='left'?x:align==='right'?x-ww:x-ww*.5
           if(left<3||left+ww>W-3||shown.some(b=>abs(b.y-y)<size+1&&left+ww+6>b.x&&left<b.x+b.w+6))continue
           shown.push({x:left,y,w:ww})
           cap(label,x,y,size,i===active?color:mix(paper,o.ink,.78),align)
        }
     }
    }
    dispose(()=>{for(const p of profiles)p.plot.width=p.plot.height=1})
    return (w,h,t,dt,ratio)=>{
     ctx.fillStyle=paper;ctx.fillRect(0,0,w,h)
     const scene=[w,h,ratio].join('-')
     if(layout!==scene){layout=scene;arrange(w,h,ratio)}
     for(const p of profiles)drawProfile(p)
    }
  }
}
