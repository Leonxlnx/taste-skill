export const meta = {
  id:'palette-union',title:'Palette union',kind:'component',ratio:1.55,
  tags:['design system','colour variables','print','merge'],
  use:'Consolidate three pairs of colour variables in a geometric textile. Each merge replaces all references to the second ink with the first.',
  interaction:'Press an ink pair or its shapes in the print to merge them. Press again to restore the original separation. Tab and Enter operate each pair. Escape restores all six inks.',
  defaults:{paper:'#fff8e9',ink:'#182a50',accent:'#f45237',font:'IBM Plex Mono, Consolas, monospace',gold:'#ffb42c',alternates:['#365694','#c12e28','#f58a22'],duration:3300}
}
export function mount(root,p,api){
  const bases=[p.ink,p.accent,p.gold]
  const others=bases.map((_,i)=>p.alternates?.[i]||meta.defaults.alternates[i])
  const refs=bases.map(()=>[])
  api.css(`
    .print{position:absolute;inset:0;display:grid;grid-template-columns:66% 34%}
    .tile{width:100%;height:100%;min-height:0;cursor:pointer;background:var(--ink)}
    .inks{height:100%;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:4.7cqh;padding:0 12%}
    .inks button{border:0;background:none;display:block;width:100%;padding:0;cursor:pointer}
    .swatch{position:relative;display:block;height:16cqh}
    .swatch>i{position:absolute;inset:0 auto 0 0;width:59%;border-radius:50% / 50%;clip-path:ellipse(50% 50%);transform-origin:center}
    .swatch>i:first-child{z-index:1}
    .codes{display:flex;align-items:center;justify-content:space-between;font-size:min(2.07cqw,3.8cqh);letter-spacing:-.05em;margin-top:1.3cqh;line-height:1.2}
    .codes svg{width:1.27em;height:1.1em}
    .inks button:hover .codes{text-decoration:underline;text-underline-offset:.18em}
    button[aria-pressed=true] .codes{justify-content:center;gap:.45em}
    @container(max-width:450px){.codes{font-size:min(2.6cqw,4.4cqh)}.inks{padding:0 6%}}
    @container(max-aspect-ratio: 1.17){
      .print{grid-template-columns:100%;grid-template-rows:71% 29%}
      .inks{flex-direction:row;align-items:center;gap:4cqw;padding:0 4cqw}
      .inks button{flex:1;min-width:0}
      .swatch{height:min(14cqw,16cqh)}
      .codes{font-size:min(2.55cqw,4.1cqh);margin-top:1.6cqh}
    }
  `)
  const frame=api.el('div',{class:'print'},root)
  const canvas=api.svg('svg',{class:'tile',viewBox:'0 0 600 600',preserveAspectRatio:'xMidYMid slice','aria-hidden':true},frame)
  // Six inks. Even slots are source variables; odd slots are the references that can be unified.
  function shape(group,slot,path){
    const node=api.svg('path',{d:path,'data-pair':slot>>1,fill:slot%2 ? others[slot>>1] : bases[slot>>1]},group)
    if(slot%2)refs[slot>>1].push(node)
  }
  for(let quadrant=0;quadrant<4;quadrant++){
    const g=api.svg('g',{transform:'rotate('+(90*quadrant)+' 300 300)'},canvas)
    const offset=quadrant%2
    shape(g,offset,'M0 0H300V300H0Z')
    shape(g,2+offset,'M0 0H150A150 150 0 0 1 300 150H150A150 150 0 0 1 0 0Z')
    shape(g,5-offset,'M0 150A150 150 0 0 1 150 300H0Z')
    shape(g,1-offset,'M0 200A100 100 0 0 1 100 300H0Z')
    shape(g,3-offset,'M0 250A50 50 0 0 1 50 300H0Z')
    shape(g,4+offset,'M0 0A150 150 0 0 0 150 150A150 150 0 0 0 0 0Z')
    shape(g,4+offset,'M150 0A150 150 0 0 0 300 150A150 150 0 0 0 150 0Z')
    shape(g,3-offset,'M150 150H300V300A150 150 0 0 1 150 150Z')
    shape(g,5-offset,'M150 150H300V300A150 150 0 0 0 150 150Z')
    shape(g,offset,'M200 150H300V250A100 100 0 0 1 200 150Z')
    shape(g,3-offset,'M250 150H300V200A50 50 0 0 1 250 150Z')
  }
  // Alternate arcs in a different coordinate frame to join the four curls.
  for(let q=0;q<4;q++){
    const g=api.svg('g',{transform:'rotate('+(90*q)+' 300 300)'},canvas)
    shape(g,q%2,'M300 177A123 123 0 0 0 177 300H300Z')
    shape(g,4+q%2,'M300 177A123 123 0 0 1 177 300A123 123 0 0 1 300 177Z')
    shape(g,2+q%2,'M300 229A71 71 0 0 1 229 300A71 71 0 0 1 300 229Z')
  }
  const inks=api.el('div',{class:'inks'},frame)
  const pairs=bases.map((base,i)=>{
    const button=api.el('button',{type:'button'},inks)
    const swatches=api.el('span',{class:'swatch','aria-hidden':true},button)
    const main=api.el('i',{},swatches),alt=api.el('i',{},swatches)
    main.style.background=base
    alt.style.background=others[i]
    const codes=api.el('span',{class:'codes'},button)
    api.el('span',{},codes,base)
    const arrow=api.svg('svg',{viewBox:'0 0 30 24',fill:'none',stroke:'currentColor','stroke-width':2,'aria-hidden':true},codes)
    const icon=api.svg('path',{},arrow)
    const secondary=api.el('span',{},codes,others[i])
    api.on(button,'click',()=>toggle(i))
    return {button,main,alt,secondary,icon}
  })
  let current=[0,0,0],target=[0,0,0]
  function render(levels){
    current=levels
    pairs.forEach(({button,main,alt,secondary,icon},i)=>{
      const k=levels[i]
      const value=k===1?bases[i]:k===0?others[i]:'color-mix(in srgb,'+bases[i]+' '+100*k+'%,'+others[i]+')'
      for(const path of refs[i])path.style.fill=value
      main.style.left=(20.5*k)+'%'
      alt.style.left=(41-20.5*k)+'%'
      alt.style.background=value
      secondary.hidden=k>.96
      icon.setAttribute('d',k>.96?'M3 11H20A5 5 0 1 1 20 21H13M11 3L3 11L11 19':'M28 12H3M12 3L3 12L12 21')
      button.setAttribute('aria-pressed',String(k>.96))
      button.setAttribute('aria-label',(target[i]?'Restore ':'Merge ')+others[i]+(target[i]?' separately from ':' into ')+bases[i])
    })
  }
  function toggle(index){
    const from=current.slice()
    target=index===3?[0,0,0]:target.map((v,i)=>i===index?1-v:v)
    api.tween(Math.min(520,p.duration*.24),t=>render(from.map((v,i)=>v+(target[i]-v)*t*t*(3-2*t))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(canvas,'click',e=>{
    if(e.target.hasAttribute('data-pair'))toggle(Number(e.target.getAttribute('data-pair')))
  })
  api.on(frame,'keydown',e=>{if(e.key==='Escape')toggle(3)})
  function seek(t){
    const levels=bases.map((_,i)=>Math.min(1,Math.max(0,4*t-i*1.25)))
    target=levels.map(Math.round)
    render(levels.map(v=>v*v*(3-2*v)))
  }
  render(current)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
