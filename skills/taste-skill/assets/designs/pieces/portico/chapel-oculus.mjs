export const meta = {
  id:'chapel-oculus', title:'Chapel oculus', kind:'component',
  tags:['section','daylight','architecture','optics'],
  use:'Study how an opening in a thick roof throws a patch of sunlight across a barrel-vaulted nave.',
  interaction:'Pull the sun along its arc or change the width of the skylight by dragging a jamb. Tab between them and use arrows, Home or End.',
  ratio:1.55,
  defaults:{paper:'#162031', ink:'#f1e8d4', accent:'#ffc354', font:'"IBM Plex Mono", monospace', aperture:105, hour:9.55, duration:6400}
}

export function mount(root,p,api) {
  api.css(`
    .nave{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y;user-select:none;outline:0}
    .nave [role=slider]{outline:none}
    .nave [role=slider]:focus-visible .focus{stroke:var(--ink);stroke-width:3.5}
    .nave text{font-family:var(--font);font-variant-numeric:tabular-nums}
    .nave .sun{cursor:grab}
    .nave:active{cursor:grabbing}
  `)
  const {svg}=api, paper=p.paper, ink=p.ink, gold=p.accent
  const scene=svg('svg',{class:'nave',role:'group','aria-label':'Daylight section through the nave'},root)
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
  const initial=clamp(Number(p.hour)||9.55,8,16)
  const width=clamp(+p.aperture||105,52,170)
  let hour=initial, radius=250, update=()=>{}, drag=null, iris, a=width/2
  const path=(g,d,fill,stroke,width=1,opacity=1,extra={})=>svg('path',{d,fill:fill||'none',stroke,'stroke-width':width,opacity,...extra},g)
  function draw(w,h) {
    scene.replaceChildren()
    const aspect=w/Math.max(1,h)
    const H=clamp(968/aspect,530,1020), W=Math.max(895,H*aspect)
    const top=H*.447, f=H*.395, r=radius=top-45
    const thick=36, lo=-355, hi=355
    scene.setAttribute('viewBox',`${-W/2} ${-top} ${W} ${H}`)
    const defs=svg('defs',{},scene)
    function gradient(id,stops,radial=false) {
      const g=svg(radial?'radialGradient':'linearGradient',{id,...(radial?{}:{x1:0,y1:0,x2:0,y2:1})},defs)
      for (const [offset,c,v] of stops) svg('stop',{offset,'stop-color':c,'stop-opacity':v},g)
      return 'url(#'+id+')'
    }
    const inked='#060a12'
    const dusk=gradient('oe-dusk',[[0,ink,.0],[.7,ink,.04],[1,gold,.19]])
    const cone=gradient('oe-cone',[[0,ink,1],[.06,gold,.94],[.6,gold,.56],[1,gold,.3]])
    const halo=gradient('oe-halo',[[0,gold,.41],[.36,gold,.16],[1,gold,0]],true)
    const bounce=gradient('oe-return',[[0,gold,0],[.72,gold,.05],[1,gold,.24]])
    const shade=gradient('oe-narthex',[[0,inked,.99],[.62,inked,.73],[1,inked,.1]])
    const pattern=svg('pattern',{id:'oe-hatch',width:5,height:5,patternUnits:'userSpaceOnUse',patternTransform:'rotate(34)'},defs)
    path(pattern,'M0 0V5',null,ink,1.05,.44)
    const nave=svg('clipPath',{id:'oe-opening'},defs)
    const clear=path(nave,'',ink)
    const wall=svg('g',{},scene)
    path(wall,`M${-W/2} ${-top} h${W}V${f}H${-W/2}Z`,dusk)
    const atmosphere=svg('circle',{r:r*.87,fill:halo},wall)
    const polar=(t,R=r)=>[Math.sin(t)*R,-Math.cos(t)*R]
    const theta=Math.PI/3
    for(const R of [r,r-18]) path(wall,`M${polar(-theta,R)} A${R} ${R} 0 0 1 ${polar(theta,R)}`,null,ink,.95,R===r?.68:.16)
    for(let i=-48;i<=48;i++){
      const t=theta*i/48, L=i%12===0?16:i%3===0?9:4
      path(wall,`M${polar(t)} L${polar(t,r-L)}`,null,ink,i%12===0?1.5:.85,.73)
      if(i%24===0){
        const [x,y]=polar(t,r-39)
        svg('text',{x,y:y+5,'font-size':15,'text-anchor':'middle',fill:ink,opacity:.76},wall,String(12+i/12).padStart(2,'0'))
      }
    }
    const solarLine=path(wall,'',null,gold,1,.75,{'stroke-dasharray':'3 5'})
    const sun=svg('g',{class:'sun',tabindex:0,role:'slider','aria-label':'Sun position over the nave','aria-valuemin':8,'aria-valuemax':16},wall)
    svg('circle',{r:23,fill:gold,stroke:paper,'stroke-width':2},sun)
    svg('circle',{class:'focus',r:29,fill:'none',stroke:gold,'stroke-width':.85},sun)
    svg('circle',{r:39,fill:'transparent'},sun)
    // The rear arcade is in elevation. Thick hatch is reserved for the cut.
    const space=svg('g',{'clip-path':'url(#oe-opening)'},scene)
    path(space,`M-355 0H355V${f}H-355Z`,paper)
    path(space,`M-355 0H355V${f}H-355Z`,shade)
    const row=svg('g',{},space)
    for(let k=-2;k<=2;k++){
      const x=141*k, s=124
      const arch=(R,b)=>`M${x-R} ${b}V${s}a${R} ${R} 0 0 1 ${2*R} 0V${b}`
      path(row,arch(59,f),shade,ink,.9,.57)
      path(row,arch(55,f),null,ink,.5,.37)
      path(row,arch(43,f),paper,ink,.8,.29)
      for(let j=0;j<=4;j++)path(row,arch(44+2*j,f),null,ink,.3,.2)
      for (let j=-2;j<=2;j++) {
        const d=x+j*14, y=s+12-Math.sqrt(40**2-(14*j)**2)
        path(row,`M${d} ${y}V${f}`,null,ink,.6,.18)
      }
      path(row,`M${x-68} ${s}h14m108 0h14M${x-68} ${s-3}h14m108 0h14`,null,ink,.9,.6)
    }
    for (let y=43;y<72;y+=5) path(row,`M-355 ${y}H355`,null,ink,y===43?2:.6,.33)
    const wash=svg('ellipse',{cy:f,rx:260,ry:f*.87,fill:halo},space)
    const returning=path(space,'',bounce)
    const incident=path(space,'',cone)
    const rays=path(space,'',null,ink,.8,.61)
    const patch=path(space,'',null,gold,6)
    const lightEdge=path(space,'',null,ink,2)
    const cut=svg('g',{},scene), jambs=[]
    for (const sign of [-1,1]){
      const g=svg('g',{transform:`scale(${sign} 1)`},cut)
      const fill=path(g,'',inked), hatch=path(g,'','url(#oe-hatch)',ink,1.7)
      const edge=path(g,'',null,ink,.75,.68)
      const grip=svg('g',sign===1?{tabindex:0,role:'slider','aria-label':'Skylight width','aria-valuemin':52,'aria-valuemax':170}:{},g)
      if(sign===1)iris=grip
      svg('circle',{class:'focus',r:8.5,stroke:gold,'stroke-width':1.7,fill:paper},grip)
      path(grip,'M-2 -3L2 0L-2 3',null,gold,1.9)
      svg('circle',{r:22,fill:'transparent'},grip)
      jambs.push(()=>{
        const block=`M${a} 0H390V8H399V25H394V${f}H355V36H${a}Z`
        fill.setAttribute('d',block);hatch.setAttribute('d',block)
        edge.setAttribute('d',`M${a+5} 2V31H359V${f}M390 8H${a+5}M394 25H365V${f}M376 38V${f}`)
        grip.setAttribute('transform',`translate(${a} 18)`)
      })
      path(g,`M396 ${f}h35v6h18v6h${W/2}`,null,ink,1.2,.7)
      path(g,`M400 ${f-2}h14v-26h-14`,inked,ink,.8)
      for (let j=0;j<4;j++) {
        const x=147+j*47
        path(g,`M${x} ${f}v-18h22v-13h3v31h-4v-15h-17v15Z`,inked,ink,1,.89)
      }
    }
    // A small figure and an altar give the room scale.
    const altar=svg('g',{transform:`translate(0 ${f})`},cut)
    path(altar,'M-95 0v-4h18v-4H77v4h18v4M-32 -8v-22h-7v-5h78v5h-7v22',inked,ink,1.3)
    path(altar,'M-31 -28h61M-77 -4H77M-32 -24v16H0l16 -16Z','url(#oe-hatch)',ink,.55)
    const figure=svg('g',{transform:'translate(-112 0)'},altar)
    path(figure,'M-6 0l1-23-3-7 3-16 7-2 5 17 4 3-2 2-6-4 3 12-1 16 4 2h-7l-3-17-2 15 3 2Z',ink)
    svg('circle',{cx:0,cy:-52,r:4.7,fill:ink},figure)
    const footing=`M-402 ${f}H402v21H-402Z`
    path(cut,footing,inked)
    path(cut,footing,'url(#oe-hatch)',ink,1.4)
    path(cut,`M-403 ${f+6}H403M-413 ${f+25}H413`,null,ink,.75,.54)
    const base=f+(H-top-f+24)/2
    const label=svg('text',{x:0,y:base+9,fill:ink,'text-anchor':'middle','font-size':31,'letter-spacing':1},cut)
    path(cut,`M-240 ${base}H-78M78 ${base}H240m-478 -5v10m475 -10v10`,null,ink,.8,.56)
    const marker=path(cut,'',null,gold,2)
    update=()=>{
      clear.setAttribute('d',`M${-a} 0H${a}V36H355V${f}H-355V36H${-a}Z`)
      jambs.forEach(revise=>revise())
      iris.setAttribute('aria-valuenow',Math.round(2*a))
      const t=(hour-12)*Math.PI/12, slope=-Math.tan(t)
      const [x,y]=polar(t)
      sun.setAttribute('transform',`translate(${x} ${y})`)
      atmosphere.setAttribute('cx',x);atmosphere.setAttribute('cy',y)
      solarLine.setAttribute('d',`M${x} ${y}L0 0`)
      // Intersect both edges of the roof slit before projecting its footprint.
      const left=-a+Math.max(0,-slope*thick), right=a-Math.max(0,slope*thick)
      const L=left+slope*f, R=right+slope*f, X=(L+R)/2
      const amount=clamp((right-left)/32,0,1)
      for(const lit of [wash,returning,incident,rays,patch,lightEdge])lit.setAttribute('opacity',lit===rays?.61*amount:amount)
      incident.setAttribute('d',`M${left} 0H${right}L${R} ${f}H${L}Z`)
      rays.setAttribute('d',`M${left} 0L${L} ${f}M${right} 0L${R} ${f}`)
      patch.setAttribute('d',`M${L} ${f}H${R}`)
      lightEdge.setAttribute('d',`M${L} ${f-2}H${R}`)
      const b=f*.7
      returning.setAttribute('d',`M${L} ${f}H${R}l${slope*b+70} ${-b}H${L+slope*b-70}Z`)
      wash.setAttribute('cx',clamp(X,lo,hi))
      wash.setAttribute('cy',Math.min(f,355/Math.max(.001,Math.abs(slope))))
      const mins=Math.round(hour*60)
      label.textContent=String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0')
      const u=(hour-12)*39.5
      marker.setAttribute('d',`M${u} ${base+23}h-4l4-6 4 6Z`)
      sun.setAttribute('aria-valuenow',hour.toFixed(2));sun.setAttribute('aria-valuetext',label.textContent)
    }
    update()
  }
  api.resize(draw)
  function place(e) {
    const m=scene.getScreenCTM()
    if(!m)return
    const x=(e.clientX-m.e)/m.a, y=(e.clientY-m.f)/m.d
    if(drag.mode==null)drag.mode=Math.abs(y-18)<34&&Math.abs(Math.abs(x)-a)<33?'iris':'sun'
    if(drag.mode==='iris')a=clamp(Math.abs(x),26,85)
    else hour=12+12/Math.PI*Math.asin(clamp(x/radius,-Math.sin(Math.PI/3),Math.sin(Math.PI/3)))
    update()
  }
  api.on(scene,'pointerdown',e=>{if(e.button!==0||drag!==null)return;api.stop();drag={id:e.pointerId};scene.setPointerCapture(drag.id);place(e)})
  api.on(scene,'pointermove',e=>{if(e.pointerId===drag?.id)place(e)})
  api.on(scene,'lostpointercapture',()=>{drag=null})
  api.on(scene,'keydown',e=>{
    if(e.target===iris){
      const size={ArrowLeft:a-2.5,ArrowDown:a-2.5,ArrowRight:a+2.5,ArrowUp:a+2.5,Home:26,End:85}[e.key]
      if(typeof size!=='number')return
      api.stop();e.preventDefault();a=clamp(size,26,85);update();return
    }
    const v={ArrowLeft:hour-.25,ArrowDown:hour-.25,ArrowUp:hour+.25,ArrowRight:hour+.25,Home:8,End:16}[e.key]
    if(typeof v!=='number')return
    api.stop();e.preventDefault();hour=clamp(v,8,16);update()
  })
  function seek(t){
    hour=8+4*(1-Math.cos(t*Math.PI))
    a=clamp(width/2+17*Math.sin(Math.PI*2*t),26,85)
    update()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
