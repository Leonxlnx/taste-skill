export const meta = {
  id:'saddle-crossing', title:'Saddle crossing',kind:'transition',
  tags:['terrain','parallax','contour','landscape'],
  use:'Travel between two locations in a field guide or two views of a hiking route.',
  interaction:'A high ridge slides past a low saddle. Both views follow the same moving ground at different depths.',
  ratio:1.82, defaults:{paper:'#e1fdc2',ink:'#092c28',accent:'#8de6bd',duration:1690}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css('.relief{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}')
  const svg=api.svg('svg',{class:'relief','aria-hidden':'true',preserveAspectRatio:'none'},root)
  const land=api.svg('path',{fill:'var(--ink)'},svg)
  const net=api.svg('path',{fill:'none',stroke:'var(--accent)',opacity:'.37'},svg)
  const contours=api.svg('path',{fill:'none',stroke:'var(--accent)'},svg)
  const crest=api.svg('path',{fill:'none',stroke:'var(--paper)'},svg)
  let W=1,H=1,playhead=0
  function seek(t) {
    playhead=t
    from.inert=t>=.5
    to.inert=t<.5
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    const moving=t>0&&t<1
    svg.style.display=moving?'block':'none'
    if(!moving) {
      from.style.transform=to.style.transform='none'
      from.style.clipPath=to.style.clipPath='none'
      return
    }
    const progress=t*t*(3-2*t)
    const span=Math.sin(Math.PI*progress)
    const lift=Math.min(1.16,W/H)*span*H
    const base=progress*H
    // Coordinates of one height field sampled from the far ridge to the near bank.
    function ground(x,z) {
      const u=x/W+.22*progress
      const summit=(u-.436-.144*z)*5.25
      const shoulder=(u-.99+.064*z)*6.9
      const front=(u-.76-.095*z)*4.8
      const far=-.064-.179*Math.exp(-summit*summit)-.093*Math.exp(-shoulder*shoulder)
      const near=.104+.067*Math.exp(-front*front)+.021*Math.sin(u*10.4-1.6*progress)
      return base+lift*(far*(1-z)+near*z)
    }
    const columnCount=60
    function traverse(depth,offset=0,backwards=false) {
      const points=[]
      for(let j=0;j<=columnCount;j++) {
        const x=(W+4)*(backwards?1-j/columnCount:j/columnCount)-2
        points.push(x.toFixed(2)+' '+(ground(x,depth)+offset).toFixed(2))
      }
      return points.join('L')
    }
    const upper=traverse(0), lower=traverse(1,0,true)
    land.setAttribute('d','M'+upper+'L'+lower+'Z')
    crest.setAttribute('d','M'+upper+'M'+lower)
    let lines='',meridians=''
    for(let i=1;i<13;i++) lines+='M'+traverse(Math.pow(i/13,1.34))
    for(let i=-1;i<=21;i++) {
      for(let j=0;j<=12;j++) {
        const z=j/12
        const x=(.54+(i/20-.54)*(1+.43*z)+.045*Math.sin(z*3.1+progress*2.7))*W
        meridians+=(j?'L':'M')+x.toFixed(2)+' '+ground(x,z).toFixed(2)
      }
    }
    contours.setAttribute('d',lines)
    net.setAttribute('d',meridians)
    const stroke=Math.max(.68,Math.min(W,H)/770)*Math.min(1,span*9)
    net.setAttribute('stroke-width',stroke)
    contours.setAttribute('stroke-width',stroke*1.14)
    crest.setAttribute('stroke-width',stroke*2.25)
    const retreat=.175*H*progress, advance=-.11*H*(1-progress)
    from.style.transform=`translateY(${retreat}px)`
    to.style.transform=`translateY(${advance}px)`
    from.style.clipPath=`path("M${traverse(1,-retreat-.4)}L${W+2} ${H+2}H-2Z")`
    to.style.clipPath=`path("M${traverse(0,-advance+.4)}L${W+2} -2H-2Z")`
  }
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1)
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`)
    seek(playhead)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
