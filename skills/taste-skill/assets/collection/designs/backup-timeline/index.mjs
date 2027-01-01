// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#101d1c",
  "ink": "#f4f6ed",
  "colors": [
    "#b5ccc8",
    "#c1f178"
  ],
  "source": "Local disk",
  "destination": "Backup",
  "unit": "GB",
  "items": [
    {
      "name": "Footage",
      "size": 48
    },
    {
      "name": "Audio",
      "size": 24
    },
    {
      "name": "Edits",
      "size": 36
    },
    {
      "name": "Stills",
      "size": 16
    },
    {
      "name": "Exports",
      "size": 36
    }
  ],
  "progress": 55,
  "duration": 12,
  "blocks": 24,
  "stroke": 1.2,
  "gap": 0.16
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
function wiring(ctx){
 const tip=(x,y,a,lw,len,tone,closed=false)=>{
   const p=[[x+cos(a+2.56)*len,y+sin(a+2.56)*len],[x,y],[x+cos(a-2.56)*len,y+sin(a-2.56)*len]]
   ctx.beginPath();for(const q of p)ctx.lineTo(...q)
   ctx.lineWidth=lw;ctx.lineJoin='round';ctx.lineCap='round'
   if(closed){ctx.fillStyle=tone;ctx.fill()}else{ctx.strokeStyle=tone;ctx.stroke()}
 }
 const trace=(pts,width,color,{elbow=0,arrow=0,dash=null,phase=0,closed=false}={})=>{
   const p=pts.filter((xy,k)=>!k||hypot(xy[0]-pts[k-1][0],xy[1]-pts[k-1][1])>.001)
   if(p.length<2)return
   ctx.save();ctx.beginPath()
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round'
   ctx.moveTo(...p[0])
   const last=p.at(-1),v=p.at(-2)
   for(let j=1;j<p.length-1;j++){
      const [x,y]=p[j],a=p[j-1],b=p[j+1]
      if(elbow>0)ctx.arcTo(x,y,b[0],b[1],min(elbow,hypot(a[0]-x,a[1]-y)/2,hypot(b[0]-x,b[1]-y)/2))
      else ctx.lineTo(x,y)
   }
   ctx.lineTo(...last)
   if(dash){ctx.setLineDash(dash);ctx.lineDashOffset=-phase}
   ctx.stroke();ctx.restore()
   if(arrow>0)tip(...last,atan2(last[1]-v[1],last[0]-v[0]),width,arrow,color,closed)
 }
 const elbowAt=(p,u)=>{
   const lens=p.slice(1).map(([x,y],i)=>hypot(x-p[i][0],y-p[i][1]))
   const d=lens.reduce((s,x)=>s+x,0)
   let r=d*u
   for(let i=0;i<lens.length;i++){
     if(lens[i]>.001&&r<=lens[i])return p[i].map((x,j)=>lerp(x,p[i+1][j],r/lens[i]))
     r-=lens[i]
   }
   return p.at(-1)
 }
 const cubic=(a,b,c,d,k)=>a.map((v,i)=>v*(1-k)**3+3*b[i]*(1-k)**2*k+3*c[i]*k*k*(1-k)+d[i]*k**3)
 const wire=(p,width,color,arrow=0,dash=null,phase=0)=>{
    ctx.beginPath();ctx.moveTo(...p[0]);ctx.bezierCurveTo(...p[1],...p[2],...p[3])
    ctx.lineWidth=width;ctx.strokeStyle=color
    if(dash){ctx.setLineDash(dash);ctx.lineDashOffset=-phase}
    ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0
    if(arrow)tip(...p[3],atan2(p[3][1]-p[2][1],p[3][0]-p[2][0]),width,arrow,color)
 }
 const weave=(a,b,bend=.53,vertical=false)=>{
    if(vertical)return [a,[a[0],lerp(a[1],b[1],bend)],[b[0],lerp(b[1],a[1],bend)],b]
    return [a,[lerp(a[0],b[0],bend),a[1]],[lerp(b[0],a[0],bend),b[1]],b]
 }
 return {trace,tip,wire,cubic,weave,elbowAt}
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"progress":[0,100,0.1],"duration":[2,60,0.5],"blocks":[4,32,1],"stroke":[0.75,2,0.05],"gap":[0.08,0.38,0.01]}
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
  const host=element('div',root,'view-backup-timeline')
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
    const c=colors(o,defaults),{rect}=lettering(ctx,o),{trace,tip}=wiring(ctx)
    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const rows=values('items',12,1).map((d,i)=>({
     name:String(d?.name??'').trim()||'Item '+(i+1),
     size:Number.isFinite(d?.size)&&d.size>=0?d.size:null
    }))
    const total=rows.reduce((v,row)=>{row.start=v;return v+(row.size??0)},0)
    const maximum=max(...rows.map(row=>row.size||0))||1
    const missing=rows.filter(row=>row.size==null).length
    const unit=String(o.unit||'').trim()
    const fmt=new Intl.NumberFormat('en-US',{maximumFractionDigits:2})
    const display=new Intl.NumberFormat('en-US',{maximumFractionDigits:rows.some(r=>r.size!=null&&abs(r.size*10-round(r.size*10))>.00001)?2:1})
    const short=new Intl.NumberFormat('en-US',{maximumFractionDigits:1,notation:'compact'})
    function label(v,compact=false){
     if(v==null)return '—'
     if(v>0&&v<.01)return '<0.01'
     return (compact&&v>=1000?short:compact&&v>=.1?display:fmt).format(v)
    }
    const source=String(o.source||'Source'),destination=String(o.destination||'Copy')
    const css=(key,value)=>host.style.setProperty('--'+key,value)
    for(const [k,v] of Object.entries({face:o.font,mono:o.captionFont,paper:o.paper,ink:o.ink,accent:c(1),mute:mix(o.paper,o.ink,.32)}))css(k,v)
    const put=(parent,tag,name,text)=>{
     const node=element(tag,parent,name)
     if(text!=null)node.textContent=text
     return node
    }
    const sheet=put(host,'div','sheet')
    sheet.setAttribute('role','group')
    sheet.setAttribute('aria-label',source+' to '+destination+(missing?'. Totals exclude missing sizes.':''))
    const header=put(sheet,'div','head')
    const heads=[source,destination].map((title,i)=>{
     const edge=put(header,'div','end')
     const name=put(edge,'span','',title)
     name.title=title
     const box=put(edge,'div','number'),amount=put(box,'div','amount')
     const suffix=put(box,'small','',unit)
     if(!i)amount.textContent=label(missing===rows.length?null:total,true)
     return {box,amount,suffix}
    })
    const list=put(sheet,'div','lanes')
    list.setAttribute('role','list')
    list.setAttribute('aria-label','Transfer order')
    for(const row of rows){
     const el=row.el=put(list,'div','lane')
     el.setAttribute('role','listitem')
     row.left=put(el,'div','size',label(row.size,true))
     row.nameEl=put(el,'div','series',row.name)
     row.nameEl.title=row.name
     row.right=put(el,'div','size')
     for(const node of el.children)node.setAttribute('aria-hidden','true')
    }
    const footer=put(sheet,'div','transport')
    const play=put(footer,'button')
    play.type='button'
    play.disabled=!total
    put(play,'span','shape').setAttribute('aria-hidden','true')
    const timeline=put(footer,'div','timeline'),rail=put(timeline,'div','rail')
    const fill=put(rail,'b')
    for(const row of rows)if(row.start&&row.start<total&&row.size>0)put(rail,'i').style.left=(100*row.start/total)+'%'
    const slider=put(timeline,'input')
    Object.assign(slider,{type:'range',min:0,max:100,step:.1,disabled:!total})
    slider.setAttribute('aria-label','Transfer progress')
    const output=put(footer,'output')
    output.setAttribute('aria-live','off')
    let position=total?o.progress/100:0,playing=false,geometry=null
    function controls(){
     const verb=playing?'Pause':position>=1?(reduced?'Reset':'Replay'):reduced?'Advance to the next item':'Play'
     play.setAttribute('aria-label',verb==='Advance to the next item'?verb:verb+' transfer preview')
     play.title=verb==='Advance to the next item'?verb:verb+' transfer preview'
     play.toggleAttribute('data-pause',playing)
    }
    function updateProgress(){
     const amount=position*total
     const empty=missing===rows.length
     const value=empty?null:amount
     const pct=position===1?100:min(99.9,round(position*1000)/10)
     slider.value=String(pct)
     slider.setAttribute('aria-valuetext',pct+'% copied, '+label(value)+' of '+label(empty?null:total)+' '+unit)
     fill.style.width=pct+'%'
     const out=total?(position===1?100:min(99,round(position*100)))+'% copied':empty?'No sizes':'0 '+unit
     if(output.textContent!==out)output.textContent=out
     const shown=label(value,true)
     if(heads[1].amount.textContent!==shown)heads[1].amount.textContent=shown
     const eps=total*Number.EPSILON*4
     for(const row of rows){
       const current=amount-row.start
       const copied=row.size==null?null:current>=row.size-eps?row.size:clamp(current,0,row.size)
       const active=row.size>0&&current>=-eps&&current<row.size-eps
       if(copied===row.copied&&active===row.active)continue
       row.copied=copied
       row.active=active
       row.el.toggleAttribute('data-active',active)
       row.right.textContent=label(copied,true)
       row.el.title=row.name+', '+(copied==null?'size unknown':label(copied)+' of '+label(row.size)+' '+unit+' copied')
       row.el.setAttribute('aria-label',row.el.title)
     }
    }
    function stop(){playing=false;controls()}
    on(slider,'input',()=>{position=Number(slider.value)/100;stop();updateProgress();request()})
    on(play,'click',()=>{
     if(playing){stop();return}
     if(position>=1){position=0;if(reduced){updateProgress();controls();request();return}}
     if(reduced){
       const next=rows.find(row=>row.size>0&&(row.start+row.size)/total>position)
       position=next?(next.start+next.size)/total:1
     }else playing=true
     updateProgress();controls();request()
    })
    on(query,'change',()=>{stop();request()})
    on(list,'scroll',()=>{geometry=null;request()},{passive:true})
    on(sheet,'scroll',()=>{geometry=null;request()},{passive:true})
    const observer=new win.ResizeObserver(()=>{geometry=null;request()})
    observer.observe(list)
    dispose(()=>observer.disconnect())
    for(const face of new Set([o.font,o.captionFont])){
     try{doc.fonts?.load('500 16px '+face).then(()=>{geometry=null;request()},()=>{})}catch{}
    }
    controls();updateProgress()
    function measure(w,h){
     const frame=host.getBoundingClientRect()
     const bounds=el=>{
       const box=el.getBoundingClientRect(),kx=w/max(1,frame.width),ky=h/max(1,frame.height)
       return {x:(box.left-frame.left)*kx,y:(box.top-frame.top)*ky,w:box.width*kx,h:box.height*ky}
     }
     const first=rows[0],body=bounds(list),center=bounds(first.nameEl),left={x:body.x,w:center.x-body.x},right={x:center.x+center.w}
     const numberSize=parseFloat(win.getComputedStyle(first.left).fontSize)
     ctx.font='400 '+numberSize+'px '+o.captionFont
     const digits=max(...rows.flatMap(r=>[r.size,r.size*.847,r.size*.68]).map(v=>ctx.measureText(label(v,true)).width))
     const margin=min(left.w*.5,max(w<540?24:42,digits+numberSize*.65))
     for(const row of rows){
       ctx.font=win.getComputedStyle(row.nameEl).fontWeight+' '+win.getComputedStyle(row.nameEl).fontSize+' '+o.font
       row.nameFits=ctx.measureText(row.name).width<=center.w-3*clamp(w*.009,6,11)
       row.left.style.maxWidth=row.right.style.maxWidth=margin+'px'
       row.right.style.justifySelf='end'
     }
     for(const {box,amount,suffix} of heads){
       box.style.fontSize=''
       const size=parseFloat(win.getComputedStyle(box).fontSize)
       ctx.font='520 '+size+'px '+o.font
       const desired=max(...[label(total,true),label(total*.9989,true),label(total*.6181,true),label(0)].map(str=>ctx.measureText(str).width))+.24*size
       const room=bounds(box).w-bounds(suffix).w
       if(desired>room)box.style.fontSize=max(18,size*room/desired)+'px'
     }
     const ticks=rows.map(({el})=>bounds(el))
     const lineHeight=min(42,ticks[0].h*.69,max(15,w*.032))
     const inset=clamp(w*.011,3,14)
     const span=left.w-margin-inset
     const cols=min(o.blocks,max(2,floor(span/6)))
     return {w,h,header:bounds(header),body,ticks,lineHeight,span,cols,starts:[left.x+margin,right.x+inset],center}
    }
    return (w,h,t,dt)=>{
     if(playing){
       if(reduced)stop()
       else{
         position=min(1,position+dt/o.duration)
         updateProgress()
         if(position>=1)stop()
         else animate()
       }
     }
     if(!geometry||geometry.w!==w||geometry.h!==h)geometry=measure(w,h)
     const {header,body,ticks,lineHeight,span,cols,starts,center}=geometry
     const cx=w/2,y=header.y+header.h*.59,L=min(center.w*.32,header.h*.78)
     const arrow=clamp(L*.26,6,16)
     trace([[cx-L,y],[cx+L,y]],o.stroke*1.35,c(1),{arrow})
     const dx=span/cols,W=dx-max(1.15,dx*o.gap)
     const r=min(2.2,W*.11)
     ctx.beginPath();ctx.rect(body.x,body.y,body.w,body.h);ctx.clip()
     for(let n=0;n<rows.length;n++){
       const row=rows[n],cy=ticks[n].y+ticks[n].h/2
       if(cy+lineHeight<body.y||cy-lineHeight>body.y+body.h||row.size==null)continue
       const bands=2,dy=min(lineHeight/bands,dx*1.45),H=dy*(1-o.gap)
       const units=row.size/maximum*cols*bands
       for(let j=0;j<2;j++){
         const x0=starts[j],value=(j?row.copied:row.size)/maximum*cols*bands
         for(let i=0;i<cols;i++){
           const x=x0+dx*i+(dx-W)/2
           for(let b=0;b<bands;b++){
             const yy=cy+dy*(b-(bands-1)/2)-H/2,k=bands*i+b,part=clamp(value-k)
             if(k<units&&j&&part<1){
               const piece=W*clamp(units-k),lw=min(o.stroke,piece*.28)
               rect(x+lw/2,yy+lw/2,piece-lw,H-lw,rgba(c(j),.05),r,rgba(c(j),.58),lw)
             }else if(k>=units){
               const mark=min(2.5,W*.52)
               rect(x+(W-mark)/2,yy+(H-mark)/2,mark,mark,rgba(o.ink,.27),mark/2)
             }
             if(part)rect(x,yy,W*part,H,c(j),r)
           }
         }
       }
       if(row.active&&center.w>120&&row.nameFits){
          const size=clamp(w*.009,6,11)
          for(const x of [center.x+size,center.x+center.w]){
            tip(x,cy,0,o.stroke,size,c(1))
          }
       }
     }
    }
  }
}
