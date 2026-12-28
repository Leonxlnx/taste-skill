export const meta={
  id:'between-weathers',title:'Between weathers',kind:'component',
  tags:['mountains','diptych','photography','lettering'],
  use:'Join two photographs with a line of type that follows the changing contours of a pass.',
  interaction:'Pull the crest across the photographs, or tap to move it. Use left and right arrows to trace the ridge.',
  ratio:1.88,
  defaults:{
    paper:'#092C39',ink:'#F8FAFF',accent:'#90CFD8',font:'"Barlow Condensed", Impact, sans-serif',
    images:['@alpine/0','@alpine/2'],text:'Between two weathers',duration:2030
  }
}

export function mount(root,p,api){
  api.css(`
    .pass {position:absolute;inset:0;display:block;overflow:hidden;background:var(--paper);
      touch-action:pan-y;user-select:none;cursor:grab;-webkit-tap-highlight-color:transparent}
    .pass:active {cursor:grabbing}
    .pass:focus-visible {outline:max(2px,.55cqmin) solid var(--ink);outline-offset:-1cqmin}
    .pass .sky {position:absolute;inset:0;pointer-events:none;overflow:hidden;background:var(--accent)}
    .sky img {position:absolute;display:block;width:106%;height:83%;left:-3%;object-fit:cover}
    .north img {top:0;object-position:50% 62%;filter:saturate(.67)}
    .south img {bottom:0;object-position:50% 43%}
    .pass svg {display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .pass text {font-family:var(--font);font-weight:600;letter-spacing:.015em;fill:var(--ink)}
    .pass .ridge {stroke:var(--accent);fill:none}
  `)
  const stage=api.el('div',{class:'pass',tabindex:'0',role:'slider','aria-label':p.text+'. Position of ridge',
    'aria-valuemin':'0','aria-valuemax':'100'},root)
  const photos=['north','south'].map((direction,i)=>{
    const crop=api.el('div',{class:'sky '+direction,'aria-hidden':true},stage)
    const img=api.el('img',{src:p.images?.[i%p.images.length]||null,alt:'',draggable:false},crop)
    return {crop,img}
  })
  const svg=api.svg('svg',{'aria-hidden':true},stage)
  const defs=api.svg('defs',{},svg)
  const path=api.svg('path',{id:'between-weathers-track'},defs)
  const rule=api.svg('path',{class:'ridge'},svg)
  const text=api.svg('text',{'text-anchor':'middle'},svg)
  api.svg('textPath',{href:'#between-weathers-track',startOffset:'50%'},text,p.text.toUpperCase())
  let t=0,w=1,h=1,hold=null
  const clamp=x=>Math.min(1,Math.max(0,x))
  const knots=Array.from({length:89},(_,i)=>i/88)
  function draw(x){
    t=clamp(x)
    const f=Math.min(w*.095,h*.169,w*1.72/Math.max(1,p.text.length))
    const gap=Math.min(h*.169,Math.max(h*.096,f*.855))
    const height=Math.min(h*.147,w*.089)
    const shift=.76*t-.15
    // Both photographs finish at equal distances from the type's moving centreline.
    const edges=[[],[]],track=[],seam=[]
    for(let i=0;i<knots.length;i++){
      const u=knots[i]
      const a=(u-shift)*Math.PI*2
      const y=h*.501+height*(.84*Math.sin(a)-.16*Math.sin(2*a+.5))
      const slope=height/w*2*Math.PI*(.84*Math.cos(a)-.32*Math.cos(2*a+.5))
      const depth=Math.hypot(1,slope)
      const px=(u*w).toFixed(2)
      const xPercent=(u*100).toFixed(2)+'% '
      const stroke=(i===0?'M':'L')+px+' '
      const upper=y-gap*depth,lower=y+gap*depth
      edges[0].push(xPercent+upper.toFixed(2)+'px')
      edges[1].push(xPercent+lower.toFixed(2)+'px')
      track.push(stroke+(y+f*.342*depth).toFixed(2))
      seam.push(stroke+(upper+gap*.118).toFixed(2))
    }
    photos[0].crop.style.clipPath='polygon(0 0,100% 0,'+edges[0].reverse().join(',')+')'
    photos[1].crop.style.clipPath='polygon(0 100%,100% 100%,'+edges[1].reverse().join(',')+')'
    photos[0].img.style.transform='translate('+((t-.5)*4.7)+'%,'+(-3.2*t)+'%)'
    photos[1].img.style.transform='translate('+((.5-t)*4.6)+'%,'+(2.6*(1-t))+'%)'
    path.setAttribute('d',track.join(' '))
    text.setAttribute('font-size',String(f))
    rule.setAttribute('stroke-width',String(Math.max(.8,.0025*h)))
    rule.setAttribute('d',seam.join(' '))
    stage.setAttribute('aria-valuenow',String(Math.round(t*100)))
  }
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    svg.setAttribute('viewBox','0 0 '+w+' '+h)
    draw(t)
  })
  function glide(to,ms){
    const from=t
    api.tween(ms,x=>draw(from+(to-from)*x*x*(3-2*x)))
  }
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();stage.setPointerCapture(e.pointerId)
    hold={id:e.pointerId,x:e.clientX,from:t,bounds:stage.getBoundingClientRect(),dragging:false}
  })
  api.on(stage,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    const dx=e.clientX-hold.x
    if(!hold.dragging&&Math.abs(dx)<3)return
    hold.dragging=true
    draw(hold.from+dx/(Math.max(1,hold.bounds.width)*.76))
  })
  api.on(stage,'pointerup',e=>{
    if(e.pointerId!==hold?.id)return
    if(!hold.dragging){
      const u=(e.clientX-hold.bounds.left)/Math.max(1,hold.bounds.width)
      glide(clamp((u-.1)/.76),p.duration*.48)
    }
    hold=null
  })
  api.on(stage,'pointercancel',()=>{hold=null})
  api.on(stage,'keydown',e=>{
    const steps={ArrowLeft:t-.08,ArrowRight:t+.08,ArrowDown:t-.08,ArrowUp:t+.08,Home:0,End:1}
    if(!Object.hasOwn(steps,e.key))return
    e.preventDefault();api.stop();draw(steps[e.key])
  })
  return {seek:draw,play(){glide(t>.5?0:1,p.duration)}}
}
