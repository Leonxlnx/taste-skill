export const meta = {
  id:'capital-keystone',title:'Capital keystone',kind:'transition',
  tags:['architecture','monogram','letter A','wedge'],
  use:'Use the counter of a capital A as an entrance to the next project.',
  interaction:'Two heavy strokes rise to a point. The crossbar unlocks and the legs spread apart.',
  ratio:1.55,defaults:{paper:'#002d2b',ink:'#ccffcc',accent:'#25d986',duration:1580}
}

export function mount(root,p,api) {
  const {from,to}=api
  to.style.zIndex='1'
  const drawing=api.svg('svg',{width:'100%',height:'100%','aria-hidden':true},root)
  Object.assign(drawing.style,{position:'absolute',inset:'0',pointerEvents:'none',zIndex:'2'})
  const capital=api.svg('path',{fill:'var(--paper)'},drawing)
  const facet=api.svg('path',{fill:'var(--ink)'},drawing)
  const tie=api.svg('path',{fill:'var(--accent)'},drawing)
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  let time=0,w=1,h=1
  function seek(t) {
    time=t
    const lift=ease(t/.48)
    const open=ease((t-.53)/.47)
    const peak=lift*(1-open)
    const x=w*(.5+.052*peak)
    const y=h*(1-.973*lift-.58*open)
    // Extend the inside diagonals above the stage before opening their feet.
    const inset=h*.24*peak
    const inner=y+inset
    const r=w*(.252*peak+.52*open)
    const lean=w*.21*peak
    const leg=w*(.123*peak+.045*open)
    const end=h*(1+.11*peak)
    const cap=w*.088*peak
    const shift=-w*.048*peak
    const left=x+shift-r,right=x+shift+r
    const soleL=left-leg, soleR=right+leg
    from.inert=t>.5
    to.inert=t<=.5
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    drawing.style.display=t>0&&t<1?'block':'none'
    from.style.transform=t===0?'none':'scale('+(1+.125*lift)+')'
    // The top edge opens into a trapezoid. A broad top at the end clears the corners.
    const crown=w*.54*open
    const ill=x-crown,irr=x+crown
    to.style.clipPath=t===1?'none':'polygon('+[ [ill,inner],[irr,inner],[right,end],[left,end] ].map(([a,b])=>a+'px '+b+'px').join(',')+')'
    capital.setAttribute('d',[
      'M',ill-cap,y,'L',irr+cap,y,soleR,end,right,end,irr,inner,ill,inner,left,end,soleL,end,'Z'
    ].join(' '))
    // A contrasting side face moves to the foreground as the two stems part.
    facet.setAttribute('d',[
      'M',ill-cap,y,'L',ill,inner,left,end,soleL,end,'Z'
    ].join(' '))
    const extend=ease((t-.16)/.27)
    const release=ease((t-.49)/.27)
    const cross=.58+.25*release
    const depth=.117*peak
    const edge=(a,b,k)=>a+(b-a)*k
    const bar=(k,f)=>[
      edge(edge(ill,left,k),edge(irr,right,k),f)+(2*f-1)*lean*.035,edge(inner,end,k)]
    tie.setAttribute('d',['M',...bar(cross,release),'L',...bar(cross,extend),
      ...bar(cross+depth,extend),...bar(cross+depth,release),'Z'].join(' '))
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);seek(time)})
  return {seek,play(){api.tween(p.duration,seek)}}
}
