export const meta={
  id:'recto-byline',title:'A scrap of sky',brand:'Recto',kind:'layout',role:'ending',
  tags:['poetry','French','revision history','publishing'],parts:['shared-stanza'],ratio:1.58,
  use:'Review two translators’ choices for an original poem inspired by Monet’s Water Lilies. Compare any English draft with the French source.',
  interaction:'Scrub the miniature manuscripts or use the arrow keys to visit a draft. Choose Read in parallel to compare it to the original. Press the poem to replay the edits.',
  defaults:{
    brandName:'Recto',
    paper:'#180f2c',ink:'#fffbf2',accent:'#d9fcaa',font:'Newsreader, Georgia, serif',duration:7600,
    images:['@art/2'],authors:['Léa','Finn'],
    original:['Un morceau de ciel','flotte sur l’étang.','Un poisson passe.','Le jour se plisse.'],
    lines:['A piece of sky','floats on the pond.','A fish passes by.','The day creases.'],
    edits:[[1,0,'A scrap of sky'],[0,1,'drifts on the pond.'],[1,2,'A fish glides by.'],[0,3,'Daylight ripples.']]
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const first=Array.isArray(p.lines)&&p.lines.length?p.lines:meta.defaults.lines
  const source=Array.isArray(p.original)&&p.original.length?p.original:meta.defaults.original
  const edits=(Array.isArray(p.edits)?p.edits:meta.defaults.edits).filter(v=>v&&Number.isInteger(v[1])&&v[1]>=0&&v[1]<first.length)
  const drafts=[first.slice()]
  for(const [,line,text] of edits){
    const next=drafts.at(-1).slice()
    next[line]=text
    drafts.push(next)
  }
  let active=edits.length,reading=false
  api.css(`
    .pond,.picture,.wash{position:absolute;inset:0;width:100%;height:100%}
    .picture{object-fit:cover;object-position:50% 54%}
    .wash{background:var(--paper);opacity:.61}
    .marks{position:absolute;top:15.8%;left:5.5%;width:17%;height:auto;fill:var(--accent);pointer-events:none}
    .history{position:absolute;left:19%;top:7%;width:79%;height:73%}
    .actions{position:absolute;inset:81% 5.7% 3% 5.7%;display:flex;align-items:center;justify-content:space-between;gap:3cqw;font:550 min(2.16cqw,3.8cqh)/1.15 'DM Sans',Arial,sans-serif;letter-spacing:-.04em}
    .actions button{display:inline-flex;align-items:center;gap:.56em;border:0;background:none;color:inherit;cursor:pointer;padding:.4em 0;letter-spacing:inherit;text-align:left}
    .actions svg{width:1.22em;height:1.12em;flex-shrink:0}
    .actions button:hover{text-decoration:underline;text-underline-offset:.2em}
    .actions .face{color:var(--accent)}
    .parallel{position:absolute;inset:7% 5.7% 20%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;gap:4%}
    .verse{line-height:1.24;letter-spacing:-.047em}
    .verse[lang=fr]{color:var(--accent)}
    .verse div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .parallel,.paired .history,.paired .marks{visibility:hidden}
    .paired .parallel{visibility:visible}
    .paired .wash{opacity:.71}
    @container(max-aspect-ratio: 11/10){
      .history{top:14%;left:0;width:100%;height:66%}
      .actions{inset:81% 6.7% 2%;font-size:min(3.55cqw,2.95cqh)}
      .marks{top:4.7%;left:6.8%;width:min(14cqw,11cqh)}
      .parallel{inset:4% 7% 19%;grid-template-columns:100%;grid-template-rows:repeat(2,minmax(0,1fr));gap:2%}
      .verse{line-height:1.16}
      .verse[lang=en]{text-align:right}
    }
    @container(max-aspect-ratio: 7/10){
      .history{top:15%;height:61%}
      .actions{inset:79% 4% 3%;flex-direction:column-reverse;justify-content:center;gap:1cqh;font-size:5.3cqw}
      .marks{width:21cqw;top:6%}
      .parallel{bottom:22%}
    }
  `)
  const pond=api.el('section',{class:'pond','aria-label':brandName+' translation history'},root)
  if(p.images?.length)api.el('img',{class:'picture',src:p.images[0],alt:''},pond)
  api.el('div',{class:'wash'},pond)
  const marks=api.svg('svg',{class:'marks',viewBox:'0 0 174 133','aria-hidden':true},pond)
  for(const offset of [0,93]){
    api.svg('path',{transform:'translate('+offset+' 0)',d:'M77 0V15C45 26 33 46 32 64C37 62 42 61 47 61C67 61 81 76 81 96C81 117 64 133 42 133C16 133 0 112 0 82C0 44 31 11 77 0Z'},marks)
  }
  const layer=api.el('div',{class:'history'},pond)
  const history=api.part('shared-stanza',layer,{paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,duration:p.duration,authors:p.authors,lines:first,edits})
  const parallel=api.el('div',{class:'parallel'},pond)
  const original=api.el('div',{class:'verse',lang:'fr','aria-label':'Original French poem'},parallel)
  source.forEach(line=>api.el('div',{},original,line))
  const version=api.el('div',{class:'verse',lang:'en','aria-label':'English translation'},parallel)
  const lines=first.map(()=>api.el('div',{},version))
  const actions=api.el('div',{class:'actions'},pond)
  const run=api.el('button',{type:'button'},actions)
  const loop=api.svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.9,'aria-hidden':true},run)
  api.svg('path',{d:'M2 3V10H9M2.4 9.8A9.6 9.6 0 1 1 3.2 16'},loop)
  api.el('span',{},run,'Replay the edits')
  const face=api.el('button',{type:'button',class:'face','aria-expanded':false},actions)
  const mark=api.svg('svg',{viewBox:'0 0 90 80','aria-hidden':true,fill:'currentColor'},face)
  api.svg('path',{d:'M0 16Q22 16 42 39V80Q22 57 0 57ZM90 16Q68 16 48 39V80Q68 57 90 57ZM13 0Q33 4 42 18V31Q29 16 13 12ZM77 0Q57 4 48 18V31Q61 16 77 12Z'},mark)
  const verb=api.el('span',{},face,'Read in parallel')
  function fit(){
    // Measure both languages at one size. The two sides share a baseline grid.
    const all=[...original.children,...lines]
    parallel.style.fontSize='100px'
    const width=Math.max(1,...all.map(el=>el.scrollWidth))
    const rows=Math.max(source.length,first.length)
    const stacked=pond.clientWidth<=1.1*pond.clientHeight
    const cap=parallel.clientHeight*(stacked?.365:.66)/rows
    parallel.style.fontSize=Math.min(cap,96*original.clientWidth/width)+'px'
  }
  function display(pair){
    reading=pair
    pond.classList.toggle('paired',pair)
    layer.inert=pair
    parallel.inert=!pair
    face.setAttribute('aria-expanded',String(pair))
    verb.textContent=pair?'Back to drafts':'Read in parallel'
    if(pair){
      const chosen=drafts[active]
      lines.forEach((line,i)=>line.textContent=chosen[i])
      fit()
    }
  }
  function seek(t){
    if(reading)display(false)
    history.seek(t)
  }
  function play(){
    display(false)
    history.play()
  }
  api.on(layer,'input',event=>{
    if(drafts[event.detail?.index])active=event.detail.index
  })
  api.on(face,'click',()=>{
    if(!reading)history.seek(active/Math.max(1,edits.length))
    display(!reading)
  })
  api.on(run,'click',play)
  api.on(pond,'keydown',event=>{
    if(reading&&event.key==='Escape'){display(false);face.focus({preventScroll:true})}
  })
  api.resize(()=>{if(reading)fit()})
  root.ownerDocument.fonts?.ready.then(()=>{if(reading&&!api.signal.aborted)fit()})
  display(false)
  return {seek,play}
}
