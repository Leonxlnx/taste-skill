export const meta = {
  id:'saturn-turnover',title:'Saturn turnover',kind:'component',ratio:1.16,
  tags:['Swiss typography','rotation','Saturn','photographic negative'],
  use:'Pair two names on opposite edges of a single print. Cassini’s photograph of Saturn’s rings serves as the diagonal between the lines.',
  interaction:'Turn the print by its rim. Tap, press Space or use the arrow keys to bring the other line upright.',
  defaults:{paper:'#edfa48',ink:'#101110',accent:'#f33929',font:'Archivo, Arial, sans-serif',
    images:['@cosmos/1'],names:['Saturn','Cassini'],duration:1650}
}

export function mount(root,p,api){
  api.css(`
    .turnover{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;overflow:hidden}
    .turnover:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
    .turnover:active{cursor:grabbing}
    .press{position:absolute;top:50%;left:50%;aspect-ratio:1;background:var(--paper);pointer-events:none}
    .press img,.press svg{position:absolute;inset:0;width:100%;height:100%}
    .press img{object-fit:cover;filter:grayscale(1) contrast(1.13) invert(1);mix-blend-mode:multiply}
    .press text{font-family:var(--font);font-weight:770;letter-spacing:-.08em;fill:var(--ink);font-kerning:normal}
    .press path{fill:var(--accent)}
    .press svg{overflow:visible}
  `)
  const names=p.names.length?p.names:meta.defaults.names
  const scene=api.el('div',{class:'turnover',role:'button',tabindex:'0'},root)
  const plate=api.el('div',{class:'press','aria-hidden':'true'},scene)
  api.el('img',{src:p.images[0],alt:'',draggable:false},plate)
  const print=api.svg('svg',{viewBox:'0 0 1000 1000'},plate)
  function word(i,x,y,angle,length,size){
    const str=String(names[i%names.length])
    api.svg('text',{transform:'translate('+x+' '+y+') rotate('+angle+')',
      'text-anchor':'middle',textLength:length,lengthAdjust:'spacingAndGlyphs',
      'font-size':Math.min(size,length*2.35/Math.max(1,str.length))},print,str)
  }
  word(0,434,329,-17.9,545,183)
  word(1,604,762,155.8,374,103)
  // Two solid cut-paper pointers, set parallel to the ring edges.
  const arrow='M-38 -8H6L-12 -26L0 -38L38 0L0 38L-12 26L6 8H-38Z'
  api.svg('path',{d:arrow,transform:'translate(766 154) rotate(-17.9)'},print)
  api.svg('path',{d:arrow,transform:'translate(349 884) rotate(155.8) scale(.71)'},print)
  let spin=0,from,index=0,side=1,w=0,h=0
  const pi=Math.PI
  function pose(a){
    spin=a
    const lift=Math.sin(a)**2
    const scale=1-.155*lift
    plate.style.transform='translate(-50%,-50%) rotate('+a+'rad) scale('+scale+')'
  }
  function select(side,emit){
    const next=((side%2)+2)%2
    if(emit&&next!==index)root.dispatchEvent(new CustomEvent('select',{detail:{index:next},bubbles:true,composed:true}))
    index=next
    scene.setAttribute('aria-label',names[index%names.length]+' upright. Turn to '+names[(1-index)%names.length])
  }
  api.resize((width,height)=>{
    w=width;h=height
    side=Math.min(Math.max(w,h)*1.01,Math.min(w,h)*1.21)
    plate.style.width=side+'px';pose(spin)
  })
  function settle(turn){
    const a=spin,b=turn*pi
    select(turn,true)
    api.tween(310+Math.min(1,Math.abs(b-a)/pi)*480,u=>pose(a+(b-a)*(1-(1-u)**4)))
  }
  api.on(scene,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();scene.setPointerCapture(e.pointerId)
    const b=scene.getBoundingClientRect()
    const cx=b.left+b.width/2,cy=b.top+b.height/2
    from={x:e.clientX,y:e.clientY,id:e.pointerId,cx,cy,spin,
      near:Math.hypot(e.clientX-cx,e.clientY-cy)<.15*side,
      angle:Math.atan2(e.clientY-cy,e.clientX-cx),moved:false}
  })
  api.on(scene,'pointermove',e=>{
    if(from?.id!==e.pointerId)return
    const dx=e.clientX-from.x,dy=e.clientY-from.y
    if(Math.hypot(dx,dy)>4)from.moved=true
    if(!from.moved)return
    if(from.near){pose(from.spin+dx*pi/(.55*side));return}
    const a=Math.atan2(e.clientY-from.cy,e.clientX-from.cx)
    const delta=a-from.angle
    pose(spin+Math.atan2(Math.sin(delta),Math.cos(delta)))
    from.angle=a
  })
  api.on(scene,'pointerup',e=>{
    if(from?.id!==e.pointerId)return
    const delta=spin-from.spin
    const n=Math.round(from.spin/pi)
    const goal=!from.moved?n+1:Math.abs(delta)>.28&&Math.abs(delta)<pi*.5?n+Math.sign(delta):Math.round(spin/pi)
    from=null;settle(goal)
  })
  api.on(scene,'lostpointercapture',()=>{if(from){from=null;settle(Math.round(spin/pi))}})
  api.on(scene,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,' ':1,Enter:1}[e.key]
    if(!d)return
    e.preventDefault();if(!e.repeat)settle(Math.round(spin/pi)+d)
  })
  // Assistive technology may activate role=button via a synthetic click.
  api.on(scene,'click',e=>{if(e.detail===0)settle(Math.round(spin/pi)+1)})
  function seek(t){pose(pi*t*t*t*(10+t*(6*t-15)));select(t<.5?0:1,false)}
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
