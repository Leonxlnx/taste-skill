// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Small memories",
  "previousLabel": "Previous note",
  "nextLabel": "Next note",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "accentFont": "\"Caveat\", cursive",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f8f6f0",
  "ink": "#18211f",
  "accent": "#2356bd",
  "items": [
    {
      "subject": "the workshop",
      "author": "Ines Mora",
      "quote": "My mother kept a spool of thread in every colour except the one I needed.",
      "src": "media/scenes/colors.webp",
      "alt": "Spools of thread arranged by colour",
      "credit": "Luba Glazunova",
      "captionImage": "",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "subject": "first snow",
      "author": "Theo Park",
      "quote": "I knew it had snowed before I opened my eyes. The road had gone quiet.",
      "src": "media/valley/frost.webp",
      "alt": "Snow-covered pine forest",
      "credit": "Gérôme Bruneau",
      "captionImage": "",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "subject": "the harbour",
      "author": "Leo Tran",
      "quote": "We picked out my father’s boat by the sound of the engine, long before we could see it.",
      "src": "media/community/boat.webp",
      "alt": "A fishing boat with its net at sunset",
      "credit": "Hoai Nam Mai",
      "captionImage": "",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "subject": "last train",
      "author": "Mira Shah",
      "quote": "I waved at the last train every night. One night, the driver waved back.",
      "src": "media/scroll/express.webp",
      "alt": "A bright yellow train crossing the city at dusk",
      "credit": "Michael Shtern",
      "captionImage": "",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "subject": "Sunday chairs",
      "author": "Nell Owens",
      "quote": "We moved our chairs to follow the sun. By four we were sitting in the hall.",
      "src": "media/scenes/chairs.webp",
      "alt": "Paired yellow armchairs beside a window",
      "credit": "Michael Browning",
      "captionImage": "",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "subject": "the birds",
      "author": "Ari Bell",
      "quote": "At dusk, all the birds on the wire would turn at once. I used to try to catch the first one moving.",
      "src": "media/scroll/flock.webp",
      "alt": "A flock of birds lifts above a lake",
      "credit": "Oskar Jabłoński",
      "captionImage": "",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "subject": "low tide",
      "author": "Jon Kelly",
      "quote": "At low tide, the path came back. That was our shortcut to school.",
      "src": "media/scroll/sea.webp",
      "alt": "Rocks in the shallows at Salthill",
      "credit": "Daniel Zbroja",
      "captionImage": "",
      "focusX": 0.5,
      "focusY": 0.5
    }
  ],
  "first": 4,
  "wrap": true,
  "showPhotos": true,
  "quoteMarks": true,
  "showCredit": false,
  "perSide": 3,
  "letters": 0.077,
  "weight": 485,
  "leading": 1.074,
  "size": 1,
  "slant": 9,
  "gap": 0.038,
  "clearance": 0.045,
  "seed": 625,
  "duration": 0.54,
  "swipe": 0.13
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

