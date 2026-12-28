export const meta = {
  id:'ebb-heading',title:'Ebb heading',kind:'text',
  tags:['editorial','variable width','image wrap'],
  use:'Fit the lines of a cover title to the shifting contour of a circular photograph.',
  interaction:'Pull sideways to raise or lower the photograph. Tap to send it across the title or use the arrow keys to position it.',
  ratio:1.28,
  defaults:{text:'Below\nstill\nwater',images:['@coast/2'],paper:'#d1ebe7',ink:'#092c3c',accent:'#095ec2',font:'Archivo, Arial, sans-serif',duration:1420}
}

export function mount(root,p,api) {
  const copy=String(p.text||'').trim()||meta.defaults.text
  let lines=copy.split(/\n/).map(s=>s.trim()).filter(Boolean)
  if(lines.length===1){
    const words=copy.split(/\s+/)
    const span=Math.ceil(words.length/4)
    lines=[]
    for(let i=0;i<words.length;i+=span)lines.push(words.slice(i,i+span).join(' '))
  }
  api.css(`
    .tide{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none}
    .tide:focus-visible{outline-offset:-6px}
    svg{width:100%;height:100%;display:block}
    text{font-family:var(--font);letter-spacing:-.049em;fill:var(--ink)}
    .ocean{fill:var(--accent)}
  `)
  const stage=api.el('div',{class:'tide',tabindex:0,role:'slider','aria-label':'Photograph height for '+copy.replace(/\s+/g,' '),'aria-valuemin':'0','aria-valuemax':'100'},root)
  const svg=api.svg('svg',{'aria-hidden':true},stage)
  const clip=api.svg('clipPath',{id:'ebb-roundel'},api.svg('defs',{},svg))
  const circle=api.svg('circle',{},clip)
  const border=api.svg('circle',{class:'ocean'},svg)
  const image=p.images?.[0]?api.svg('image',{href:p.images[0],preserveAspectRatio:'xMidYMid slice','clip-path':'url(#ebb-roundel)'},svg):null
  const rows=lines.map(copy=>({
    length:[...copy].reduce((w,c)=>w+(/[ijltfr I]/.test(c)?.52:/[WwMm]/.test(c)?1.36:1),0),
    node:api.svg('text',{x:40,lengthAdjust:'spacingAndGlyphs'},svg,copy)
  }))
  const clamp=k=>Math.min(1,Math.max(0,k))
  let H=782,current=0,aim=0,id,initial=0,start=0,drag=false
  function layout(t) {
    current=clamp(t)
    const a=current*Math.PI
    const radius=Math.min(H*.31,231)
    const cy=H*(.754-.508*current)
    const cx=1000-radius*(.91+.433*Math.sin(a))
    for(const node of [circle,border]){
      node.setAttribute('cx',cx)
      node.setAttribute('cy',cy)
      node.setAttribute('r',radius)
    }
    if(image){
      const size=radius*2.7
      image.setAttribute('width',size)
      image.setAttribute('height',size)
      image.setAttribute('x',cx-size*.50)
      image.setAttribute('y',cy-size*(.416+current*.166))
    }
    const leading=H*.819/rows.length
    rows.forEach(({node,length},i)=>{
      const mid=H*.5+(i-(rows.length-1)/2)*leading
      const fs=Math.min(leading*1.082,328,1864/length)
      // Use the nearest ink edge, not the baseline, for the exclusion radius.
      const distance=Math.max(0,Math.abs(mid-cy)-fs*.417)
      const reach=radius+33
      const chord=Math.sqrt(Math.max(0,reach*reach-distance*distance))
      const outside=clamp((distance-reach)/(.219*radius))
      const right=cx-chord+(944-cx)*outside
      const width=Math.min(right-49,Math.max(365,fs*length*.947))
      const wdth=Math.max(62,Math.min(125,width/(fs*length*.533)*100))
      const touch=clamp(1-Math.abs(mid-cy)/leading)
      node.style.fontVariationSettings='"wdth" '+wdth+', "wght" '+(754+128*touch)
      node.style.fill='color-mix(in srgb,var(--accent) '+Math.round(touch*100)+'%,var(--ink))'
      node.setAttribute('font-size',fs)
      node.setAttribute('y',mid+fs*.331)
      node.setAttribute('textLength',width)
    })
    stage.setAttribute('aria-valuenow',Math.round(current*100))
  }
  function shift(to) {
    const from=current
    aim=clamp(to)
    api.tween(p.duration*Math.abs(aim-from),t=>layout(from+(aim-from)*t*t*(3-2*t)))
  }
  api.resize((w,h)=>{H=Math.min(1030,Math.max(445,1000*h/(w||1)));svg.setAttribute('viewBox','0 0 1000 '+H);layout(current)})
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    initial=e.clientX
    start=current
    id=e.pointerId
    drag=false
    stage.setPointerCapture(id)
  })
  api.on(stage,'pointermove',e=>{
    if(e.pointerId!==id)return
    const dx=e.clientX-initial
    if(Math.abs(dx)>3)drag=true
    if(drag)layout(start+dx/(Math.max(1,stage.clientWidth)*.575))
  })
  api.on(stage,'pointerup',e=>{
    if(e.pointerId!==id)return
    id=null
    if(!drag)shift(current>.5?0:1)
    else aim=current
  })
  api.on(stage,'lostpointercapture',()=>{id=null})
  api.on(stage,'keydown',e=>{
    const jump={ArrowLeft:current-.1,ArrowRight:current+.1,ArrowUp:current+.1,ArrowDown:current-.1,Home:0,End:1,Enter:current>.5?0:1,' ':current>.5?0:1}
    if(Object.hasOwn(jump,e.key)){e.preventDefault();shift(jump[e.key])}
  })
  function seek(t){aim=t*t*(3-2*t);layout(aim)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
