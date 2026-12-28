export const meta={
  id:'oblique-diptych',title:'Oblique diptych',kind:'component',
  tags:['architecture','lenticular','folding','comparison'],
  use:'Compare two elevations printed on opposite faces of a concertina relief.',
  interaction:'Drag from side to side to change the viewing angle. Hold at either edge for a flat print. Tap to turn the relief, or use the arrow keys.',
  ratio:1.55,
  defaults:{
    paper:'#CCD755',ink:'#0A1D22',accent:'#FCFFD1',
    images:['@city/3','@city/8'],duration:2950
  }
}

export function mount(root,p,api){
  api.css(`
    .diptych{position:absolute;inset:0;outline:none;cursor:ew-resize;touch-action:pan-y pinch-zoom;user-select:none;-webkit-tap-highlight-color:transparent}
    .diptych:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}
    .diptych svg{height:100%;width:100%;display:block;pointer-events:none}
    .crease{fill:none;stroke:var(--accent);stroke-opacity:.56;stroke-width:.7;vector-effect:non-scaling-stroke}
  `)
  const stage=api.el('div',{class:'diptych',tabindex:'0',role:'slider','aria-label':'Concertina viewing angle. '+meta.interaction,
    'aria-valuemin':'0','aria-valuemax':'100','aria-orientation':'horizontal'},root)
  const svg=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},stage)
  const defs=api.svg('defs',{},svg)
  const cut=api.svg('clipPath',{id:'concertina-facet',clipPathUnits:'userSpaceOnUse'},defs)
  const cell=api.svg('rect',{},cut)
  const colors=['var(--ink)','var(--accent)']
  for(let side=0;side<2;side++){
    const grad=api.svg('linearGradient',{id:'fold-shade-'+side,x1:side?'100%':'0%',x2:side?'0%':'100%',y1:'0%',y2:'0%'},defs)
    for(const [offset,color,opacity] of [[0,0,.38],[.25,0,.13],[.78,1,.03],[1,1,.16]]){
      api.svg('stop',{offset,'stop-color':colors[color],'stop-opacity':opacity},grad)
    }
  }
  const shadow=api.svg('path',{fill:'var(--ink)',opacity:'.32'},svg)
  const book=api.svg('g',{},svg)
  const photos=p.images?.length?p.images:[]
  const folds=9
  const panels=Array.from({length:folds},()=>[0,1].map(side=>{
    const node=api.svg('g',{'clip-path':'url(#concertina-facet)'},book)
    const under=api.svg('rect',{fill:'var(--ink)'},node)
    const print=api.svg('image',{href:photos[side%photos.length],preserveAspectRatio:'xMidYMid slice'},node)
    const shade=api.svg('rect',{fill:'var(--ink)'},node)
    const grain=api.svg('rect',{fill:'url(#fold-shade-'+side+')'},node)
    return {node,under,print,shade,grain}
  }))
  const creases=api.svg('path',{class:'crease'},book)
  const clamp=x=>Math.min(1,Math.max(-1,x))
  const rest=.772
  let w=1,h=1,sx=1,sy=1,strip=1,angle=-rest,bend=0,hand=null

  // The valley of each pleat is shared by its two neighbouring peaks.
  // One strip of each photograph is projected onto the corresponding facet.
  function draw(){
    const bearing=Math.atan(angle*.82)
    const pitch=.345*Math.sqrt(Math.max(0,1-angle*angle))
    const scale=.94+.06*Math.cos(bearing)
    const depth=strip*.61*Math.cos(bearing)*Math.sin(pitch)
    const slope=scale*Math.sin(bearing)*Math.sin(pitch)*.82
    const height=sy*Math.cos(pitch)
    const left=(w-sx*scale)/2
    const top=(h-height)/2-slope*sx/2-depth*.5-h*.018
    const ridge=[],edge=[]
    let lines=''
    for(let i=0;i<folds;i++){
      const x0=left+i*strip*scale,y0=top+i*strip*slope
      const x1=x0+strip*scale,y1=y0+strip*slope
      const view=clamp(angle+bend*Math.sin((i+.5)*Math.PI/folds)*.28)
      const xm=x0+(x1-x0)*(.5-.5*view)
      const ym=(y0+y1)/2+depth
      ridge.push([x0,y0],[xm,ym])
      edge.push([x0,y0+height],[xm,ym+height])
      if(i===folds-1){ridge.push([x1,y1]);edge.push([x1,y1+height])}
      lines+=`M${xm} ${ym}v${height}`
      for(let j=0;j<2;j++){
        const [xa,ya,xb,yb]=j===0?[x0,y0,xm,ym]:[xm,ym,x1,y1]
        const panel=panels[i][j]
        const visible=(xb-xa)/(strip*scale)
        const opacity=Math.max(0,1-visible)
        panel.node.style.display=visible<.003?'none':''
        panel.node.setAttribute('transform',`matrix(${(xb-xa+.42)/strip} ${(yb-ya)/strip} 0 ${height/sy} ${xa} ${ya})`)
        panel.shade.setAttribute('opacity',.52*opacity**1.5)
        panel.grain.setAttribute('opacity',Math.min(1,3.8*opacity))
      }
    }
    creases.setAttribute('d',lines)
    creases.setAttribute('opacity',Math.min(1,4*(1-Math.abs(angle))))
    shadow.setAttribute('d','M'+ridge.concat(edge.reverse()).map(v=>v.join(' ')).join('L')+'Z')
    shadow.setAttribute('transform',`translate(${-angle*sy*.036} ${sy*(.05+.042*Math.cos(bearing))})`)
    stage.setAttribute('aria-valuenow',Math.round((angle+1)*50))
  }
  api.resize((width,height)=>{
    w=Math.max(1,width)
    h=Math.max(1,height)
    sx=Math.min(w*.826,h*1.48)
    sy=Math.min(h*.692,sx*1.115)
    strip=sx/folds
    svg.setAttribute('viewBox',`0 0 ${w} ${h}`)
    cell.setAttribute('width',strip)
    cell.setAttribute('height',sy)
    shadow.style.filter=`blur(${sy*.055}px)`
    panels.forEach((pair,i)=>{
      for(const panel of pair){
        panel.print.setAttribute('x',-i*strip)
        panel.print.setAttribute('width',sx)
        panel.print.setAttribute('height',sy)
        for(const plane of [panel.under,panel.shade,panel.grain]){
          plane.setAttribute('width',strip)
          plane.setAttribute('height',sy)
        }
      }
    })
    draw()
  })

  function turn(target,ms){
    api.stop()
    const start=angle,curl=bend
    api.tween(ms,t=>{
      const u=t*t*t*(10+t*(-15+6*t))
      angle=start+(target-start)*u
      bend=api.reduced?0:curl*(1-u)-(target-start)*.46*Math.sin(t*Math.PI)**2
      draw()
    })
  }
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    hand={id:e.pointerId,x:e.clientX,angle,moved:false}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(!hand||hand.id!==e.pointerId)return
    const dx=e.clientX-hand.x
    if(!hand.moved&&Math.abs(dx)<4)return
    hand.moved=true
    const previous=angle
    angle=clamp(hand.angle+dx*3.1/sx)
    bend=api.reduced?0:clamp((previous-angle)*4)*(1-angle*angle)
    draw()
  })
  function release(e){
    if(!hand||hand.id!==e.pointerId)return
    const flip=!hand.moved&&e.type==='pointerup'
    hand=null
    const side=angle<0?-1:1
    turn(side*(flip?-rest:rest),flip?1190:620)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,release)
  api.on(stage,'keydown',e=>{
    const targets={ArrowLeft:-rest,ArrowRight:rest,Home:-1,End:1,Enter:angle<0?rest:-rest,' ':angle<0?rest:-rest}
    if(!Object.hasOwn(targets,e.key))return
    e.preventDefault()
    turn(targets[e.key],910)
  })
  function seek(t){
    const progress=t*t*t*(10+t*(-15+6*t))
    angle=clamp(-rest+2*rest*progress-.27*Math.sin(2*Math.PI*t)*Math.sin(t*Math.PI)**2)
    bend=api.reduced?0:-.77*Math.sin(t*Math.PI)**4
    draw()
  }
  function play(){api.tween(p.duration,seek)}
  return {seek,play}
}
