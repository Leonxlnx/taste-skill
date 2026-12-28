export const meta={
  id:'naranja-partida',title:'Naranja partida',kind:'component',ratio:1.26,
  tags:['citrus','identity','cutout','type on a path'],
  use:'Open an orchard wordmark into eight photographic wedges.',
  interaction:'Pull from the pith toward the rind, tap the fruit or use the arrow keys to separate the wedges.',
  defaults:{paper:'#162e95',ink:'#fffae7',accent:'#c9ec4d',font:'Anton, Impact, sans-serif',images:['@kitchen/2'],name:'Naranja',variety:'Sanguina',duration:1750}
}
export function mount(root,p,api){
  api.css(`
    .press{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:none;outline-offset:-5px}
    .press:active{cursor:grabbing}
    svg{width:100%;height:100%;display:block;overflow:visible;pointer-events:none}
    .rind{filter:drop-shadow(3px 7px 4px #0003)}
    text{text-transform:uppercase;fill:var(--ink);font:110px var(--font);letter-spacing:5px}
  `)
  const press=api.el('div',{class:'press',role:'slider',tabindex:'0','aria-label':p.name+' '+p.variety+', wedge separation','aria-valuemin':0,'aria-valuemax':100},root)
  const s=api.svg,svg=s('svg',{viewBox:'-500 -500 1000 1000','aria-hidden':'true'},press)
  const defs=s('defs',{},svg)
  const outline=s('clipPath',{id:'fruit-edge'},defs)
  // The cut origin follows the pith, slightly left of the center of the rind.
  s('path',{d:'M439 227 C515 226 582 243 639 276 C690 306 740 338 757 375 Q804 451 801 542 C798 632 744 706 688 764 Q615 833 549 856 C474 876 419 857 337 830 C275 810 218 738 180 668 Q148 613 140 544 Q141 465 163 414 Q177 389 212 355 Q250 293 317 256 Q374 229 439 227Z'},outline)
  const target=s('g',{},svg)
  Array.from({length:8},(_,i)=>s('path',{d:'M0 -7 Q-31 -28 0 -81 Q31 -28 0 -7',transform:'rotate('+i*45+')',fill:i%2?'var(--accent)':'var(--ink)'},target))
  const wordmark=s('g',{},svg)
  for(const [name,path,label,max] of [
    ['upper','M-363 0 A363 363 0 0 1 363 0',p.name,818],
    ['lower','M-456 0 A456 456 0 0 0 456 0',p.variety,980]
  ]){
    s('path',{id:name,d:path},defs)
    const text=s('text',{'text-anchor':'middle'},wordmark)
    const word=String(label||'').trim().toUpperCase().slice(0,32)
    s('textPath',{href:'#'+name,startOffset:'50%',textLength:Math.min(max,word.length*111),lengthAdjust:'spacingAndGlyphs'},text,word)
  }
  for(const sign of [-1,1]){
    const leaves=s('g',{transform:'translate('+sign*408+' 0) scale('+sign+' 1)',fill:'var(--accent)'},wordmark)
    for(const angle of [-32,32]){
      const group=s('g',{transform:'rotate('+angle+')'},leaves)
      s('path',{d:'M-40 0 Q-17 -41 50 0 Q-7 32 -40 0'},group)
      s('path',{d:'M-41 0 L23 -2 L-39 4',fill:'var(--paper)'},group)
    }
  }
  const fruit=s('g',{class:'rind'},svg)
  const directions=[-138,-88,-45,-6,32,76,121,172,222]
  const point=degrees=>[450+610*Math.cos(degrees*Math.PI/180),535+610*Math.sin(degrees*Math.PI/180)]
  const cuts=directions.slice(1).map((deg,i)=>{
    const a=directions[i],b=deg,mid=(a+b)*Math.PI/360
    const clip=s('clipPath',{id:'cut'+i},defs)
    s('path',{d:'M450 535 L'+point(a)+' L'+point(b)+' Z'},clip)
    const mover=s('g',{},fruit)
    const segment=s('g',{transform:'scale(.868) translate(-450 -535)','clip-path':'url(#cut'+i+')'},mover)
    const slice=s('g',{'clip-path':'url(#fruit-edge)'},segment)
    s('rect',{width:900,height:1200,fill:'var(--accent)'},slice)
    if(p.images?.[0])s('image',{href:p.images[0],width:900,height:1200,preserveAspectRatio:'xMidYMid slice'},slice)
    return {mover,mid}
  })
  let amount=0,grab
  function pose(t){
    amount=Math.max(0,Math.min(1,t))
    const x=amount,spin=x*103
    press.setAttribute('aria-valuenow',Math.round(x*100))
    wordmark.setAttribute('transform','scale('+(1-.675*x)+')')
    wordmark.setAttribute('opacity',Math.max(0,1-x*8,1-(1-x)*15))
    target.setAttribute('transform','rotate('+(-spin)+') scale('+x+')')
    fruit.setAttribute('transform','rotate('+(spin-4)+')')
    for(const [i,{mover,mid}] of cuts.entries()){
      const radius=14+x*162+Math.sin(Math.PI*x)*((i%3)*16-17)
      const scale=1-.105*x
      mover.setAttribute('transform','translate('+Math.cos(mid)*radius+' '+Math.sin(mid)*radius+') rotate('+(x*(i%2?-1:1)*3)+') scale('+scale+')')
    }
  }
  const ease=t=>t*t*t*(10+t*(-15+6*t))
  function seek(t){pose(ease(t))}
  function settle(end,duration=p.duration*.52){
    const from=amount
    api.tween(duration,t=>pose(from+(end-from)*ease(t)))
  }
  api.on(press,'pointerdown',e=>{
    if(grab||e.button!==0)return
    api.stop()
    const r=press.getBoundingClientRect()
    const distance=event=>Math.hypot(event.clientX-r.left-r.width/2,event.clientY-r.top-r.height/2)
    grab={id:e.pointerId,distance,origin:distance(e),start:amount,size:Math.max(1,Math.min(r.width,r.height)*.24),moved:false}
    press.setPointerCapture(e.pointerId)
  })
  api.on(press,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    const dr=grab.distance(e)-grab.origin
    if(Math.abs(dr)>3)grab.moved=true
    if(grab.moved)pose(grab.start+dr/grab.size)
  })
  api.on(press,'pointerup',e=>{
    if(e.pointerId!==grab?.id)return
    if(!grab.moved)settle(amount<.5?1:0)
    grab=null
  })
  for(const name of ['pointercancel','lostpointercapture'])api.on(press,name,e=>{if(e.pointerId===grab?.id)grab=null})
  api.on(press,'keydown',e=>{
    const goal={ArrowLeft:amount-.1,ArrowRight:amount+.1,ArrowDown:amount-.1,ArrowUp:amount+.1,Home:0,End:1,Enter:amount<.5?1:0,' ':amount<.5?1:0}[e.key]
    if(goal==null)return
    e.preventDefault();settle(Math.max(0,Math.min(1,goal)),Math.abs(goal-amount)>.4?p.duration*.55:125)
  })
  pose(0)
  return {seek,play(){settle(amount>.5?0:1,p.duration)}}
}
