export const meta={
  id:'taglio-di-basilico',title:'Taglio di basilico',kind:'component',ratio:1.55,
  tags:['basil','culinary technique','cutout','texture'],
  use:'Demonstrate a fine crosswise cut by separating an actual basil leaf into narrow strips.',
  interaction:'Sweep along the leaf to cut or reassemble it. Tap for a full pass or advance one strip at a time with the arrow keys.',
  defaults:{paper:'#edb79e',ink:'#312013',accent:'#bfdd63',images:['@kitchen/0'],strips:16,duration:2450}
}
export function mount(root,p,api){
  api.css(`
    .work{position:absolute;inset:0;cursor:ew-resize;user-select:none;touch-action:pan-y;outline-offset:-5px}
    svg{width:100%;height:100%;display:block;overflow:visible;pointer-events:none}
    .shadows{fill:var(--ink);opacity:.2;filter:blur(4px)}
    .green{filter:drop-shadow(1.2px 2.4px 1.4px #1d1b0363)}
    .vertical{cursor:ns-resize;touch-action:none}
  `)
  const n=Math.max(6,Math.min(34,Math.round(Number(p.strips)||16)))
  const work=api.el('div',{class:'work',tabindex:'0',role:'slider','aria-label':'Basil cut into ribbons','aria-valuemin':'0','aria-valuemax':n},root)
  const s=api.svg,svg=s('svg',{'aria-hidden':'true',viewBox:'-396 -247 792 494'},work)
  const defs=s('defs',{},svg)
  const path='M521 92 C534 98 541 120 551 136 Q558 150 562 164 Q578 184 580 205 L582 247 Q587 278 601 302 Q609 320 607 355 Q604 378 604 391 Q602 413 574 438 C561 451 540 464 524 472 L514 471 Q500 454 484 440 C466 420 456 391 451 365 L447 330 Q439 310 445 292 L454 264 Q458 222 473 198 Q483 176 497 161 Q509 131 521 92Z'
  const outline=s('clipPath',{id:'blade'},defs)
  s('path',{d:path},outline)
  const align='scale(1.25) rotate(90) translate(-523 -282)'
  s('path',{id:'shape',d:path,transform:align},defs)
  const board=s('g',{},svg),shadow=s('g',{class:'shadows'},board)
  const foliage=s('g',{class:'green'},board)
  const width=482/n
  const bands=Array.from({length:n},(_,i)=>{
    const x=-241+i*width
    const clip=s('clipPath',{id:'band'+i},defs)
    s('rect',{x:x-.8,y:-214,width:width+1.6,height:428},clip)
    const cut=node=>s('g',{'clip-path':'url(#band'+i+')'},node)
    const dark=s('g',{},shadow)
    s('use',{href:'#shape'},cut(dark))
    const strip=s('g',{},foliage)
    s('use',{href:'#shape',fill:'var(--accent)'},cut(strip))
    const sheet=s('g',{},strip)
    // Each clipping band paints its own image to avoid a stale copy after image decode.
    const leaf=s('g',{transform:align,'clip-path':'url(#blade)'},cut(sheet))
    if(p.images?.[0])s('image',{width:992,height:1240,href:p.images[0],preserveAspectRatio:'xMidYMid slice'},leaf)
    return {i,x:x+width/2,dark,strip,sheet}
  })
  let progress=.43,vertical=false,grab
  const ease=t=>t*t*(3-2*t)
  function pose(t){
    progress=Math.max(0,Math.min(1,t))
    const count=Math.round(progress*n)
    work.setAttribute('aria-valuenow',count)
    work.setAttribute('aria-valuetext',count+' of '+n+' strips separated')
    // The cutting front moves independently of the already relaxed strips.
    const spacing=154/n
    for(const {i,x,strip,dark,sheet} of bands){
      const u=ease(Math.max(0,Math.min(1,(progress*(n+1.6)-i)/2.6)))
      const wave=Math.sin(u*Math.PI)
      const dx=progress*77-u*(n-i-.5)*spacing
      const dy=u*(31*Math.cos(i*1.72)+24*Math.sin(i*.65))-40*wave
      const rotation=u*(9*Math.cos(i*1.26)+4*Math.sin(i*2.7))+6*wave
      const bend=u*(.045+.08*Math.abs(Math.sin(i*1.7)))
      const transform='translate('+(x+dx)+' '+dy+') rotate('+rotation+') scale('+(1-.15*u)+' '+(1-bend)+') translate('+(-x)+' 0)'
      dark.setAttribute('transform','translate('+(6+wave*5)+' '+(7+u*5+wave*14)+') '+transform)
      strip.setAttribute('transform',transform)
      sheet.setAttribute('transform','translate('+(-u*1.25)+' '+(-u*1.55)+')')
    }
  }
  api.resize((w,h)=>{
    vertical=w<h*.9
    work.classList.toggle('vertical',vertical)
    work.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
    svg.setAttribute('viewBox',vertical?'-247 -396 494 792':'-396 -247 792 494')
    board.setAttribute('transform','rotate('+(vertical?75:-15)+')')
  })
  function go(to,ms){
    const from=progress
    api.tween(ms,t=>pose(from+(to-from)*ease(t)))
  }
  api.on(work,'pointerdown',e=>{
    if(grab||e.button!==0)return
    api.stop()
    grab={id:e.pointerId,x:vertical?e.clientY:e.clientX,from:progress}
    work.setPointerCapture(e.pointerId)
  })
  api.on(work,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    const dx=(vertical?e.clientY:e.clientX)-grab.x
    if(Math.abs(dx)>3)grab.moved=true
    if(grab.moved)pose(grab.from+dx/Math.max(1,(vertical?work.clientHeight:work.clientWidth)*.66))
  })
  api.on(work,'pointerup',e=>{
    if(e.pointerId!==grab?.id)return
    if(!grab.moved)go(progress>.72?0:1,p.duration*.7)
    else go(Math.round(n*progress)/n,145)
    grab=null
  })
  for(const key of ['pointercancel','lostpointercapture'])api.on(work,key,e=>{if(e.pointerId===grab?.id)grab=null})
  api.on(work,'keydown',e=>{
    const goal={ArrowLeft:progress-1/n,ArrowRight:progress+1/n,ArrowDown:progress+1/n,ArrowUp:progress-1/n,Home:0,End:1,' ':progress>.72?0:1,Enter:progress>.72?0:1}[e.key]
    if(goal==null)return
    e.preventDefault();go(goal,Math.abs(goal-progress)<.25?190:p.duration*.65)
  })
  function seek(t){pose(t<.25?.43*(1-ease(t*4)):ease((t-.25)/.75))}
  pose(.43)
  return {seek,play(){api.tween(p.duration,seek)}}
}
