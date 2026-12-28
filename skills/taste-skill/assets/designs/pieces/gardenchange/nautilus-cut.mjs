export const meta = {
  id:'nautilus-cut', title:'Nautilus cut', kind:'transition',
  tags:['shell','spiral','marine'],
  use:'Travel through a chambered shell between marine specimens or pearl collections.',
  interaction:'Arched partitions form along a logarithmic spiral. The next view follows the growing shell lip.',
  ratio:1.55,
  defaults:{paper:'#fff4ce',ink:'#481e35',accent:'#c74643',pearl:'#f4957f',duration:2060}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  from.style.zIndex='0'
  api.css('.nacre{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}')
  to.style.zIndex='2'
  const shell=svg('svg',{class:'nacre','aria-hidden':'true','stroke-linejoin':'round'},root)
  const base=svg('path',{fill:p.ink},shell)
  const cells=Array.from({length:46},(_,i)=>{
    const fill=[p.pearl,p.paper,p.accent,p.paper,p.ink,p.paper,p.accent][i%7]
    const g=svg('g',{},shell)
    const chamber=svg('path',{fill,stroke:p.ink},g)
    const etching=svg('path',{fill:'none',stroke:fill===p.ink?p.paper:p.ink},g)
    const rim=svg('path',{fill:'none',stroke:fill===p.paper?p.accent:p.paper},g)
    return {i,g,chamber,etching,rim}
  })
  const turn=14,angle=2*Math.PI/turn,growth=.126
  const gap=Math.exp(-turn*growth)
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    to.style.background=t>0&&t<1?'var(--paper)':''
    from.inert=t>.58
    to.inert=t<=.58
    from.style.display=t===1?'none':''
    to.style.display=t===0?'none':''
    shell.style.display=!t||t===1?'none':''
    to.style.clipPath='none'
    if(!t||t===1) return
    const unit=Math.hypot(w,h)*.046
    const q=46*(.3*t+.7*ease(t))
    const back=q-8
    const theta=-1.05-.21*ease(t)
    // Coordinates use one radial unit at the current chamber and its local tangent.
    function at(u,r=1,k=0) {
      const a=theta+angle*u,R=unit*Math.exp(growth*u)
      const x=w*.444+R*(r*Math.cos(a)-k*Math.sin(a))
      const y=h*.53+R*(r*Math.sin(a)+k*Math.cos(a))
      return `${x.toFixed(2)} ${y.toFixed(2)}`
    }
    function arc(a,b,r=1) {
      const n=Math.max(1,Math.ceil(Math.abs(b-a))),step=(b-a)/n
      let d=''
      for(let j=0;j<n;j++) {
        const u=a+step*j,v=u+step
        d+=`C${at(u,r*(1+growth*step/3),r*angle*step/3)} ${at(v,r*(1-growth*step/3),-r*angle*step/3)} ${at(v,r)}`
      }
      return d
    }
    function rib(u,inward) {
      const low=at(u,.43,.224),high=at(u,.79,.18)
      return inward?`C${high} ${low} ${at(u,gap)}`:`C${low} ${high} ${at(u)}`
    }
    function complete(u) {
      return `M${at(u-turn)}${arc(u-turn,u)}${rib(u,true)}Z`
    }
    base.setAttribute('d',complete(q))
    shell.style.opacity=String(ease(t/.09))
    for(const {i,g,chamber,etching,rim} of cells) {
      const end=Math.min(i+1,q)
      g.style.display=i>=q||end<back-.01?'none':''
      if(i>=q||end<back-.01)continue
      const scale=unit*Math.exp(growth*i)
      chamber.setAttribute('d',`M${at(i)}${arc(i,end)}${rib(end,true)}${arc(end,i,gap)}${rib(i,false)}Z`)
      chamber.setAttribute('stroke-width',Math.max(.63,.009*scale))
      const marks=i%3?[.082,.16,.79,.84,.89]:[.07,.14,.21,.28,.35,.42,.49,.56,.63,.7,.77,.84,.91]
      let lines=''
      for(const f of marks) {
        const u=i+(end-i)*f
        lines+=`M${at(u,gap)}${rib(u,false)}`
      }
      etching.setAttribute('d',lines)
      etching.setAttribute('stroke-width',Math.max(.32,.0024*scale))
      rim.setAttribute('d',`M${at(i,.982)}${arc(i,end,.982)}`)
      rim.setAttribute('stroke-width',.014*scale)
    }
    to.style.clipPath=back>0?`path("${complete(back)}")`:'inset(50%)'
  }
  api.resize((a,b)=>{w=a||1;h=b||1;seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
