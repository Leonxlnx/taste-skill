export const meta = {
  id:'ascender-bank',title:'Ascender bank',kind:'transition',
  tags:['typesetting','modular','staircase','wordmark'],
  use:'Introduce a collection name between two architectural spreads.',
  interaction:'Letter blocks rise in succession and lift a continuous view behind their uneven baselines.',
  ratio:1.72,defaults:{paper:'#1a347c',ink:'#f7f7ee',accent:'#e3fa74',text:'ASCEND',font:'Anton, Impact, sans-serif',duration:1690}
}

export function mount(root,p,api) {
  const {from,to}=api
  const word=Array.from(String(p.text||'ASCEND').trim().toUpperCase()||'ASCEND').slice(0,14)
  const n=word.length
  api.css('.bank{position:absolute;inset:0;pointer-events:none;z-index:2}.bank>svg{overflow:hidden}.bank text{font:400 96px var(--font)}')
  const bank=api.svg('svg',{class:'bank',width:'100%',height:'100%','aria-hidden':true},root)
  const cells=word.map((letter,i)=>{
    const cell=api.svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none'},bank)
    api.svg('text',{x:3,y:91,fill:i===Math.floor(n*.68)?'var(--accent)':'var(--ink)',textLength:94,lengthAdjust:'spacingAndGlyphs'},cell,letter)
    return cell
  })
  let w=1,h=1,time=0
  const step=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function seek(t) {
    time=t
    const cap=['0 0'],base=['0 100%']
    from.inert=t>.5
    to.inert=t<=.5
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    bank.style.display=t>0&&t<1?'block':'none'
    const narrow=Math.min(1,w/h)
    const delay=.17+.085*narrow
    const distance=.124+.1*narrow
    const span=1-delay-distance
    const lean=step(t/.45)-step((t-.55)/.45)
    let x=0
    for(let i=0;i<n;i++) {
      const index=n===1 ? .5 : i/(n-1)
      const lag=(1-index)*delay
      const peak=1-step((t-lag)/span)
      const heel=1-step((t-lag-distance)/span)
      // Widen the blocks at the crest while conserving the full measure.
      const k=(i+1)/n
      const right=i===n-1?w:w*(k+.069*lean*Math.sin(2*Math.PI*k)*Math.sin(7*t))
      for(const edge of [x,right]) {
        cap.push(edge+'px '+peak*100+'%')
        base.push(edge+'px '+heel*100+'%')
      }
      const cell=cells[i]
      cell.setAttribute('x',x)
      cell.setAttribute('width',right-x)
      cell.setAttribute('y',peak*h)
      cell.setAttribute('height',Math.max(0,h*(heel-peak)))
      x=right
    }
    cap.push('100% 0')
    base.push('100% 100%')
    from.style.clipPath=t===0?'none':'polygon('+cap.join(',')+')'
    to.style.clipPath=t===1?'none':'polygon('+base.join(',')+')'
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);seek(time)})
  return {seek,play(){api.tween(p.duration,seek)}}
}
