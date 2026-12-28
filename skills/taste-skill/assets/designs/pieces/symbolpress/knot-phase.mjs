export const meta = {
  id:'knot-phase',title:'Knot phase',kind:'component',
  tags:['creative technology','optics','kinetic typography','projection'],
  use:'Rotate a sound or design studio’s woven signature in three dimensions.',
  interaction:'Drag to spin the ribbon. Tap for another orientation, or use the arrow keys to turn it.',
  ratio:1.55,
  defaults:{paper:'#151731',ink:'#f3ede9',accent:'#ace6e5',font:'"Unbounded","Arial Black",sans-serif',text:'Knot',duration:2380}
}
export function mount(root,p,api){
  api.css(`
    .coil{position:absolute;inset:0;cursor:grab;touch-action:pan-y;user-select:none;outline-offset:-6px}
    .coil[aria-grabbed=true]{cursor:grabbing}
    svg{width:100%;height:100%;display:block}
  `)
  const stage=api.el('div',{class:'coil',role:'slider',tabindex:'0','aria-label':p.text+' ribbon rotation','aria-valuemin':'0','aria-valuemax':'360'},root)
  const svg=api.svg('svg',{'aria-hidden':'true',viewBox:'-600 -391 1200 782'},stage)
  const layer=()=>api.svg('g',{stroke:'var(--accent)','stroke-width':2.65,'stroke-linejoin':'round',fill:'var(--paper)'},svg)
  const back=layer()
  const brand=api.svg('text',{x:-10,y:98,'font-weight':800,'letter-spacing':'-.065em',lengthAdjust:'spacingAndGlyphs',textLength:1035,'text-anchor':'middle',fill:'currentColor'},svg,p.text)
  const front=layer()
  const count=114
  const paths=Array.from({length:count},()=>api.svg('path',{},back))
  const top=Array.from({length:count},()=>api.svg('path',{},front))
  const {sin,cos,PI}=Math
  const turn=2*PI
  let angle=0,tilt=0,hold=null,portrait=false
  // Each cross section is projected at four corners. Sort by camera depth before painting.
  function draw(a,b){
    angle=a;tilt=b
    const ay=.29+a, ax=.36+b
    const sy=sin(ay),cy=cos(ay),sx=sin(ax),cx=cos(ax)
    const rotation=-.21+.18*sin(2*a)
    const sa=sin(rotation),ca=cos(rotation)
    const scale=portrait?106:99
    const project=(x,y,z)=>{
      const u=x*cy+z*sy,v=z*cy-x*sy
      const w=y*cx-v*sx,d=v*cx+y*sx
      const k=scale*11/(11-d)
      return [k*(u*ca-w*sa),k*(u*sa+w*ca),d]
    }
    const rings=[]
    for(let i=0;i<count;i++){
      const t=turn*i/count
      const x=sin(t)+1.85*sin(2*t),y=cos(t)-1.85*cos(2*t),z=.97*sin(3*t)
      const dx=cos(t)+3.7*cos(2*t),dy=-sin(t)+3.7*sin(2*t)
      const length=Math.hypot(dx,dy)
      const twist=1.5*t+.53*sin(a)+.21
      const U=.56*cos(twist),V=.56*sin(twist)
      const corners=[[-U-.43*V,-V+.43*U],[U-.43*V,V+.43*U],[U+.43*V,V-.43*U],[-U+.43*V,-V-.43*U]]
      const points=corners.map(([l,h])=>project(x-l*dy/length,y+l*dx/length,z+h))
      const local=points.map(([X,Y])=>X.toFixed(2)+' '+Y.toFixed(2))
      const d='M'+local.join('L')+'Z'
      const depth=points.reduce((s,v)=>s+v[2],0)*.25
      rings.push({d,depth})
    }
    rings.sort((u,v)=>u.depth-v.depth)
    let cut=0
    while(cut<rings.length&&rings[cut].depth<1.37)cut++
    for(let i=0;i<count;i++){
      paths[i].setAttribute('d',i<cut?rings[i].d:'')
      top[i].setAttribute('d',i>=cut?rings[i].d:'')
    }
    const degrees=a===turn?360:Math.round((a%turn+turn)%turn*360/turn)
    stage.setAttribute('aria-valuenow',degrees)
    stage.setAttribute('aria-valuetext',degrees+' degrees')
  }
  function seek(t){draw(turn*(t*t*(3-2*t)),.61*sin(t*turn))}
  function animate(by){
    const from=angle,b=tilt
    api.tween(p.duration*Math.min(1,.32+Math.abs(by)/turn),t=>{
      const e=t*t*(3-2*t)
      draw(from+by*e,b*(1-e)+Math.abs(by)/turn*.61*sin(t*turn))
    })
  }
  function release(){hold=null;stage.setAttribute('aria-grabbed','false')}
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop()
    hold={id:e.pointerId,x:e.clientX,y:e.clientY,a:angle,b:tilt,w:Math.max(1,stage.getBoundingClientRect().width)}
    stage.setPointerCapture(e.pointerId)
    stage.setAttribute('aria-grabbed','true')
  })
  api.on(stage,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    const dx=(e.clientX-hold.x)/hold.w,dy=(e.clientY-hold.y)/hold.w
    draw(hold.a+dx*turn,Math.max(-1,Math.min(1,hold.b-3*dy)))
  })
  api.on(stage,'pointerup',e=>{
    if(hold?.id!==e.pointerId)return
    if(Math.hypot(e.clientX-hold.x,e.clientY-hold.y)<5)animate(turn/3)
    release()
  })
  api.on(stage,'lostpointercapture',release)
  api.on(stage,'keydown',e=>{
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key]
    if(delta){e.preventDefault();api.stop();draw(angle+delta*turn/24,tilt)}
    else if(e.key==='Home'||e.key==='End'){e.preventDefault();api.stop();draw(e.key==='Home'?0:turn,0)}
    else if(e.key==='Enter'||e.key===' '){e.preventDefault();animate(turn/3)}
  })
  api.resize((w,h)=>{
    portrait=w<1.17*h
    svg.setAttribute('viewBox',portrait?'-447 -520 894 1040':'-600 -391 1200 782')
    const s=Math.min(portrait?241:310,(portrait?1010:1350)/Math.max(1,String(p.text).length))
    brand.setAttribute('textLength',portrait?792:1035)
    brand.setAttribute('font-size',s)
    brand.setAttribute('y',s*.34)
    draw(angle,tilt)
  })
  return {seek,play:()=>animate(turn)}
}
