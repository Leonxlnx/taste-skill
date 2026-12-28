export const meta = {
  "id": "cadence-rollout",
  "title": "Cadence rollout",
  "kind": "component",
  "tags": [
    "fixed gear",
    "cadence",
    "cycling",
    "calculator"
  ],
  "use": "Translate crank cadence into road speed for an editable single-speed drivetrain.",
  "interaction": "Drag across the drivetrain or press an arrow key to change cadence.",
  "ratio": 1.9,
  "defaults": {
    "paper": "#ed493b",
    "ink": "#251418",
    "accent": "#fff7ed",
    "font": "Barlow Condensed, sans-serif",
    "chainring": 48,
    "sprocket": 16,
    "circumference": 2110,
    "cadence": 84,
    "duration": 2600
  }
}

export function mount(root,p,api){
  const limit=(v,min,max)=>Math.max(min,Math.min(max,v))
  const front=limit(Math.round(+p.chainring)||48,36,56)
  const rear=limit(Math.round(+p.sprocket)||16,12,24)
  const wheelMM=limit(+p.circumference||2110,900,2600)
  const start=limit(+p.cadence||84,40,130)
  const {ink,paper,accent}=p
  api.css(`
    .cadence{position:absolute;inset:0;outline-offset:-3px;cursor:ew-resize;touch-action:pan-y;user-select:none;overflow:hidden}
    .cadence:focus-visible{outline-offset:-4px}
    .transmission{width:100%;height:100%;display:block}
    .velocity{position:absolute;top:3%;left:5%;font-weight:770;letter-spacing:-.055em;font-size:min(18cqw,29cqh);line-height:.96;font-variant-numeric:tabular-nums;display:flex;align-items:baseline;gap:.12em}
    .velocity small{font-size:.25em;letter-spacing:-.02em}
    .cad{position:absolute;left:20%;top:61%;transform:translateY(-50%);display:flex;align-items:center;gap:1.1cqw;font-size:min(5.3cqw,8.5cqh);font-variant-numeric:tabular-nums;font-weight:600;letter-spacing:-.025em}
    .cad svg{height:.5em;width:.8em}
    @container (aspect-ratio < 1.38){
      .velocity{font-size:min(26cqw,28cqh);top:6%}
      .cad{left:6.5%;top:37%;font-size:min(8.7cqw,10cqh)}
    }
    @container (aspect-ratio < .91){.velocity{font-size:29cqw}.cad{top:38%}}
  `)
  const {svg:s}=api
  const box=api.el('div',{class:'cadence',role:'slider',tabindex:'0','aria-label':`Cadence · ${front} by ${rear} teeth`,'aria-valuemin':'40','aria-valuemax':'130'},root)
  const art=s('svg',{class:'transmission','aria-hidden':true},box)
  const speed=api.el('div',{class:'velocity','aria-hidden':true},box)
  const reading=api.el('span',{},speed)
  api.el('small',{},speed,'km/h')
  const cad=api.el('div',{class:'cad','aria-hidden':true},box)
  const arrow=(flip)=>s('path',{d:flip?'M19 3l8 7-8 7M3 10h24':'M11 3L3 10l8 7M3 10h24',fill:'none',stroke:ink,'stroke-width':2.8},s('svg',{viewBox:'0 0 30 20'},cad))
  arrow(false)
  const rpm=api.el('span',{},cad)
  arrow(true)
  const pi=Math.PI,tau=2*pi
  const pitch=28
  const R=front*pitch/tau,r=rear*pitch/tau
  const delta=R-r
  const length=c=>2*Math.sqrt(c*c-delta*delta)+(R+r)*pi+2*delta*Math.asin(delta/c)
  const links=2*Math.round(length(929)/(pitch*2))
  let C=929
  for(let j=0;j<7;j++)C+=(links*pitch-length(C))/2
  const sin=delta/C,alpha=Math.asin(sin),cos=Math.cos(alpha)
  const straight=C*cos
  const y=362,X=997,x=X-C
  const t=-pi/2-alpha
  const chain=`M${x-r*sin} ${y-r*cos}L${X-R*sin} ${y-R*cos}A${R} ${R} 0 1 1 ${X-R*sin} ${y+R*cos}L${x-r*sin} ${y+r*cos}A${r} ${r} 0 0 1 ${x-r*sin} ${y-r*cos}Z`
  const gears=[]
  const crankLayer=s('g',{transform:`translate(${X} ${y})`},art)
  const polar=(radius,angle)=>[radius*Math.cos(angle),radius*Math.sin(angle)]
  const circle=(a,r,fill,stroke,w,more={})=>s('circle',{r,stroke,fill,'stroke-width':w,...more},a)
  function cog(x,n,radius,phase,drive){
    const mount=s('g',{transform:`translate(${x} ${y})`},art)
    const hub=s('g',{},mount)
    gears.push({hub,radius,phase})
    let teeth=''
    for(let i=0;i<n;i++){
      const a=i*tau/n,step=tau/n
      teeth+=`${i?'L':'M'}${polar(radius-8,a)}Q${polar(radius-8,a+step*.23)} ${polar(radius+4,a+step*.39)}L${polar(radius+4,a+step*.61)}Q${polar(radius-8,a+step*.77)} ${polar(radius-8,a+step)}`
    }
    s('path',{d:teeth+'Z',fill:ink},hub)
    circle(hub,radius-19,'none',paper,1.3,{opacity:.43})
    const slots=drive?5:6,inner=drive?68:22,outer=radius-(drive?51:29)
    for(let i=0;i<slots;i++){
      const a=i*tau/slots,b=a+tau/slots
      const cutout=`M${polar(inner,a+.27)}L${polar(outer-14,a+.17)}Q${polar(outer,a+.16)} ${polar(outer,a+.3)}A${outer} ${outer} 0 0 1 ${polar(outer,b-.16)}Q${polar(outer,b-.04)} ${polar(outer-12,b-.09)}L${polar(inner,b-.30)}Q${polar(inner-8,(a+b)/2)} ${polar(inner,a+.27)}Z`
      s('path',{d:cutout,fill:paper},hub)
      if(drive){
        const [cx,cy]=polar(outer-5,a)
        s('circle',{cx,cy,r:8,fill:paper},hub)
        s('circle',{cx,cy,r:4,fill:ink},hub)
        s('path',{d:`M${polar(outer+18,a)}A${outer+18} ${outer+18} 0 0 1 ${polar(outer+18,b-.28)}`,stroke:paper,'stroke-width':2,fill:'none'},hub)
      }
    }
    circle(hub,drive?42:19,'none',paper,1.8)
    if(drive){
      const shaft=s('g',{},crankLayer)
      gears.push({hub:shaft,radius,phase})
      const crank=s('g',{transform:'rotate(163)'},shaft)
      s('path',{d:'M-2 -26Q142 -14 267 -16A16 16 0 1 1 267 16Q132 14 -2 26Z',fill:ink,stroke:paper,'stroke-width':2.8},crank)
      s('path',{d:'M49 -9L240 -4L206 3L49 -3Z',fill:paper},crank)
      s('circle',{cx:266,r:8,fill:accent},crank)
      circle(shaft,20,ink,paper,2)
      circle(shaft,10,accent)
    }else{
      circle(hub,11,ink,paper,2)
      circle(hub,4,accent)
    }
  }
  cog(x,rear,r,t,false)
  cog(X,front,R,t-straight/R,true)
  const paths=[]
  function run(stroke,w,dash,offset){
    const node=s('path',{d:chain,fill:'none',stroke,'stroke-width':w,'stroke-dasharray':dash,'stroke-linecap':'round'},art)
    paths.push({node,offset})
  }
  run(ink,10,'none',0)
  run(ink,17,`0.1 ${pitch-.1}`,0)
  run(accent,12,`${pitch} ${pitch}`,0)
  run(accent,12,`0.1 ${pitch-.1}`,0)
  run(ink,5,`0.1 ${pitch-.1}`,0)
  art.appendChild(crankLayer)
  let current=start,distance=0,drag=null
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    let width=ratio<.91?685:ratio<1.38?940:1130
    const height=width/Math.max(.32,ratio)
    const left=ratio>=1.38?0:X-.76*width
    const top=y-height*(ratio<1.38?.76:.61)
    art.setAttribute('viewBox',`${left} ${top} ${width} ${height}`)
  })
  function update(c,d){
    current=limit(c,40,130);distance=d
    for(const {hub,radius,phase} of gears)hub.setAttribute('transform',`rotate(${(phase+d/radius)*180/pi})`)
    for(const {node,offset} of paths)node.setAttribute('stroke-dashoffset',offset-d%(pitch*2))
    const speed=(current*front/rear*wheelMM*.00006).toFixed(1)
    reading.textContent=speed
    rpm.textContent=`${Math.round(current)} rpm`
    box.setAttribute('aria-valuenow',Math.round(current))
    box.setAttribute('aria-valuetext',`${Math.round(current)} rpm, ${speed} kilometres per hour`)
  }
  const scrub=(c)=>update(limit(c,40,130),distance+(limit(c,40,130)-current)*pitch*.67)
  api.on(box,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop();box.setPointerCapture(e.pointerId)
    drag={x:e.clientX,from:current,id:e.pointerId}
  })
  api.on(box,'pointermove',e=>{if(drag?.id===e.pointerId)scrub(Math.round(drag.from+(e.clientX-drag.x)*120/Math.max(1,box.clientWidth)))})
  api.on(box,'lostpointercapture',()=>{drag=null})
  api.on(box,'keydown',e=>{
    const goal={ArrowLeft:current-1,ArrowRight:current+1,ArrowUp:current+1,ArrowDown:current-1,PageUp:current+5,PageDown:current-5,Home:40,End:130}[e.key]
    if(goal!=null){e.preventDefault();api.stop();scrub(Math.round(goal))}
  })
  function seek(t){
    const low=Math.max(40,start-28),delta=start-low
    const cadence=low+delta*(1-Math.cos(pi*t))/2
    const turns=(low*t+delta*(t-Math.sin(pi*t)/pi)/2)*p.duration/60000
    update(cadence,turns*front*pitch)
  }
  update(start,0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
