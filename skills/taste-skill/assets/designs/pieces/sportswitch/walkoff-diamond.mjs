export const meta = {
  id:'walkoff-diamond',title:'Walk-off diamond',kind:'transition',ratio:1.52,
  tags:['baseball','infield','diamond','home plate','stadium'],
  use:'Step from a club portrait into a walk-off highlight or a baseball collection.',
  interaction:'The outfield fans open from home. The plate slides through the diamond and grows into the next picture.',
  defaults:{paper:'#fff4da',ink:'#103d30',accent:'#d75a37',grass:'#7bb742',duration:1390}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  from.style.zIndex='0'
  to.style.zIndex='2'
  const park=svg('svg',{viewBox:'0 0 160 100',preserveAspectRatio:'none','aria-hidden':true},root)
  park.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none'
  const field=svg('g',{},park)
  const paint=(d,fill)=>svg('path',{d,fill},field)
  paint('M0 0L-106 -106Q0 -198 106 -106Z',p.ink)
  paint('M0 0L-98 -98Q0 -184 98 -98Z',p.grass)
  paint('M0 0L-43 -43A56 56 0 0 1 43 -43Z',p.accent)
  paint('M0 -7L-24 -31L0 -55L24 -31Z',p.ink)
  svg('path',{d:'M-98 -98L0 0L98 -98M-31 -31L0 -62L31 -31',
    fill:'none',stroke:p.paper,'stroke-width':1.12},field)
  for(const [x,y] of [[-31,-31],[0,-62],[31,-31]]){
    svg('path',{d:'M-4 0L0 -4L4 0L0 4Z',fill:p.paper,transform:'translate('+x+' '+y+')'},field)
  }
  svg('circle',{cy:-31,r:7.8,fill:p.accent},field)
  paint('M-3 -32H3V-30H-3Z',p.paper)
  svg('circle',{r:10,fill:p.accent},field)
  paint('M-6 -6H6V0L0 6L-6 0Z',p.paper)
  const lip=svg('path',{fill:p.paper},park)
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function seek(t) {
    from.inert=t>=.53
    to.inert=t<.53
    from.style.visibility=t>=1?'hidden':'visible'
    to.style.visibility=t<=.416?'hidden':'visible'
    park.style.visibility=t===0||t===1?'hidden':'visible'
    const fan=ease(t/.416), follow=ease((t-.437)/.563)
    const pitch=(1-fan)*-.35+.23*follow
    const sx=(.36+.84*fan)*(1+follow),sy=.28+.64*fan+.8*follow
    const x=65+15*fan+20*follow,y=168-80*fan+76*follow
    field.setAttribute('transform','matrix('+[sx,pitch,-pitch,sy,x,y].join(' ')+')')
    const lift=ease((t-.416)/.315), rush=ease((t-.49)/.51)
    const size=16*lift+113*rush
    const center=88-38*lift
    const vertex=(u,v,r)=>[80+u*r,center+v*r*.91]
    function plate(r) {
      return [[-1,-1],[1,-1],[1,.1],[0,1.1],[-1,.1]].map(([u,v])=>vertex(u,v,r))
    }
    lip.setAttribute('d','M'+plate(size+3.4*lift).map(pt=>pt.join(' ')).join('L')+'Z')
    const aperture=plate(size).map(([x,y])=>x/1.6+'% '+y+'%')
    to.style.clipPath=t<=.416||t>=1?'none':'polygon('+aperture.join(',')+')'
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
