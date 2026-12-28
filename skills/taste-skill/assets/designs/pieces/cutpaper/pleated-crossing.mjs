export const meta = {
  id:'pleated-crossing', title:'Pleated crossing', kind:'transition',
  tags:['accordion','paper','screen'],
  use:'Pass a pleated screen between two panoramic spreads in a design catalogue.',
  interaction:'Scrub to extend, carry and stack the folds across the spread.',
  ratio:1.88, defaults:{paper:'#a3b8c2',ink:'#0b2330',accent:'#fafaf5',duration:1430}
}

export function mount(root,p,api){
  const {from,to}=api
  api.css(`
    .concertina{position:absolute;inset:0;pointer-events:none;z-index:2;
      filter:drop-shadow(.72cqmin .5cqmin 1.24cqmin color-mix(in srgb,var(--ink) 35%,transparent))}
    .panel{position:absolute;top:0;bottom:0;background-color:var(--paper)}
  `)
  to.style.zIndex='0'
  from.style.zIndex='1'
  const screen=api.el('div',{class:'concertina','aria-hidden':'true'},root)
  const faces=Array.from({length:10},()=>api.el('div',{class:'panel'},screen))
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  const pct=x=>(x*100).toFixed(4)+'%'
  function seek(t){
    from.inert=t>=.5
    to.inert=t<.5
    t=Math.max(0,Math.min(1,t))
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    screen.hidden=t===0||t===1
    if(screen.hidden){
      from.style.clipPath='none'
      return
    }
    const lead=smooth(t/.71)
    const trail=smooth((t-.29)/.71)
    const extent=lead-trail
    const center=(trail+lead)*.5
    // The seam between live scenes stays beneath the moving stack.
    from.style.clipPath=`inset(0 0 0 ${pct(center)})`
    // The leading folds extend and compress first. Normalising these widths
    // pins both outside edges to the same path as the concealed seam.
    const weights=faces.map((_,i)=>{
      const lag=(faces.length-1-i)/(faces.length-1)
      const open=smooth((t-.26*lag)/.30)*(1-smooth((t-.46-.225*lag)/.30))
      const bias=.19*Math.sin(Math.PI*(2.7*t-.58*lag))
      return (.11+.89*open)*(1+(i%2?-bias:bias))
    })
    const total=weights.reduce((a,b)=>a+b,0)
    let x=trail
    faces.forEach((face,i)=>{
      const width=extent*weights[i]/total
      const rise=Math.sqrt(Math.max(0,1-(width/.094)**2))
      const facing=i%2===0
      const direction=facing?'to right':'to left'
      const tint=(name,v)=>`color-mix(in srgb,var(--${name}) ${v.toFixed(1)}%,var(--paper))`
      const tone=facing?'ink':'accent'
      const shade=facing?21+37*rise:26+39*(1-rise)
      const low=tint(tone,shade+(facing?4:-4))
      const high=tint(tone,shade+(facing?-4:4))
      face.style.left=pct(x)
      face.style.width=`calc(${pct(width)} + .7px)`
      face.style.backgroundImage=`linear-gradient(167deg,transparent 12%,color-mix(in srgb,var(--ink) 10%,transparent)),
        linear-gradient(${direction},${tint('ink',64+25*rise)} 0,${low} 4%,
        ${high} 96%,${tint('accent',86+12*rise)} 100%)`
      x+=width
    })
    screen.style.opacity=String(Math.min(1,extent*120))
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
