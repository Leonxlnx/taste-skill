export const meta = {
  id:'noon-corner', title:'Noon corner', kind:'transition',
  tags:['sundial','sunlight','shadow','interior'],
  use:'Pair views of a room or two finishes seen under different light.',
  interaction:'A shaft of daylight crosses the wall and bends onto the floor. The shadow of the window trails it.',
  ratio:1.72,
  defaults:{paper:'#171c25',ink:'#263552',accent:'#fff7db',duration:1870}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .dayroom,.sunlight,.sunlight>svg{position:absolute;inset:0;width:100%;height:100%}
    .dayroom{background:var(--paper)}
    .sunlight{pointer-events:none}
    .sunlight>svg{overflow:visible}
    .penumbra{filter:blur(.68cqmin)}
    .dayroom::after{content:"";position:absolute;inset:0;pointer-events:none;
      background:linear-gradient(171deg,transparent 11%,var(--accent));opacity:var(--heat);mix-blend-mode:screen}
  `)
  const day=api.el('div',{class:'dayroom'},root)
  day.appendChild(to)
  const light=api.el('div',{class:'sunlight','aria-hidden':'true'},root)
  const canvas=soft=>api.svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none',class:soft?'penumbra':''},light)
  const soft=canvas(true), sharp=canvas(false)
  const surface=(g,color,opacity)=>api.svg('path',{fill:'var(--'+color+')',opacity},g)
  const floor=surface(soft,'paper',.24)
  const air=surface(soft,'ink',.33)
  const fringe=surface(soft,'accent',.48)
  const bars=[.34,.16,.29].map(a=>surface(soft,'paper',a))
  const jamb=surface(sharp,'ink',.27)
  const thread=surface(sharp,'accent',.55)
  const step=(t,l,h)=>{
    const x=Math.max(0,Math.min(1,(t-l)/(h-l)))
    return .5-.5*Math.cos(Math.PI*x)
  }

  function seek(t) {
    const march=step(t,.055,.92)
    const noon=step(t,0,.32)*(1-step(t,.7,1))
    const late=step(t,.24,1)
    const bend=66-9*march
    const leading=-59+229*march
    // Each jamb hits the floor at the same horizon. Shadows shorten as the sun turns.
    const ray=u=>[
      [leading+u*1.08+32-15*march,-5],
      [leading+u,bend+u*.026],
      [leading+u*1.21+40-21*march,105]
    ]
    const band=(shape,left,right)=>{
      const points=[...ray(left),...ray(right).reverse()]
      shape.setAttribute('d','M'+points.map(pt=>pt.join(' ')).join('L')+'Z')
    }
    const edge=ray(0)
    day.style.clipPath=t===1?'none':
      `polygon(-1% -5%,${edge.map(([x,y])=>x+'% '+y+'%').join(',')},-1% 105%)`
    floor.setAttribute('d',`M-8 ${bend-1} L108 ${bend+2} V110 H-8 Z`)
    band(air,0,200)
    band(fringe,-4,2)
    band(jamb,1.35,3.8)
    band(thread,-.55,.14)
    const distance=16+9*late
    bars.forEach((node,i)=>{
      const x=-distance*[.64,.94,2.52][i]
      band(node,x-[3.6,.95,6.1][i],x)
    })
    light.style.opacity=noon
    day.style.setProperty('--heat',.24*noon)
    from.style.transform=t===0?'none':`scale(${1+.061*march}) translateX(${-2.15*march}%)`
    to.style.transform=t===1?'none':`scale(${1+.088*(1-late)}) translateX(${3.1*(1-late)}%)`
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    from.inert=t>=.46
    to.inert=t<.46
    from.style.pointerEvents=from.inert?'none':'auto'
    day.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?0:1
    to.style.opacity=t===0?0:1
  }

  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
