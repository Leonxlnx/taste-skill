export const meta = {
  id:'silver-pile',title:'Silver pile',kind:'component',
  tags:['prints','still life','photography','portfolio'],
  use:'Sort a set of photographic proofs between two piles on a cutting table.',
  interaction:'Slide the top print to the left pile or pull a print back. Tap a photograph or use the arrow keys to select it.',
  ratio:1.55,
  defaults:{
    paper:'#ae372f',ink:'#211e23',accent:'#fafaf6',font:'DM Sans, sans-serif',duration:3400,
    alts: Array.from({length:10}, (_,i) => 'Print '+(i+1)+' of 10'),
    images:['@coast/4','@coast/0','@coast/9','@coast/1','@coast/3','@coast/7','@coast/2','@coast/5','@coast/6','@coast/8']
  }
}

export function mount(root,p,api) {
  api.css(`
    .table{position:absolute;inset:0;touch-action:pan-y;cursor:grab;outline:0;user-select:none;
      background:linear-gradient(137deg,color-mix(in srgb,var(--paper),white 9%),var(--paper) 50%,color-mix(in srgb,var(--paper),var(--ink) 18%))}
    .table:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .table:active{cursor:grabbing}
    .proof{position:absolute;left:50%;top:50%;background:var(--accent);border-radius:1px;
      box-shadow:inset 0 1px 0 #fff8,0 1px 0 color-mix(in srgb,var(--ink) 30%,var(--accent)),
      1px 2px 3px #110c0a40,3px 6px 12px #160e0d20}
    .proof img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .proof::before{content:'';position:absolute;inset:0;pointer-events:none;
      background:linear-gradient(var(--azimuth,145deg),#fff1,transparent 58%,#412f2009)}
    .proof::after{content:'';position:absolute;inset:0;pointer-events:none;
      box-shadow:var(--air);opacity:var(--lift)}
    .readout{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}
  `)
  const table=api.el('div',{class:'table',tabindex:0,role:'region','aria-roledescription':'carousel',
    'aria-label':'Loose prints. Left and Right change the selected photograph.'},root)
  const voice=api.el('span',{class:'readout','aria-live':'polite'},table)
  const images=p.images||[], n=images.length
  if(!n) return {seek(){},play(){}}
  const mod=(a,b)=>((a%b)+b)%b
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
  const mix=(a,b,t)=>a+(b-a)*t
  const ease=t=>t*t*(3-2*t)
  const stack=Array.from({length:9},()=>{
    const sheet=api.el('div',{class:'proof'},table)
    const print=api.el('img',{alt:'',decoding:'async',draggable:'false'},sheet)
    return {sheet,print,id:-1,index:0}
  })
  // Front print, then the small differences in registration between
  // neighbouring sheets on each pile. Coordinates are fractions of the table.
  const poses=[
    [-0.41,-0.10,  8,0.78],[-0.35,-0.07,-17,0.81],[-0.325,0.025, 5,0.84],
    [-0.289,-0.01,-13,0.87],[0.036,0.014,-4,1],
    [0.224,-0.035,12,0.91],[0.27,0.035, 2,0.87],[0.327,-0.033,16,0.82],[0.39,0.02,-7,0.79]
  ]
  const shapes=[1.17,0.90,1.28,1.03,0.83,1.25,1.08,0.85,1.19,0.93]
  let w=1,h=1,size=1,span=1,pos=0,drag=null,goal=null,deflection=0
  function draw(value,bend=0) {
    pos=value
    deflection=bend
    const nearest=Math.round(value)
    const tall=w<h
    const occupied=new Set()
    // When handed a short image list, do not repeat it on both piles.
    for (let k=0;k<stack.length;k++) {
      const i=nearest+(k%2?1:-1)*Math.ceil(k/2)
      const d=i-value, id=mod(i,n)
      const card=stack[mod(i,stack.length)]
      const {sheet,print}=card
      const s=sheet.style
      if (Math.abs(d)>=4 || occupied.has(id)) {s.display='none';continue}
      occupied.add(id)
      s.display='block'
      card.index=i
      if(card.id!==id){print.src=images[id];card.id=id}
      const a=Math.floor(d), t=d-a
      const current=poses[a+4], next=poses[a+5]
      const transfer=a===-1
      const transition=transfer?1-(1-t)**2: a===0?1-(1-t)**3:ease(t)
      const lift=transfer?Math.sin(t*Math.PI):0
      const at=j=>mix(current[j],next[j],transition)
      const aspect=shapes[id%shapes.length]
      const height=size/Math.max(1,aspect/1.09)
      const width=height*aspect
      const x=at(0)*span-lift*span*0.205
      const y=at(1)*h+lift*size*(bend-0.108)+(tall?at(0)*h*0.54:0)
      const yaw=at(2)+(id%3-1)*1.25+lift*(12+bend*24)
      const magnify=at(3)+0.084*lift
      s.width=width+'px'
      s.height=height+'px'
      s.padding=`${size*0.018}px ${size*0.018}px ${size*0.038}px`
      s.zIndex=String(1000-Math.round(Math.abs(d)*(d<0?65:100)))
      s.opacity=String(clamp(4-Math.abs(d),0,1))
      s.setProperty('--azimuth',135+lift*57+yaw+'deg')
      s.setProperty('--lift',String(0.27*clamp(1-Math.abs(d),0,1)+0.64*lift))
      s.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,0) rotateZ(${yaw}deg) rotateY(${-16*lift}deg) rotateX(${lift*8}deg) scale(${magnify})`
    }
  }
  api.resize((W,H)=>{
    w=Math.max(1,W)
    h=Math.max(1,H)
    span=Math.min(w,h*2)
    size=Math.min(h*0.79,w*(w<h?0.68:0.51))
    table.style.perspective=4*size+'px'
    table.style.setProperty('--air',`${size*0.037}px ${size*0.068}px ${size*0.081}px #100d0b77`)
    draw(pos,deflection)
  })
  function announce() {
    const id=mod(Math.round(pos),n)
    const alt = String(p.alts?.[id] ?? '').trim()
    voice.textContent = alt && (n === meta.defaults.images.length || alt !== meta.defaults.alts[id])
      ? alt : `Print ${id+1} of ${n}`
  }
  announce()
  function slide(target,v=0) {
    const from=pos,bend=deflection,delta=target-from
    const ms=clamp(410+Math.abs(delta)*142,410,1010)
    const slope=delta?clamp(v*ms/delta,0,3):0
    goal=target
    api.tween(ms,t=>{
      const a=ease(t)
      draw(from+delta*(a+slope*t*(t-1)**2),bend*(1-a))
      if(t===1){goal=null;announce()}
    })
  }
  api.on(table,'pointerdown',e=>{
    if(drag||!e.isPrimary||e.button!==0) return
    api.stop()
    goal=null
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,pos,stamp:e.timeStamp,v:0,moved:false,
      index:stack.find(c=>c.sheet===e.target)?.index}
    table.setPointerCapture(e.pointerId)
  })
  api.on(table,'pointermove',e=>{
    if(e.pointerId!==drag?.id) return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved && Math.hypot(dx,dy)<4) return
    drag.moved=true
    const next=drag.pos-dx/Math.max(28,span*0.40)
    const dt=Math.max(1,e.timeStamp-drag.stamp)
    drag.v+=((next-pos)/dt-drag.v)*(1-Math.exp(-dt/39))
    drag.stamp=e.timeStamp
    draw(next,clamp(dy/size,-0.31,0.39))
  })
  function release(e) {
    if(e.pointerId!==drag?.id) return
    const d=drag
    drag=null
    const up=e.type==='pointerup'
    if(up&&!d.moved) {
      const selected=Math.round(pos)
      return slide(d.index==null||d.index===selected?selected+1:d.index)
    }
    const v=up&&!api.reduced?clamp(d.v*Math.exp(-(e.timeStamp-d.stamp)/74),-0.012,0.012):0
    slide(Math.round(pos+v*176),v)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture']) api.on(table,name,release)
  api.on(table,'keydown',e=>{
    if(drag||e.ctrlKey||e.altKey||e.metaKey) return
    const i=goal??Math.round(pos)
    const offsets={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1,Enter:1,' ':1}
    const x=e.key==='Home'?i-mod(i,n):e.key==='End'?i-mod(i,n)+n-1:i+offsets[e.key]
    if(!Number.isFinite(x)) return
    e.preventDefault()
    slide(x)
  })
  function seek(t) {
    drag=null
    goal=null
    draw(ease(clamp(t*2.35,0,1))+ease(clamp((t-0.574)*2.35,0,1)))
    if(t===0||t===1) announce()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
