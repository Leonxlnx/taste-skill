export const meta = {
  id:'solar-scrim', title:'Solar scrim', kind:'transition',
  tags:['voile','wind','sunlight','woven'],
  use:'Carry a sunlit facade into a breezy interior or move from a fabric to a finished garment.',
  interaction:'Wind catches a sheer screen. The loose selvage lifts in an S curve and two layers of gauze slip out of register.',
  ratio:1.45, defaults:{paper:'#16231e',ink:'#293e38',accent:'#fafaf0',duration:1910}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .clear,.fabric,.fabric>*{position:absolute;inset:0;width:100%;height:100%}
    .clear{background:var(--paper)}
    .fabric{pointer-events:none}
    .silk{background:linear-gradient(190deg,var(--accent),#fcfff56b 57%,var(--accent));
      backdrop-filter:blur(.47cqmin);opacity:.69}
    .turn{background:linear-gradient(140deg,transparent 6%,var(--ink) 45%,transparent);opacity:.25}
    .hem{background:var(--accent);opacity:.87}
    .warp{color:var(--ink);opacity:.28}
    .weft{color:var(--accent);opacity:.86}
  `)
  const clear=api.el('div',{class:'clear'},root)
  clear.appendChild(to)
  const fabric=api.el('div',{class:'fabric','aria-hidden':'true'},root)
  const cloth=name=>api.el('div',{class:name},fabric)
  const gauze=cloth('silk'), turn=cloth('turn'), hem=cloth('hem')
  const draw=name=>{
    const g=api.svg('svg',{class:name,viewBox:'0 0 100 100',preserveAspectRatio:'none'},fabric)
    return api.svg('path',{fill:'none',stroke:'currentColor','stroke-width':.62,'vector-effect':'non-scaling-stroke'},g)
  }
  const warp=draw('warp'), weft=draw('weft')
  const swing=(t,a,b)=>{
    const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
    return x*x*(3-2*x)
  }

  function seek(t) {
    const sail=swing(t,.05,.96)
    const wind=swing(t,.02,.38)*(1-swing(t,.61,.985))
    const pull=swing(t,.14,1)
    const ribs=Array.from({length:29},(_,i)=>{
      const v=i/28
      const x=-35+169*swing(t,.015+.114*v,.844+.112*v)
      const curve=Math.sin(v*5.7+3.1-6*t)
      const bow=Math.sin(v*2.9)*17+8*curve
      return {x:x+wind*bow, y:v*100, width:wind*(19+5*curve+4*Math.cos(8*v-9*t))}
    })
    const boundary=d=>ribs.map(r=>[r.x+d*r.width,r.y])
    const cut=(node,pts)=>node.style.clipPath=`polygon(${pts.map(([x,y])=>x+'% '+y+'%').join(',')})`
    cut(clear,[[0,0],...boundary(-.45),[0,100]])
    if(t===1) clear.style.clipPath='none'
    cut(gauze,[...boundary(.08),...boundary(-1).reverse()])
    cut(turn,[...boundary(-.35),...boundary(-.83).reverse()])
    cut(hem,[...boundary(.08),...boundary(.03).reverse()])

    // Both thread fields share the selvage but follow different tensions.
    const threads=(n,twist)=>{
      let path=''
      for(let j=1;j<n;j++){
        const d=j/n
        path+=`M${ribs.map((r,i)=>{
          const slack=twist*Math.sin(Math.PI*d)*Math.sin(i*.22+t*6)
          return (r.x-(d+slack)*r.width).toFixed(2)+' '+r.y.toFixed(2)
        }).join('L')}`
      }
      return path
    }
    warp.setAttribute('d',threads(31,.056))
    weft.setAttribute('d',threads(35,-.087))
    fabric.style.opacity=wind
    from.style.transform=t===0?'none':`translateX(${3.1*sail}%) scale(${1+.07*sail})`
    to.style.transform=t===1?'none':`translateX(${-6*(1-pull)}%) scale(${1+.126*(1-pull)})`
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    from.inert=t>=.48
    to.inert=t<.48
    from.style.pointerEvents=from.inert?'none':'auto'
    clear.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?0:1
    to.style.opacity=t===0?0:1
  }

  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
