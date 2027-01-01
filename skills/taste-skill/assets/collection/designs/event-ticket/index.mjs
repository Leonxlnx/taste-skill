// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "title": "Night Moves",
  "pass": "Contemporary dance",
  "date": "12 Sep 2027",
  "time": "7.30 pm",
  "location": "North Hall",
  "city": "Bristol",
  "seatLabel": "Seat",
  "seat": "C14",
  "edition": "No. 0247",
  "image": "media/scroll/arm.webp",
  "focusX": 0.68,
  "focusY": 0.306,
  "tint": 0.86,
  "emblemImage": "",
  "showEmblem": true,
  "petals": 12,
  "programme": [
    {
      "time": "6.45 pm",
      "event": "Doors open"
    },
    {
      "time": "7.30 pm",
      "event": "Night Moves"
    },
    {
      "time": "8.20 pm",
      "event": "Interval"
    },
    {
      "time": "8.40 pm",
      "event": "Meet the dancers"
    }
  ],
  "backLabel": "Programme",
  "frontLabel": "Ticket",
  "reverse": false,
  "font": "\"Archivo\", Arial, sans-serif",
  "captionFont": "\"Inter Tight\", Arial, sans-serif",
  "weight": 820,
  "paper": "#dcfa63",
  "stub": "#fffef6",
  "ink": "#171819",
  "surface": "#e5e5e1",
  "perforations": 34,
  "cornerRadius": 0.023,
  "inset": 0.052,
  "grain": 0.21,
  "seed": 1343,
  "duration": 0.52,
  "copyWeight": 0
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
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"weight":[450,950,5],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"tint":[0,1,0.01],"petals":[3,22,1],"perforations":[10,64,1],"cornerRadius":[0,0.09,0.001],"inset":[0.01,0.12,0.001],"duration":[0,1,0.01],"copyWeight":[0,900,5]}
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
  const host=element('div',root,'view-event-ticket')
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
    const images=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(typeof src!=='string'||!src.trim())return null
     if(images.has(src))return images.get(src)
     if(typeof o.resolveImage==='function'){
       const shot=o.resolveImage(src)
       if(shot?.naturalWidth&&shot.naturalHeight&&(shot.nodeName==='CANVAS'||shot.nodeName==='IMG')){
         images.set(src,shot)
         return shot
       }
     }
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     images.set(src,picture)
     picture.src=src
     return picture
    }
    function show(image,x,y,w,h,fit='cover',posX=.5,posY=.5,context=ctx){
     if(!(image?.naturalWidth&&image.naturalHeight&&w>0&&h>0))return false
     const iw=image.naturalWidth,ih=image.naturalHeight
     const k=(fit==='contain'?min:max)(w/iw,h/ih)
     const a=min(w/k,iw),b=min(h/k,ih)
     context.drawImage(image,(iw-a)*posX,(ih-b)*posY,a,b,x+(w-a*k)*posX,y+(h-b*k)*posY,a*k,b*k)
     return true
    }
    const type=lettering(ctx,o)
    const {rect,line,arc,poly}=type
    const cutFor=n=>o.copyWeight?(n>=670||n===o.weight?o.weight:max(100,o.copyWeight)):n
    const width=(v,size,weight,...rest)=>type.width(v,size,cutFor(weight),...rest)
    const txt=(v,x,y,size,ink,weight,...rest)=>type.txt(v,x,y,size,ink,cutFor(weight),...rest)
    const face=o.font,small=o.captionFont||face
    const copy=v=>String(v??'').trim()
    const glyphs=typeof win.Intl?.Segmenter==='function'?new win.Intl.Segmenter(undefined,{granularity:'grapheme'}):null
    const units=t=>glyphs?Array.from(glyphs.segment(t),v=>v.segment):Array.from(t)
    const cache=new Map()
    if(doc.fonts)on(doc.fonts,'loadingdone',()=>{cache.clear();request()})
    // Fit whole words at a shared size. Split an unbroken run only as a last resort.
    function fit(text,W,H,top,weight,font=face,spacing=-.035,leading=1.07){
     text=copy(text)
     W=max(W,.1);H=max(H,.1)
     const key=JSON.stringify([text,W,H,top,weight,font,spacing,leading])
     if(cache.has(key))return cache.get(key)
     const lines=text.split(/\r?\n/).map(x=>x.trim().split(/\s+/))
     const lengths=new Map()
     const measure=s=>{
        if(!lengths.has(s))lengths.set(s,width(s,100,weight,font,spacing)/100)
        return lengths.get(s)
     }
     function wrap(size,split){
        const limit=W/size,rows=[]
        for(const words of lines){
          let row=''
          for(const token of words){
            const full=row?row+' '+token:token
            if(measure(full)<=limit){row=full;continue}
            if(row)rows.push(row)
            row=token
            if(measure(row)>limit){
               if(!split)return
               row=''
               for(const c of units(token)){
                 if(row&&measure(row+c)>limit){rows.push(row);row=''}
                 row+=c
               }
            }
          }
          rows.push(row)
        }
        const height=(1+(rows.length-1)*leading)*size
        if(height<=H+.001)return {rows,size,height,step:leading*size}
     }
     function choose(split){
        let lo=0,hi=min(H,top),result
        for(let i=0;i<11;i++){
          const n=i?(lo+hi)*.5:hi
          const next=wrap(n,split)
          if(next){lo=n;result=next;if(!i)break}
          else hi=n
        }
        return result
     }
     let result=choose(false)
     if(!result||result.size<min(top*.62,H*.4,max(16,H*.18))){
       const alt=choose(true)
       if(alt&&(!result||alt.size>result.size*1.35))result=alt
     }
     if(!result)result={rows:[],height:0,size:0,step:0}
     if(cache.size>240)cache.clear()
     cache.set(key,result)
     return result
    }
    function block(text,x,y,W,H,top,color,weight=600,font=face,spacing=-.035,leading=1.07,align='left'){
     if(!text||W<=0||H<=0)return
     const {rows,size,step}=fit(text,W,H,top,weight,font,spacing,leading)
     rows.forEach((v,i)=>txt(v,x,y+(i-(rows.length-1)/2)*step,size,color,weight,align,W,font,spacing))
    }
    const values=(key,n,m)=>Array.isArray(o[key])&&o[key].length>=m?o[key].slice(0,n):defaults[key]
    const programme=values('programme',6,1).map(a=>({event:copy(a?.event),time:copy(a?.time)})).filter(a=>a.event||a.time)
    const title=Array.isArray(o.title)?o.title.map(copy).join('\n'):copy(o.title)
    const {ink:dark,paper,stub}=o
    const photo=load(o.image),logo=o.showEmblem?load(o.emblemImage):null
    const top=copy(o.pass),frontLabel=copy(o.frontLabel)||defaults.frontLabel,backLabel=copy(o.backLabel)||defaults.backLabel
    let back=!!o.reverse,turn=+back,hover=false,focus=false
    const button=element('button',host)
    button.type='button'
    button.style.color=dark
    const transcript=element('div',host,'transcript')
    transcript.setAttribute('aria-live','polite')
    transcript.setAttribute('aria-atomic','true')
    function describe(){
      button.setAttribute('aria-label',back?frontLabel:backLabel)
      transcript.textContent=[title,top,o.date,o.time,o.location,o.city,o.seatLabel,o.seat,o.edition,back?backLabel:'',back?programme.map(a=>[a.time,a.event].filter(Boolean).join(' ')).join('. '):''].filter(Boolean).join('. ')
    }
    function setFace(state){
      if(back===state)return
      back=state;describe();request()
    }
    describe()
    on(button,'click',()=>setFace(!back))
    on(button,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight','Escape'].includes(e.key))return
       if(e.key==='Escape'&&!back)return
       e.preventDefault();setFace(e.key==='ArrowRight')
    })
    on(button,'pointerenter',e=>{hover=e.pointerType!=='touch';request()})
    on(button,'pointerleave',()=>{hover=false;request()})
    on(button,'focus',()=>{focus=button.matches(':focus-visible');request()})
    on(button,'blur',()=>{focus=false;request()})
    dispose(()=>{for(const image of images.values())image.removeAttribute('src');images.clear();delete canvas.__paper;cache.clear()})
    function emblem(x,y,diameter,fg){
      if(!o.showEmblem||diameter<1)return
      if(show(logo,x-diameter*.56,y-diameter*.5,diameter*1.12,diameter,'contain'))return
      // A single repeated elliptical print shares the ticket's ink.
      ctx.save();ctx.translate(x,y)
      ctx.beginPath()
      for(let i=0;i<o.petals;i++){
        const a=PI*i/o.petals
        ctx.moveTo(cos(a)*diameter*.48,sin(a)*diameter*.48)
        ctx.ellipse(0,0,diameter*.48,diameter*.163,a,0,tau)
      }
      ctx.strokeStyle=fg;ctx.lineWidth=max(.78,diameter*.024);ctx.stroke()
      ctx.restore()
    }
    function photograph(x,y,W,H){
      rect(x,y,W,H,dark)
      if(show(photo,x,y,W,H,'cover',o.focusX,o.focusY)){
         if(o.tint){
           ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=o.tint
           rect(x,y,W,H,paper);ctx.restore()
         }
      }
    }
    function printFace(x,y,W,H,split,reverse){
      const fg=reverse?paper:dark,bg=reverse?dark:paper
      rect(x,y,W,H,bg)
      const p=min(W*.079,H*.083),L=x+p,A=W-p*2
      const label=max(min(H*.064,A*.049),min(H*.087,A*.073,13))
      const upper=top.toUpperCase()
      if(reverse){
        const R=programme.length||1,head=H*.21
        block(backLabel,L,y+head*.54,A,head*.7,head*.63,fg,735,face,-.048)
        const gap=(H-head-p*.61)/R
        const hasTime=programme.some(a=>a.time)
        const col=hasTime?A*.285:0
        const eventSize=min(A*.078,gap*.49,30)
        for(const [i,row] of programme.entries()){
          const Y=y+head+i*gap
          line(L,Y,L+A,Y,rgba(fg,.43),max(.66,H*.0023))
          block(row.time,L,Y+gap*.53,col*.89,gap*.83,min(eventSize*.89,A*.059),fg,510,small,-.012)
          block(row.event,L+col,Y+gap*.53,A-col,gap*.82,eventSize,fg,670,small,-.013)
        }
        return
      }
      const header=upper?H*(split?.19:.165):0
      const two=!!(o.date||o.time)&&!!(o.location||o.city)
      const hasDetails=!!(o.date||o.time||o.location||o.city)
      const cut=y+H*(hasDetails?.662:.95)
      const titleX=split?x+round(W*.338)+p*.83:L,measure=x+W-p-titleX
      if(split)photograph(x,y,round(W*.338),cut-y)
      if(upper)block(upper,titleX,y+H*.107,measure,H*.149,label,fg,600,small,split?.036:.075)
      const start=y+(header||p*.66)
      const box=cut-start
      block(title,titleX-measure*.009,start+box*.477,measure*1.012,box*.889,min(H*.307,measure*.37),fg,o.weight,face,-.052,1.008)
      if(hasDetails){
        const base=H*.338,stop=y+H
        line(split?x:L,cut,split?x+W:L+A,cut,fg,max(.82,H*.003))
        const col=two?A*.48:A
        const labelSize=min(A*.069,max(base*.257,min(14,base*.328))),valueSize=min(A*.059,max(base*.21,min(12.5,base*.25)))
        function column(a,b,l){
           const lines=a&&b
           if(a)block(a,l,lines?cut+base*.32:(cut+stop)*.5,col,base*(lines?.475:.72),labelSize,fg,685,small,-.022,1.02)
           if(b)block(b,l,lines?cut+base*.68:(cut+stop)*.5,col,base*(lines?.33:.72),valueSize,fg,460,small,-.011)
        }
        column(o.date,o.time,L);column(o.location,o.city,L+(two?A*.52:0))
      }
    }
    function action(x,y,width,height,reverse){
      const label=reverse?frontLabel:backLabel
      const fs=min(height*.401,width*.143),q0=min(width*.21,fs*1.23)
      const q=(hover||focus)?q0*1.05:q0
      const tw=min(width-q0*1.36,letteringWidth(label,fs))
      const X=x+(tw+q0*1.36)*.5-q0*.5,l=x-(tw+q0*1.36)*.5
      txt(label,l,y,fs,dark,605,'left',tw,small,-.014)
      if(hover||focus)line(l,y+fs*.61,l+tw,y+fs*.61,dark,max(.72,fs*.06))
      ctx.save();ctx.translate(X,y)
      if(reverse)ctx.scale(-1,1)
      arc(0,0,q*.38,-PI*.99,PI*.71,dark,max(1.2,q*.085),'round')
      poly([[-q*.075,-q*.035],[-q*.38,q*.056],[-q*.48,-q*.25]],'',dark,max(1.2,q*.085),false)
      ctx.restore()
    }
    function letteringWidth(s,n){return width(s,n,605,small,-.014)+.25}
    function seatStub(X,Y,W,H,tall,reverse){
      rect(X,Y,W,H,stub)
      if(tall){
        const row=min(H*.69,W*.213)
        if(o.showEmblem)emblem(X+W*.157,Y+H*.5,row,dark)
        const col=o.showEmblem?W*.27:W*.53
        const L=X+W*(o.showEmblem?.287:.051)
        const text=copy(o.seatLabel).toUpperCase()
        const labelSize=min(W*.036,H*.187)
        if(text)txt(text,L,Y+H*.24,labelSize,dark,600,'left',col,small,.075)
        block(o.seat,L,Y+H*(text?.615:.50),col,H*(text?.5:.82),min(W*.133,H*.46),dark,790,face,-.048)
        const cx=X+W*.793
        if(o.edition)txt(o.edition,cx,Y+H*.32,min(W*.044,H*.198),dark,555,'center',W*.31,small,.018)
        action(cx,Y+H*(o.edition?.685:.5),W*.342,H*.525,reverse)
        return
      }
      const x=X+W*.5,unit=min(H,W*2.35)
      if(o.showEmblem)emblem(x,Y+H*.2,min(W*.59,H*.237),dark)
      const base=o.showEmblem?.419:.247
      const label=copy(o.seatLabel).toUpperCase()
      if(label)txt(label,x,Y+H*base,unit*.044,dark,620,'center',W*.82,small,.12)
      block(o.seat,x,Y+H*(base+(label?.123:.074)),W*.83,H*.163,unit*.169,dark,795,face,-.045,.92,'center')
      if(o.edition)txt(o.edition,x,Y+H*(base+.276),unit*.047,dark,540,'center',W*.82,small,.024)
      const cut=Y+H*.798
      line(X+W*.118,cut,X+W*.882,cut,rgba(dark,.36),max(.75,H*.0023))
      action(x,Y+H*.898,W*.795,H*.17,reverse)
    }
    function outline(W,H,S,tall,r,d){
      const k=new win.Path2D()
      k.moveTo(r,0)
      if(!tall)k.arc(S,0,d,PI,0,true)
      k.arcTo(W,0,W,H,r)
      if(tall)k.arc(W,S,d,-PI/2,-1.5*PI,true)
      k.arcTo(W,H,0,H,r)
      if(!tall)k.arc(S,H,d,0,-PI,true)
      k.arcTo(0,H,0,0,r)
      if(tall)k.arc(0,S,d,PI/2,-PI/2,true)
      k.arcTo(0,0,W,0,r);k.closePath()
      return k
    }
    return(w,h,t,dt,ratio)=>{
      const tall=w/h<1.53
      const tight=tall&&h<390, margin=o.inset*(tight?.72:1)
      const W=min(w*(1-margin*2),h*(tall?1.38:2.86)),H=min(h*(1-margin*2),W*(tall?1.57:.515))
      const x=(w-W)*.5,y=(h-H)*.5
      const S=round(tall?H*(tight?.775:.812):W*.791)
      const d=min(W,H)*.039,r=min(W,H)*o.cornerRadius
      const ticket=outline(W,H,S,tall,r,d)
      const sx=round(x),sy=round(y)
      const pos=[sx,sy,round(W),round(H)].join()
      if(button.dataset.box!==pos){
        button.dataset.box=pos
        Object.assign(button.style,{left:sx+'px',top:sy+'px',width:round(W)+'px',height:round(H)+'px',borderRadius:r+'px'})
      }
      // Keep the hit area still while the printed plane turns about its long edge.
      // Place the second face at the same physical angle as the outgoing sheet.
      const goal=+back
      if(reduced||!o.duration)turn=goal
      else turn+=clamp(goal-turn,-dt/o.duration,dt/o.duration)
      if(turn!==goal)animate()
      const angle=PI*smooth(0,1,turn)
      const z=sin(angle),reverse=turn>=.5
      const side=H>W
      const theta=angle-(reverse?PI:0)
      const moving=z>.0001
      const depth=min(W,H)
      if(moving){
        host.style.backgroundColor=o.surface
        const lens=max(W,H)*2.65
        // Offset toward the viewer when the card lifts. The inset bounds the
        // nearest corner, even in a very tightly cropped host.
        const lift=min(depth*.069,lens*margin*.45)
        const inset=max(0,depth*.5-lens*margin*1.38)
        const offset=lift*z-inset*z*z
        canvas.style.transform='perspective('+lens+'px) translateZ('+offset+'px) rotate'+(side?'Y':'X')+'('+(side?-theta:theta)+'rad)'
      }else{
        canvas.style.transform=''
        host.style.backgroundColor=''
        rect(0,0,w,h,o.surface)
      }
      ctx.save()
      ctx.translate((w-W)*.5,(h-H)*.5)
      ctx.save()
      ctx.shadowColor=rgba(dark,.21)
      ctx.shadowOffsetY=min(W,H)*.028*ratio
      ctx.shadowBlur=min(W,H)*(.046+.04*z)*ratio
      ctx.fillStyle=stub;ctx.fill(ticket);ctx.restore()
      ctx.clip(ticket)
      const media=!!photo?.naturalWidth
      if(tall){
        const split=media&&W>H*.927
        const a=media&&!split?round(min(S*.51,max(S*.305,S-W*(reverse&&programme.length>=5?.775:.627)))):0
        if(a)photograph(0,0,W,a)
        printFace(0,a,W,S-a,split,reverse)
        seatStub(0,S,W,H-S,true,reverse)
      }else{
        const a=media?round(W*.344):0
        if(a)photograph(0,0,a,H)
        printFace(a,0,S-a,H,false,reverse)
        seatStub(S,0,W-S,H,false,reverse)
      }
      const size=tall?W:H,gap=(size-2*d)/o.perforations
      ctx.setLineDash([gap*.49,gap*.51])
      const cut=rgba(dark,.69),lw=max(.92,size*.0032)
      if(tall)line(d,S,W-d,S,cut,lw,'butt')
      else line(S,d,S,H-d,cut,lw,'butt')
      ctx.setLineDash([])
      if(moving){
        const shade=ctx.createLinearGradient(0,0,side?W:0,side?0:H)
        const falloff=reverse?.075:.21
        shade.addColorStop(0,rgba(dark,z*falloff))
        shade.addColorStop(1,rgba(dark,z*(.285-falloff)))
        ctx.fillStyle=shade
        ctx.fillRect(0,0,W,H)
      }
      dither(ctx,w,h,o.grain,o.seed)
      ctx.restore()
    }
  }
}