export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"seed":[0,4294967295,1],"first":[1,36,1],"perSide":[1,6,1],"letters":[0.04,0.125,0.001],"weight":[350,850,5],"leading":[1,1.45,0.002],"size":[0.6,1.5,0.01],"slant":[0,28,1],"gap":[0.012,0.09,0.001],"clearance":[0.01,0.14,0.001],"duration":[0,1.4,0.01],"swipe":[0.06,0.4,0.01]}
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
  const host=element('div',root,'view-notes-in-the-margins')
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
    const str=v=>typeof v==='string'?v.trim():''
    const asFocus=n=>Number.isFinite(n)?clamp(n):.5
    const number=n=>String(n).padStart(2,'0')
    const items=values('items',36,1).map((v,i)=>({
     subject:str(v?.subject)||str(v?.author)||number(i+1),author:str(v?.author),quote:str(v?.quote),src:str(v?.src),
     credit:str(v?.credit),alt:str(v?.alt),captionImage:str(v?.captionImage),focusX:asFocus(v?.focusX),focusY:asFocus(v?.focusY)
    }))
    const N=items.length
    for(const [k,v] of Object.entries({sheet:o.paper,ink:o.ink,blue:o.accent,face:o.font,hand:o.accentFont,mono:o.captionFont,weight:o.weight,leading:o.leading}))host.style.setProperty('--'+k,v)
    host.setAttribute('role','region');host.setAttribute('aria-label',o.label||defaults.label)
    const figure=element('figure',host),hero=element('img',figure,'reading-image')
    hero.draggable=false
    const credit=element('small',figure,'photo-credit')
    const quote=element('blockquote',figure),byline=element('figcaption',figure)
    figure.setAttribute('aria-live','polite');figure.setAttribute('aria-atomic','true')
    let current=min(N-1,o.first-1),drag=null,suppress=false,stamp='',origin=null,rev=0,animations=[]
    let previousMove=0
    const broken=new Set()
    function button(name,label,action){
     const b=element('button',host,name)
     b.type='button';b.setAttribute('aria-label',label)
     on(b,'click',e=>{if(!suppress||!e.detail)action()})
     return b
    }
    function refresh(){rev++;request()}
    for(const [family,weight] of [[o.font,o.weight],[o.accentFont,500],[o.captionFont,400]]){
     try{doc.fonts?.load(weight+' 32px '+family).then(()=>{if(alive)refresh()},()=>{})}catch{}
    }
    const prev=button('arrow back',o.previousLabel||defaults.previousLabel,()=>choose(current-1))
    const next=button('arrow',o.nextLabel||defaults.nextLabel,()=>choose(current+1))
    const count=element('span',host,'count')
    count.setAttribute('aria-hidden','true')
    const records=items.map((v,i)=>{
     const b=button('margin-print',[v.subject,v.author].filter(Boolean).join(', '),()=>choose(i))
     const image=element('img',b),name=element('span',b),writing=element('img',b,'written')
     name.textContent=v.subject
     for(const img of [image,writing]){
      img.draggable=false;img.alt='';img.hidden=true
      on(img,'error',()=>{broken.add(img.getAttribute('src'));img.hidden=true;refresh()})
     }
     return {b,image,name,writing}
    })
    on(hero,'error',()=>{broken.add(hero.getAttribute('src'));hero.hidden=true;refresh()})
    function loadImage(image,src){
     image.hidden=!src||broken.has(src)
     if(!image.hidden&&image.getAttribute('src')!==src)image.setAttribute('src',src)
    }
    function focusImage(image,v){
     image.style.objectPosition=(100*v.focusX)+'% '+(100*v.focusY)+'%'
    }
    function cancel(){
     for(const a of animations)a.cancel()
     animations=[]
    }
    dispose(()=>{
     cancel()
     for(const image of host.querySelectorAll('img'))image.removeAttribute('src')
    })
    function update(){
     const v=items[current]
     hero.alt=v.alt;hero.title=v.credit
     focusImage(hero,v)
     credit.textContent=v.credit
     quote.textContent=o.quoteMarks&&v.quote?'“'+v.quote+'”':v.quote
     quote.scrollTop=0;quote.dir='auto'
     byline.textContent=v.author;byline.title=v.author
     byline.hidden=!v.author
     prev.hidden=next.hidden=count.hidden=N===1
     prev.disabled=!o.wrap&&current===0;next.disabled=!o.wrap&&current===N-1
     count.textContent=number(current+1)+' / '+number(N)
     figure.setAttribute('aria-label',[(current+1)+' / '+N,v.subject].join(', '))
     refresh()
    }
    function choose(input){
     const i=o.wrap?mod(input,N):clamp(input,0,N-1)
     if(i===current)return
     const b=records[i].b
     cancel()
     const image=records[i].image
     origin=!b.hidden&&!image.hidden?image.getBoundingClientRect():null
     previousMove=i-current
     current=i
     const old=doc.activeElement
     update()
     if(old===b||old?.disabled&&host.contains(old))(next.disabled?prev:next).focus({preventScroll:true})
     host.dispatchEvent(new win.CustomEvent('notechange',{bubbles:true,detail:{index:i,item:{...items[i]}}}))
    }
    update()
    function release(){
     if(!drag)return
     const d=drag;drag=null
     if(d.node.hasPointerCapture(d.id))d.node.releasePointerCapture(d.id)
    }
    dispose(release)
    on(host,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary||drag)return
     suppress=false
     if(e.target===quote&&e.pointerType==='mouse')return
     const [x,y]=point(e)
     const node=e.target.closest('button')||host
     drag={x,y,node,id:e.pointerId}
     node.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     if(e.pointerId!==drag?.id)return
     const [x,y]=point(e)
     if(hypot(x-drag.x,y-drag.y)>9)suppress=true
    })
    on(host,'pointerup',e=>{
     if(e.pointerId!==drag?.id)return
     const [x,y]=point(e),dx=x-drag.x,dy=y-drag.y
     release()
     if(suppress&&abs(dx)>max(25,abs(dy),w*o.swipe))choose(current+(dx<0?1:-1))
    })
    for(const type of ['pointercancel','lostpointercapture'])on(host,type,e=>{if(drag?.id===e.pointerId)release()})
    on(host,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey||e.target===quote&&['Home','End','ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key))return
     let i=current
     switch(e.key){
      case 'ArrowRight':case 'ArrowDown':i++;break
      case 'ArrowLeft':case 'ArrowUp':i--;break
      case 'PageUp':i=max(0,i-2*o.perSide);break
      case 'PageDown':i=min(N-1,i+2*o.perSide);break
      case 'Home':i=0;break
      case 'End':i=N-1;break
      default:return
     }
     e.preventDefault();release();choose(i)
    })
    const px=n=>n+'px'
    function place(el,x,y,W,H){
     Object.assign(el.style,{left:px(x-W*.5),top:px(y-H*.5),width:px(W),height:px(H)})
    }
    function animateIn(el,frames,delay=0){
     if(!el.animate||reduced||!o.duration)return
     const animation=el.animate(frames,{duration:o.duration*1000,easing:'cubic-bezier(.22,.74,.15,1)',delay,fill:'backwards'})
     animations.push(animation)
    }
    function arrange(w,h){
     const phone=w<595||w/h<1.23,s=min(w,h)
     const pad=clamp(o.gap*s,8,min(h*.07,35)),guard=clamp(o.clearance*s,7,48)
     const showOther=N>1&&h>=216
     const band=phone&&showOther?clamp(h<358?44:h*.226,42,128):0
     const top=pad+band,bottom=h-pad-band
     const nav=N>1?clamp(h*.085,42,55):0
     const centerW=N===1?w*.84:phone?w-2*pad:w*.536
     const H=max(1,bottom-top-nav),W=centerW
     const v=items[current]
     const gap=clamp(H*.042,7,25)
     const authorSize=clamp(s*.071,23,48)
     place(figure,w*.5,top+H*.5,W,H)
     Object.assign(byline.style,{fontSize:px(authorSize),marginTop:px(gap*.93)})
     const photoH=H>183&&o.showPhotos?min(H*.273,W*.31,212):0
     loadImage(hero,photoH&&v.src)
     Object.assign(hero.style,{height:px(photoH),width:px(photoH*1.52),marginBottom:px(o.showCredit&&v.credit?0:gap*1.28)})
     credit.hidden=hero.hidden||!o.showCredit||!v.credit
     credit.style.marginBottom=px(gap)
     quote.style.maxHeight='none';quote.style.overflow='visible'
     const used=(byline.hidden?0:byline.offsetHeight+gap*.93)+(hero.hidden?0:photoH+(credit.hidden?gap*1.28:credit.offsetHeight+gap+5))
     const free=max(30,H-used)
     const ceiling=max(18,min(s*o.letters,phone?33:72))
     let lo=16,hi=ceiling
     for(let j=0;j<7;j++){
      const n=(lo+hi)*.5
      quote.style.fontSize=px(n)
      if(quote.offsetHeight>free-1)hi=n
      else lo=n
     }
     quote.style.fontSize=px(lo)
     const scroll=quote.offsetHeight>free
     if(scroll){
      quote.style.maxHeight=px(free);quote.style.overflow='auto'
      quote.tabIndex=0
     }else quote.removeAttribute('tabindex')
     const centerBottom=top+H
     const yNav=centerBottom+nav*.5
     const offset=clamp(s*.15,60,95)
     const buttonW=clamp(s*.105,44,61)
     place(prev,w*.5-offset,yNav,buttonW,nav)
     place(next,w*.5+offset,yNav,buttonW,nav)
     const counterSize=clamp(s*.025,11.5,15)
     count.style.fontSize=px(counterSize)
     place(count,w*.5,yNav,offset*2-buttonW-4,counterSize*1.35)
     // Measure the occupied intervals of the live quote, including the actual
     // line breaks for the loaded typeface. Work in the unscaled host coordinates.
     const hostBox=host.getBoundingClientRect()
     const occupied=[]
     function record(b){
      if(!b.width||!b.height)return
      const x=w/max(1,hostBox.width),y=h/max(1,hostBox.height)
      occupied.push({l:(b.left-hostBox.left)*x,r:(b.right-hostBox.left)*x,t:(b.top-hostBox.top)*y,b:(b.bottom-hostBox.top)*y})
     }
     for(const element of [hero,credit,byline,prev,next,count])if(!element.hidden)record(element.getBoundingClientRect())
     if(scroll)record(quote.getBoundingClientRect())
     else {
      const block=doc.createRange();block.selectNodeContents(quote)
      for(const rect of block.getClientRects())record(rect)
     }
     const maxCount=min(o.perSide,phone?max(1,floor((w-pad*2)/121)):max(1,floor((h-pad*2)/121)))
     const countRecords=min(N-1,maxCount*2)
     const left=floor(countRecords*.5)
     const indexes=range(countRecords+1,j=>mod(current-left+j,N)).filter(i=>i!==current)
     const shown=new Set()
     function bank(side,indices){
      if(!indices.length||!showOther)return
      const stride=((phone?w:h)-2*pad)/indices.length
      for(const [j,i] of indices.entries()){
       const v=items[i],{b,image,name,writing}=records[i],r=random(o.seed+i*1782)
       const theta=(r()-.5)*2*o.slant
       const cy=phone?side<0?pad+band*.5:h-pad-band*.5:pad+stride*(j+.5)
       const spanY=phone?band:stride
       let space=phone?stride-8:w*.31
       if(!phone)for(const other of occupied){
        if(other.b<cy-spanY*.5||other.t>cy+spanY*.5)continue
        space=min(space,(side<0?other.l:w-other.r)-pad-guard)
       }
       const room=spanY-(phone?6:9)
       if(space<47||room<32)continue
       const canShow=o.showPhotos&&room>73&&!!v.src&&!broken.has(v.src)
       const hasWriting=!!v.captionImage&&!broken.has(v.captionImage)
       const target=clamp(min(space*.216,spanY*.237)*o.size,phone?18:21,phone?26:39)
       ctx.font='500 100px '+o.accentFont
       const unit=ctx.measureText(v.subject).width*.01
       const f=hasWriting?target:clamp((space-23)/max(.01,unit),17,target)
       const labelH=f*1.18
       const textW=unit*f+11
       const artW=hasWriting?labelH*3.18:textW
       let photo=canShow?min((room-labelH-7)*.875,space*.67)*(r()*.22+.78)*o.size:0
       let width,height,bw,bh,fit=false,angle=theta
       const ratio=1.18+r()*.4
       for(let tries=0;tries<15;tries++){
        width=max(44,min(max(artW,photo*ratio),space-3))
        height=photo?photo+labelH+5:max(35,labelH)
        const alpha=angle*rad
        bw=abs(width*cos(alpha))+abs(height*sin(alpha))
        bh=abs(height*cos(alpha))+abs(width*sin(alpha))
        if(bw<=space&&bh<=room){fit=true;break}
        if(bw>space&&angle!==0)angle*=.53
        if(bh>room&&photo>0)photo=photo<27?0:photo*.90
        if(tries>3)angle*=.68
       }
       if(!fit)continue
       const span=max(0,space-bw)
       const inside=(j%2===0?.75:.22)+(r()-.5)*.24
       const x0=pad+span*inside+bw*.5
       const cx=phone?pad+stride*(j+.5):side<0?x0:w-x0
       place(b,cx,cy,width,height)
       b.hidden=false;shown.add(i)
       Object.assign(b.style,{fontSize:px(f),transform:'rotate('+angle+'deg)'})
       focusImage(image,v)
       loadImage(image,photo&&v.src)
       Object.assign(image.style,{height:px(photo),width:px(min(width,photo*ratio)),marginBottom:'5px'})
       name.hidden=hasWriting;name.title=v.subject
       loadImage(writing,hasWriting&&v.captionImage)
       Object.assign(writing.style,{height:px(labelH),width:px(width)})
      }
     }
     bank(-1,indexes.slice(0,left))
     bank(1,indexes.slice(left))
     records.forEach(({b},i)=>{if(!shown.has(i))b.hidden=true})
    }
    return(w,h)=>{
     const key=[w,h,rev,reduced].join('/')
     if(key===stamp)return
     stamp=key;cancel()
     arrange(w,h)
     if(previousMove){
      if(origin&&!hero.hidden){
       const b=hero.getBoundingClientRect()
       const x=(origin.left+origin.width*.5-b.left-b.width*.5)*w/max(1,host.getBoundingClientRect().width)
       const y=(origin.top+origin.height*.5-b.top-b.height*.5)*h/max(1,host.getBoundingClientRect().height)
       const k=clamp(origin.width/max(1,b.width),.25,1)
       animateIn(hero,[{transform:'translate('+x+'px,'+y+'px) scale('+k+')',opacity:.45},{transform:'none',opacity:1}])
      }else if(!hero.hidden)animateIn(hero,[{opacity:.15,transform:'scale(.96)'},{opacity:1,transform:'none'}])
      for(const node of [quote,byline])animateIn(node,[{transform:'translateY(8px)',opacity:.12},{transform:'none',opacity:1}],45)
      origin=null;previousMove=0
     }
    }
  }
}
