export const meta={
  id:'druckgarten',title:'Druckgarten',kind:'component',ratio:1.55,
  tags:['overprint','identity','printmaking','palette'],
  use:'Choose a combination of printing inks in the three petals of a print studio’s emblem.',
  interaction:'Press each petal or ink name to add or lift a plate. Use Tab and Space to combine the inks.',
  defaults:{paper:'#f8f6ec',ink:'#171818',accent:'#f74184',cyan:'#00bedf',yellow:'#ffda0b',font:'Archivo, Arial, sans-serif',plates:['Cyan','Magenta','Yellow'],mixtures:['Paper','Cyan','Magenta','Violet','Yellow','Green','Red','Black'],duration:1820}
}
export function mount(root,p,api) {
  api.css(`
    .press{position:absolute;inset:0;display:grid;grid-template-columns:59% 41%;align-items:center}
    .lotus{position:relative;width:min(60cqw,97cqh);aspect-ratio:1;justify-self:center;isolation:isolate;background:var(--paper)}
    .lotus svg{width:100%;height:100%;display:block;overflow:visible}
    .plate{mix-blend-mode:multiply;cursor:pointer}
    .plate:hover{opacity:.82}
    .controls{min-width:0;padding:0 6% 0 2%}
    .controls button{padding:0;border:0;background:none;display:block;font-size:min(6.7cqw,10cqh);letter-spacing:-.052em;line-height:1.02;cursor:pointer;width:100%;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;position:relative;font-weight:600}
    .controls button[aria-pressed=false]{text-decoration:line-through;text-decoration-thickness:.07em}
    .controls button:hover{text-decoration:underline;text-underline-offset:.025em}
    .controls output{display:block;font-size:min(12cqw,18cqh);margin-top:.54em;letter-spacing:-.076em;line-height:1;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-bottom:.115em}
    @container (aspect-ratio < 6/5){
      .press{grid-template-columns:100%;grid-template-rows:66% 34%}
      .lotus{width:min(97cqw,65cqh)}
      .controls{padding:0 4cqw;display:flex;flex-wrap:wrap;justify-content:space-between}
      .controls button{font-size:min(7.7cqw,7.7cqh);width:auto;max-width:35%;padding-bottom:.12em}
      .controls output{font-size:min(19cqw,16cqh)!important;margin-top:.18em;flex-basis:100%}
    }
  `)
  const press=api.el('div',{class:'press',role:'group','aria-label':'Overprint'},root)
  const field=api.el('div',{class:'lotus','aria-hidden':'true'},press)
  const art=api.svg('svg',{viewBox:'-300 -310 600 620'},field)
  const controls=api.el('div',{class:'controls'},press)
  // Each screen has a square outside corner and a broad, circular inside shoulder.
  const plates=[p.cyan,p.accent,p.yellow].map((ink,i)=>{
    const g=api.svg('g',{class:'plate',transform:`rotate(${i*120-60})`},art)
    const petal=api.svg('path',{fill:ink,d:'M-118 -230H117V-100Q117 66 0 123Q-118 66 -118 -100Z'},g)
    const button=api.el('button',{type:'button'},controls,p.plates?.[i]||meta.defaults.plates[i])
    api.on(button,'click',()=>flip(i))
    api.on(petal,'click',()=>flip(i))
    return {button,petal}
  })
  const result=api.el('output',{'aria-live':'polite'},controls)
  let amount=[1,1,1],mask=7,shown=-1
  const soft=t=>t*t*(3-2*t)
  function draw(levels) {
    amount=levels
    let bits=0
    levels.forEach((v,i)=>{
      const {petal,button}=plates[i]
      const on=v>=.5
      if(on)bits+=1<<i
      button.setAttribute('aria-pressed',String(on))
      // Lifted plates keep their own ink and retreat outside the overprint.
      petal.setAttribute('transform',`translate(0 ${-160*(1-v)}) scale(${.51+.49*v}) rotate(${12*(1-v)})`)
    })
    if(shown===bits)return
    shown=bits
    const name=String(p.mixtures?.[bits]||meta.defaults.mixtures[bits])
    result.textContent=name
    result.style.fontSize=`min(${Math.min(14,67/Math.max(1,name.length))}cqw,19cqh)`
  }
  function flip(i){
    mask^=1<<i
    const start=amount
    const to=plates.map((_,n)=>(mask>>n)&1)
    api.tween(p.duration*.31,t=>draw(start.map((v,n)=>v+(to[n]-v)*soft(t))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:mask},bubbles:true,composed:true}))
  }
  function seek(t) {
    const sequence=[7,5,1,3,7]
    const n=Math.min(3,Math.floor(t*4)),f=soft(t*4-n)
    mask=sequence[n+ +(f>=.5)]
    draw(plates.map((_,i)=>((sequence[n]>>i)&1)*(1-f)+((sequence[n+1]>>i)&1)*f))
  }
  draw(amount)
  return {seek,play(){api.tween(p.duration,seek)}}
}
