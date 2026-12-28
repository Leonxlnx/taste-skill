export const meta = {
  id:'concertina-folio',title:'Concertina folio',kind:'component',
  tags:['book','panorama','accordion','landscape'],
  use:'Lay out a photographic journey as joined, double-page prints on a standing concertina.',
  interaction:'Pull the book sideways. Tap a spread to open it. Use Left and Right to turn spreads and Up and Down to adjust the folds.',
  ratio:1.88,
  defaults:{
    paper:'#dbe1e3',ink:'#1a2529',accent:'#fafaf7',font:'Manrope, sans-serif',duration:4300,
    alts: Array.from({length:10}, (_,i) => 'Spread '+(i+1)+' of 10'),
    images:['@alpine/6','@alpine/2','@alpine/8','@alpine/0','@alpine/3','@alpine/9','@alpine/1','@alpine/5','@alpine/4','@alpine/7']
  }
}

export function mount(root,p,api) {
  api.css(`
    .folio{position:absolute;inset:0;cursor:grab;outline:0;user-select:none;touch-action:pan-y;
      background:radial-gradient(ellipse at 38% 0%,color-mix(in srgb,var(--paper),white 33%),var(--paper) 71%,color-mix(in srgb,var(--paper),var(--ink) 8%))}
    .folio:active{cursor:grabbing}
    .folio:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}
    .crease{position:absolute;left:50%;top:50%;transform-origin:0 50%;overflow:hidden;
      background:var(--accent);box-shadow:0 0.9px 0 color-mix(in srgb,var(--ink) 65%,var(--accent))}
    .crease img{position:absolute;width:196%;height:96.5%;top:1.75%;object-fit:cover;pointer-events:none}
    .crease::after{content:'';position:absolute;inset:0;pointer-events:none}
    .crease.l::after{background:linear-gradient(90deg,rgba(255,255,255,.12),transparent 2.8%,rgba(0,0,0,.065) 95%,rgba(0,0,0,.17))}
    .crease.r::after{background:linear-gradient(90deg,rgba(0,0,0,.24),rgba(0,0,0,.08) 5%,transparent 98%,rgba(255,255,255,.12)),rgba(0,0,0,var(--shade))}
    .ground{position:absolute;inset:0;pointer-events:none;width:100%;height:100%;overflow:visible}
    .spoken{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  `)
  const stage=api.el('div',{class:'folio',tabindex:0,role:'region','aria-roledescription':'folding book',
    'aria-label':'Photo spreads. Left and Right turn pages. Up opens the folds and Down closes them.'},root)
  const voice=api.el('span',{class:'spoken','aria-live':'polite'},stage)
  const ground=api.svg('svg',{class:'ground','aria-hidden':'true'},stage)
  const cast=api.svg('polygon',{fill:'var(--ink)',opacity:0.23},ground)
  const contact=api.svg('polyline',{stroke:'var(--ink)',fill:'none',opacity:0.42},ground)
  const images=p.images||[], n=images.length
  if (!n) return {seek(){},play(){}}
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
  const mod=(a,b)=>((a%b)+b)%b
  const folios=Array.from({length:9},()=>({
    index:0,src:-1,
    halves:['l','r'].map((side,i)=>{
      const sheet=api.el('div',{class:'crease '+side},stage)
      const picture=api.el('img',{alt:'',decoding:'async',draggable:'false'},sheet)
      picture.style.left=i?'-96%':'2%'
      return {sheet,picture}
    })
  }))
  const pitch=-0.235
  const sin=Math.sin(pitch), cos=Math.cos(pitch)
  let w=1,h=1,f=1,width=1,height=1,advance=1,pos=0,open=0.22,drag=null,goal=null
  function draw(value,unfold) {
    pos=value
    open=unfold
    const theta=0.976-unfold*0.772
    const dx=Math.cos(theta)*width, dz=Math.sin(theta)*width
    stage.style.setProperty('--shade',String(0.31*Math.sin(theta)))
    advance=dx*2
    const shift=-h*0.055
    const pts=[]
    function foot(x,z) {
      const y=height/2
      const k=f/(f-y*sin-z*cos)
      pts.push([w/2+x*k,h/2+(shift+y*cos-z*sin)*k])
    }
    const mid=Math.round(value)
    for(let i=mid-4;i<=mid+4;i++) {
      const spread=folios[mod(i,folios.length)], center=(i-value)*advance
      const visible=Math.abs(center)<w*0.67+advance
      const id=mod(i,n)
      spread.index=i
      for (let side=0;side<2;side++) {
        const {sheet,picture}=spread.halves[side]
        sheet.style.display=visible?'block':'none'
        if (!visible) continue
        if (spread.src!==id) picture.src=images[id]
        const x=center+(side-1)*dx, z=(side?-1:1)*dz/2
        const yaw=side?-theta:theta
        foot(x,z)
        sheet.style.transform=`translateY(${shift}px) rotateX(${pitch}rad) translate3d(${x}px,0,${z}px) rotateY(${yaw}rad)`
      }
      if (visible) spread.src=id
    }
    // Both shadows use the projected lower hinge vertices of the paper.
    const near=pts.map(([x,y])=>x+','+y)
    const far=pts.reverse().map(([x,y])=>(x+height*0.146)+','+(y+height*0.087))
    contact.setAttribute('points',near.join(' '))
    cast.setAttribute('points',near.concat(far).join(' '))
  }
  api.resize((W,H)=>{
    w=Math.max(W,1)
    h=Math.max(H,1)
    f=Math.max(w*1.35,h*1.18)
    width=Math.max(w*0.161,Math.min(w*0.261,h*0.512))
    height=Math.min(h*0.645,width*1.83)
    if(w<h) {
      width=Math.min(h*0.41,w*0.429)
      height=Math.min(h*0.61,width*1.68)
    }
    stage.style.perspective=f+'px'
    ground.setAttribute('viewBox',`0 0 ${w} ${h}`)
    cast.style.filter=`blur(${height*0.038}px)`
    contact.style.filter=`blur(${height*0.007}px)`
    contact.setAttribute('stroke-width',height*0.012)
    for (const spread of folios) for (const {sheet} of spread.halves) {
      sheet.style.width=width+0.38+'px'
      sheet.style.height=height+'px'
      sheet.style.marginTop=-height/2+'px'
    }
    draw(pos,open)
  })
  function announce() {
    const i=mod(Math.round(pos),n)
    const alt = String(p.alts?.[i] ?? '').trim()
    voice.textContent = alt && (n === meta.defaults.images.length || alt !== meta.defaults.alts[i])
      ? alt : `Spread ${i+1} of ${n}`
  }
  announce()
  function move(x,z,v=0) {
    const from=pos,start=open
    goal={x,z}
    const ms=clamp(410+Math.abs(x-from)*115+Math.abs(z-open)*280,410,950)
    const slope=x===from?0:clamp(v*ms/(x-from),0,3)
    api.tween(ms,t=>{
      const ease=t*t*(3-2*t)
      draw(from+(x-from)*(ease+slope*t*(t-1)**2),start+(z-start)*ease)
      if (t===1) {goal=null;announce()}
    })
  }
  api.on(stage,'pointerdown',e=>{
    if (e.button!==0 || !e.isPrimary || drag) return
    api.stop()
    goal=null
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:pos,fold:open,step:advance,v:0,stamp:e.timeStamp,moved:false,
      index:folios.find(f=>f.halves.some(c=>c.sheet===e.target))?.index}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if (e.pointerId!==drag?.id) return
    const x=e.clientX-drag.x, y=e.clientY-drag.y
    if(!drag.moved && Math.hypot(x,y)<4) return
    drag.moved=true
    const dt=Math.max(1,e.timeStamp-drag.stamp)
    const to=drag.start-x/drag.step
    drag.v+=((to-pos)/dt-drag.v)*(1-Math.exp(-dt/48))
    drag.stamp=e.timeStamp
    draw(to,clamp(drag.fold-y/Math.max(1,height),0,1))
  })
  function finish(e) {
    if(e.pointerId!==drag?.id) return
    const d=drag
    drag=null
    const up=e.type==='pointerup'
    if(up && !d.moved) {
      const target=d.index??Math.round(pos)
      return move(target,Math.abs(target-pos)<0.25 && open>0.63?0.22:1)
    }
    const v=up&&!api.reduced?clamp(d.v*Math.exp(-(e.timeStamp-d.stamp)/68),-0.019,0.019):0
    move(Math.round(pos+v*173),open,v)
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) api.on(stage,type,finish)
  api.on(stage,'keydown',e=>{
    if (drag || e.ctrlKey || e.metaKey || e.altKey) return
    let {x,z}=goal||{x:Math.round(pos),z:open}
    switch(e.key) {
      case 'ArrowLeft': x--;break
      case 'ArrowRight': x++;break
      case 'ArrowUp': z=Math.min(1,z+0.25);break
      case 'ArrowDown': z=Math.max(0,z-0.25);break
      case 'Enter': case ' ': z=z>0.63?0.22:1;break
      case 'Home': x=0;break
      default: return
    }
    e.preventDefault()
    move(x,z)
  })
  function seek(t) {
    drag=null
    goal=null
    const a=t*t*(3-2*t)
    draw(2*a,0.22+0.78*Math.sin(t*Math.PI)**2)
    if(t===0 || t===1) announce()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
