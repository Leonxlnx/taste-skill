export const meta = {
  id:'volley-line',title:'Volley line',kind:'transition',
  tags:['sport','tennis','trajectory','tension'],
  use:'Carry a serve from one play to the next in a sports sequence.',
  interaction:'A spinning ball stretches the edge of the next shot into a taut V. The top and bottom cords catch up on release.',
  ratio:1.75,defaults:{paper:'#fffef2',ink:'#11372b',accent:'#e0ff45',duration:1120}
}

export function mount(root,p,api) {
  const {from,to}=api
  const scene=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},root)
  scene.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none'
  const cord=api.svg('path',{fill:'none',stroke:'var(--paper)'},scene)
  const elastic=api.svg('path',{fill:'none',stroke:'var(--accent)'},scene)
  const socket=api.svg('g',{},scene)
  const ball=api.svg('g',{},socket)
  api.svg('circle',{r:1,fill:'var(--accent)',stroke:'var(--ink)','stroke-width':.043},ball)
  api.svg('path',{
    d:'M-.898 -.435 C-.07 -.563 -.07 .563 -.898 .435 M.898 -.435 C.07 -.563 .07 .563 .898 .435',
    stroke:'var(--ink)','stroke-width':.067,fill:'none'
  },ball)
  let W=1,H=1,tick=0
  function seek(t) {
    tick=t
    from.inert=t>.5
    to.inert=t<=.5
    const moving=t>0&&t<1
    scene.style.display=moving?'block':'none'
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    if(!moving) {
      from.style.clipPath=to.style.clipPath='none'
      from.style.transform=to.style.transform='none'
      return
    }
    const u=.41*t+.59*t*t*(3-2*t)
    const s=Math.sin(Math.PI*u), short=Math.min(W,H)
    const r=short*(.069+.016*s)
    const x=(W+4*r)*u-2*r
    const y=H*(.78-.322*s+.115*Math.sin(2*Math.PI*u))
    const pull=Math.min(W*.225,H*.4)*Math.pow(s,1.53)
    const top=x-pull*(.78+.17*s),foot=x-pull*1.25
    const dot=y-r*.18
    const start=Math.min(top,foot)
    const aShift=Math.min(.09*W*u,Math.max(0,start))
    const bShift=-Math.min(.105*W*(1-u),Math.max(0,W-x))
    // Both crop paths and both cords terminate at the centre of the moving ball.
    const string=dx=>`M${top-dx} -2 L${x-dx} ${dot} L${foot-dx} ${H+2}`
    from.style.transform=`translateX(${aShift}px)`
    to.style.transform=`translateX(${bShift}px)`
    from.style.clipPath=`path("${string(aShift+.25)} H${W+2} V-2 Z")`
    to.style.clipPath=`path("${string(bShift-.25)} H-2 V-2 Z")`
    cord.setAttribute('d',string(0))
    cord.setAttribute('stroke-width',Math.max(1.6,short*.012))
    elastic.setAttribute('d',`M${top-pull*.19} -2L${x} ${dot}L${foot-pull*.25} ${H+2}`)
    elastic.setAttribute('stroke-width',Math.max(1,short*.005))
    socket.setAttribute('transform',`translate(${x} ${dot}) scale(${r})`)
    ball.setAttribute('transform',`rotate(${-46+412*u})`)
  }
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1)
    scene.setAttribute('viewBox',`0 0 ${W} ${H}`)
    seek(tick)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
