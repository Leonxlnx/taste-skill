export const meta={
  id:'a-court-of-rooms',title:'A court of rooms',kind:'layout',brand:'Marés',role:'story',
  parts:['courtyard-atlas'],ratio:1.6,tags:['house','interior','floor plan','courtyard'],
  use:'Walk through the six rooms of Casa da Bruma on a blue ground plan with a photograph at each viewpoint.',
  interaction:'Choose a position on the plan or press the photograph to walk on. Use the arrow keys to visit neighbouring rooms.',
  defaults:{paper:'#fafaf7',ink:'#222628',accent:'#123d93',font:'Newsreader, Georgia, serif',
    title:'A court of rooms',line:'At Casa da Bruma we left the middle of the house to the weather.',
    images:['@rooms/7','@rooms/5','@city/4','@rooms/8','@rooms/4','@rooms/2'],
    focusY:[83,50,50,50,50,50],
    names:['The reading chair','The sitting room','The covered walk','The stair','The bedroom','The library'],duration:9140}
}

export function mount(root,p,api) {
  api.css(`
    .folio{position:absolute;inset:0;background:var(--accent);color:var(--paper);--span:min(86cqw,157cqh)}
    .plan{position:absolute;inset:0 0 0 auto;width:var(--span);height:100%}
    .spine{position:absolute;top:0;bottom:0;left:0;width:calc(100% - var(--span));display:grid;place-items:center;pointer-events:none}
    .spine h2{margin:0;position:absolute;top:50%;left:50%;width:max-content;transform:translate(-50%,-50%) rotate(-90deg);white-space:nowrap;line-height:1;font-weight:350;letter-spacing:-.06em}
    .line{z-index:1;pointer-events:none;position:absolute;right:calc(var(--span)*.45);width:calc(var(--span)*.55);top:3.85cqh;display:flex;align-items:center;justify-content:center;text-align:center}
    .line p{font:400 min(1.43cqw,2.38cqh)/1.28 'Archivo',Arial,sans-serif;letter-spacing:-.018em;max-width:84%;width:19em;margin:0;text-wrap:balance}
    @container (aspect-ratio < 13/10){
      .folio{display:grid;grid-template-rows:14% 7% 79%;justify-items:center}
      .spine,.line,.plan{position:relative;inset:auto;width:100%}
      .plan{grid-row:3;grid-column:1}
      .spine{grid-row:1;align-self:end;height:auto;display:block;text-align:center}
      .spine h2{position:relative;top:auto;left:auto;margin:auto;transform:none;line-height:.96}
      .line{grid-row:2;align-self:center}
      .line p{font-size:min(3.86cqw,2.23cqh);width:22em}
    }
    @container (min-aspect-ratio:7/8) and (aspect-ratio < 13/10){
      .folio{grid-template-rows:15% 9% 76%}
      .line p{width:32em}
    }
  `)
  const folio=api.el('div',{class:'folio'},root)
  const spine=api.el('div',{class:'spine'},folio)
  const title=api.el('h2',{},spine,p.title)
  const line=api.el('div',{class:'line'},folio)
  const note=api.el('p',{},line,p.line)
  const plan=api.el('div',{class:'plan'},folio)
  const atlas=api.part('courtyard-atlas',plan,{
    paper:p.accent,ink:p.paper,accent:'#9acbfc',font:p.font,
    plan:'retreat',images:p.images,names:p.names,focusY:p.focusY,duration:p.duration
  })
  function fit(){
    const w=folio.clientWidth,h=folio.clientHeight
    if(!w||!h)return
    const vertical=w/h>=1.3
    title.style.fontSize='100px'
    const width=title.scrollWidth
    const unit=vertical?Math.min(.86*h/Math.max(1,width)*100,.78*spine.clientWidth):
      Math.min(.9*w/Math.max(1,width)*100,.11*h)
    title.style.fontSize=unit+'px'
    note.style.fontSize=''
    const limit=h*(vertical?.086:.067)
    if(note.offsetHeight>limit){
      const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(note).fontSize)
      note.style.fontSize=Math.max(10,Math.min(size,size*limit/note.offsetHeight))+'px'
    }
  }
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  return {seek(t){atlas.seek(t)},play(){atlas.play()}}
}
