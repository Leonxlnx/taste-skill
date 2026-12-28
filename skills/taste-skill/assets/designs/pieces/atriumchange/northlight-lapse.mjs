export const meta = {
  id:'northlight-lapse', title:'Northlight lapse', kind:'transition',
  tags:['editorial','exposure','light','focus'],
  use:'Bring a portrait into daylight or move from a fabric study to a complete look.',
  interaction:'A slant of light finds the next image. One edge falls out of focus as the darker side catches up.',
  ratio:1.32,
  defaults:{paper:'#151720',ink:'#536d83',accent:'#fff7dd',duration:1660}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .lightprint,.flare,.spill,.glint{position:absolute;inset:0}
    .lightprint{background:var(--paper)}
    .flare{pointer-events:none;mix-blend-mode:screen}
    .spill{background:radial-gradient(ellipse 66% 94% at 63% 0%,var(--accent),transparent)}
    .glint{background:linear-gradient(90deg,transparent 22%,var(--ink) 46%,var(--accent) 53%,transparent 76%)}
  `)
  const print=api.el('div',{class:'lightprint'},root)
  print.appendChild(to)
  const flare=api.el('div',{class:'flare','aria-hidden':'true'},root)
  const spill=api.el('div',{class:'spill'},flare)
  const glint=api.el('div',{class:'glint'},flare)
  const step=(t,start,end)=>{
    const x=Math.max(0,Math.min(1,(t-start)/(end-start)))
    return x*x*(3-2*x)
  }

  function seek(t) {
    const turn=step(t,0,.91)
    const catchLight=step(t,.036,.375)*(1-step(t,.49,.95))
    const expose=step(t,.12,.91)
    const breathe=step(t,.26,1)
    const edge=step(t,.1,.79)
    const angle=26-19*turn
    const width=69*expose
    const center=32+18*edge
    const left=center-width
    const right=center+width
    // A soft field stop and a sharper moving blade both govern the exposure.
    const aperture=`linear-gradient(${90-angle}deg,
      transparent ${left-13}%,
      black ${left+7}%,
      black ${Math.max(left+7,right-2)}%,
      transparent ${Math.max(left+8,right+5+6*catchLight)}%)`
    const field=`radial-gradient(ellipse ${38+114*expose}% ${43+132*expose}% at 56% ${11+41*turn}%,
      black ${38+22*step(t,.64,.91)}%, transparent 100%)`
    print.style.maskImage=t===1?'none':aperture+', '+field
    print.style.maskComposite='intersect'
    print.style.opacity=step(t,.12,.37)
    const slit=`linear-gradient(${90-angle}deg,
      transparent ${right-23}%,black ${right-6}%,black ${right-5}%,transparent ${right+5}%,
      transparent ${right+8}%,#0007 ${right+11}%,transparent ${right+22}%)`
    spill.style.maskImage=slit
    spill.style.opacity=.88*catchLight
    glint.style.transform=`translateX(${left-50}%) rotate(${-angle}deg) scale(.8,2)`
    glint.style.opacity=.44*catchLight
    from.style.transform=t===0?'none':`scale(${1+.104*turn}) translateX(${-4.2*turn}%)`
    from.style.filter=t===0?'none':`brightness(${1-.37*turn}) saturate(${1-.3*turn}) blur(${.42*turn}cqmin)`
    to.style.transform=t===1?'none':`scale(${1+.15*(1-breathe)}) translateX(${5.7*(1-breathe)}%)`
    to.style.filter=t===1?'none':`brightness(${1+.21*catchLight}) blur(${1.04*(1-step(t,.15,.49))}cqmin)`
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    from.inert=t>=.47
    to.inert=t<.47
    from.style.pointerEvents=from.inert?'none':'auto'
    print.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?0:1
    to.style.opacity=t===0?0:1
  }

  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
