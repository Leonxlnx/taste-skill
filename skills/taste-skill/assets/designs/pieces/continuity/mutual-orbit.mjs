export const meta = {
  id:'mutual-orbit',title:'Mutual orbit',kind:'transition',
  tags:['duet','orbit','circle','pair'],
  use:'Pair two artists, editions or character studies at the instant they have equal visual weight.',
  interaction:'One field contracts while its partner rolls into the space it leaves. Their common tangent travels across the spread.',
  ratio:1.63,defaults:{paper:'#fbf6ed',ink:'#220f20',accent:'#f54143',duration:1570}
}

export function mount(root,p,api) {
  const {from,to}=api
  const chart=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},root)
  chart.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  const track=api.svg('g',{},chart)
  const left=api.svg('path',{fill:'var(--ink)'},track)
  const right=api.svg('path',{fill:'var(--accent)'},track)
  from.style.zIndex=to.style.zIndex='1'
  let W=1,H=1,now=0
  function disc(node,dx,dy,r) {
    // When the circle runs off-screen it only needs to cover its visible chord.
    const scale=Math.max(.001,Math.min(r,W*.5+Math.abs(dx))*2/W,Math.min(r,H*.5+Math.abs(dy))*2/H)
    node.style.transform=`translate(${dx}px,${dy}px) scale(${scale})`
    node.style.clipPath=`circle(${r/scale}px at 50% 50%)`
  }
  function seek(t) {
    now=t
    from.inert=t>=.5
    to.inert=t<.5
    const running=t>0&&t<1
    chart.style.display=running?'block':'none'
    for(const n of [from,to]) {
      n.style.opacity=!running&&n.inert?'0':'1'
      n.style.visibility=!running&&n.inert?'hidden':'visible'
      if(!running) n.style.transform=n.style.clipPath='none'
    }
    if(!running) return
    const q=t*t*(3-2*t)
    const short=Math.min(W,H), long=Math.max(W,H)
    const r=Math.min(long*.236,short*.421)
    const over=Math.hypot(W,H)*.5+1-2*r
    const a=2*r*(1-q)+over*Math.max(0,1-2*q)**2
    const b=2*r*q+over*Math.max(0,2*q-1)**2
    const angle=(H>W?Math.PI/2:0)+1.28*(q-.5)-.095
    const cosine=Math.cos(angle),sine=Math.sin(angle)
    const opening=Math.sin(q*Math.PI)
    const gutter=.011*short*opening
    disc(from,-(b+gutter)*cosine,-(b+gutter)*sine,a)
    disc(to,(a+gutter)*cosine,(a+gutter)*sine,b)

    // The pair of broad tangent ribbons uses the same two radii as the photographs.
    track.setAttribute('transform',`translate(${W/2} ${H/2}) rotate(${angle*180/Math.PI})`)
    const fall=short*.234*opening
    const x=-b-gutter,y=a+gutter
    left.setAttribute('d',`M${x-a} 0 A${a} ${a} 0 0 0 ${x+a} 0 V${fall} A${a} ${a} 0 0 1 ${x-a} ${fall}Z`)
    right.setAttribute('d',`M${y-b} 0 A${b} ${b} 0 0 1 ${y+b} 0 V${-fall} A${b} ${b} 0 0 0 ${y-b} ${-fall}Z`)
  }
  api.resize((w,h)=>{
    W=Math.max(1,w);H=Math.max(1,h)
    chart.setAttribute('viewBox',`0 0 ${W} ${H}`)
    seek(now)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
