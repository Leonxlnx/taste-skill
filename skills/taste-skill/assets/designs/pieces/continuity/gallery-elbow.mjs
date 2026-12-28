export const meta = {
  id:'gallery-elbow',title:'Gallery elbow',kind:'transition',
  tags:['architecture','perspective','interior','corner'],
  use:'Turn from one wall to its neighbour in an exhibition or a series of architectural elevations.',
  interaction:'The eye turns ninety degrees. The walls share a vertical corner, a cornice and one continuous floor.',
  ratio:1.87,defaults:{paper:'#efece6',ink:'#342e2b',accent:'#bd8c68',duration:1430}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .floor,.joint{position:absolute;pointer-events:none}
    .floor{inset:50% 0 0;background:linear-gradient(to bottom,var(--ink),var(--accent) 135%);z-index:0}
    .joint{z-index:3;top:0;width:1px;background:var(--ink)}
    [data-taste-plane]{z-index:1}
    [data-taste-plane]::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:1;
      opacity:var(--shade,0);background:linear-gradient(var(--side),transparent 25%,rgb(16 12 9 / 13%) 84%,rgb(16 12 9 / 26%));
      box-shadow:inset 0 -.36cqmin var(--accent)}
    [data-taste-plane="from"]{transform-origin:100% 50%;--side:90deg}
    [data-taste-plane="to"]{transform-origin:0 50%;--side:270deg}
  `)
  const floor=api.el('div',{class:'floor','aria-hidden':'true'},root)
  const seam=api.el('div',{class:'joint','aria-hidden':'true'},root)
  let W=1,H=1,last=0
  function seek(t) {
    last=t
    from.inert=t>=.5
    to.inert=t<.5
    const turning=t>0&&t<1
    floor.style.display=seam.style.display=turning?'block':'none'
    for(const n of [from,to]) {
      n.style.opacity=!turning&&n.inert?'0':'1'
      n.style.visibility=!turning&&n.inert?'hidden':'visible'
      if(!turning) {
        n.style.transform='none'
        n.style.clipPath='none'
        n.style.setProperty('--shade','0')
      }
    }
    if(!turning) return
    const theta=Math.PI*.5*(t*t*(3-2*t))
    const s=Math.sin(theta), c=Math.cos(theta), d=s+c
    const seamX=W*c/d
    const rounding=Math.sin(2*theta)
    const height=(1+.116*rounding)/d
    // Both translations are measured from the hinge. In the two local coordinate
    // systems X=0 is the same vertical line. Divide by the true projected depth.
    function wall(node,x,depth) {
      node.style.transform=`translateX(${x}px) matrix3d(${1/(d*d)},0,0,${depth},0,${height},0,0,0,0,1,0,0,0,0,1)`
    }
    wall(from,seamX-W,2*s/(W*d))
    wall(to,seamX,-2*c/(W*d))
    // Crop before projection so the back halves never reach the eye plane.
    from.style.clipPath=`inset(0 0 0 ${100*s/d}%)`
    to.style.clipPath=`inset(0 ${100*c/d}% 0 0)`
    from.style.setProperty('--shade',String(rounding*(.68+.26*s)))
    to.style.setProperty('--shade',String(rounding*(.33+.27*c)))
    seam.style.left=(seamX-.5)+'px'
    seam.style.top=(1-height)*H/2+'px'
    seam.style.height=height*H+'px'
    seam.style.opacity=String(.72*rounding)
  }
  api.resize((w,h)=>{W=Math.max(w,1);H=Math.max(h,1);seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
