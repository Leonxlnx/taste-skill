export const meta = {
  "id": "trail-contact",
  "title": "Contact and trail",
  "kind": "component",
  "tags": [
    "steering",
    "frame geometry",
    "bicycle",
    "dimension"
  ],
  "use": "Explore ground trail as head angle changes, with an editable wheel radius and perpendicular fork offset.",
  "interaction": "Drag the steering axis across the front wheel or use arrow keys to vary head angle.",
  "ratio": 1.75,
  "defaults": {
    "paper": "#e5ecf1",
    "ink": "#182e37",
    "accent": "#c81c69",
    "font": "Newsreader, Georgia, serif",
    "angle": 72,
    "radius": 348,
    "offset": 46,
    "label": "Ground trail",
    "duration": 2600
  }
}

export function mount(root,p,api){
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
  const R=clamp(+p.radius||348,265,410),offset=clamp(+p.offset||46,20,75)
  const {ink,accent,paper}=p
  api.css(`
    .trail{position:absolute;inset:0;cursor:ew-resize;user-select:none;touch-action:pan-y}
    .trail:focus-visible{outline-offset:-4px}
    svg{width:100%;height:100%;display:block}
    .measure{position:absolute;left:67%;top:51%;transform:translateY(-50%);width:32%;display:flex;flex-direction:column;letter-spacing:-.03em}
    .measure small{font-size:min(3cqw,5.1cqh);margin-bottom:1.35cqh;line-height:1;overflow-wrap:anywhere;display:-webkit-box;overflow:hidden;-webkit-line-clamp:2;-webkit-box-orient:vertical}
    .measure strong{font-weight:435;font-size:min(10.2cqw,18cqh);letter-spacing:-.067em;line-height:.96;color:var(--accent);white-space:nowrap;font-variant-numeric:lining-nums tabular-nums}
    .measure span{font-size:min(3.35cqw,7cqh);margin-left:.12em;letter-spacing:-.03em}
    @container (aspect-ratio < 1.18){
      svg{position:absolute;bottom:0;height:71%}
      .measure{top:15%;width:92%;left:4%;flex-direction:row;align-items:center;justify-content:center;gap:4cqw}
      .measure small{font-size:5.7cqw;max-width:38%;margin:0}
      .measure strong{font-size:15cqw}
      .measure span{font-size:5cqw}
    }
  `)
  const {svg:s}=api
  const scene=api.el('div',{class:'trail',role:'slider',tabindex:'0','aria-label':'Head tube angle','aria-valuemin':62,'aria-valuemax':78},root)
  const art=s('svg',{'aria-hidden':true},scene)
  const annotation=api.el('div',{class:'measure','aria-hidden':true},scene)
  api.el('small',{},annotation,p.label)
  const value=api.el('strong',{},annotation)
  const output=api.el('b',{style:'font:inherit'},value)
  api.el('span',{},value,'mm')
  const X=291,Y=212,r=317,base=Y+r
  const circle=(cx,cy,r,stroke,w=1,fill='none',more={})=>s('circle',{cx,cy,r,stroke,'stroke-width':w,fill,...more},art)
  const path=(d,stroke,w=1,more={})=>s('path',{d,stroke,'stroke-width':w,fill:'none',...more},art)
  const radial=(cx,cy,r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)]
  for(let i=0;i<36;i++){
    const a=2*Math.PI*i/36
    path(`M${radial(X,Y,23,a+(i%2?.84:-.84))}L${radial(X,Y,261,a)}`,ink,1,{opacity:.35})
  }
  circle(X,Y,r-16,ink,32)
  circle(X,Y,r-3,paper,3,'none',{'stroke-dasharray':'1 5',opacity:.68})
  circle(X,Y,r-29,paper,1.3,'none',{opacity:.6})
  circle(X,Y,r-43,ink,19,'none',{opacity:.1})
  circle(X,Y,265,ink,1.5)
  circle(X,Y,261,ink,1.4)
  circle(X,Y,82,ink,8)
  circle(X,Y,82,paper,4,'none',{'stroke-dasharray':'3.8 7'})
  for(let i=0;i<6;i++)path(`M${X} ${Y-21}Q${X+55} ${Y-41} ${X+24} ${Y-77}`,ink,4.2,{transform:`rotate(${i*60} ${X} ${Y})`})
  circle(X,Y,26,ink,3,paper)
  const machine=s('g',{},art)
  const fork=s('path',{fill:ink},machine)
  const collar=s('path',{fill:'none',stroke:paper,'stroke-width':3},machine)
  const brake=s('path',{fill:'none',stroke:paper,'stroke-width':1.4},machine)
  path(`M-400 ${base}H1600`,ink,1.5)
  for(let k=-300;k<1250;k+=10)path(`M${k} ${base+1}l-9 10`,ink,1,{opacity:.36})
  path(`M${X} ${Y}V${base+54}`,accent,1.8,{'stroke-dasharray':'6 5'})
  const axis=path('',accent,2.4)
  const sector=path('',accent,1.8)
  const gauge=path('',accent,2.4)
  const trail=path('',accent,4)
  const contact=circle(X,base,6,null,0,accent)
  const edge=circle(0,base,6,null,0,accent)
  circle(X,Y,12,ink,4,paper)
  circle(X,Y,4,null,0,ink)
  const angleLabel=s('text',{fill:ink,stroke:paper,'stroke-width':9,'paint-order':'stroke','font-size':40,'font-weight':550,'text-anchor':'middle'},art)
  const drag=s('g',{},art)
  s('circle',{r:30,fill:accent,stroke:paper,'stroke-width':2},drag)
  s('path',{d:'M-6 -9l-10 9 10 9M6 -9l10 9 -10 9',fill:'none',stroke:paper,'stroke-width':3},drag)
  let current=72,hold=null
  api.resize((w,h)=>{
    const ratio=w/Math.max(h,1),tall=ratio<1.18
    const width=tall?745:1040
    const height=width/Math.max(.4,ratio)*(tall?.71:1)
    art.setAttribute('viewBox',`${tall?-73:0} ${Math.min(42,610-height)} ${width} ${Math.max(568,height)}`)
  })
  function render(degrees){
    current=clamp(degrees,62,78)
    const a=current*Math.PI/180
    const sin=Math.sin(a),cos=Math.cos(a),cot=cos/sin
    const mm=(R*cos-offset)/sin
    const foot=X+r*mm/R
    const sx=y=>foot-(base-y)*cot
    const blade=`M${sx(-600)-25} -600L${sx(23)-25} 23Q${sx(140)-20} 157 ${X-11} ${Y+6}L${X+9} ${Y-8}Q${sx(120)+17} 119 ${sx(24)+22} 24L${sx(-600)+25} -600Z`
    fork.setAttribute('d',blade)
    const joint=sx(30)
    collar.setAttribute('d',`M${joint-27} ${30+27*cot}L${joint+27} ${30-27*cot}`)
    brake.setAttribute('d',`M${sx(-600)+12} -600L${sx(26)+12} 26Q${sx(120)+12} 122 ${X+1} ${Y-15}`)
    axis.setAttribute('d',`M${sx(-800)} -800L${foot} ${base}v55`)
    sector.setAttribute('d',`M${foot-129} ${base}A129 129 0 0 1 ${foot-129*cos} ${base-129*sin}`)
    gauge.setAttribute('d',`M${X-29} ${base+42}H${foot+29}M${X-8} ${base+34}l16 16M${foot-8} ${base+34}l16 16`)
    trail.setAttribute('d',`M${X} ${base}H${foot}`)
    edge.setAttribute('cx',foot)
    drag.setAttribute('transform',`translate(${sx(91)} 91)`)
    angleLabel.setAttribute('x',foot-198*Math.cos(a/2))
    angleLabel.setAttribute('y',base-198*Math.sin(a/2)+12)
    angleLabel.textContent=`${+current.toFixed(1)}°`
    output.textContent=mm.toFixed(1)
    value.style.fontSize=mm>=100?'min(8.7cqw,15cqh)':''
    scene.setAttribute('aria-valuenow',current.toFixed(1))
    scene.setAttribute('aria-valuetext',`${current.toFixed(1)} degrees, ${mm.toFixed(1)} mm trail`)
  }
  api.on(scene,'pointerdown',e=>{
    if(e.button!==0||hold)return
    api.stop();scene.setPointerCapture(e.pointerId)
    hold={id:e.pointerId,x:e.clientX,angle:current}
  })
  api.on(scene,'pointermove',e=>{
    if(e.pointerId!==hold?.id)return
    render(Math.round(10*(hold.angle+42*(e.clientX-hold.x)/Math.max(1,scene.clientWidth)))/10)
  })
  api.on(scene,'lostpointercapture',()=>{hold=null})
  api.on(scene,'keydown',e=>{
    const goal={ArrowRight:current+.5,ArrowUp:current+.5,ArrowLeft:current-.5,ArrowDown:current-.5,Home:62,End:78}[e.key]
    if(goal!=null){e.preventDefault();api.stop();render(goal)}
  })
  function seek(t){render(70-8*Math.cos(Math.PI*t))}
  render(Number(p.angle)||72)
  return {seek,play(){api.tween(p.duration,seek)}}
}
