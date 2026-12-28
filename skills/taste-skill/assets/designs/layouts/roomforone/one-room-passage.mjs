export const meta={
  id:'one-room-passage',title:'A clear passage',brand:'One Room',role:'feature',kind:'layout',ratio:1.55,
  tags:['storage','interiors','floor plan','comparison'],parts:['burr-tambour'],
  use:'Compare the passage in front of a tambour cabinet with the same space taken up by a hinged door.',
  interaction:'Pull the hatched wall or focus the plan and use the arrow keys to set your gap. Slide the brass grips on the record cabinet to open it.',
  defaults:{
    brandName:'One Room',font:'Archivo, sans-serif',paper:'#10382e',ink:'#f1f3b3',accent:'#bf552e',
    room:'#687867',shadow:'#211411',timber:'#b65331',title:'The Loop sideboard',product:'Loop',handle:'Move the wall',
    copy:'The slats roll around the sides, leaving the full passage clear.',comparison:'A {leaf} cm hinged door would leave {space} cm.',
    passage:94,door:60,duration:2450
  }
}

export function mount(root,p,api){
  const name=String(p.brandName??'').trim()||meta.brand
  const leaf=Math.min(68,Math.max(34,Math.round(Number(p.door)||60)))
  const min=Math.max(68,leaf+2),max=130
  const limit=x=>Math.round(Math.max(min,Math.min(max,x)))
  const start=limit(Number(p.passage)||94)
  api.css(`
    .study{position:absolute;inset:0;background:var(--paper);color:var(--ink);font-family:var(--font)}
    .alcove{position:absolute;inset:0 40% 0 0;overflow:hidden;border-radius:0 63% 0 45% / 0 35% 0 30%;isolation:isolate}
    .record{position:absolute;inset:0}
    .folio{position:absolute;inset:6.5% 4.65% 6.5% 64%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
    .folio h2{margin:0;font:610 min(3.7cqw,6.6cqh)/.97 var(--font);letter-spacing:-.069em;text-wrap:balance;overflow-wrap:anywhere}
    .folio p{font:420 min(1.95cqw,3.55cqh)/1.12 'Newsreader',Georgia,serif;text-wrap:pretty;letter-spacing:-.022em;max-width:28ch;margin:0;overflow-wrap:anywhere}
    .folio h2+p{margin-top:1.2em}
    .plan{display:block;width:100%;height:auto;max-height:47cqh;aspect-ratio:500/420;flex:0 1 auto;min-height:0;cursor:ns-resize;touch-action:pan-x pinch-zoom;user-select:none;overflow:visible;margin:3.1cqh 0 1.65cqh}
    .plan text{font-family:var(--font);font-stretch:95%;letter-spacing:-.03em;fill:currentColor;font-weight:510;text-anchor:middle}
    .plan .measure{font-size:62px;font-weight:610;letter-spacing:-.075em;font-variant-numeric:tabular-nums}
    .plan .engraved{fill:var(--paper);font-weight:680;letter-spacing:-.05em}
    .plan .finger{font-size:21px;letter-spacing:-.025em;font-weight:530}
    .plan .door{fill:var(--accent);stroke:var(--accent)}
    .plan:hover .wall{opacity:.79}
    .plan:focus-visible{outline-offset:7px;outline-color:var(--ink)}
    .folio .comparison{font-size:min(1.57cqw,2.95cqh);font-family:var(--font);letter-spacing:-.037em;line-height:1.14;font-weight:520;max-width:28ch}
    .study.long .folio h2{font-size:min(2.85cqw,5.2cqh)}
    .study.long .folio p{font-size:min(1.48cqw,2.75cqh)}
    @container (max-aspect-ratio: 1/1){
      .alcove{inset:0 0 56.9%;border-radius:0 0 47% 0 / 0 0 29% 0}
      .folio{inset:45.7% 7.3% 3.65%;align-items:center;text-align:center}
      .folio h2{font-size:min(8.95cqw,5.25cqh);line-height:1.02}
      .folio p{font-size:min(4.85cqw,2.84cqh);max-width:34ch;line-height:1.08;text-wrap:balance}
      .folio h2+p{margin-top:.7em}
      .plan{width:100%;max-height:30.3cqh;min-height:0;margin:1.6cqh 0 .7cqh}
      .folio .comparison{font-size:min(4.25cqw,2.38cqh);text-wrap:balance;max-width:31ch}
      .study.long .folio h2{font-size:min(7.5cqw,3.9cqh)}
      .study.long .folio p{font-size:min(4cqw,2.11cqh)}
    }
    @container (min-aspect-ratio: 21/10){
      .alcove{inset-inline:0 43%}
      .folio{inset-inline:62% 7%}
      .plan{max-height:43cqh}
    }
  `)
  const long=String(p.title).length>27||String(p.copy).length>95||String(p.comparison).length>80
  const stage=api.el('section',{class:long?'study long':'study','aria-label':name},root)
  const arch=api.el('div',{class:'alcove'},stage)
  const host=api.el('div',{class:'record'},arch)
  const cabinet=api.part('burr-tambour',host,{text:name,paper:p.room,ink:p.shadow,accent:p.timber,font:p.font,duration:p.duration,opening:46})
  const story=api.el('div',{class:'folio'},stage)
  api.el('h2',{},story,p.title)
  api.el('p',{},story,p.copy)
  const plan=api.svg('svg',{class:'plan',viewBox:'0 0 500 420',tabindex:'0',role:'slider','aria-label':'Passage in front of '+String(p.product),'aria-orientation':'vertical','aria-valuemin':min,'aria-valuemax':max},story)
  const s=(type,attrs,parent=plan,text)=>api.svg(type,attrs,parent,text)
  const line=(d,attrs={},parent=plan)=>s('path',{d,fill:'none',stroke:'currentColor','stroke-width':1.65,...attrs},parent)
  const face=String(p.product??'')
  // Top view. One centimetre occupies two drawing units. The leaf swings through ninety degrees.
  s('rect',{x:38,y:6,width:365,height:88,rx:44,fill:'currentColor'})
  s('rect',{x:47,y:14,width:347,height:72,rx:36,stroke:'var(--paper)','stroke-width':1.2,fill:'none'})
  s('text',{x:220,y:61,class:'engraved','font-size':Math.max(15,Math.min(40,444/Math.max(1,face.length)))},plan,face)
  for(const x of [197,224])s('rect',{x,y:88,width:19,height:7,rx:2,fill:'var(--paper)'})
  const hinge=220-leaf*2,r=2*leaf,bottom=95+r
  s('path',{class:'door',d:'M'+hinge+' 96 H220 A'+r+' '+r+' 0 0 1 '+hinge+' '+(bottom+1)+' Z','fill-opacity':.74})
  line('M220 96 A'+r+' '+r+' 0 0 1 '+hinge+' '+(bottom+1),{'stroke-dasharray':'5 5'})
  line('M'+hinge+' 96 V'+(bottom+1),{'stroke-width':7})
  s('circle',{cx:hinge,cy:97,r:5,fill:'currentColor'})
  s('text',{transform:'translate('+(hinge-17)+' '+(95+leaf)+') rotate(-90)','font-size':19},plan,leaf+' cm')
  const dimension=line('')
  const measure=s('text',{x:350,class:'measure'},plan)
  const wall=s('g',{class:'wall'})
  line('M20 0H480',{'stroke-width':3},wall)
  let d=''
  for(let x=28;x<=480;x+=10)d+='M'+x+' 0l-10 11'
  line(d,{'stroke-width':1.3},wall)
  line('M117 25v29m-8-21 8-8 8 8m-16 13 8 8 8-8',{'stroke-width':2.1},wall)
  s('text',{x:267,y:47,class:'finger',textLength:Math.min(240,Math.max(76,String(p.handle).length*11)),lengthAdjust:'spacingAndGlyphs'},wall,p.handle)
  const comparison=api.el('p',{class:'comparison'},story)
  let gap=start,grab
  function report(n){
    gap=limit(n)
    const y=95+gap*2,mid=95+gap
    wall.setAttribute('transform','translate(0 '+y+')')
    dimension.setAttribute('d','M350 102V'+(mid-39)+' M350 '+(mid+38)+'V'+(y-6)+' M342 111l8-10 8 10 M342 '+(y-15)+'l8 10 8-10')
    measure.setAttribute('y',mid+19);measure.textContent=gap+' cm'
    comparison.textContent=String(p.comparison).replaceAll('{leaf}',String(leaf)).replaceAll('{space}',String(gap-leaf))
    plan.setAttribute('aria-valuenow',gap)
    plan.setAttribute('aria-valuetext',gap+' centimetres with the tambour, '+(gap-leaf)+' with the hinged door')
  }
  function units(e){
    const bounds=plan.getBoundingClientRect()
    const scale=Math.min(bounds.width/500,bounds.height/420)
    return 210+(e.clientY-bounds.top-bounds.height/2)/Math.max(.001,scale)
  }
  function adjust(n){
    const from=gap,to=limit(n)
    api.tween(+p.duration*.2,t=>report(from+(to-from)*t*t*(3-2*t)))
  }
  api.on(plan,'pointerdown',e=>{
    if(!e.isPrimary||e.button)return
    api.stop();plan.setPointerCapture(e.pointerId)
    grab={id:e.pointerId,from:gap,y:units(e),moved:false}
  })
  api.on(plan,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const dy=units(e)-grab.y
    if(Math.abs(dy)>4)grab.moved=true
    if(grab.moved)report(grab.from+dy/2)
  })
  api.on(plan,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    if(!grab.moved)adjust((units(e)-95)/2)
    grab=null
  })
  api.on(plan,'lostpointercapture',()=>{grab=null})
  api.on(plan,'keydown',e=>{
    const d=e.shiftKey?10:1
    const next={Home:min,End:max,ArrowDown:gap+d,ArrowUp:gap-d,ArrowRight:gap+d,ArrowLeft:gap-d,Escape:start}[e.key]
    if(next!=null){e.preventDefault();api.stop();report(next)}
  })
  for(const event of ['pointerdown','keydown'])api.on(host,event,()=>api.stop(),true)
  const ease=t=>t*t*(3-2*t)
  function seek(t){
    cabinet.seek(t)
    report(t<.34?start+(max-start)*ease(t/.34):max-(max-min-5)*ease((t-.34)/.66))
  }
  report(start)
  return {seek,play(){api.tween(+p.duration,seek)},destroy(){api.stop()}}
}
