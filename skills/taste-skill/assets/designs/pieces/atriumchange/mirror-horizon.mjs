export const meta = {
  id:'mirror-horizon', title:'Mirror horizon', kind:'transition',
  tags:['water','reflection','ripples','landscape'],
  use:'Travel between a shoreline and a garden, or between two low views across water.',
  interaction:'A compressed view in a reflecting pool rises to eye level. A path of light drifts off the water as the view opens.',
  ratio:1.85, defaults:{paper:'#0f1822',ink:'#16364a',accent:'#fff9e6',duration:2040}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .pool,.water,.water svg{position:absolute;inset:0;width:100%;height:100%}
    .pool{background:var(--paper)}
    .water{pointer-events:none;background:
      linear-gradient(172deg,transparent 16%,var(--ink) 110%)}
    .water svg{overflow:visible}
    .surface{filter:blur(.12cqmin)}
  `)
  const pool=api.el('div',{class:'pool'},root)
  pool.appendChild(to)
  to.style.transformOrigin='50% 100%'
  const water=api.el('div',{class:'water','aria-hidden':'true'},pool)
  const svg=api.svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none'},water)
  const path=(fill,opacity,css='')=>api.svg('path',{fill:'var(--'+fill+')',opacity,class:css},svg)
  const edge=path('accent',.8)
  const dark=path('paper',.34,'surface')
  const silver=path('accent',.38,'surface')
  const shine=path('accent',.69)
  const phase=(t,a,b)=>{
    const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
    return x*x*(3-2*x)
  }

  function seek(t) {
    const advance=phase(t,.078,.92)
    const release=phase(t,.41,1)
    const sheen=phase(t,.08,.34)*(1-phase(t,.53,.98))
    const y=105-111*advance
    const wave=x=>sheen*(.64*Math.sin(.165*x+11*t)+.21*Math.sin(.54*x-16*t)+.13*Math.sin(.94*x+21*t))
    const shore=Array.from({length:61},(_,i)=>{
      const x=i*100/60
      return [x,y+wave(x)]
    })
    pool.style.clipPath=t===1?'none':
      `polygon(${shore.map(([x,v])=>x+'% '+v+'%').join(',')},100% 110%,0 110%)`
    const crest=shore.map(([x,v])=>[x,v+.45+.24*Math.cos(x*.21-t*12)]).reverse()
    edge.setAttribute('d','M'+shore.concat(crest).map(pt=>pt.join(' ')).join('L')+'Z')

    // Foreshortening compresses the spaces between crests toward the far edge.
    const wakes=['','','']
    for (let i=0;i<32;i++) {
      const z=(i+.48)/32
      const d=z*z*62+1.6
      const x=66-30*advance+Math.sin(7.5*i+t*9)*(3+z*13)
      const v=y+d+wave(x)*.68
      const span=(2.6+z*18)*(.72+.24*Math.cos(2.6*i+t*10))
      const weight=.24+z*1.35
      const k=i%5===0?2:i%3===0?0:1
      const start=x-span-(k===0?25:0)
      wakes[k]+=`M${start} ${v} q${span} ${-weight} ${span*2} ${weight*.6} q${-span*1.23} ${weight} ${-span*2} ${-weight*.6}Z`
    }
    ;[dark,silver,shine].forEach((el,i)=>el.setAttribute('d',wakes[i]))
    water.style.opacity=sheen
    from.style.transformOrigin='50% 5%'
    from.style.transform=t===0?'none':`scale(${1+.09*advance}) translateY(${-5*advance}%)`
    to.style.transform=t===1?'none':`scale(${1+.1*(1-release)},${Math.min(1,.49+.57*advance)})`
    to.style.filter=t===1?'none':`saturate(${1-.49*sheen}) blur(${.21*sheen}cqmin)`
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    from.inert=t>=.5
    to.inert=t<.5
    from.style.pointerEvents=from.inert?'none':'auto'
    pool.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?0:1
    to.style.opacity=t===0?0:1
  }

  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
