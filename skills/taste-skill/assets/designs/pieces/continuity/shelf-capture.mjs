export const meta = {
  id:'shelf-capture',title:'Shelf capture',kind:'transition',
  tags:['minimize','perspective','return','anchor'],
  use:'Let a full-screen study settle back into a chosen position on its parent page.',
  interaction:'The lower edge narrows toward a small opening. The upper edge follows, then the mouth of the opening closes.',
  ratio:1.55,defaults:{paper:'#f4f4f2',ink:'#161417',accent:'#fa3c50',duration:1380,landing:.715}
}

export function mount(root,p,api) {
  const {from,to}=api
  from.style.zIndex='3'
  from.style.transformOrigin='50% 0'
  to.style.zIndex='0'
  const well=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},root)
  well.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'
  const lip=api.svg('ellipse',{fill:'var(--accent)'},well)
  const throat=api.svg('ellipse',{fill:'var(--ink)'},well)
  const highlight=api.svg('path',{stroke:'var(--paper)',fill:'none'},well)
  const landing=Number.isFinite(+p.landing)?Math.max(.18,Math.min(.82,+p.landing)):.715
  let W=1,H=1,now=0
  function ease(t) {
    t=Math.min(1,Math.max(0,t))
    return t*t*(3-2*t)
  }
  function seek(t) {
    now=t
    from.inert=t>.54
    to.inert=t<=.54
    const moving=t>0&&t<1
    well.style.display=moving?'block':'none'
    from.style.visibility=t>=.89?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    from.style.opacity=t>=.89?'0':'1'
    to.style.opacity=t===0?'0':'1'
    if(!moving) {
      to.style.transform=from.style.transform='none'
      from.style.clipPath='none'
      from.style.boxShadow='none'
      return
    }

    const d=Math.min(W,H)
    const aimed=ease((t-.05)/.625),tail=ease((t-.12)/.704)
    const dockX=landing*W,dockY=H-.122*d
    const gap=ease((t-.138)/.38)*ease((1-t)/.152)
    const stretch=.98+.14*Math.sin(Math.PI*ease((t-.585)/.33))
    const rx=d*.151*stretch*gap,ry=d*.026*gap
    function oval(el,a,b) {
      el.setAttribute('cx',dockX)
      el.setAttribute('cy',dockY)
      el.setAttribute('rx',rx*a)
      el.setAttribute('ry',ry*b)
    }
    oval(lip,1.12,1.61)
    oval(throat,1,1)
    highlight.setAttribute('d',`M${dockX-rx*.82} ${dockY+ry} q${rx*.82} ${ry*.93} ${rx*1.64} 0`)
    highlight.setAttribute('stroke-width',d*.0035*gap)

    const dockWidth=.173*d
    const topX=W/2+(dockX-W/2)*tail
    const lowerX=W/2+(dockX-W/2)*aimed
    const plunge=d*.214*ease((t-.735)/.155)
    const topY=(dockY-.173*d)*tail+plunge
    const lowerY=H+(dockY-H)*aimed-.066*d*Math.sin(Math.PI*aimed)+plunge
    const topWidth=W+(dockWidth-W)*tail
    const lowerWidth=W+(dockWidth-W)*aimed
    const span=lowerY-topY
    // A projective map lets the near edge arrive first without breaking the live surface into slices.
    const ratio=topWidth/lowerWidth
    const dx=(lowerX-topX)*ratio/H
    const dy=span*ratio/H
    from.style.transform=`translate(${topX-W/2}px,${topY}px) matrix3d(${topWidth/W},0,0,0,${dx},${dy},0,${(ratio-1)/H},0,0,1,0,0,0,0,1)`
    const fraction=Math.max(0,Math.min(1,(dockY-topY)/span))
    const keep=t<.69?1:fraction/(ratio-(ratio-1)*fraction)
    from.style.clipPath=`inset(0 0 ${100*(1-keep)}% 0 round ${.062*d*aimed}px)`
    from.style.boxShadow='none'
    to.style.transformOrigin=`${dockX}px ${dockY}px`
    to.style.transform=`scale(${1+.11*(1-ease(t/.96))})`
  }
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1)
    well.setAttribute('viewBox',`0 0 ${W} ${H}`)
    seek(now)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
