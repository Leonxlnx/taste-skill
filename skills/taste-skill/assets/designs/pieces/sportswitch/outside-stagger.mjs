export const meta = {
  id:'outside-stagger', title:'Outside stagger', kind:'transition', ratio:1.62,
  tags:['athletics','track','running','relay','curve'],
  use:'Cut from the starting blocks to the bend in a track campaign.',
  interaction:'The outside lanes leave first. The next shot overtakes on the inside of the bend.',
  defaults:{paper:'#fff4d8',ink:'#741829',accent:'#f04326',tape:'#ffe039',duration:1270}
}

export function mount(root,p,api) {
  const {from,to} = api
  from.style.zIndex = '0'
  to.style.zIndex = '2'
  const track = api.svg('svg',{width:'100%',height:'100%','aria-hidden':true},root)
  track.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1'
  const radii = [164,130,111,92,73,54,35,0]
  const lanes = [p.ink,p.accent,p.accent,p.ink,p.accent,p.accent,p.tape].map(fill => {
    const strip = api.svg('path',{fill,stroke:fill,'stroke-width':1},track)
    const line = api.svg('path',{fill:p.paper},track)
    const start = api.svg('path',{fill:p.paper},track)
    return {strip,line,start}
  })
  const ease = x => x<=0 ? 0 : x>=1 ? 1 : x*x*(3-2*x)
  let w=1,h=1,time=0
  // Distances are measured out from the infield. The two axes scale separately.
  function point(r,a) {
    return w*(1.07-r*Math.cos(a)/100)+' '+h*(1.09-r*Math.sin(a)/100)
  }
  function arc(r,a,b) {
    if (r===0 || a===b) return 'L'+point(r,b)
    return 'A'+r*w/100+' '+r*h/100+' 0 0 '+(a<b?1:0)+' '+point(r,b)
  }
  function strip(outer,inner,a,b) {
    return 'M'+point(outer,a)+arc(outer,a,b)+'L'+point(inner,b)+arc(inner,b,a)+'Z'
  }
  function seek(t) {
    time=t
    from.inert=t>=.5
    to.inert=t<.5
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    track.style.visibility=t===0||t===1?'hidden':'visible'
    to.style.clipPath='none'
    if (t===0||t===1) return
    const turn=Math.PI/2
    let edge='M'+point(0,0)+'L'+point(radii[0],0), last=0
    lanes.forEach(({strip:band,line,start},i)=>{
      const outer=radii[i],inner=radii[i+1]
      const head=turn*ease((t-i*.024)/.643)
      const tail=turn*ease((t-.357+i*.022)/.643)
      // One continuous cut runs down all the lane starts, including their offsets.
      edge+=arc(outer,last,tail)+'L'+point(inner,tail)
      last=tail
      band.setAttribute('d',head>0?strip(outer,inner,0,head):'')
      line.setAttribute('d',head>0&&inner>0?strip(inner+1.12,inner,0,head):'')
      const mark=head-(.028+.027*i)
      start.setAttribute('d',mark>0&&i>0&&i<6 ? strip(outer,inner,Math.max(0,mark-.023),mark) : '')
    })
    to.style.clipPath='path("'+edge+'Z")'
  }
  api.resize((width,height)=>{
    w=Math.max(1,width)
    h=Math.max(1,height)
    seek(time)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
