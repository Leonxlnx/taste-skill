// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/receiver/boombox.webp",
  "label": "Explore the controls of a portable cassette stereo",
  "notes": [
    {
      "name": "Tuning dial",
      "detail": "Use the scale to find a radio frequency.",
      "x": 0.633,
      "y": 0.438,
      "zoom": 1.75
    },
    {
      "name": "Tape deck",
      "detail": "The window shows how much tape is left.",
      "x": 0.546,
      "y": 0.623,
      "zoom": 2.08
    },
    {
      "name": "Transport keys",
      "detail": "Press a key to play or wind the tape.",
      "x": 0.494,
      "y": 0.765,
      "zoom": 1.92
    },
    {
      "name": "Speaker grille",
      "detail": "The metal cover protects the speaker cone.",
      "x": 0.142,
      "y": 0.488,
      "zoom": 1.66
    }
  ],
  "first": 1,
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#e4ebf3",
  "ink": "#10151b",
  "accent": "#ff491e",
  "dotColor": "#ffffff",
  "lensColor": "#ced7e1",
  "scale": 1,
  "shadow": 0.18,
  "markerSize": 1,
  "lineWidth": 1.35,
  "lensScale": 1,
  "lensCorner": 0.5,
  "labelSize": 1,
  "duration": 340,
  "flip": false,
  "showLine": true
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
  const limits={"scale":[0.5,1.08,0.01],"first":[0,11,1],"shadow":[0,0.55,0.01],"markerSize":[0.74,1.8,0.01],"lineWidth":[0.5,4,0.1],"lensScale":[0.6,1.3,0.01],"lensCorner":[0,0.5,0.01],"labelSize":[0.84,1.35,0.01],"duration":[0,900,1]}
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
  const host=element('div',root,'view-image-hotspots')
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
    const finite=(n,d=0)=>Number.isFinite(+n)?+n:d
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const notes=values('notes',12,1).map((v,i)=>({
      name:String(v?.name||'Detail '+(i+1)),
      detail:String(v?.detail||''),
      x:clamp(finite(v?.x,.5)),y:clamp(finite(v?.y,.5)),
      zoom:clamp(finite(v?.zoom,2),.75,8)
    }))
    let selected=clamp(o.first,0,notes.length-1)
    let prev={...notes[selected]},target=prev,moment=-1
    let imageReady=false
    host.setAttribute('role','group')
    host.setAttribute('aria-label',o.label)
    for(const [k,v] of Object.entries({font:o.font,mono:o.captionFont,paper:o.paper,ink:o.ink,accent:o.accent,white:o.dotColor}))host.style.setProperty('--model-'+k,String(v))
    const pic=element('img')
    pic.decoding='async'
    const error=element('div',host,'empty')
    error.hidden=true
    error.setAttribute('role','status')
    function failed() {
      if(!alive)return
      imageReady=false
      error.textContent='Choose a readable product image or photograph.'
      error.hidden=false
      request()
    }
    on(pic,'error',failed)
    on(pic,'load',async()=>{
      try{await pic.decode?.()}catch{if(!pic.naturalWidth)return failed()}
      if(!alive)return
      imageReady=true;error.hidden=true;request()
    })
    if(o.image)pic.src=o.image
    else failed()
    const buttons=notes.map((v,i)=>{
      const b=element('button',host,'watch')
      b.type='button'
      b.setAttribute('aria-label',v.name+(v.detail?'. '+v.detail:''))
      on(b,'click',()=>select(i))
      on(b,'pointerenter',ev=>{if(ev.pointerType==='mouse'&&!(ev.buttons&1)&&!host.contains(doc.activeElement))select(i)})
      on(b,'focus',()=>select(i))
      return b
    })
    const box=element('div',host,'explanation')
    const text=element('div',box,'label')
    text.setAttribute('aria-live','polite')
    text.setAttribute('aria-atomic','true')
    const name=element('strong',text,'heading'),copy=element('span',text,'copy')
    const nav=element('div',box,'steps')
    nav.hidden=notes.length===1
    function step(key,delta,icon){
      const b=element('button',nav)
      b.setAttribute('aria-label',key)
      b.textContent=icon
      b.type='button'
      on(b,'click',()=>select(selected+delta))
    }
    step('Previous detail',-1,'←')
    const count=element('span',nav,'count')
    count.setAttribute('aria-hidden','true')
    step('Next detail',1,'→')
    const format=i=>('0'+i).slice(-2)
    function sync(){
     const item=notes[selected]
     buttons.forEach((b,i)=>{
       b.tabIndex=i===selected?0:-1
       b.setAttribute('aria-pressed',String(i===selected))
     })
     name.textContent=item.name
     copy.textContent=item.detail
     count.textContent=format(1+selected)+' / '+format(notes.length)
    }
    sync()
    function locationAt(now){
      const q=(reduced||!o.duration||moment<0)?1:clamp((now-moment)/o.duration)
      const u=1-pow(1-q,3)
      return {x:lerp(prev.x,target.x,u),y:lerp(prev.y,target.y,u),zoom:lerp(prev.zoom,target.zoom,u),u}
    }
    function select(index){
      const i=mod(index,notes.length)
      if(i===selected)return
      const now=win.performance.now()
      prev=locationAt(now);moment=now;selected=i;target=notes[i]
      sync();request()
      host.dispatchEvent(new win.CustomEvent('detailchange',{bubbles:true,detail:{index:i,...target}}))
    }
    on(host,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey)return
     let n=selected
     if(e.key==='Home')n=0
     else if(e.key==='End')n=notes.length-1
     else if(e.key==='ArrowRight'||e.key==='ArrowDown')n++
     else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n--
     else return
     e.preventDefault()
     select(n)
     if(buttons.includes(doc.activeElement))buttons[selected].focus({preventScroll:true})
    })
    try{doc.fonts.ready.then(request)}catch{}
    const place=(el,x,y)=>{el.style.left=x+'px';el.style.top=y+'px'}
    let stamp=''
    return (W,H)=>{
     const ww=max(1,pic.naturalWidth),hh=max(1,pic.naturalHeight)
     const stacked=W<540&&H>=W*.63||H>W*1.03
     const short=stacked?H<242:H<254||W<525
     const pad=clamp(min(W,H)*.05,9,36)
     const plate=stacked?clamp(.36*H,min(135,.46*H),min(210,H*.56)):H
     const rail=stacked?W:max(165,min(W*.317,540))
     const contentW=stacked?W:max(W*.36,W-rail)
     const contentH=stacked?H-plate:H
     const factor=min(max(1,contentW-pad*1.3)/ww,max(1,contentH-pad*1.16)/hh)*o.scale
     const iw=ww*factor,ih=hh*factor
     const left=(stacked?0:o.flip?rail:0)+(contentW-iw)*.5
     const top=(contentH-ih)*.5
     const active=notes[selected]
     const now=locationAt(win.performance.now())
     const basic=stacked?min(W*.286,plate*.84):min(rail*.66,H*.413)
     const lens=clamp(basic*o.lensScale,1,max(1,stacked?min(plate*.9,W*.355):min(H*.485,rail*.86)))
     const cx=stacked?o.flip?W-pad-lens/2:pad+lens/2:o.flip?rail*.47:W-rail*.53
     const cy=stacked?contentH+plate*.5:H*.438-min(H*.1,60)
     const textW=stacked?max(80,W-2.7*pad-lens):max(95,rail-1.1*pad)
     const textX=stacked?o.flip?pad:pad*1.74+lens:cx-textW/2
     const textY=stacked?contentH:cy+lens*.5+min(25,H*.039)
     const textH=stacked?plate:max(1,H-textY-pad*.7)
     const stampNext=[W,H,ww,hh,selected,reduced].join('/')
     if(stamp!==stampNext){
       stamp=stampNext
       host.style.setProperty('--model-dot',clamp(min(W,H)*.021,8.5,15)*o.markerSize+'px')
       const size=clamp(min(W/53,H/34),13,20)*o.labelSize
       host.style.setProperty('--model-size',size+'px')
       Object.assign(box.style,{left:textX+'px',width:textW+'px',top:textY+'px',height:textH+'px',alignItems:stacked?'flex-start':'center',textAlign:stacked?'left':'center'})
       nav.style.position='static';nav.style.marginTop=short?'2px':min(18,textH*.055)+'px'
       nav.style.gap=short?'5px':'11px'
       box.style.justifyContent=stacked?'center':'flex-start'
       box.classList.toggle('compact',stacked||W<830)
       host.classList.toggle('tight',W<=450||H<350)
       box.classList.toggle('brief',short)
       box.style.fontSize=size+'px'
       text.style.maxHeight=max(16,textH-(nav.hidden?0:44+parseFloat(nav.style.marginTop)))+'px'
       text.style.overflow='auto'
       text.style.maxWidth='100%'
       if(!short&&text.scrollHeight>text.clientHeight+1)box.style.fontSize=max(12,size*.86)+'px'
       if(text.scrollHeight>text.clientHeight+1)text.tabIndex=0
       else text.removeAttribute('tabindex')
       for(let i=0;i<notes.length;i++)place(buttons[i],left+iw*notes[i].x,top+ih*notes[i].y)
     }
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,W,H)
     box.style.visibility=imageReady?'visible':'hidden'
     for(const b of buttons)b.style.visibility=imageReady?'visible':'hidden'
     if(!imageReady)return
     if(o.shadow>0){
       ctx.save()
       const s=min(iw,ih)*.054
       ctx.translate(left+iw*.5,top+ih+s*.27)
       ctx.scale(max(1,iw*.445),max(1,s*1.35))
       const g=ctx.createRadialGradient(0,0,0,0,0,1)
       g.addColorStop(0,rgba(o.ink,o.shadow))
       g.addColorStop(1,rgba(o.ink,0))
       ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2)
       ctx.restore()
     }
     ctx.imageSmoothingQuality='high'
     ctx.drawImage(pic,left,top,iw,ih)
     if(o.showLine){
       const x0=left+active.x*iw,y0=top+active.y*ih
       ctx.beginPath();ctx.moveTo(x0,y0)
       if(stacked)ctx.lineTo(cx,contentH+3)
       else ctx.lineTo(cx+(o.flip?1:-1)*lens*.64,cy)
       ctx.lineTo(cx,cy)
       ctx.strokeStyle=o.accent;ctx.lineWidth=o.lineWidth;ctx.lineJoin='round';ctx.stroke()
     }
     ctx.save()
     ctx.beginPath()
     ctx.roundRect(cx-lens/2,cy-lens/2,lens,lens,lens*o.lensCorner)
     ctx.fillStyle=o.lensColor;ctx.fill();ctx.clip()
     const mag=lens*now.zoom/min(ww,hh)*2.1
     ctx.drawImage(pic,cx-ww*now.x*mag,cy-hh*now.y*mag,ww*mag,hh*mag)
     ctx.restore()
     if(now.u<1)animate()
    }
  }
}
