export const meta={
  id:'atlas-elastic',title:'Atlas elastic',kind:'component',ratio:1.43,
  tags:['mesh warp','optical art','poster','distortion'],
  use:'Bend a radial screen print around a movable mesh pin while keeping the four trimmed edges fixed.',
  interaction:'Pull the square pin across the print, or place it with the arrow keys. Press Home to flatten the mesh.',
  defaults:{paper:'#ecc8e4',ink:'#211332',accent:'#fa492e',stock:'#fff2d6',pin:[.64,.39],duration:3700}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none} .warp{cursor:move;touch-action:none;outline:none} .warp:focus-visible .rim{stroke-width:6} .warp:active .tip{visibility:hidden}')
  const svg=api.svg('svg',{viewBox:'0 0 600 420','aria-label':'Radial print mesh'},root)
  const tray=api.svg('g',{transform:'translate(58 43) rotate(-4 242 167)',class:'warp',tabindex:0,role:'group','aria-label':'Move the mesh pin horizontally or vertically'},svg)
  const W=484,H=334,blue='#1186ff',ink='var(--ink)'
  const box=(g,a)=>api.svg('rect',{width:W,height:H,...a},g)
  box(tray,{x:-2,y:6,fill:ink,opacity:.18})
  box(tray,{fill:p.stock})
  const clip=api.svg('clipPath',{id:'atlas-print-mask'},tray)
  box(clip,{})
  const art=api.svg('g',{'clip-path':'url(#atlas-print-mask)'},tray)
  const path=(g,a)=>api.svg('path',a,g)
  const rays=path(art,{fill:ink,stroke:ink,'stroke-width':.45})
  const flare=path(art,{fill:'var(--accent)','fill-rule':'evenodd'})
  const dot=path(art,{fill:p.stock})
  const spokes=path(art,{fill:ink})
  const mesh=path(art,{stroke:blue,'stroke-width':1.05,fill:'none',opacity:.88})
  box(tray,{class:'rim',fill:'none',stroke:blue,'stroke-width':1.65})
  for(const x of [0,W/2,W])for(const y of [0,H/2,H])if(x!==W/2||y!==H/2){
    api.svg('rect',{x:x-4,y:y-4,width:8,height:8,fill:'white',stroke:blue,'stroke-width':1.75},tray)
  }
  const pin=api.svg('g',{'pointer-events':'none'},tray)
  path(pin,{d:'M-24 0H24M0 -24V24',fill:'none',stroke:'#fff','stroke-width':1.35})
  api.svg('rect',{x:-7,y:-7,width:14,height:14,fill:blue,stroke:'#fff','stroke-width':2.8},pin)
  const tip=api.svg('g',{class:'tip',transform:'translate(5 6) rotate(-8)'},pin)
  path(tip,{d:'M0 0 3 33 11 25 18 39 25 35 17 22 30 21Z',fill:'#141221',stroke:'#fff','stroke-width':2.8,'stroke-linejoin':'round'})
  const pi=Math.PI
  // Precompute envelope weights for every outline so ink and mesh stay registered.
  function point(x,y){
    return [x,y,Math.sin(pi*Math.min(1,Math.max(0,x/W)))*Math.sin(pi*Math.min(1,Math.max(0,y/H)))]
  }
  function polar(angle,r){return point(W/2+r*Math.cos(angle),H/2+r*Math.sin(angle))}
  const series=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
  const ring=r=>series(112,u=>polar(2*pi*u,r))
  const blades=[],grid=[],core=[]
  for(let i=0;i<15;i++){
    const a=2*pi*i/15
    blades.push([...series(34,u=>polar(a+.38*u,42+272*u)),...series(34,u=>polar(a+pi/15+.38*(1-u),314-272*u))])
  }
  for(let i=0;i<9;i++){
    const a=i*2*pi/9
    core.push([polar(a,5),...series(9,u=>polar(a+pi*u/9,49)),polar(a+pi/9,5)])
  }
  for(let i=1;i<6;i++)grid.push(series(32,t=>point(W*i/6,t*H)))
  for(let i=1;i<4;i++)grid.push(series(36,t=>point(t*W,H*i/4)))
  const shapes=[[rays,blades],[flare,[ring(125),ring(103),ring(87)]],[dot,[ring(55)]],[spokes,core],[mesh,grid]]
  const limit=x=>Math.max(-.275,Math.min(.275,x))
  const start=[limit((Number(p.pin?.[0])||.5)-.5),limit((Number(p.pin?.[1])||.5)-.5)]
  let dx=0,dy=0
  function render(a,b){
    dx=limit(a);dy=limit(b)
    const convert=([x,y,w])=>(x+dx*W*w).toFixed(2)+','+(y+dy*H*w).toFixed(2)
    for(const [target,sets] of shapes){
      target.setAttribute('d',sets.map(pts=>'M'+pts.map(convert).join('L')+(target===mesh?'':'Z')).join(''))
    }
    pin.setAttribute('transform','translate('+((.5+dx)*W)+' '+((.5+dy)*H)+')')
  }
  let drag=null
  function move(e){
    if(drag!==e.pointerId)return
    const v=svg.createSVGPoint()
    v.x=e.clientX;v.y=e.clientY
    const pt=v.matrixTransform(tray.getScreenCTM().inverse())
    render(pt.x/W-.5,pt.y/H-.5)
  }
  api.on(tray,'pointerdown',e=>{
    if(e.button!==0||drag!==null)return
    api.stop();drag=e.pointerId;tray.setPointerCapture(drag);move(e)
  })
  api.on(tray,'pointermove',move)
  api.on(tray,'lostpointercapture',()=>{drag=null})
  api.on(tray,'keydown',e=>{
    const d=e.shiftKey ? .05:.0125,k=e.key
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Home'].includes(k))return
    api.stop();e.preventDefault()
    if(k==='Home')render(0,0)
    else render(dx+d*((k==='ArrowRight')-(k==='ArrowLeft')),dy+d*((k==='ArrowDown')-(k==='ArrowUp')))
  })
  function seek(t){
    const u=.5-.5*Math.cos(t*pi)
    const a=2*pi*u
    render(start[0]*Math.cos(a)-.17*Math.sin(a),start[1]*Math.cos(a)-.2*Math.sin(a))
  }
  render(...start)
  return {seek,play(){api.tween(p.duration,seek)}}
}
