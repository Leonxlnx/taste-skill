export const meta={
  id:'the-turning-stair',title:'The turning stair',kind:'layout',brand:'Marés',role:'feature',
  parts:['coiling-riser'],ratio:1.6,tags:['materials','staircase','comparison','model'],
  use:'Compare two possible finishes for the stair at Casa da Bruma and wind a model to place its upper landing.',
  interaction:'Press a photograph or its material name to bring it forward. Drag the stair to change the turn, or use Left and Right. Up and Down rotate the model.',
  defaults:{paper:'#fafaf7',ink:'#222628',accent:'#123d93',font:'Newsreader, Georgia, serif',
    title:'The turning stair',images:['@rooms/8','@city/3'],finishes:['Limewash','Stone'],
    notes:['White lime carries the light around the bend and down to the court.','In bare stone, a seam of shadow marks the rise of each step.'],duration:5100}
}

export function mount(root,p,api) {
  api.css(`
    .study{position:absolute;inset:0;isolation:isolate;--swing:0;--axis:calc(50% + 9.5% * var(--swing))}
    .wing{position:absolute;top:0;left:0;height:100%;width:calc(29.5% + 9.5% * var(--swing));padding:0;border:0;background:var(--ink);cursor:pointer;clip-path:ellipse(100% 69% at 0 50%)}
    .wing.stone{left:auto;right:0;width:calc(29.5% - 9.5% * var(--swing));clip-path:ellipse(100% 69% at 100% 50%)}
    .wing img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none;filter:saturate(.38)}
    .wing:focus-visible::after{content:'';position:absolute;inset:5px;border:3px solid var(--accent)}
    .heading,.model,.materials{position:absolute;left:var(--axis);transform:translateX(-50%)}
    .heading{display:flex;align-items:center;justify-content:center;top:0;height:22%;width:41.5%;pointer-events:none}
    .heading h2{flex:none;margin:.13em 0 0;font-weight:360;letter-spacing:-.064em;line-height:1;white-space:nowrap}
    .model{top:17%;width:min(40cqw,65cqh);height:59%}
    .materials{top:77%;height:21%;width:42%;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:1.4cqh}
    .choose{display:flex;align-items:center;gap:1.06em;justify-content:center;font:500 min(1.65cqw,2.7cqh)/1.2 'Archivo',Arial,sans-serif}
    .choose button{background:none;border:0;padding:.48em .08em;letter-spacing:-.028em;cursor:pointer;position:relative;min-height:42px}
    .choose button::after{content:'';display:block;position:absolute;bottom:.28em;height:1.5px;left:0;right:0;background:currentColor;transform:scaleX(0)}
    .choose button[aria-pressed=true]{color:var(--accent)}
    .choose button[aria-pressed=true]::after{transform:scaleX(1)}
    .choose button:focus-visible{outline-offset:0}
    .skew{height:1.2em;width:1px;transform:rotate(22deg);background:var(--ink);opacity:.5}
    .materials p{margin:0;text-align:center;text-wrap:balance;font-size:min(2.07cqw,3.4cqh);letter-spacing:-.028em;font-weight:400;line-height:1.17;width:16em;max-width:95%;min-height:2.34em}
    @container (aspect-ratio < 11/10) {
      .study{--axis:50%}
      .wings{position:absolute;inset:0 0 auto;height:29%;clip-path:ellipse(84% 100% at 50% 0%)}
      .wing{width:calc(49.5% + 19% * var(--swing));clip-path:none}
      .wing.stone{width:calc(49.5% - 19% * var(--swing));clip-path:none}
      .heading{top:30%;height:11%;width:90%}
      .model{top:40%;height:39%;width:min(90cqw,43cqh)}
      .materials{width:92%;top:79%;height:19%;gap:1cqh}
      .choose{font-size:min(4.5cqw,2.72cqh)}
      .materials p{font-size:min(5.3cqw,3.1cqh);max-width:96%}
    }
    @container (min-aspect-ratio:11/10) and (aspect-ratio < 4/3){
      .model{height:51%;top:23%}
      .materials{height:25%;top:73%}
      .materials p{font-size:2.28cqw}
      .choose{font-size:1.94cqw}
    }
  `)
  const page=api.el('div',{class:'study'},root)
  const wings=api.el('div',{class:'wings'},page)
  const heading=api.el('div',{class:'heading'},page)
  const title=api.el('h2',{},heading,p.title)
  const model=api.el('div',{class:'model'},page)
  const study=api.part('coiling-riser',model,{paper:p.paper,ink:p.accent,accent:'#d6e5f7',steps:24,turn:360,font:p.font,duration:p.duration})
  const legend=api.el('div',{class:'materials'},page)
  const choices=api.el('div',{class:'choose',role:'group','aria-label':'Stair finishes'},legend)
  const note=api.el('p',{'aria-live':'polite'},legend)
  let focus=-1,position=1
  const options=[0,1].map(i=>{
    const finish=p.finishes?.[i]||meta.defaults.finishes[i]
    const wing=api.el('button',{class:i?'wing stone':'wing',type:'button','aria-label':'Study '+finish,tabindex:-1},wings)
    api.el('img',{src:p.images?.[i%p.images.length],alt:'',draggable:false},wing)
    if(i)api.el('span',{class:'skew','aria-hidden':true},choices)
    const button=api.el('button',{type:'button'},choices,finish)
    for(const node of [wing,button])api.on(node,'click',()=>pick(i))
    api.on(button,'keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      const j=Number(e.key==='ArrowRight')
      options[j].button.focus({preventScroll:true});pick(j)
    })
    return {wing,button}
  })
  function render(x,current=Number(x<0)){
    position=x
    page.style.setProperty('--swing',String(x))
    if(current===focus)return
    focus=current
    options.forEach(({wing,button},i)=>{
      for(const node of [wing,button])node.setAttribute('aria-pressed',String(i===focus))
    })
    note.textContent=p.notes?.[focus]||meta.defaults.notes[focus]
  }
  function pick(i){
    const from=position,to=i?-1:1
    render(from,i)
    api.tween(770*Math.sqrt(Math.abs(to-from)/2),t=>render(from+(to-from)*(.5-.5*Math.cos(t*Math.PI)),i))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function fit(){
    title.style.fontSize='100px'
    const size=Math.min(heading.clientHeight*.79,heading.clientWidth*99/Math.max(1,title.scrollWidth))
    title.style.fontSize=size+'px'
  }
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  for(const event of ['pointerdown','keydown'])api.on(model,event,()=>api.stop(),true)
  function seek(t){
    const move=Math.min(1,Math.max(0,(t-.23)/.54))
    render(Math.cos(Math.PI*move))
    study.seek(Math.acos(.1)/Math.PI+.34*Math.sin(2*Math.PI*t))
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
