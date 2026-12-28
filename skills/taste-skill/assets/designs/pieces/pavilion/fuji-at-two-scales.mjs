export const meta={
  id:'fuji-at-two-scales',title:'Fuji at two scales',kind:'component',
  tags:['woodblock','scale','landscape','Hokusai'],
  use:'Trace Mount Fuji from the space between the posts at Senju to the peak in Rain Below the Mountain.',
  interaction:'Pull sideways on the print to change the scale of Fuji. The location names and arrow keys also change the view.',
  ratio:1.68,defaults:{
    paper:'#ae3725',ink:'#fff1d2',accent:'#982719',font:'"Bodoni Moda",Georgia,serif',
    images:['@woodcut/4','@woodcut/0'],title:'Fuji',artist:'Hokusai',
    captions:['The Weir at Senju','Rain Below the Mountain'],duration:2100}
}
export function mount(root,p,api) {
  api.css(`
    .print{position:absolute;inset:0 0 0 12.5%;overflow:hidden;cursor:ew-resize;touch-action:pan-y;user-select:none}
    .print:focus-visible{outline-offset:-6px}
    .print svg{display:block;width:100%;height:100%;pointer-events:none}
    .title{fill:var(--accent);letter-spacing:-.07em;font-weight:600}
    .binding{position:absolute;inset:0 87.5% 0 0;display:grid;place-items:center}
    .binding-inner{height:12.5cqw;width:100cqh;transform:rotate(-90deg);position:absolute;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:1cqw}
    .maker{font-size:min(6.7cqw,14.4cqh);letter-spacing:-.065em;line-height:1;text-align:center;max-width:90%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-right:.15em}
    .places{display:flex;justify-content:center;gap:4.2cqh;max-width:94%}
    button{font:500 min(1.11cqw,2.52cqh) Manrope,Arial,sans-serif;cursor:pointer;background:none;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:.22em 0;border:none}
    button[aria-pressed=true],button:hover{text-decoration:underline;text-underline-offset:.2em}
    @container(max-aspect-ratio: 11/10){
      .print{inset:0 0 22%}.binding{inset:78% 0 0 0}
      .binding-inner{width:100%;height:100%;transform:none;gap:.45cqh}
      .maker{font-size:min(12cqw,11cqh)}button{font-size:min(2.74cqw,2.5cqh)}.places{gap:4cqw}
    }
  `)
  const plate=api.el('div',{class:'print',role:'slider',tabindex:'0','aria-valuemin':'0','aria-valuemax':'100','aria-label':'Apparent size of Mount Fuji'},root)
  const art=api.svg('svg',{preserveAspectRatio:'none','aria-hidden':'true'},plate)
  const defs=api.svg('defs',{},art)
  const mountain=api.svg('clipPath',{id:'fuji-hillside'},defs)
  api.svg('path',{d:'M8 418 Q111 363 181 298 L228 269 L292 218 L309 199 L335 170 L363 135 L391 78 L398 80 L403 73 L411 77 L415 74 L424 94 Q454 155 501 207 L583 285 V585 H8Z'},mountain)
  const foreground=api.svg('clipPath',{id:'fuji-weir'},defs)
  api.svg('path',{d:'M0 217L45 236L197 243L213 231L214 209L225 202L233 213L237 232L282 245L311 243L383 236L413 244L439 217L459 191L474 165L497 167L511 139L529 154L567 201L600 195V600H0Z M297 133L346 128V136H327V260H310V139H297Z M370 132L418 126V133L399 136V268H382V136H370Z M444 128L494 124V134H474V240H457V135H444Z M522 125L570 122V130H554V241H537V133H522Z'},foreground)
  const image=(i,parent)=>api.svg('image',{href:p.images[i%p.images.length]||null,width:600,height:600,preserveAspectRatio:'none'},parent)
  image(0,art)
  const sky=image(1,art)
  // Compose the lettering between the two landscapes, then move the two peaks into register.
  const title=api.svg('text',{class:'title',lengthAdjust:'spacingAndGlyphs'},art,p.title)
  const hill=api.svg('g',{},art)
  image(1,api.svg('g',{'clip-path':'url(#fuji-hillside)'},hill))
  const posts=api.svg('g',{},art)
  image(0,api.svg('g',{'clip-path':'url(#fuji-weir)'},posts))
  const binding=api.el('div',{class:'binding'},root)
  const strip=api.el('div',{class:'binding-inner'},binding)
  api.el('div',{class:'maker'},strip,p.artist)
  const menu=api.el('div',{class:'places',role:'group','aria-label':'Thirty-six Views of Mount Fuji'},strip)
  const choices=[0,1].map(i=>{
    const button=api.el('button',{type:'button'},menu,p.captions[i]||meta.defaults.captions[i])
    api.on(button,'click',()=>pick(i))
    return button
  })
  let progress=0,target=0,crop=[15,15,570,570],drag=null
  const limit=x=>Math.min(1,Math.max(0,x))
  const smooth=t=>{const x=limit(t);return x*x*(3-2*x)}
  function show(q){
    progress=q
    const [x,y,w,h]=crop
    const scale=.093+.907*Math.pow(q,1.27)
    const summitX=377+26*q,summitY=200-127*q
    hill.setAttribute('transform',`translate(${summitX} ${summitY}) scale(${scale}) translate(-403 -73)`)
    hill.setAttribute('opacity',smooth(q/.19))
    const fall=smooth((q-.36)/.56)
    sky.setAttribute('opacity',smooth((q-.46)/.51))
    posts.setAttribute('opacity',1-fall)
    posts.setAttribute('transform',`translate(352 135) scale(${1+fall*.41}) translate(-352 -135)`)
    const end=smooth(q/.97)
    const baseline=Math.min(209,y+.51*h)
    const cap=Math.min(173,w*.48,h*.42)
    title.setAttribute('x',x+w*(.103-.002*end))
    title.setAttribute('y',baseline-end*14)
    title.setAttribute('font-size',cap*(1-end*.31))
    title.setAttribute('textLength',w*(.706-.33*end))
    choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Math.round(q))))
    plate.setAttribute('aria-valuenow',Math.round(q*100))
    plate.setAttribute('aria-valuetext',choices[Math.round(q)].textContent)
  }
  function pick(index){
    const from=progress
    target=index
    api.tween(.78*p.duration*Math.max(.21,Math.abs(index-from)),t=>show(from+(index-from)*smooth(t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(plate,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={q:progress,id:e.pointerId,x:e.clientX}
    plate.setPointerCapture(e.pointerId)
  })
  api.on(plate,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    show(limit(drag.q+(e.clientX-drag.x)/Math.max(1,plate.clientWidth*.62)))
  })
  api.on(plate,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const click=Math.abs(e.clientX-drag.x)<5
    drag=null;pick(click?1-target:Math.round(progress))
  })
  api.on(plate,'lostpointercapture',()=>{if(drag){drag=null;pick(target)}})
  api.on(plate,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault();pick(['ArrowLeft','Home'].includes(e.key)?0:1)
  })
  api.resize((W,H)=>{
    const ratio=(W/H<=1.1?W/(H*.78):W*.875/H)/1.479
    const w=570*Math.min(1,Math.max(.15,ratio||1)),h=570*Math.min(1,1/(ratio||1))
    crop=[Math.max(15,Math.min(585-w,376-w*.63)),15,w,h]
    art.setAttribute('viewBox',crop.join(' '));show(progress)
  })
  function seek(t){target=Number(t>.5);show(smooth(t))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
