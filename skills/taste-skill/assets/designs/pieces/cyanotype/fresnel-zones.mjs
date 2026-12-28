export const meta = {
  id:'fresnel-zones', title:'Fresnel zones', kind:'transition',
  tags:['diffraction','lens','optical art'],
  use:'Pull a catalogue image into focus through the annular cuts of a zone plate.',
  interaction:'Concentric fields exchange images from the axis outwards as the plate shifts across the frame.',
  ratio:1.55,
  defaults:{paper:'#0f1414',ink:'#f6fff4',accent:'#bbc5a4',duration:1550}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .plate,.bevel,.polish{position:absolute;inset:0}
    .bevel,.polish{pointer-events:none}
    .bevel{width:100%;height:100%;fill:none}
    .polish{mix-blend-mode:screen}
  `)
  const plate=api.el('div',{class:'plate'},root)
  plate.appendChild(to)
  const bevel=api.svg('svg',{class:'bevel','aria-hidden':'true'},root)
  const shade=api.svg('path',{stroke:p.paper,'stroke-opacity':.61},bevel)
  const key=api.svg('path',{stroke:p.accent,'stroke-opacity':.93},bevel)
  const glint=api.el('div',{class:'polish','aria-hidden':'true'},root)
  let w=1,h=1,last=0
  const ramp=x=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,x)))
  function seek(t) {
    last=t
    from.inert=t>.5
    to.inert=t<=.5
    plate.style.pointerEvents=to.inert?'none':'auto'
    plate.style.backgroundColor=t===0||t===1?'transparent':'var(--paper)'
    from.style.opacity=t===1?'0':'1'
    plate.style.opacity=t===0?'0':'1'
    if (t===0||t===1) {
      from.style.transform=to.style.transform=plate.style.clipPath='none'
      glint.style.opacity=bevel.style.opacity='0'
      return
    }
    const a=ramp(t), power=Math.sin(Math.PI*t)
    const cx=w*(.34+.31*a),cy=h*(.52-.087*power)
    const reach=1.02*Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy))
    const ring=(r)=>{
      if(r<=0) return ''
      const radius=String(r)
      return 'M'+(cx-r)+' '+cy+'a'+radius+' '+radius+' 0 1 1 '+(2*r)+' 0a'+radius+' '+radius+' 0 1 1 '+(-2*r)+' 0Z'
    }
    const n=14
    let mask='',grooves='',facets='',core=0
    // Equal-area annuli get progressively thinner as the radius increases.
    for(let i=0;i<n;i++) {
      const field=i/(n-1)
      const open=ramp((t-.35*field)/.65)
      if(!open) continue
      const inner=reach*Math.sqrt(i/n)
      const outer=reach*Math.sqrt((i+open)/n)
      if(open===1) core=outer
      else mask+=ring(outer)+ring(inner)
      if(open<1) {
        grooves+=ring(outer)
        facets+=ring(outer)+ring(Math.max(inner,outer-Math.min(w,h)*.014))
      }
    }
    mask=ring(core)+mask
    plate.style.clipPath='path(evenodd, "'+mask+'")'
    from.style.transformOrigin=to.style.transformOrigin=cx+'px '+cy+'px'
    to.style.transform='scale('+(1+.31*(1-a))+')'
    from.style.transform='scale('+(1+.16*a)+')'
    shade.setAttribute('d',grooves)
    key.setAttribute('d',grooves)
    bevel.style.opacity=String(power)
    glint.style.opacity=facets?String(power):'0'
    glint.style.clipPath=facets?'path(evenodd, "'+facets+'")':'none'
    glint.style.background='conic-gradient(from '+(142*a)+'deg at '+cx+'px '+cy+'px,transparent 0deg,var(--ink) 24deg,transparent 39deg 166deg,var(--accent) 194deg,transparent 207deg 360deg)'
  }
  api.resize((x,y)=>{
    w=Math.max(1,x);h=Math.max(1,y)
    const unit=Math.max(.65,Math.min(w,h)*.0019)
    shade.setAttribute('stroke-width',4*unit)
    key.setAttribute('stroke-width',unit)
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
