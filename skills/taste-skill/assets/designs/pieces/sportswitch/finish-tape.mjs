export const meta = {
  id:'finish-tape',title:'Finish tape',kind:'transition',ratio:1.75,
  tags:['marathon','athletics','ribbon','tension','finish'],
  use:'Hit the finish of a road race on the change from an action shot to a portrait.',
  interaction:'A broad tape pulls tight on impact, breaks at the chest and recoils in opposite directions.',
  defaults:{paper:'#fff4dd',ink:'#172223',accent:'#f6f400',reverse:'#2c56ea',duration:1220}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  from.style.zIndex='0'
  to.style.zIndex='2'
  function sheet(level) {
    const layer=svg('svg',{viewBox:'0 0 160 100',preserveAspectRatio:'none','aria-hidden':true},root)
    layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:'+level
    return layer
  }
  const split=sheet(1),race=sheet(3)
  const lining=svg('path',{fill:p.reverse},split)
  const hem=svg('path',{fill:p.paper},split)
  const halves=[-1,1].map(side=>{
    const tail=svg('path',{fill:p.reverse},race)
    const face=svg('path',{fill:p.accent},race)
    const stripe=svg('path',{fill:p.ink},race)
    const selvedge=svg('path',{fill:p.paper},race)
    return {side,tail,face,stripe,selvedge}
  })
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function seek(t) {
    const draw=ease(t/.31)
    const tension=ease((t-.155)/.245)
    const snap=ease((t-.4)/.37)
    const rebound=Math.sin(snap*Math.PI)
    const opening=ease((t-.415)/.585)
    const cx=74+5*opening,cy=43+19*tension-15*opening
    from.inert=t>=.55
    to.inert=t<.55
    from.style.visibility=t>=1?'hidden':'visible'
    to.style.visibility=t<=.4?'hidden':'visible'
    race.style.visibility=t>0&&t<.77?'visible':'hidden'
    // The two torn edges of the aperture remain pinned to the recoiling ends.
    split.style.visibility=t>.4&&t<1?'visible':'hidden'
    const swell=Math.sin(Math.PI*opening)
    const span=133*snap,depth=16+53*opening
    const points=[]
    for(const side of [-1,1]) for(let i=0;i<=28;i++){
      const u=side*(1-i/14)
      const wave=cy+31*rebound*u-18*snap*(1-opening)+8*swell*Math.sin(Math.PI*u)
      const pinch=1-(.69+.14*swell)*u*u
      const x=cx+u*span
      const y=wave+side*(depth*pinch+u*u*16)
      points.push({x,y,side,pinch})
    }
    const rim=width=>'M'+points.map(({x,y,side,pinch})=>
      x+' '+(y+side*pinch*width*swell)).join('L')+'Z'
    lining.setAttribute('d',rim(15))
    hem.setAttribute('d',rim(6))
    const cut=points.map(({x,y})=>x/1.6+'% '+y+'%')
    to.style.clipPath=t<=.4||t===1?'none':'polygon('+cut.join(',')+')'
    for(const {side:s,tail,face,stripe,selvedge} of halves){
      const x=cx+s*(snap*133-0.085)
      const y=cy+s*31*rebound-18*snap
      const end=s<0?-13:173
      const base=44-8*s+3*rebound
      const breadth=(9+24*draw)*(1+.55*rebound)
      const bias=-s*13*rebound
      const tuck=s*21*rebound
      const start=(v)=>(x+bias*v)+' '+(y+v*breadth)
      // Both edges and the woven bands follow the same pair of bent rails.
      const bend=(v,rev)=>{
        const one=(x+(end-x)*.25+bias*v)+' '+(y-10*tension+s*32*rebound+v*breadth)
        const two=(end+(x-end)*.49)+' '+(base-s*14*rebound+v*36)
        const outer=end+' '+(base+v*42)
        return rev?'C'+two+' '+one+' '+start(v):'C'+one+' '+two+' '+outer
      }
      const band=(lo,hi)=>'M'+start(lo)+bend(lo,false)+'L'+end+' '+(base+hi*42)+bend(hi,true)+'Z'
      const width=draw*.5
      face.setAttribute('d',band(-width,width))
      stripe.setAttribute('d',band(-width*.73,-width*.30))
      selvedge.setAttribute('d',band(width*.66,width*.83))
      tail.setAttribute('d','M'+start(-width)+'Q'+(x-tuck)+' '+(y-breadth*.5)+' '+
        (x-tuck*.82)+' '+(y+12*rebound)+'L'+start(width)+'Z')
    }
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
