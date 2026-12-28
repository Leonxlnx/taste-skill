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
    const weights=faces.map((_,i)=>.85+.28*Math.sin(Math.PI*(i/10-t*1.6))+
      (i%2?1:-1)*.12*Math.sin(6*t-i*.7))
    const total=weights.reduce((a,b)=>a+b,0)
    let x=trail
    faces.forEach((face,i)=>{
      const width=extent*weights[i]/total
      const rise=Math.sqrt(Math.max(0,1-(width/.094)**2))
      const facing=i%2===0
      const direction=facing?'to right':'to left'
      const dark=12+rise*(facing?59:25)
      const bright=6+(1-rise)*(facing?25:60)
      const tint=(name,v)=>`color-mix(in srgb,var(--${name}) ${v.toFixed(1)}%,var(--paper))`
      face.style.left=pct(x)
      face.style.width=`calc(${pct(width)} + .7px)`
      face.style.backgroundImage=`linear-gradient(168deg,transparent 5%,color-mix(in srgb,var(--ink) 11%,transparent)),linear-gradient(${direction},${tint('ink',dark+9)} 0,
        ${tint('ink',dark)} 5%,${tint('ink',dark*.63)} 22%,
        ${tint('ink',dark*.32)} 57%,${tint('accent',bright)} 98%,${tint('accent',bright+17)} 100%)`
      x+=width
    })
    screen.style.opacity=String(Math.min(1,extent*120))
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
