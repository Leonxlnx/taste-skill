// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "messages": [
    {
      "author": "Mina",
      "time": "09:07",
      "side": "left",
      "body": "I found a roll in Dad’s camera. Is it too old to develop?",
      "src": "media/analog/analog-21.webp",
      "alt": "A silver camera resting on blue jeans.",
      "focusX": 0.5,
      "focusY": 0.49
    },
    {
      "author": "Leo at the lab",
      "time": "09:12",
      "side": "right",
      "body": "Let’s try. Is there a picture you’re hoping to find?",
      "src": "",
      "alt": "",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "author": "Mina",
      "time": "09:15",
      "side": "left",
      "body": "His fishing boat. We don’t have a single photo of it.",
      "src": "",
      "alt": "",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "author": "Leo at the lab",
      "time": "16:41",
      "side": "right",
      "body": "I just scanned the last frame. Is this the one?",
      "src": "media/community/boat.webp",
      "alt": "A small fishing boat with a net spread over calm water.",
      "focusX": 0.42,
      "focusY": 0.52
    },
    {
      "author": "Mina",
      "time": "16:44",
      "side": "left",
      "body": "That’s him on deck. Could we get two prints? One for my sister, too.",
      "src": "",
      "alt": "",
      "focusX": 0.5,
      "focusY": 0.5
    }
  ],
  "label": "Illustrative conversation between a customer and a film lab",
  "previousLabel": "Previous",
  "nextLabel": "Next reply",
  "replayLabel": "Replay",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "typeSize": 31,
  "weight": 570,
  "paper": "#e4e6e2",
  "ink": "#152125",
  "leftPaper": "#fffdf4",
  "leftInk": "#152125",
  "rightPaper": "#ffcb4b",
  "rightInk": "#152125",
  "photoBorder": "#fffdf4",
  "tilt": -3,
  "depth": 0.8,
  "shadow": 0.23,
  "grain": 0.16,
  "seed": 2241,
  "duration": 0.56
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
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"typeSize":[16,48,1],"weight":[350,850,10],"tilt":[-7,7,0.1],"depth":[0,1,0.01],"shadow":[0,0.52,0.01],"duration":[0,1,0.01]}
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
  const host=element('div',root,'view-photo-conversation')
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
    const {width,txt,rect,line,poly}=lettering(ctx,o)
    const face=o.font,small=o.captionFont||face
    const copy=v=>String(v??'').trim()
    const values=(key,n,m)=>Array.isArray(o[key])&&o[key].length>=m?o[key].slice(0,n):defaults[key]
    const focus=n=>Number.isFinite(n)?clamp(n):.5
    const glyphs=typeof win.Intl?.Segmenter==='function'?new win.Intl.Segmenter(undefined,{granularity:'grapheme'}):null
    const units=t=>glyphs?Array.from(glyphs.segment(t),v=>v.segment):Array.from(t)
    let photo=null
    const records=values('messages',12,2).map((v,id)=>{
      if(copy(v?.src))photo={id,image:load(v),alt:copy(v.alt),x:focus(v.focusX),y:focus(v.focusY)}
      return {id,author:copy(v?.author),time:copy(v?.time),right:v?.side==='right',body:copy(v?.body),photo}
    }).filter(v=>v.author||v.body||v.photo)
    const named=k=>copy(o[k])||defaults[k]
    host.setAttribute('role','group')
    host.setAttribute('aria-label',named('label'))
    const transcript=element('div',host,'transcript')
    transcript.setAttribute('aria-live','polite')
    transcript.setAttribute('aria-atomic','true')
    let active=0,from=0,progress=1,start=null,hover=0,layout=null,refresh=true
    const prev=element('button',host),next=element('button',host)
    for(const [i,btn] of [prev,next].entries()){
      btn.type='button';btn.style.color=o.ink
      on(btn,'click',()=>go(i?(active>=layout.last?0:active+1):active-1))
      on(btn,'pointerenter',e=>{hover=e.pointerType==='touch'?0:i?1:-1;request()})
      on(btn,'pointerleave',()=>{hover=0;request()})
    }
    function describe(){
      const {last,parts}=layout
      const pair=parts.slice(active,active+2)
      const detail=pair.at(-1)?.photo
      transcript.textContent=[...pair.filter((v,i)=>!v.blank&&(!i||pair[i-1].id!==v.id)).map(v=>[v.author,v.time,v.body].filter(Boolean).join(' — ')),detail?.image?.naturalWidth?detail.alt:''].filter(Boolean).join('\n')
      prev.hidden=next.hidden=!last
      if(!last)return
      prev.setAttribute('aria-label',named('previousLabel'))
      next.setAttribute('aria-label',active>=last?named('replayLabel'):named('nextLabel'))
      if(!active&&doc.activeElement===prev)next.focus({preventScroll:true})
      prev.disabled=!active
    }
    function go(k){
      if(!layout)return
      const target=clamp(k,0,layout.last)
      if(active===target)return
      from=active;active=target;progress=reduced||!o.duration?1:0
      describe();request()
    }
    on(host,'keydown',e=>{
      if(!layout||e.ctrlKey||e.altKey||e.metaKey)return
      const keys={ArrowLeft:active-1,ArrowRight:active+1,Home:0,End:layout.last}
      if(!Object.hasOwn(keys,e.key))return
      e.preventDefault();go(keys[e.key])
    })
    on(canvas,'pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||!layout?.last)return
      start={id:e.pointerId,x:e.clientX,y:e.clientY}
      canvas.setPointerCapture(e.pointerId)
    })
    on(canvas,'touchmove',e=>{
      if(!start||e.touches.length!==1||!e.cancelable)return
      const dx=abs(e.touches[0].clientX-start.x),dy=abs(e.touches[0].clientY-start.y)
      if(dx>9&&dx>dy*1.25)e.preventDefault()
    },{passive:false})
    on(canvas,'pointerup',e=>{
      if(start?.id!==e.pointerId)return
      const dx=e.clientX-start.x,dy=e.clientY-start.y
      start=null
      if(abs(dx)>max(25,min(w*.092,75))&&abs(dx)>abs(dy)*1.25)go(active+(dx<0?1:-1))
    })
    on(canvas,'lostpointercapture',()=>{start=null})
    if(doc.fonts)on(doc.fonts,'loadingdone',()=>{refresh=true;request()})
    for(const image of images.values())on(image,'load',()=>{if(layout)describe()})
    dispose(()=>{
      if(start&&canvas.hasPointerCapture(start.id))canvas.releasePointerCapture(start.id)
      for(const image of images.values())image.removeAttribute('src')
      images.clear();delete canvas.__paper;layout=null;start=null
    })
    // Keep each turn comfortably readable. Extra lines carry over to another step.
    function typeset(text,fs,maxW,font=face,weight=o.weight,spacing=-.012){
     const widths=new Map()
     const measure=s=>{
        if(!widths.has(s))widths.set(s,width(s,fs,weight,font,spacing))
        return widths.get(s)
     }
     function paragraph(t){
        const words=[]
        for(const word of t.split(/\s+/)){
           if(measure(word)<=maxW){words.push(word);continue}
           let s=''
           for(const g of units(word)){
             if(s&&measure(s+g)>maxW){words.push(s);s=''}
             s+=g
           }
           if(s)words.push(s)
        }
        function wrap(limit){
          const rows=[]
          let line=''
          for(const token of words){
            const full=line?line+' '+token:token
            if(line&&measure(full)>limit){rows.push(line);line=token}
            else line=full
          }
          return line?rows.concat(line):rows
        }
        let rows=wrap(maxW)
        // Seek shorter balanced lines without increasing the number of rows.
        let lo=max(0,...words.map(measure)),hi=maxW
        for(let i=0;i<6&&rows.length>1&&hi-lo>1;i++){
          const n=(lo+hi)*.5,result=wrap(n)
          if(result.length===rows.length){rows=result;hi=n}
          else lo=n
        }
        return rows
     }
     const lines=text.split(/\r?\n/).flatMap(paragraph)
     return lines.length?lines:['']
    }
    function compose(w,h){
     const estimate=clamp(min(h*.098,w*.14),43,77)
     const prior=layout?.parts[active]
     const W=min(w*.91,(h-estimate)*2.58),H=min(h-estimate,W*1.61)
     const fs=clamp(min(W*.067,H*.068,o.typeSize),13.5,o.typeSize)
     const meta=max(11.25,fs*.51),head=meta*1.95,step=fs*1.308
     const inset=fs*.38
     const maxWidth=min(W*lerp(.87,.555,smooth(.81,1.76,W/H)),fs*15.1)
     const parts=[]
     for(const record of records){
        const lines=typeset(record.body,fs,maxWidth-inset*2)
        const timeWidth=width(record.time,meta,400,small,.003)
        const gap=record.time&&record.author?meta*1.27:0
        const cap=max(maxWidth,W*.852)
        const tw=min(timeWidth,cap*.399)
        const nameWidth=cap-2*inset-gap-tw
        const authors=typeset(record.author,meta,max(1,nameWidth),small,400,.003)
        const authorWidth=min(nameWidth,max(0,...authors.map(v=>width(v,meta,400,small,.003))))
        const headWidth=min(cap,authorWidth+tw+2*inset+gap)
        const header=record.author||record.time?head+(min(3,authors.length)-1)*meta*1.16:0
        const room=max(1,floor((H*.395-header)/step))
        const n=ceil(lines.length/room)
        for(let i=0;i<n;i++){
          const rows=lines.slice(round(i*lines.length/n),round((i+1)*lines.length/n))
          const lengths=rows.map(s=>width(s,fs,o.weight,face,-.012)+2*inset)
          parts.push({...record,part:i,lines:rows,lengths,headWidth,header,tw,authors,authorWidth,
            W:max(...lengths,headWidth),H:rows.length*step+header})
        }
     }
     // Two different opening images each deserve their own reveal.
     if(parts[0]?.photo&&parts[1]?.photo&&parts[0].photo.image!==parts[1].photo.image){
        parts.unshift({...parts[0],blank:true,id:-1})
     }
     const last=max(0,parts.length-2)
     const anchor=prior?parts.findIndex(v=>v.id===prior.id&&v.part===prior.part):-1
     const foot=last?estimate:0
     active=clamp(anchor<0?active:anchor,0,last);from=active;progress=1
     layout={w,h,W,H,x:(w-W)*.5,y:(h-foot-H)*.5,foot,last,parts,fs,meta,step,inset}
     refresh=false
     describe()
    }
    function scene(index){
      const {parts,W,H,fs}=layout
      const pair=parts.slice(index,index+2),image=pair.at(-1)?.photo
      const valid=!!image?.image?.naturalWidth
      const pw=min(W*lerp(.922,.726,smooth(.74,1.58,W/H)),H*1.35)
      const ph=min(H*.705,pw*.873)
      const center=H*.507
      const y=center-ph*.5
      const photo={image:valid?image:null,x:(W-pw)*.5,y,W:pw,H:ph}
      const margin=min(fs*1.3,H*.047)
      const notes=pair.map((note,i)=>{
        const d=min(H*.116,note.H*.479)
        const top=valid?y+d-note.H:center-note.H-fs*.31
        const base=valid?y+ph-d:center+fs*.31
        const py=i?clamp(base,center+H*.049,H-margin-note.H):clamp(top,margin,center-H*.049-note.H)
        return {note,x:note.right?W-note.W:0,y:py,angle:(note.right?1:-1)*o.depth*rad*(i?1.56:1.04)}
      })
      return {photo,notes}
    }
    function shadow(k,ratio){
      ctx.shadowColor=rgba(o.ink,o.shadow)
      ctx.shadowBlur=k*.67*ratio
      ctx.shadowOffsetY=k*.37*ratio
    }
    function frame(box,amount,dir,ratio){
     const {image,x,y,W,H}=box
     if(!image||amount<=0)return
     const lift=1-amount,bleed=max(3,min(W,H)*.024)
     ctx.save()
     ctx.globalAlpha=amount
     ctx.translate(x+W*.5+lift*dir*W*.21,y+H*.5+lift*H*.035)
     ctx.rotate((o.tilt+lift*dir*5*o.depth)*rad)
     ctx.scale(1-lift*.088,1-lift*.088)
     ctx.translate(-W*.5,-H*.5)
     ctx.save()
     shadow(bleed*1.84,ratio);rect(0,0,W,H,o.photoBorder);ctx.restore()
     show(image.image,bleed,bleed,W-2*bleed,H-2*bleed,'cover',image.x,image.y)
     ctx.restore()
    }
    function slip(slot,alpha,ratio,lift=0){
      if(!slot||slot.note.blank||alpha<=0)return
      const {note:s,x,y,angle}=slot,{fs,meta,inset,step}=layout
      const paper=s.right?o.rightPaper:o.leftPaper,ink=s.right?o.rightInk:o.leftInk
      const edge=a=>s.right?s.W-a:0
      ctx.save()
      ctx.globalAlpha=alpha
      ctx.translate(x+s.W*.5,y+s.H*.5)
      ctx.rotate(angle)
      ctx.scale(1+lift*.044*o.depth,1+lift*.044*o.depth)
      ctx.translate(-s.W*.5,-s.H*.5)
      const cut=new win.Path2D()
      if(s.header)cut.rect(edge(s.headWidth),0,s.headWidth,s.header+1)
      s.lengths.forEach((v,i)=>cut.rect(edge(v),s.header+i*step,v,step+.66))
      ctx.save()
      shadow(fs*(.55+lift*.5)*o.depth,ratio)
      ctx.fillStyle=paper;ctx.fill(cut)
      ctx.restore()
      if(s.header){
        const l=edge(s.headWidth)
        const leading=min(meta*1.16,(s.header-meta*.54)/s.authors.length)
        const tint=s.right?o.rightInk:o.leftInk
        rect(l,0,s.headWidth,s.header,tint)
        s.authors.forEach((v,i)=>txt(v,l+inset,s.header*.519+leading*(i-(s.authors.length-1)*.5),min(meta,leading*.91),paper,400,'left',s.authorWidth+.1,small,.003))
        txt(s.time,l+s.headWidth-inset,s.header*.519,meta,paper,400,'right',s.tw+.1,small,.003)
      }
      s.lines.forEach((v,i)=>txt(v,edge(s.lengths[i])+inset,s.header+step*(i+.524),fs,ink,o.weight,'left',s.lengths[i]-inset*2+.05,face,-.012))
      ctx.restore()
    }
    function controls(){
      const {foot,last,W,w,h,x}=layout
      if(!last)return
      const fs=clamp(min(foot*.36,W*.045),12.8,20)
      const y=h-foot*.537
      const label=active===last?named('replayLabel'):named('nextLabel')
      const count=String(active+1).padStart(2,'0')+' / '+String(last+1).padStart(2,'0')
      txt(count,w*.5,y,fs*.89,o.ink,400,'center',W*.255,small,.005)
      for(const [i,button] of [prev,next].entries()){
        const enabled=!!i||!!active
        const sign=i?1:-1
        const text=i?label:named('previousLabel')
        const room=W*.342,limit=room-fs*1.625
        const widthText=min(limit,width(text,fs,575,face,-.008)+.2)
        const l=(i?w-x:x),cx=l-sign*fs*.091
        const target=round(room),left=round(i?w-x-target:x),top=round(h-foot)
        const box=[left,top,target,round(foot)].join()
        if(button.dataset.box!==box){
           button.dataset.box=box
           Object.assign(button.style,{left:left+'px',top:top+'px',width:target+'px',height:round(foot)+'px'})
        }
        const color=enabled?o.ink:rgba(o.ink,.46)
        const tx=l-sign*fs*1.55
        txt(text,tx,y,fs,color,575,i?'right':'left',widthText,face,-.008)
        if(enabled&&hover===sign)line(tx,y+fs*.62,tx-sign*widthText,y+fs*.62,color,max(1,fs*.064))
        line(cx-sign*fs*.97,y,cx,y,color,fs*.099)
        poly([[cx-sign*fs*.38,y-fs*.36],[cx,y],[cx-sign*fs*.38,y+fs*.36]],'',color,fs*.099,false)
      }
    }
    return (w,h,t,dt,ratio)=>{
      if(refresh||layout?.w!==w||layout?.h!==h)compose(w,h)
      const {x,y,fs}=layout
      rect(0,0,w,h,o.paper)
      if(reduced||!o.duration)progress=1
      else progress=min(1,progress+dt/o.duration)
      const state=scene(active)
      ctx.save();ctx.translate(x,y)
      if(progress<1){
        const before=scene(from),dir=active>from?1:-1
        const u=smooth(0,.96,progress)
        const overlap=abs(active-from)===1
        if(state.photo.image?.id===before.photo.image?.id)frame(state.photo,1,dir,ratio)
        else{
          frame(before.photo,1-smooth(.09,.75,progress),-dir,ratio)
          frame(state.photo,smooth(.19,.935,progress),dir,ratio)
        }
        const fade=smooth(0,.465,progress),enter=smooth(.394,1,progress)
        for(const [i,part] of before.notes.entries()){
          if(overlap&&i===(dir>0?1:0))continue
          slip({...part,y:part.y-dir*fade*fs*1.77},1-fade,ratio)
        }
        for(const [i,part] of state.notes.entries()){
          if(overlap&&i===(dir>0?0:1)){
             const origin=before.notes[1-i]
             const bend=sin(u*PI)
             slip({...part,x:lerp(origin.x,part.x,u)+bend*fs*(part.note.right?-.65:.65),y:lerp(origin.y,part.y,u),
               angle:lerp(origin.angle,part.angle,u)+dir*bend*.046*o.depth},1,ratio,bend)
          }else slip({...part,y:part.y+dir*(1-enter)*fs*1.77},enter,ratio)
        }
        animate()
      }else{
        frame(state.photo,1,1,ratio)
        for(const part of state.notes)slip(part,1,ratio)
      }
      ctx.restore()
      dither(ctx,w,h,o.grain,o.seed)
      controls()
    }
  }
}
