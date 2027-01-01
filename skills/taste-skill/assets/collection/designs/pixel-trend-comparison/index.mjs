// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "title": "Solar output · Sample",
  "unit": "kWh",
  "labels": [
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
    "Sun"
  ],
  "items": [
    {
      "name": "May 4–10",
      "values": [
        11,
        13,
        16,
        18,
        14,
        15,
        12
      ]
    },
    {
      "name": "May 11–17",
      "values": [
        15,
        22,
        24,
        27,
        26,
        18,
        17
      ]
    },
    {
      "name": "May 18–24",
      "values": [
        19,
        16,
        18,
        21,
        24,
        26,
        23
      ]
    },
    {
      "name": "May 25–31",
      "values": [
        26,
        31,
        34,
        32,
        28,
        30,
        36
      ]
    }
  ],
  "first": 4,
  "precision": 1,
  "ceiling": 0,
  "cell": 12,
  "divisions": 4,
  "lines": 0.19,
  "stroke": 3.3,
  "strength": 0.89,
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#18171e",
  "ink": "#fcf8f2",
  "colors": [
    "#484455",
    "#ff9762",
    "#ffdda3"
  ],
  "choose": "Choose a weekday",
  "empty": "No readings",
  "missing": "No reading",
  "previous": "Previous",
  "next": "Next"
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
  const limits={"strength":[0.08,1,0.005],"first":[1,36,1],"precision":[0,5,1],"ceiling":[0,10000000,0.01],"cell":[2,32,1],"divisions":[2,12,1],"lines":[0,0.75,0.005],"stroke":[1.2,6,0.1]}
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
  const host=element('div',root,'view-pixel-trend-comparison')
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
    const c=colors(o,defaults)
    const {rect,line,txt,width}=lettering(ctx,o)
    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const series=values('items',4,0).map((item,i)=>({
     name:String(item?.name||i+1),
     data:(Array.isArray(item?.values)?item.values:[]).slice(0,36)
       .map(v=>v!=null&&String(v).trim()&&Number.isFinite(Number(v))?Number(v):null)
    }))
    const slots=values('labels',36,0)
    const n=series.length,m=max(slots.length,...series.map(s=>s.data.length))
    const data=series.flatMap(s=>range(m,i=>s.data[i]??null))
    const known=data.filter(v=>v!=null)
    const label=i=>String(slots[i]??'').trim()||String(i+1)
    const figure=element('figure',host)
    figure.dataset.picture=''
    figure.setAttribute('aria-label',o.title)
    const list=element('ol',figure,'screen')
    if(!known.length){
     element('li',list).textContent=o.empty
     canvas.style.cursor='auto'
     return(w,h)=>{rect(0,0,w,h,o.paper);txt(o.empty,w/2,h/2,18,o.ink,500,'center',w-20)}
    }
    const hi=max(0,o.ceiling,...known),lo=min(0,...known)
    const span=hi-lo||1
    const labels=range(m,label)
    const fmt=new Intl.NumberFormat('en-US',{maximumFractionDigits:o.precision})
    const format=v=>v==null?'—':v!==0&&abs(v)<.5/10**o.precision?(v<0?'>−':'<')+fmt.format(1/10**o.precision):fmt.format(v).replace('-','−')
    const value=(s,i)=>s.data[i]==null?o.missing:format(s.data[i])+' '+o.unit
    const facts=labels.map((l,i)=>[l,...series.map(s=>s.name+', '+value(s,i))].join('. '))
    for(const fact of facts)element('li',list).textContent=fact
    const note=element('span',figure,'screen')
    note.setAttribute('role','status')
    const group=element('div',figure,'slots')
    group.setAttribute('role','radiogroup')
    group.setAttribute('aria-label',o.choose)
    host.style.setProperty('--key',c(2))
    const back=element('button',figure)
    const picker=element('select',figure)
    const next=element('button',figure)
    picker.setAttribute('aria-label',o.choose)
    let chosen=-1,drag=null,mode='',hover=-1,layout=null
    for(const f of new Set([o.font,o.captionFont].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(()=>{layout=null;request()},()=>{})}catch{}
    }
    const buttons=labels.map((l,i)=>{
     const b=element('button',group)
     b.type='button'
     b.setAttribute('role','radio')
     b.setAttribute('aria-label',facts[i])
     b.title=l
     b.textContent=l
     const option=element('option',picker)
     option.value=String(i)
     option.textContent=l
     on(b,'click',()=>select(i))
     on(b,'pointerenter',e=>{if(e.pointerType==='mouse'){hover=i;request()}})
     on(b,'pointerleave',()=>{hover=-1;request()})
     on(b,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const keys={Home:0,End:m-1,ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:i+1,ArrowUp:i-1}
        if(Object.hasOwn(keys,e.key)){
          e.preventDefault();select(keys[e.key]);buttons[chosen].focus({preventScroll:true})
        }
     })
     return b
    })
    for(const [el,text,k]of [[back,o.previous,-1],[next,o.next,1]]){
     el.type='button'
     el.setAttribute('aria-label',text)
     on(el,'click',()=>select(chosen+k))
    }
    on(picker,'change',()=>select(picker.selectedIndex))
    on(picker,'focus',request)
    on(picker,'blur',request)
    function select(i){
     const pos=mod(i,m)
     if(pos===chosen||!Number.isInteger(pos))return
     chosen=pos
     for(const [j,b]of buttons.entries()){
        b.tabIndex=chosen===j?0:-1
        b.setAttribute('aria-checked',String(chosen===j))
     }
     picker.selectedIndex=chosen
     note.textContent=facts[chosen]
     request()
    }
    function probe(e){
     if(!layout)return
     const [x,y]=point(e)
     if(y<layout.top-8||y>layout.bottom+7)return
     const index=clamp(floor((x-layout.inset)*n*m/(w-2*layout.inset)),0,n*m-1)
     select(index%m)
    }
    on(canvas,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary)return
     drag=e.pointerId
     canvas.setPointerCapture(drag)
     probe(e)
    })
    on(canvas,'pointermove',e=>{if(e.pointerType==='mouse'||drag===e.pointerId)probe(e)})
    for(const event of ['pointerup','pointercancel','lostpointercapture'])on(canvas,event,e=>{if(e.pointerId===drag)drag=null})
    select(min(m,o.first)-1)
    function place(el,x,y,W,H){
     Object.assign(el.style,{left:x+'px',top:y+'px',width:W+'px',height:H+'px'})
    }
    function shorten(text,length,size,font,weight=500,tracking=-.018){
     let a=String(text)
     if(width(a,size,weight,font,tracking)<=length)return a
     const b=Array.from(a)
     while(b.length>1&&width(b.join('')+'…',size,weight,font,tracking)>length)b.pop()
     return b.join('')+'…'
    }
    function arrange(w,h,r){
     const inset=max(0,5.5-w/(n*m*2))
     const column=(w-2*inset)/n
     const pad=clamp(column*.084,7,32)
     const room=column-2*pad
     const large=max(...known.map(v=>width(format(v),48,500,o.captionFont,-.066)))
     const nameSize=clamp(min(column*.089,h*.045),13,24)
     const unitSize=clamp(min(column*.079,h*.044),13,23)
     const unitWidth=width(o.unit,unitSize,500,o.font)
     const target=clamp(min(column*.365,h*.196),22,108)
     const inline=min(target,(room-unitWidth-unitSize*.37)*48/max(1,large))
     const stack=inline<target*.81
     const amount=max(13,stack?min(target,room*48/max(large,1)):inline)
     const foot=clamp(h*.151,48,80)
     const captionSize=clamp(min(w*.023,h*.039),13,20)
     const slotSize=clamp(min(w*.023,h*.036),14,19)
     const wide=max(...labels.map(l=>width(l,slotSize,520,o.font)))
     const slotW=max(44,min(94,wide+clamp(w*.026,10,30)))
     const titleW=width(o.title,captionSize,500,o.font)
     const row=slotW*m+titleW+pad*3.2<=w&&wide<=slotW-6
     const band=row?0:clamp(h*.108,27,42)
     const bottom=h-foot
     const top=band+clamp(h*.058,10,37)+nameSize+amount+max(8,h*.029)+(stack?unitSize+6:0)
     const chartHeight=max(24,bottom-top-clamp(h*.038,6,24))
     const highY=bottom-chartHeight
     const maxWidth=row?w-titleW-pad*3:w
     const slot=clamp(maxWidth/m,44,slotW)
     const compact=maxWidth+1<m*44||wide>slot-6
     const had=mode
     mode=compact?'picker':'buttons'
     const restore=had&&had!==mode&&figure.contains(doc.activeElement)
     group.hidden=compact
     back.hidden=next.hidden=picker.hidden=!compact
     let left=row?w-pad*.6-m*slot:(w-m*slot)/2
     const pickerWidth=min(w-100,max(wide+32,w*.28))
     if(compact){
        const center=row?w-pad-pickerWidth*.5-44:w*.5
        left=center-pickerWidth*.5
        place(back,left-44,bottom,44,foot)
        place(picker,left,bottom,pickerWidth,foot)
        place(next,left+pickerWidth,bottom,44,foot)
     }else buttons.forEach((b,i)=>place(b,left+i*slot,bottom,slot,foot))
     if(restore)(compact?picker:buttons[chosen]).focus({preventScroll:true})
     const cellW=column/m
     const micro=max(1,round((cellW/o.cell-1)/2)*2+1)
     const count=m*n*micro
     const pixel=column*n/count
     const rows=max(12,round(chartHeight/min(pixel,o.cell)))
     const height=chartHeight/rows
     const px=x=>round(x*r)/r
     const level=v=>px(bottom-(v-lo)/span*chartHeight)
     return {w,h,r,inset,column,pad,room,nameSize,amount,unitSize,stack,foot,captionSize,slotSize,band,bottom,top:highY,left,slot,pickerWidth,count,micro,pixel,rows,height,px,level}
    }
    function plot(box){
     const {w,h,r,inset,level,px,bottom,top,count,micro,pixel,rows,height,column}=box
     const zero=level(0)
     const surface=mix(o.paper,c(0),o.strength)
     const edge=c(1),lit=c(2)
     const rule=rgba(o.ink,o.lines)
     const path=[]
     // Place readings in the middle pixel of each slot. Interpolate only inside runs of known samples.
     for(let k=0;k<count;k++){
        const slot=floor(k/micro)
        const v=data[slot]
        if(v==null){path.push(null);continue}
        const u=(k+.5)/micro-.5
        const a=clamp(floor(u),0,data.length-1),b=clamp(ceil(u),0,data.length-1)
        const q=data[a]==null||data[b]==null?v:lerp(data[a],data[b],fract(u))
        const y=level(q),x=k===0?0:px(inset+k*pixel),end=k+1===count?w:px(inset+(k+1)*pixel)
        path.push({x,y,end})
        if(y!==zero)rect(x,min(zero,y),end-x,abs(zero-y),surface)
     }
     for(let j=1;j<o.divisions;j++){
        const y=px(bottom-height*round(rows*j/o.divisions))
        rect(0,y,w,1/r,rgba(o.ink,o.lines*.57))
     }
     for(let i=1;i<n;i++)rect(px(inset+column*i),box.band,1/r,bottom-box.band,rule)
     rect(0,zero,w,1/r,rule)
     const weight=min(o.stroke,clamp(pixel*.6,1.35,6))
     ctx.beginPath()
     for(let j=0;j<count;j++){
        const q=path[j]
        if(!q)continue
        if(!path[j-1])ctx.moveTo(q.x,q.y)
        else ctx.lineTo(q.x,q.y)
        ctx.lineTo(q.end,q.y)
     }
     ctx.strokeStyle=edge
     ctx.lineWidth=weight
     ctx.lineCap='butt'
     ctx.lineJoin='miter'
     ctx.stroke()
     const d=clamp(min(column*.11,pixel*.72),7,12)
     for(const [i,s]of series.entries()){
        const v=s.data[chosen]
        if(v==null)continue
        const x=px(inset+column*(i+(chosen+.5)/m)),y=level(v)
        ctx.beginPath()
        ctx.moveTo(x,top);ctx.lineTo(x,y)
        ctx.strokeStyle=rgba(lit,.69);ctx.lineWidth=1.25;ctx.setLineDash([3,5]);ctx.stroke();ctx.setLineDash([])
        rect(x-d/2-1.5,y-d/2-1.5,d+3,d+3,o.paper)
        rect(x-d/2,y-d/2,d,d,lit)
     }
    }
    function captions(box){
     const {w,h,r,inset,column,pad,room,nameSize,amount,unitSize,stack,foot,captionSize,slotSize,band,bottom,top,left,slot,pickerWidth}=box
     const accent=c(2),soft=mix(o.paper,o.ink,.78)
     const labelY=band+clamp(h*.058,10,37)+nameSize*.5
     const textY=labelY+nameSize*.5+amount*.5+max(4,h*.011)
     for(const [i,s]of series.entries()){
        const x=inset+column*i+pad
        const name=shorten(s.name,room,nameSize,o.font)
        txt(name,x,labelY,nameSize,soft,500,'left',room,o.font)
        let num=format(s.data[chosen])
        if(width(num,amount,500,o.captionFont,-.066)>room+1){
           num=new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(s.data[chosen])
        }
        const a=width(num,amount,500,o.captionFont,-.066)
        txt(num,x-amount*.038,textY,amount,o.ink,500,'left',room,o.captionFont,-.066)
        const X=stack?x:x+a+unitSize*.37
        const Y=stack?textY+.49*amount+unitSize*.5:textY+amount*.32-unitSize*.32
        if(s.data[chosen]!=null)txt(o.unit,X,Y,unitSize,soft,500,'left',stack?room:room-a,o.font)
     }
     const titleWidth=band?w-pad*2:left-pad*2-(mode==='picker'?44:0)
     txt(shorten(o.title,titleWidth,captionSize,o.font),pad,band?band*.5:bottom+foot*.5,captionSize,o.ink,500,'left',titleWidth,o.font)
     if(band)rect(0,band,w,1/r,rgba(o.ink,o.lines))
     rect(0,bottom,w,1/r,rgba(o.ink,o.lines))
     const center=bottom+foot*.5
     if(mode==='picker'){
        txt(shorten(labels[chosen],pickerWidth-20,slotSize,o.font),left+pickerWidth*.5-8,center,slotSize,accent,520)
        const X=left+pickerWidth-10
        line(X-4,center-2,X,center+2,accent,1.7)
        line(X+4,center-2,X,center+2,accent,1.7)
        for(const dir of [-1,1]){
           const x=dir<0?left-22:left+pickerWidth+22
           line(x-dir*8,center,x+dir*8,center,o.ink,1.8)
           for(const y of [-5,5])line(x+dir*8,center,x+dir*3,center+y,o.ink,1.8)
        }
        if(picker.matches(':focus-visible')){
           ctx.strokeStyle=accent;ctx.lineWidth=2;ctx.strokeRect(left+2,bottom+3,pickerWidth-4,foot-6)
        }
     }else for(const [i,l]of labels.entries()){
        const x=left+(i+.5)*slot
        txt(l,x,center,slotSize,i===chosen?accent:hover===i?o.ink:soft,520,'center',slot-5)
        if(i===chosen)rect(x-slot*.32,bottom+foot*.8,slot*.64,2.4,accent)
     }
    }
    return(w,h,t,dt,ratio)=>{
     if(!layout||layout.w!==w||layout.h!==h||layout.r!==ratio)layout=arrange(w,h,ratio)
     rect(0,0,w,h,o.paper)
     plot(layout)
     captions(layout)
    }
  }
}
