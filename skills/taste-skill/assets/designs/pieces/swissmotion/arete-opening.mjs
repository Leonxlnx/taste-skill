export const meta={
  id:'arete-opening',title:'Arête opening',kind:'component',ratio:1.47,
  tags:['architecture','aperture','identity','portfolio'],
  use:'Open an architecture studio’s A to expose a photographic project plate.',
  interaction:'Pull the opening sideways, tap to open or close, or use the arrow keys to position the rafters.',
  defaults:{paper:'#193acd',ink:'#fafaf0',accent:'#e1fd6a',font:'Archivo, Arial, sans-serif',studio:'Arête',project:'Escalier solaire',place:'Lisbonne',images:['@city/2'],duration:1120}
}

export function mount(root,p,api) {
  api.css(`
    .plate{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;outline-offset:-5px}
    .plate:focus-visible{outline:3px solid var(--accent);outline-offset:-5px}
    .section{position:absolute;inset:0 0 23%;overflow:hidden;background:var(--ink);pointer-events:none}
    .section img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.05);transform-origin:50% 62%}
    .section svg{position:absolute;inset:0;width:100%;height:100%}
    .credit{position:absolute;inset:77% 3.8% 0;display:flex;align-items:center;justify-content:space-between;gap:4%;font-weight:700;letter-spacing:-.061em;line-height:1;pointer-events:none}
    .credit span,.credit b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .credit b{font-size:min(15.6cqh,15.2cqw);font-weight:800;letter-spacing:-.074em;max-width:52%;padding:.08em .06em .12em 0}
    .job{min-width:0;text-align:right;font-size:min(5.4cqh,5.6cqw);letter-spacing:-.042em;line-height:1.05;max-width:47%}
    .job span+span{color:var(--accent)}
    @container (aspect-ratio < 4/5){
      .section{bottom:28%}
      .credit{top:72%;display:grid;align-content:center;justify-content:stretch;gap:1.5cqh}
      .credit b{font-size:min(23cqw,14cqh);max-width:100%;padding:0 0 .025em}
      .job{display:flex;align-items:baseline;gap:.45em;max-width:100%;text-align:left;font-size:min(6.6cqw,5.8cqh)}
    }
  `)
  const slider=api.el('div',{class:'plate',role:'slider',tabindex:'0','aria-label':p.studio+' · '+p.project,'aria-valuemin':'0','aria-valuemax':'100','aria-orientation':'horizontal'},root)
  const scene=api.el('div',{class:'section','aria-hidden':'true'},slider)
  const photograph=api.el('img',{src:p.images?.[0],alt:'',draggable:'false'},scene)
  const elevation=api.svg('svg',{viewBox:'0 0 1000 600',preserveAspectRatio:'none'},scene)
  const roof=api.svg('g',{},elevation)
  // Extend the pediment beyond the plate so the two edges never separate at the ridge.
  api.svg('path',{fill:'var(--paper)',d:'M-920 -240H1920V2000H1810L500 171L-810 2000H-920Z'},roof)
  api.svg('path',{fill:'var(--ink)',d:'M-1058 2000L408 32H592L2058 2000H1793L500 206L-793 2000Z'},roof)
  api.svg('path',{fill:'var(--accent)',d:'M500 206L1793 2000H1768L487 224Z'},roof)
  const credit=api.el('div',{class:'credit'},slider)
  api.el('b',{},credit,p.studio)
  const caption=api.el('div',{class:'job'},credit)
  api.el('span',{},caption,p.project)
  api.el('span',{},caption,p.place)
  let amount=0,grab=null
  const clamp=x=>Math.max(0,Math.min(x,1))
  function position(v) {
    amount=clamp(v)
    // The ridge travels faster than the eaves as it clears the upper crop.
    const scale=1+.8*amount
    roof.setAttribute('transform',`translate(500 ${206-962*amount*amount}) scale(${scale} ${1+.9*amount}) translate(-500 -206)`)
    photograph.style.transform=`scale(${1+.26*(1-amount)}) translateY(${4*(1-amount)}%)`
    const percent=Math.round(amount*100)
    slider.setAttribute('aria-valuenow',percent)
    slider.setAttribute('aria-valuetext',percent+'% open')
  }
  function move(to) {
    const start=amount
    api.tween(p.duration*(.38+.62*Math.abs(to-start)),t=>position(start+(to-start)*t*t*(3-2*t)))
  }
  api.on(slider,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    grab={x:e.clientX,from:amount,id:e.pointerId,moved:false}
    slider.setPointerCapture(e.pointerId)
  })
  api.on(slider,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    const dx=e.clientX-grab.x
    if(Math.abs(dx)>4)grab.moved=true
    if(grab.moved)position(grab.from+dx/(Math.max(1,slider.clientWidth)*.65))
  })
  api.on(slider,'pointerup',e=>{
    if(e.pointerId!==grab?.id)return
    if(!grab.moved)move(amount>=.5?0:1)
    grab=null
  })
  api.on(slider,'lostpointercapture',()=>{grab=null})
  api.on(slider,'keydown',e=>{
    const goal={ArrowRight:amount+.1,ArrowUp:amount+.1,ArrowLeft:amount-.1,ArrowDown:amount-.1,Home:0,End:1,Enter:+(amount<.5),' ':+(amount<.5)}[e.key]
    if(goal==null)return
    e.preventDefault()
    if([' ','Enter','Home','End'].includes(e.key))move(goal)
    else {api.stop();position(goal)}
  })
  function seek(t){position(t*t*t*(10+t*(-15+6*t)))}
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
