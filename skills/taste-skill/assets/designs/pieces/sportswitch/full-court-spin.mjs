export const meta = {
  id:'full-court-spin',title:'Full-court spin',kind:'transition',ratio:1.55,
  tags:['basketball','seams','leather','spin','streetball'],
  use:'Cut between the faces of a basketball campaign or two players on a team page.',
  interaction:'Oversized leather panels turn across the shot. The middle seam squeezes shut as both sidelines open.',
  defaults:{paper:'#ff6a29',ink:'#241813',accent:'#b2231b',duration:1220}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  from.style.zIndex='1'
  to.style.zIndex='2'
  function sheet(level){
    const node=svg('svg',{viewBox:'0 0 160 100',preserveAspectRatio:'none','aria-hidden':true},root)
    node.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:'+level
    return node
  }
  const leather=sheet(0), seams=sheet(3)
  const shoulders=svg('path',{fill:p.accent},leather)
  const ribs=svg('path',{fill:'none',stroke:p.ink,'stroke-linecap':'round'},seams)
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function seek(t) {
    from.inert=t>=.5
    to.inert=t<.5
    from.style.visibility=t>=.64?'hidden':'visible'
    to.style.visibility=t<=.25?'hidden':'visible'
    seams.style.visibility=leather.style.visibility=t>0&&t<1?'visible':'hidden'
    const spin=ease(t)
    const center=70+21*spin,tilt=-.46+.76*spin
    const cross=75-51*spin
    const push=ease(t/.45)*ease((1-t)/.45)
    const thickness=3.9*push
    const at=(d,y)=>center+(y-cross)*tilt+d
    const pt=(d,y)=>at(d,y)+' '+y
    // A circular seam on the near hemisphere projects to a pair of opposed bows.
    function bow(s){
      return 'M'+pt(100*s,-20)+'C'+pt(15*s,12)+' '+pt(15*s,88)+' '+pt(100*s,120)
    }
    const left=bow(-1),right=bow(1)
    shoulders.setAttribute('d',left+'H-120V-20Z'+right+'H280V-20Z')
    ribs.setAttribute('d',left+right+'M'+pt(0,-20)+'L'+pt(0,120)
      +'M-20 '+(cross+tilt*81)+'Q80 '+(cross-13*push)+' 180 '+(cross-tilt*81))
    ribs.setAttribute('stroke-width',thickness)
    // Follow the same cubic as the leather on the two outside cuts.
    const inset=ease((t-.25)/.29),fill=ease((t-.54)/.46)
    const squeeze=ease(t/.454),pinch=ease((t-.454)/.186)
    const sides=[[],[]],inner=[[],[]]
    for(let i=0;i<=36;i++){
      const v=i/36, k=1-v
      const y=-20*k*k*k+36*k*k*v+264*k*v*v+120*v*v*v
      const d=100-255*v*k
      for(let j=0;j<2;j++){
        const s=j===0?-1:1
        const reach=(165*(1-inset)+inset*(d+thickness*.42))*(1-fill)
        const grip=(165*(1-squeeze)+squeeze*(d*.45))*(1-pinch)
        const point=x=>(at(x*s,y)/1.6).toFixed(3)+'% '+y.toFixed(3)+'%'
        sides[j].push(point(reach))
        inner[j].push(point(grip))
      }
    }
    from.style.clipPath=t===0||t>=.64?'none':'polygon('+inner[0].concat(inner[1].reverse()).join(',')+')'
    // The top connector stays out of frame so the two live areas share one slot.
    const outer=['-100% -20%',...sides[0],'-100% 120%','-100% -20%',
      '200% -20%','200% 120%',...sides[1].reverse(),'200% -20%']
    to.style.clipPath=t<=.25||t>=1?'none':'polygon('+outer.join(',')+')'
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
