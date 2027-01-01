// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#111715",
  "ink": "#f6faf8",
  "colors": [
    "#293631",
    "#1b674a",
    "#29a573",
    "#87d982",
    "#d8ff88"
  ],
  "startDate": "2026-03-02",
  "days": "16,-1,2,3,0,0,5,5,11,5,21,11,0,0,11,2,6,1,7,0,6,3,7,17,9,9,0,10,1,15,1,0,16,0,6,15,6,8,1,9,0,1,11,4,7,3,0,0,0,1,1,5,1,3,-1,1,9,3,5,10,3,0,12,4,3,2,0,0,0,0,0,7,11,19,16,0,0,11,18,1,0,1,0,3,9,14,21,0,2,0,0,2,4,17,2,17,0,0,4,2,2,0,3,0,3,1,9,-1,0,6,0,4,2,5,4,0,2,0,1,2,10,6,10,0,0,2,3,0,6,5,11,0,8,3,10,2,0,3,0,0,0,7,7,21,19,0,12,2,10,8,7,0,0,19,5,1,7,0,5,0,-1,1,15,7,3,0,0,2,13,2,7,1,12,0,0,6,6,1,4,1,0,9,7,0,1,10,0,0,2,0,2,1,7,1,0,1,4,7,0,8,11,0,15,7,10,13,14,1,0,13,12,14,4,-1,12,0,20,0,0,5,8,1,0,1,13,8,2,7,5,0,2,3,0,0,0,3,0,1,10,1,3,9,8,0,1,1,7,9,4,1,0,1",
  "timestamps": "",
  "timezone": "UTC",
  "unit": "observations",
  "levels": "1,4,8,14",
  "sweep": 1.04,
  "rounding": 0.19,
  "gap": 0.16,
  "highlight": 186,
  "unitSingular": "observation",
  "locale": "en-GB",
  "useStartDate": false,
  "missing": "Unknown",
  "empty": "No activity data",
  "previous": "Previous day",
  "next": "Next day",
  "dayLabel": "Daily count"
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
  const limits={"sweep":[0,6,0.05],"rounding":[0,0.49,0.01],"gap":[0.03,0.47,0.005],"highlight":[1,732,1]}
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
  const host=element('div',root,'view-activity-calendar')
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
    const face=o.font,smallFace=o.captionFont||face
    for(const f of new Set([face,smallFace].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    const ms=86400000
    function localDate(s){
     const day=String(s).trim()
     if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return NaN
     const t=Date.parse(day+'T00:00:00Z')
     return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===day?t:NaN
    }
    let first=localDate(o.startDate),locale
    try{locale=new Intl.NumberFormat(o.locale).resolvedOptions().locale}catch{locale='en-GB'}
    const format=new Intl.NumberFormat(locale,{maximumFractionDigits:3})
    const compact=new Intl.NumberFormat(locale,{notation:'compact',maximumFractionDigits:1})
    const dateFormat=opts=>new Intl.DateTimeFormat(locale,{timeZone:'UTC',...opts})
    const month=dateFormat({month:'short'}),weekday=dateFormat({weekday:'short'})
    const shortDate=dateFormat({day:'numeric',month:'short'}),fullDate=dateFormat({day:'numeric',month:'short',year:'numeric'})
    const spoken=dateFormat({weekday:'long',day:'numeric',month:'long',year:'numeric'})
    const split=s=>Array.isArray(s)?s:String(s??'').trim().split(/[\s,;]+/).filter(Boolean)
    let rows=split(o.days).slice(0,732).map(v=>num(v,-1))
    if(String(o.timestamps||'').trim()){
     let local
     try{local=new Intl.DateTimeFormat('sv-SE',{timeZone:o.timezone})}
     catch{local=new Intl.DateTimeFormat('sv-SE',{timeZone:'UTC'})}
     const records=[]
     let earliest=Infinity
     for(const s of String(o.timestamps).split(/\r?\n/)){
       const [stamp,count]=s.trim().split(',').map(p=>p.trim())
       const countValue=count?Number(count):1
       if(!Number.isFinite(countValue)||countValue<0||!Number.isFinite(localDate(stamp.slice(0,10))))continue
       const time=Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(stamp)||stamp.length===10?stamp:stamp+'Z')
       if(!Number.isFinite(time))continue
       const day=localDate(stamp.length===10?stamp:local.format(time))
       if(!Number.isFinite(day))continue
       earliest=min(earliest,day)
       records.push([day,countValue])
     }
     if(!o.useStartDate||!Number.isFinite(first))first=earliest
     rows=[]
     for(const [stamp,v] of records){
        const i=round((stamp-first)/ms)
        if(i<0||i>=732)continue
        while(rows.length<=i)rows.push(0)
        rows[i]+=v
     }
    }
    if(!Number.isFinite(first))rows=[]
    const n=rows.length
    if(!n){
     description(o.empty)
     return (w,h)=>{rect(0,0,w,h,paper);txt(o.empty,w/2,h/2,18,o.ink,500,'center',w-24)}
    }
    const thresholds=[...new Set(split(o.levels).map(Number).filter(x=>Number.isFinite(x)&&x>0))].sort((a,b)=>a-b).slice(0,8)
    if(!thresholds.length)thresholds.push(1,4,8,14)
    const total=rows.reduce((s,v)=>s+max(0,v),0),known=rows.some(v=>v>=0)
    const date=i=>first+ms*i
    const offset=mod(new Date(first).getUTCDay()+6,7)
    const weeks=ceil((offset+n)/7)
    const unit=v=>v===1&&o.unitSingular&&(o.unit===defaults.unit||o.unitSingular!==defaults.unitSingular)?o.unitSingular:o.unit
    const label=i=>spoken.format(date(i))+', '+(rows[i]<0?o.missing:format.format(rows[i])+' '+unit(rows[i]))
    const sum=(known?format.format(total):'—')+' '+unit(total)
    const index=v=>thresholds.filter(t=>v>=t).length
    const tone=v=>{
     const k=index(v)
     if(!k)return c(0)
     const count=Array.isArray(o.colors)&&o.colors.length?o.colors.length:defaults.colors.length
     if(count===1)return mix(c(0),o.ink,k/(thresholds.length+1))
     const at=1+(k-1)/max(1,thresholds.length-1)*max(0,count-2)
     return mix(c(floor(at)),c(ceil(at)),at-floor(at))
    }
    host.style.fontFamily=face
    host.style.color=o.ink
    canvas.removeAttribute('aria-hidden')
    canvas.setAttribute('role','slider')
    canvas.tabIndex=0
    canvas.setAttribute('aria-label',o.dayLabel+' · '+sum)
    canvas.setAttribute('aria-valuemin','1')
    canvas.setAttribute('aria-valuemax',String(n))
    const header=element('div',host,'summary')
    const totals=element('div',header,'totals')
    totals.title=sum
    const amount=element('b',totals)
    element('span',totals).textContent=unit(total)
    const focus=element('div',header,'focus')
    const focusedDate=element('span',focus)
    focusedDate.style.fontFamily=smallFace
    const focusedValue=element('strong',focus)
    focusedValue.style.color=mix(o.ink,tone(thresholds.at(-1)),.86)
    const controls=element('div',header,'days')
    const nav=(label,step)=>{
     const b=element('button',controls)
     b.type='button'
     b.title=label
     b.setAttribute('aria-label',label)
     on(b,'click',()=>pick(active+step))
     return b
    }
    const back=nav(o.previous,-1),forward=nav(o.next,1)
    if(n===1)controls.style.display='none'
    const live=element('div',host,'text-only')
    live.setAttribute('role','status')
    const daily=element('ol',host,'text-only')
    daily.setAttribute('aria-label',o.dayLabel)
    for(let i=0;i<n;i++)element('li',daily).textContent=label(i)
    let active=-1,positions=[],drag=null,mode='line'
    function pick(i){
     const next=clamp(round(i),0,n-1)
     if(next===active||!Number.isFinite(next))return
     active=next
     const note=label(active)
     canvas.setAttribute('aria-valuenow',String(active+1))
     canvas.setAttribute('aria-valuetext',note)
     focusedDate.textContent=fullDate.format(date(active))
     focusedValue.textContent=rows[active]<0?o.missing:format.format(rows[active])
     focus.title=note
     back.setAttribute('aria-disabled',String(active===0))
     forward.setAttribute('aria-disabled',String(active===n-1))
     if(doc.activeElement!==canvas)live.textContent=note
     request()
    }
    pick(o.highlight-1)
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     const dx=mode==='week'?7:1,dy=mode==='month'?7:1
     const keys={Home:0,End:n-1,PageUp:active-28,PageDown:active+28,ArrowRight:active+dx,ArrowLeft:active-dx,ArrowDown:active+dy,ArrowUp:active-dy}
     if(Object.hasOwn(keys,e.key)){e.preventDefault();pick(keys[e.key])}
    })
    function use(e){
     const [x,y]=point(e)
     const found=positions.find(p=>abs(p.x-x)<=p.dx*.5&&abs(p.y-y)<=p.dy*.5)
     canvas.style.cursor=found?'pointer':''
     if(found)pick(found.i)
     return found
    }
    on(canvas,'pointerdown',e=>{
     if(e.button===0&&e.isPrimary&&use(e)){
       drag=e.pointerId
       canvas.setPointerCapture(drag)
     }
    })
    on(canvas,'pointermove',e=>{if(e.pointerType==='mouse'||e.pointerId===drag)use(e)})
    for(const event of ['pointerup','pointercancel','lostpointercapture'])on(canvas,event,e=>{if(e.pointerId===drag)drag=null})
    const bright=hexColor=>{
     const [R,G,B]=rgb(hexColor).map(c=>c/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
     return .2126*R+.7152*G+.0722*B>.18
    }
    const subtle=mix(paper,o.ink,.72)
    function tile(p,progress){
     const {x,y,dx,dy,i,start,caption}=p
     const k=rows[i],chosen=i===active
     const age=clamp((progress*1.3-start)/.26)
     const margin=clamp(min(dx,dy)*o.gap,1.3,max(1.3,min(dx,dy)-2))
     const full=dx-margin,hh=dy-margin,ww=full*max(.058,abs(cos(PI*age)))
     const paint=age<.5?mix(c(0),o.ink,.13*index(k)):tone(k)
     const radius=min(full,hh)*o.rounding
     rect(x-ww*.5,y-hh*.5,ww,hh,k<0?'':paint,radius,k<0?mix(paper,o.ink,.45):'',min(1.45,hh*.13))
     if(caption&&ww>=full*.8&&hh>=11){
        const color=k<0?subtle:bright(paint)?'#0d1915':'#ffffff'
        let label=caption
        const px=clamp(min(hh*.4,ww*.39),11.5,mode==='line'?34:16)
        if(width(label,px,600)>ww-3&&mode==='line'&&k>0)label=compact.format(k)
        if(width(label,px,600)<ww-1)txt(label,x,y+.5,px,color,600)
     }
     if(chosen){
        const b=clamp(min(dx,dy)*.07,1.3,2.5),pad=max(1,b*.9,(10-min(full,hh))*.5)
        rect(x-full*.5-pad,y-hh*.5-pad,full+2*pad,hh+2*pad,'',radius+pad,paper,b+1.9)
        rect(x-full*.5-pad,y-hh*.5-pad,full+2*pad,hh+2*pad,'',radius+pad,o.ink,b)
     }
    }
    function strip(x,y,W,H){
     const dx=min(W/n,H*1.04,169),dy=min(H-42,dx*1.41,138)
     const start=x+(W-n*dx)*.5,top=y+(H-dy+31)*.5
     for(let i=0;i<n;i++){
       const X=start+(i+.5)*dx,d=date(i)
       const a=shortDate.format(d),b=weekday.format(d)
       if(width(b+' '+a,15,500)<dx-7)txt(b+' '+a,X,top-23,15,subtle,500)
       else if(width(a,13,500)<dx-3)txt(a,X,top-21,13,subtle,500)
       else {
        txt(b,X,top-34,12,subtle,500)
        txt(new Date(d).getUTCDate(),X,top-16,14,o.ink,500)
       }
       positions.push({x:X,y:top+dy*.5,dx,dy,i,start:(n-i-1)/n,caption:rows[i]<0?'—':format.format(rows[i])})
     }
    }
    function monthGrid(x,y,W,H){
     const fs=W>520?14:12
     const dates=range(weeks,i=>shortDate.format(date(i*7-offset)))
     const gutter=clamp(max(...dates.map(d=>width(d,fs,500)))+10,46,W*.245)
     const dx=min((W-gutter)/7,max(45,(H-24)/weeks*1.89),120)
     const dy=min((H-24)/weeks,dx*1.54,78)
     const left=x+gutter+(W-gutter-dx*7)/2,top=y+(H-24-dy*weeks)/2+24
     for(let col=0;col<7;col++){
        const d=date(col-offset)
        txt(weekday.format(d),left+(col+.5)*dx,top-15,dx>66?15:12.5,subtle,500,'center',dx-2)
     }
     for(let row=0;row<weeks;row++){
        txt(dates[row],left-8,top+(row+.5)*dy,fs,subtle,500,'right',gutter-9)
     }
     for(let i=0;i<n;i++){
       const row=floor((i+offset)/7),col=mod(i+offset,7)
       const X=left+dx*(.5+col),Y=top+dy*(row+.5)
       const caption=rows[i]<0?'—':format.format(rows[i])
       positions.push({x:X,y:Y,dx,dy,i,start:(6-col)/7+.04*sin(row*.57),caption})
     }
    }
    function weeksGrid(x,y,W,H){
     const axis=W>500?48:32
     const available=W-axis
     const bands=clamp(ceil(weeks*9.5/available),1,max(1,floor(H/55)))
     const columns=ceil(weeks/bands)
     const bandH=H/bands,margin=bandH<72?15:bandH<88?17:bandH<130?22:30
     const dy=(bandH-margin)/7
     const dx=min(available/columns,dy*1.77)
     const tileHeight=min(dy,dx*1.43)
     const offsetY=(bandH-margin-7*tileHeight)/2
     const left=x+axis+(available-dx*columns)/2
     for(let lane=0;lane<bands;lane++){
       const top=y+bandH*lane+margin+offsetY
       const firstWeek=lane*columns
       const size=W>500?14:12
       for(const row of tileHeight<13?[0,3,6]:[0,2,4,6]){
         const text=weekday.format(date(row-offset))
         txt(text,left-8,top+(row+.5)*tileHeight,size,subtle,500,'right',axis-6)
       }
       let last=-Infinity
       for(let j=0;j<columns&&firstWeek+j<weeks;j++){
          const i=max(0,(firstWeek+j)*7-offset)
          const d=new Date(date(i))
          if(j>0&&d.getUTCDate()>7)continue
          const suffix=weeks>49&&(j===0||d.getUTCMonth()===0)?' ’'+String(d.getUTCFullYear()).slice(-2):''
          const label=month.format(d)+suffix
          const start=left+j*dx
          const end=start+width(label,size,500)
          if(start>last+10&&end<=x+W+2){
             txt(label,start,top-margin*.53,size,subtle,500,'left')
             last=end
          }
       }
     }
     for(let i=0;i<n;i++){
        const week=floor((i+offset)/7),row=mod(i+offset,7)
        const lane=floor(week/columns),column=mod(week,columns)
        const X=left+(column+.5)*dx,Y=y+bandH*lane+margin+offsetY+tileHeight*(.5+row)
        positions.push({x:X,y:Y,dx,dy:tileHeight,i,start:(columns-column-1)/columns+.035*sin(row*.57)})
     }
    }
    function legend(x,y,W){
     const fs=W>580?14:12.5
     const zero=thresholds[0]===1?'0':'<'+format.format(thresholds[0])
     const a=[0,...thresholds].map(t=>({color:tone(t),text:t?format.format(t)+'+':zero}))
     if(rows.some(v=>v<0))a.push({text:o.missing})
     const square=fs*.94
     const draw=items=>{
        const measured=items.map(v=>square+5+width(v.text,fs,500))
        const sum=measured.reduce((a,b)=>a+b,0)
        if(sum+8*(items.length-1)>W)return false
        const gap=min(W>580?23:14,(W-sum)/max(1,items.length-1))
        let xx=x+(W-sum-gap*(items.length-1))*.5
        for(const [i,v] of items.entries()){
          rect(xx,y-square/2,square,square,v.color||'',square*o.rounding,v.color?'':subtle)
          txt(v.text,xx+square+5,y,fs,subtle,500,'left')
          xx+=measured[i]+gap
        }
        return true
     }
     if(!draw(a)){
       const entries=a.filter(v=>v.color)
       if(!draw([entries[0],entries.at(-1),...a.filter(v=>!v.color)]))draw([entries[0],entries.at(-1)])
     }
    }
    return (w,h)=>{
     rect(0,0,w,h,paper)
     const compactLayout=w<660
     const pad=clamp(min(w*.047,h*.125),14,52)
     const top=clamp(h*.035,7,28),head=compactLayout?52:clamp(h*.147,48,67)
     const W=w-2*pad,start=top+head+clamp(h*.015,5,14),end=h-clamp(h*.148,39,65)
     Object.assign(header.style,{left:pad+'px',right:pad+'px',top:top+'px',height:head+'px'})
     amount.textContent=known?(total>999999&&compactLayout?compact:format).format(total):'—'
     const progress=o.sweep&&!reduced?clamp(wall/o.sweep):1
     if(progress<1)animate()
     positions=[]
     mode=n<=7?'line':n<=49?'month':'week'
     const layout=mode==='week'?weeksGrid:mode==='month'?monthGrid:strip
     layout(pad,start,W,end-start)
     legend(pad,(end+h)*.5,W)
     for(const p of positions)if(p.i!==active)tile(p,progress)
     if(positions[active])tile(positions[active],progress)
    }
  }
}
