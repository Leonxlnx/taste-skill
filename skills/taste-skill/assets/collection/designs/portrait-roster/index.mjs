// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Rembrandt",
      "year": "1660",
      "role": "Self-Portrait",
      "src": "media/museum/m437397.webp",
      "alt": "Rembrandt · Self-Portrait",
      "framing": "auto",
      "sourceSize": "515x625",
      "focusX": 0.474,
      "focusY": 0.388,
      "zoom": 1.93,
      "paper": "#612d23",
      "ink": "#fcefd7"
    },
    {
      "name": "Vincent van Gogh",
      "year": "1887",
      "role": "Self-Portrait with a Straw Hat",
      "src": "media/museum/m436532.webp",
      "alt": "Vincent van Gogh · Self-Portrait with a Straw Hat",
      "framing": "auto",
      "sourceSize": "502x625",
      "focusX": 0.465,
      "focusY": 0.478,
      "zoom": 1.52,
      "paper": "#f4cd4f",
      "ink": "#25231e"
    },
    {
      "name": "Adélaïde Labille-Guiard",
      "year": "1785",
      "role": "Self-Portrait with Two Pupils",
      "src": "media/museum/m436840.webp",
      "alt": "Adélaïde Labille-Guiard · Self-Portrait with Two Pupils",
      "framing": "auto",
      "sourceSize": "462x624",
      "focusX": 0.475,
      "focusY": 0.415,
      "zoom": 4.52,
      "paper": "#294f46",
      "ink": "#f7f0dc"
    }
  ],
  "label": "Artists and self-portraits",
  "fullLabel": "View full image",
  "detailLabel": "Return to close crop",
  "first": 2,
  "wrap": true,
  "swipe": 0.13,
  "duration": 0.56,
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"Inter Tight\", Arial, sans-serif",
  "weight": 545,
  "tracking": -0.034,
  "typeScale": 0.93,
  "maxType": 198,
  "minType": 17,
  "paper": "#f2f0e9",
  "ink": "#25251f",
  "activePaper": "#1f2924",
  "activeInk": "#f2f0e9",
  "expansion": 0.34,
  "rules": 0.23,
  "captionWeight": 500,
  "twoLines": false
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
  const limits={"first":[1,45,1],"swipe":[0.07,0.4,0.01],"duration":[0,1.35,0.01],"weight":[350,850,5],"tracking":[-0.09,0.02,0.001],"typeScale":[0.51,1,0.01],"maxType":[54,320,1],"minType":[12,24,1],"expansion":[0.12,0.54,0.01],"rules":[0,1,0.01],"captionWeight":[100,950,1]}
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
  const host=element('div',root,'view-portrait-roster')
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
    // The canvas is a type ruler. Selectable names and portraits remain in the DOM.
    canvas.style.visibility='hidden'
    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const word=(x,d='')=>typeof x==='string'&&x.trim()||d
    const num=(x,d=.5)=>Number.isFinite(Number(x))?Number(x):d
    const font=word(o.font,defaults.font),bodyFont=word(o.captionFont,defaults.captionFont)
    const valid=(x,d)=>/^#[\da-f]{6}$/i.test(x)?x:d
    const paper=valid(o.paper,defaults.paper),ink=valid(o.ink,defaults.ink)
    const people=values('items',45,1).filter(d=>d&&typeof d==='object')
    const N=people.length
    const clean=x=>word(x).replace(/\s+/g,' ')
    const seg=win.Intl?.Segmenter?new win.Intl.Segmenter(undefined,{granularity:'grapheme'}):null
    const units=x=>seg?Array.from(seg.segment(x),v=>v.segment):Array.from(x)
    const scroller=element('div',host,'roster')
    scroller.setAttribute('role','group')
    scroller.setAttribute('aria-label',word(o.label,defaults.label))
    host.style.background=paper
    host.style.color=ink
    host.style.fontFamily=font
    host.style.setProperty('--copy',bodyFont)
    host.style.setProperty('--caption-weight',String(o.captionWeight))
    host.style.setProperty('--rule',rgba(ink,o.rules))
    let active=clamp(o.first-1,0,max(0,N-1)),progress=1
    let original=false,follow=false,drag=null,stale=true,lastW=0,lastH=0
    let from=people.map((_,i)=>Number(i===active)),amount=from.slice()
    function invalidate(){if(alive){stale=true;request()}}
    for(const f of [o.weight+' 64px '+font,o.captionWeight+' 14px '+bodyFont]){
     try{doc.fonts?.load(f).then(invalidate,()=>{})}catch{}
    }
    if(doc.fonts)on(doc.fonts,'loadingdone',invalidate)
    function rect(node,x,y,W,H){
     const s=node.style
     s.left=x+'px';s.top=y+'px';s.width=max(0,W)+'px';s.height=max(0,H)+'px'
    }
    function label(node,v){
     if(node.textContent!==v)node.textContent=v
    }
    function row(item,index){
     const name=clean(item.name)||clean(item.alt)||String(index+1)
     const role=clean(item.role),year=clean(item.year)
     const line=element('div',scroller,'member')
     const a=element('span',line,'part start'),b=element('span',line,'part end')
     const face=element('button',line,'portrait')
     const roleText=element('span',line,'role'),stamp=element('span',line,'stamp')
     const still=element('img',face,'still')
     const fallback=element('span',face,'initial')
     fallback.textContent=units(name)[0]||''
     fallback.setAttribute('aria-hidden','true')
     still.alt=clean(item.alt)
     still.decoding='async'
     still.draggable=false
     face.type='button'
     face.setAttribute('aria-label',[name,role,year].filter(Boolean).join(' · '))
     on(still,'load',invalidate);on(still,'error',invalidate)
     if(word(item.src))still.src=item.src
     dispose(()=>still.removeAttribute('src'))
     roleText.textContent=role;stamp.textContent=year
     on(line,'click',e=>{
       if(drag||win.getSelection?.()?.toString()&&line.contains(win.getSelection()?.anchorNode))return
       if(e.detail&&e.timeStamp-blockTap<550)return
       if(active===index&&e.target.closest('.portrait'))inspect()
       else choose(index,false)
     })
     return {reveal:0,line,a,b,face,still,roleText,stamp,fallback,item,name,role,year,index}
    }
    const rows=people.map(row)
    function announce(){
     for(const p of rows){
       const selected=p.index===active
       p.face.setAttribute('aria-pressed',String(selected))
       p.face.tabIndex=selected?0:-1
       p.line.classList.toggle('chosen',selected)
     }
    }
    function inspect(){
     const p=rows[active]
     if(!p?.detail||!p.still.naturalWidth)return
     original=!original;request()
    }
    function choose(next,focus){
     if(!N)return
     const i=o.wrap?mod(next,N):clamp(next,0,N-1)
     if(active===i)return
     original=false;active=i;from=amount.slice()
     progress=reduced||!o.duration?1:0
     announce()
     if(focus||scroller.contains(doc.activeElement))rows[active].face.focus({preventScroll:true})
     follow=true
     request()
     const p=rows[i]
     host.dispatchEvent(new win.CustomEvent('profilechange',{bubbles:true,detail:{index:i,name:p.name,role:p.role,year:p.year}}))
    }
    announce()
    on(root,'profile:select',event=>{
     const index=event.detail?.index
     if(Number.isInteger(index)&&index>=0&&index<N)choose(index,false)
    })
    on(scroller,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey||!N)return
     const key=e.key
     if(key==='Escape'&&original)inspect()
     else if(key==='ArrowDown'||key==='ArrowRight')choose(active+1,true)
     else if(key==='ArrowUp'||key==='ArrowLeft')choose(active-1,true)
     else if(key==='Home')choose(0,true)
     else if(key==='End')choose(N-1,true)
     else return
     e.preventDefault()
    })
    let blockTap=-Infinity
    on(scroller,'pointerdown',e=>{
     if(e.pointerType==='mouse')blockTap=-Infinity
     if(!e.isPrimary||e.button!==0||drag||e.pointerType==='mouse'&&!e.target.closest('.portrait'))return
     const hit=rows.find(p=>p.line.contains(e.target))
     if(!hit)return
     drag={id:e.pointerId,x:e.clientX,y:e.clientY,hit:hit.index,art:!!e.target.closest('.portrait'),moved:false}
    })
    on(scroller,'pointermove',e=>{
     if(!drag||drag.id!==e.pointerId)return
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y
     if(!drag.moved&&abs(dx)>8&&abs(dx)>abs(dy)){
        drag.moved=true
        scroller.setPointerCapture(e.pointerId)
     }
    })
    on(scroller,'pointerup',e=>{
     if(!drag||drag.id!==e.pointerId)return
     const g=drag;drag=null
     const dx=e.clientX-g.x,dy=e.clientY-g.y
     if(g.moved){
       blockTap=e.timeStamp
       if(abs(dx)>min(68,w*o.swipe))choose(active-Math.sign(dx),false)
     }else if(e.pointerType==='touch'&&hypot(dx,dy)<10){
       blockTap=e.timeStamp
       if(g.hit===active&&g.art)inspect()
       else choose(g.hit,false)
     }
    })
    function cancel(e){if(drag?.id===e.pointerId)drag=null}
    on(scroller,'pointercancel',cancel)
    on(scroller,'lostpointercapture',e=>{if(e.target===scroller)cancel(e)})
    on(win,'pointerup',cancel)
    on(win,'blur',()=>{drag=null})
    on(scroller,'wheel',()=>{follow=false},{passive:true})

    function measure(text){
     const m=ctx.measureText(text)
     const count=units(text).length
     const core=m.width+o.tracking*100*max(0,count-1)
     const height=max(86,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
     return {width:max(1,core)*.01,line:max(1.05,height*.0113,(num(m.fontBoundingBoxAscent,84)+num(m.fontBoundingBoxDescent,20))*.0101)}
    }
    function plan(W,H){
     const compact=W<670
     const base=min(N,compact?4:5)
     const free=H*clamp(o.expansion,0,.54)
     const minH=compact?63:85
     const baseHeight=max(minH,(H-free)/max(1,base))
     const bonus=max(0,H-min(N,base)*baseHeight)
     const edge=clamp(W*.033,12,56)
     const padY=compact?7:clamp(H*.022,9,20)
     const gap=clamp(W*.023,11,45)
     const small=clamp(W*.013,12,18)
     let tail=0
     ctx.font=o.captionWeight+' '+small+'px '+bodyFont
     for(const p of rows){
       tail=max(tail,ctx.measureText(p.year).width)
       p.noteWidth=ctx.measureText([p.year,p.role].filter(Boolean).join(' · ')).width+6
     }
     tail=compact||!tail?0:min(W*.15,ceil(tail*1.22+7))
     ctx.font=o.weight+' 100px '+font
     for(const p of rows){
       const {item,still}=p
       const words=p.name.split(' '),iw=still.naturalWidth,ih=still.naturalHeight
       const src=word(item.sourceSize).toLowerCase()
       const registered=!src||src===iw+'x'+ih
       p.detail=!!iw&&(item.framing==='detail'||item.framing!=='whole'&&registered&&num(item.zoom,1)>1)
       p.ratio=iw&&ih?iw/ih:1
       p.face.classList.toggle('empty',!iw)
       p.fallback.hidden=!!iw;still.hidden=!iw
       p.part=measure(p.name)
       p.head=words[0];p.suffix=words.slice(1).join(' ')
       p.front=measure(p.head);p.back=measure(p.suffix)
       const bound=.89*W-edge*2-tail-gap*2
       p.inline=!compact&&words.length>1&&bound/(p.front.width+p.back.width)>29
       p.parts=p.inline?p.front.width+p.back.width:p.part.width
       p.width={edge,padY,gap,small,tail,compact}
       p.base=baseHeight;p.bonus=bonus
       p.wrap=null
       p.face.disabled=N===1&&!p.detail
       p.roleText.title=p.role
       p.stamp.title=p.year
       label(p.a,p.inline?p.head:p.name)
       label(p.b,p.inline?' '+p.suffix:'')
       p.a.style.fontWeight=p.b.style.fontWeight=o.weight
       p.a.style.letterSpacing=p.b.style.letterSpacing=o.tracking+'em'
     }
     if(rows.some(p=>!p.still.complete))scroller.setAttribute('aria-busy','true')
     else scroller.removeAttribute('aria-busy')
    }
    // Increase the row instead of clipping the name at the smallest readable type size.
    function textFit(p,width,height){
     const key=round(width)+' '+round(height)
     if(p.wrap?.key===key)return p.wrap
     const start=min(o.maxType,height/p.part.line,max(13,width/p.part.width*1.9))
     const text=p.a
     text.style.whiteSpace="normal"
     if(o.twoLines)text.style.textWrap="balance"
     text.style.width=width+'px'
     text.style.lineHeight=p.part.line
     text.style.height='auto'
     let lo=min(start,o.minType),hi=max(start,lo)
     for(let n=0;n<6;n++){
       const mid=(lo+hi)/2
       text.style.fontSize=mid+'px'
       const fit=o.twoLines?min(height,mid*p.part.line*2):height
       if(text.offsetHeight<=fit+1&&text.scrollWidth<=width+1)lo=mid
       else hi=mid
     }
     text.style.fontSize=lo+'px'
     return p.wrap={key,size:lo,H:text.offsetHeight}
    }
    function portrait(p,x,y,W,H){
     const {face,still,item}=p
     rect(face,x,y,W,H)
     face.style.fontSize=min(H,W)*.51+'px'
     if(!still.naturalWidth)return
     const complete=min(W/p.ratio,H)
     const factor=p.detail?lerp(max(W/p.ratio,H*clamp(num(item.zoom,1),1,10)),complete,p.reveal):complete
     const A=factor*p.ratio,B=factor
     const X=A<=W?(W-A)/2:clamp(W/2-clamp(num(item.focusX))*A,W-A,0)
     const Y=B<=H?(H-B)/2:clamp(H/2-clamp(num(item.focusY))*B,H-B,0)
     rect(still,X,Y,A,B)
    }
    function arrange(p,W){
     const f=clamp(amount[p.index])
     const {edge,padY,gap,small,tail,compact}=p.width
     const visible=!!p.role||compact&&!!p.year
     let H=p.base+p.bonus*f
     let ph=max(34,H-padY*2)
     const rawWidth=clamp(p.ratio,.55,2)
     const iw=p.detail?lerp(lerp(.96,1.19,f),rawWidth,p.reveal):rawWidth
     if(N===1&&compact){
        const sw=W-2*edge
        const copy=[p.year,p.role].filter(Boolean).join(' · ')
        const lines=copy?(p.noteWidth>sw?2:1):0
        const foot=small*1.52*lines
        const imgH=H*.55,imgW=min(sw,imgH*iw)
        const text=textFit(p,sw,max(22,H-imgH-foot-2*padY-10))
        H=max(H,imgH+text.H+foot+2*padY+10)
        p.line.style.height=H+'px'
        p.line.style.backgroundColor=valid(p.item.paper,o.activePaper)
        p.line.style.color=valid(p.item.ink,o.activeInk)
        portrait(p,(W-imgW)/2,padY,imgW,imgH)
        const textY=imgH+padY+8
        rect(p.a,edge,textY,sw,text.H)
        p.a.style.fontSize=text.size+'px';p.a.style.textAlign='center'
        p.b.hidden=true;p.stamp.hidden=true
        p.roleText.hidden=!copy;p.roleText.style.opacity=1
        label(p.roleText,copy)
        p.roleText.style.fontSize=small+'px'
        p.roleText.style.textAlign='center'
        p.roleText.style.whiteSpace='normal'
        rect(p.roleText,edge,textY+text.H+2,sw,foot)
        return H
     }
     if(N===1){p.a.style.textAlign='start';p.roleText.style.textAlign='start'}

     const pw=min(W*(compact?.37:.32),ph*iw)
     if(!p.detail)ph=min(ph,pw/p.ratio)
     const stamp=tail?tail+gap:0
     const avail=W-2*edge-pw-(p.inline?2:1)*gap-stamp
     const info=compact?[p.year,p.role].filter(Boolean).join(' · '):p.role
     const multiple=compact&&p.noteWidth>avail
     const byline=visible?(multiple?3.14:compact?1.77:2.02)*small*f:0
     const fitH=H-2*padY-byline
     const fitW=max(10,avail-4)
     let size=min(fitW/p.parts,fitH/p.part.line*min(o.typeScale,1),o.maxType)
     let textHeight=size*p.part.line
     const wrap=!p.inline&&size<min(fitH*.56,compact?43:48)&&p.part.width>3.1
     if(wrap){
        const block=textFit(p,fitW,fitH)
        textHeight=block.H;size=block.size
        H=max(H,padY*2+textHeight+byline)
     }
     const shade=valid(p.item.paper,o.activePaper)
     const hue=valid(p.item.ink,o.activeInk)
     p.line.style.height=H+'px'
     p.line.style.backgroundColor=p.index===active?shade:paper
     p.line.style.color=p.index===active?hue:ink
     const textY=(H-textHeight-byline)/2
     const nameStart=p.inline?edge:edge+pw+gap
     const left=p.inline?p.front.width*size:fitW
     let portraitX=p.inline?edge+left+gap:edge
     const textStyles=(node,x,y,A,B)=>{
       rect(node,x,y,A,B)
       node.style.fontSize=size+'px'
       node.style.lineHeight=p.part.line
     }
     textStyles(p.a,nameStart,textY,left+1,textHeight)
     p.a.style.whiteSpace=wrap?'normal':'nowrap'
     if(p.inline)textStyles(p.b,portraitX+pw+gap,textY,avail-left+2,textHeight)
     else p.b.hidden=true
     p.b.hidden=!p.inline
     portrait(p,portraitX,(H-ph)/2,pw,ph)
     const fade=smooth(.14,.83,f)
     if(visible){
       const placeRight=p.inline&&p.front.width<p.back.width
       const ax=placeRight?portraitX+pw+gap:nameStart
       const space=placeRight?avail-left:p.inline?left:avail
       label(p.roleText,info)
       p.roleText.style.fontSize=small+'px'
       p.roleText.style.whiteSpace=multiple?'normal':'nowrap'
       p.roleText.style.opacity=fade
       p.roleText.hidden=!fade
       rect(p.roleText,ax,textY+textHeight+byline*(multiple?.075:.16),space,small*(multiple?2.95:1.55))
     }else p.roleText.hidden=true
     p.stamp.hidden=!p.year||compact
     p.stamp.style.fontSize=small+'px'
     rect(p.stamp,W-tail-edge,H*.5-small*.72,tail+1,small*1.5)
     return H
    }

    return (W,H,t,dt)=>{
     if(!N)return
     const area=scroller.clientWidth||W
     if(stale||lastW!==area||lastH!==H){
       stale=false;lastW=area;lastH=H
       plan(area,H);follow=true
     }
     progress=reduced||!o.duration?1:clamp(progress+dt/o.duration)
     const v=progress*progress*(3-2*progress)
     amount=from.map((a,i)=>lerp(a,Number(i===active),v))
     let y=0,top=0,bottom=0
     for(const p of rows){
       const target=Number(original&&p.index===active&&p.detail)
       const action=target?o.detailLabel:o.fullLabel
       const title=p.index===active&&p.detail?p.name+' · '+action:p.name
       if(p.face.title!==title){
         p.face.title=title
         p.face.setAttribute('aria-label',[title,p.role,p.year].filter(Boolean).join(' · '))
       }
       if(reduced||!o.duration)p.reveal=target
       else if(target!==p.reveal){
         p.reveal=lerp(p.reveal,target,1-exp(-max(.001,dt)*9/o.duration))
         if(abs(p.reveal-target)<.002)p.reveal=target
         else animate()
       }
       const rowH=arrange(p,area)
       if(p.index===active){top=y;bottom=y+rowH}
       y+=rowH
     }
     if(follow){
       const first=scroller.scrollTop
       if(top<first||bottom>first+H)scroller.scrollTop=clamp(first,bottom-H,top)
     }
     if(progress<1)animate()
     else follow=false
    }
  }
}
