export const meta={
  id:'filo-ribbon',title:'Filo ribbon',kind:'component',ratio:1.55,
  tags:['hand lettering','menu','pasta','line weight'],
  use:'Compare the widths of three pasta cuts through a continuous ribbon of hand lettering.',
  interaction:'Choose a cut or roll the fork sideways to change the width. The arrow keys move between cuts.',
  defaults:{paper:'#a8241e',ink:'#ffdd84',accent:'#fff2d6',shade:'#bc631d',font:'Instrument Serif, Georgia, serif',cuts:['Trenette','Tagliatelle','Pappardelle'],widths:[4,8,18],duration:1550}
}
export function mount(root,p,api){
  api.css(`
  .filo{display:flex;flex-direction:column;position:absolute;inset:0;justify-content:center;align-items:center;user-select:none;gap:min(2.4cqw,4cqh)}
  .filo svg{display:block;width:96%;height:65%;cursor:ew-resize;touch-action:pan-y;flex-shrink:1;overflow:visible}
  .cuts{display:flex;justify-content:space-between;width:82%;gap:3%;align-items:flex-start}
  .cuts button{font:inherit;font-size:min(4.5cqw,7.2cqh);line-height:1;color:var(--ink);border:0;background:transparent;min-width:0;padding:0 0 .25em;cursor:pointer;overflow-wrap:anywhere;letter-spacing:-.03em}
  .cuts button[aria-pressed=true]{color:var(--accent)}
  .cuts small{display:block;margin-top:.7em;font:550 min(1.7cqw,2.7cqh) Manrope,Arial,sans-serif;letter-spacing:.025em}
  .cuts span{display:block;margin:auto auto .32em;width:1.6em;background:currentColor;transform:skewX(-19deg)}
  @container (max-aspect-ratio:1/1){
    .filo{gap:4cqh}.filo svg{height:min(40cqh,52cqw)}
    .cuts{width:78%;flex-direction:column;gap:2.4cqh}
    .cuts button{width:100%;display:grid;align-items:center;grid-template-columns:16% 1fr 21%;gap:4%;text-align:left;font-size:min(8.5cqw,6.6cqh)}
    .cuts small{font-size:.39em;margin:0;text-align:end}
    .cuts span{width:100%;margin:0}
  }
  `)
  const wrap=api.el('div',{class:'filo'},root)
  const svg=api.svg('svg',{viewBox:'0 0 940 416','aria-hidden':'true'},wrap)
  const ink='var(--ink)',cream='var(--accent)',shade=p.shade
  const bands=[]
  const strand=(d,weight=1)=>{
    const g=api.svg('g',{fill:'none','stroke-linejoin':'round'},svg)
    const edge=(stroke,transform)=>api.svg('path',{d,stroke,transform},g)
    const a=edge(shade,'translate(1 6)'),b=edge(ink),c=edge(cream,'translate(0 -1)'),e=edge(shade)
    c.setAttribute('opacity','.67')
    e.setAttribute('opacity','.26')
    bands.push({a,b,c,e,weight})
  }
  // Stroke order makes the loops of the ribbon cross over one another.
  strand('M55 175 C-1 75 213 49 305 58 C412 69 415 26 412 21')
  strand('M327 45 C213 37 211 239 168 306 C116 390 20 363 72 291')
  strand('M104 207 C173 160 273 204 329 156',.77)
  strand('M390 173 C352 241 300 355 376 318 C421 294 594 113 565 57 C537 1 472 144 461 251')
  strand('M461 251 C450 356 523 333 565 265')
  strand('M647 180 C590 167 527 332 613 323 C690 316 735 168 648 179')
  strand('M671 190 C716 253 754 166 810 198 C868 231 827 315 762 346 C678 386 522 357 386 391',.82)
  const dot=api.svg('path',{d:'M434 120l14 -26',stroke:ink},svg)
  const fork=api.svg('g',{fill:cream},svg)
  api.svg('path',{d:'M-40 7L-42 -103Q-42 -118 -38 -119L-28 -27Q-27 -17 -20 -21L-15 -114Q-13 -121 -10 -118L-4 -24Q0 -17 5 -24L11 -117Q14 -122 16 -113L21 -24Q26 -16 29 -29L39 -118Q44 -117 43 -105L41 6Q42 29 10 54L16 157Q15 175 0 175Q-16 175 -16 157L-10 54Q-40 34 -40 7Z'},fork)
  const wraps=[]
  for(let i=0;i<3;i++){
    const layer=api.svg('g',{},fork)
    api.svg('path',{d:'M-51 -19Q0 -8 50 -21 L50 2 Q1 24 -51 7Z',fill:shade},layer)
    api.svg('path',{d:'M-51 -23Q0 -11 50 -25 L50 -2Q1 20 -51 3Z',fill:ink},layer)
    api.svg('path',{d:'M-50 -21Q0 -10 48 -22',fill:'none',stroke:cream,'stroke-width':2},layer)
    wraps.push(layer)
  }
  const opts=api.el('div',{class:'cuts',role:'group','aria-label':'Pasta cut'},wrap)
  const mm=[0,1,2].map(i=>Math.min(28,Math.max(1,Number(p.widths?.[i])||meta.defaults.widths[i])))
  const buttons=mm.map((size,i)=>{
    const name=String(p.cuts?.[i]||meta.defaults.cuts[i])
    const b=api.el('button',{type:'button'},opts)
    const sample=api.el('span',{'aria-hidden':'true'},b)
    sample.style.height=(.04+.012*size)+'em'
    const label=api.el('strong',{},b,name)
    label.style.fontWeight='inherit'
    if(name.length>13)label.style.fontSize=Math.max(.5,13/name.length)+'em'
    api.el('small',{},b,size+' mm')
    api.on(b,'click',()=>pick(i))
    return b
  })
  let state=1,index=1,drag
  function pose(x,torque=0){
    state=x
    const width=mm[0]+(mm[1]-mm[0])*Math.min(1,x)+(mm[2]-mm[1])*Math.max(0,x-1)
    const w=12+1.62*width
    for(const {a,b,c,e,weight} of bands){
      const size=w*weight
      a.setAttribute('stroke-width',size);b.setAttribute('stroke-width',size)
      c.setAttribute('stroke-width',Math.max(1,size*.08))
      e.setAttribute('stroke-width',size*.06)
      e.setAttribute('transform','translate(0 '+(size*.27)+')')
      c.setAttribute('transform','translate(0 '+(-size*.3)+')')
    }
    dot.setAttribute('stroke-width',w*1.25)
    fork.setAttribute('transform','translate('+(825+8*x)+' 219) rotate('+(11-7*x-13*torque)+')')
    wraps.forEach((g,i)=>g.setAttribute('transform','translate(0 '+(-42+i*(12+w*.44)+5*torque)+') skewY('+(-6+Math.sin(7*x+i)*6)+') scale(1 '+w/30+')'))
  }
  function mark(i,send){
    const changed=index!==i
    index=i
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    if(send&&changed)root.dispatchEvent(new CustomEvent('select',{detail:{index:i,width:mm[i]},bubbles:true,composed:true}))
  }
  function pick(i){
    const start=state
    mark(i,true)
    api.tween(p.duration*.48,t=>pose(start+(i-start)*(1-(1-t)**3),Math.sin(t*Math.PI)*(i-start)))
  }
  api.on(opts,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key]
    if(!d)return
    e.preventDefault()
    const n=(buttons.indexOf(e.target)+d+3)%3
    pick(n);buttons[n].focus()
  })
  api.on(svg,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop();drag={id:e.pointerId,x:e.clientX,start:state}
    svg.setPointerCapture(e.pointerId)
  })
  api.on(svg,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    pose(Math.max(0,Math.min(2,drag.start+(e.clientX-drag.x)*3.6/Math.max(1,svg.getBoundingClientRect().width))))
  })
  api.on(svg,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    pick(Math.abs(e.clientX-drag.x)<5?(index+1)%3:Math.round(state));drag=null
  })
  api.on(svg,'pointercancel',()=>{drag=null;pick(index)})
  function seek(t){const x=t<.42?1-t/.42:2*(t-.42)/.58;pose(x,Math.sin(t*2*Math.PI));mark(Math.round(x),false)}
  seek(0)
  return{seek,play(){api.tween(p.duration,seek)}}
}
