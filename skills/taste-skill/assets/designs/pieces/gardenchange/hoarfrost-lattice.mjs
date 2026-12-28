export const meta = {
  id:'hoarfrost-lattice', title:'Hoarfrost lattice', kind:'transition',
  tags:['crystal','snow','winter'],
  use:'Crystallise a change of season in an alpine or climate feature.',
  interaction:'Ice branches grow at three nucleation sites. Their facets knit together to fill the glass.',
  ratio:1.55,
  defaults:{paper:'#edfbff',ink:'#213971',accent:'#8bdef7',duration:1670}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  from.style.zIndex='0'
  api.css('.ice{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}')
  to.style.zIndex='2'
  const frost=svg('svg',{class:'ice','aria-hidden':'true','stroke-linejoin':'round'},root)
  const half=[[24,-13.8564],[21,-7],[32,-7],[46,-24],[51,-21],[39,-6],[51,-6],[69,-28],[74,-25],[58,-6],[72,-6],[85,-17],[90,-14],[81,-5],[94,-5]]
  // Each pair describes a rib tip and its eventual location on the facet.
  const contour=[...half,[100,0],...half.slice().reverse().map(([x,y])=>[x,-y])]
  const crystals=[
    [.77,.24,.14,.278,.27],
    [.15,.06,.24,.246,-.32],
    [.38,.67,0,.406,-.17]
  ].map(([x,y,delay,r,angle])=>{
    const planes=[p.ink,p.accent,p.paper].map(fill=>svg('path',{fill},frost))
    const ribs=svg('path',{fill:'none',stroke:p.ink,opacity:.72},frost)
    const faces=Array.from({length:6},(_,i)=>{
      const theta=angle+i*Math.PI/3
      return {c:Math.cos(theta),s:Math.sin(theta)}
    })
    return {x,y,delay,r,planes,ribs,faces}
  })
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    to.style.background=t>0&&t<1?'var(--paper)':''
    from.inert=t>.58
    to.inert=t<=.58
    from.style.display=t===1?'none':''
    to.style.display=t===0?'none':''
    frost.style.display=t===0||t===1?'none':''
    to.style.clipPath='none'
    if(!t||t===1) return
    const diameter=Math.hypot(w,h)
    let cut=''
    for(const {x,y,delay,r,planes,ribs,faces} of crystals) {
      const px=x*w,py=y*h
      const time=(t-delay)/(1-delay)
      function outline(u) {
        if(u<=0) return ''
        const size=diameter*.01*(r*ease(u/.46)+(.805-r)*ease((u-.53)/.385))
        const bridge=ease((u-.415)/.5)
        const coords=contour.map(([a,b],k)=>[
          size*(a+(100-a)*bridge),size*(b+(57.735*(k/15-1)-b)*bridge)
        ])
        let d=''
        for(const {c,s} of faces) for(const [a,b] of coords) {
          d+=(d?'L':'M')+(px+a*c-b*s).toFixed(2)+' '+(py+a*s+b*c).toFixed(2)
        }
        return d+'Z'
      }
      planes.forEach((plane,i)=>plane.setAttribute('d',outline(time-.028*i)))
      const arm=diameter*.01*r*ease((time-.057)/.46)
      let strokes=''
      for(const {c,s} of faces) {
        const xy=(u,v)=>`${px+arm*(c*u-s*v)} ${py+arm*(s*u+c*v)}`
        strokes+=`M${xy(12,0)}L${xy(94,0)} M${xy(15,-8.66)}L${xy(15,8.66)}`
        for(const [a,b,d] of [[35,48,21],[54,71,26],[77,87,14]]) {
          strokes+=`M${xy(b,-d)}L${xy(a,0)}L${xy(b,d)}`
        }
      }
      ribs.setAttribute('d',strokes)
      ribs.setAttribute('stroke-width',arm*.39)
      cut+=outline(time-.074)
    }
    to.style.clipPath=cut?`path("${cut}")`:'inset(50%)'
  }
  api.resize((a,b)=>{w=a||1;h=b||1;seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
