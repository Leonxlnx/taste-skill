export const meta = {
  id:'spathe-reading', title:'Spathe • Evening proof', kind:'layout', brand:'Spathe',
  role:'story', parts:['line-mend'], ratio:1.55,
  tags:['botany','magazine','copyediting','proofreading','photography'],
  use:'Review two line edits in a botanical journal and read the chosen words in a finished spread.',
  interaction:'Select a marked phrase to try the suggested edit. Apply or undo it, then choose Read proof for a clean page. Back to edits keeps the current wording.',
  defaults:{brandName:'Spathe',paper:'#f8edf0',ink:'#371624',accent:'#af1742',font:'"Newsreader",Georgia,serif',
    images:['@garden/0'],subject:'A scarlet calla curving around a pale column of flowers',
    masthead:'Spathe',segments:['','In the evening',', the red calla ','curled itself',' around a tiny column of gold.'],
    revisions:['At dusk','folded'],duration:4100}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .spread{position:absolute;inset:0;isolation:isolate;overflow:hidden;background:var(--ink);color:var(--paper)}
    .bloom{position:absolute;inset:0 auto 0 0;width:68%;height:100%;object-fit:cover;object-position:44% 50%}
    .wash{position:absolute;inset:0;background:linear-gradient(180deg,#25000b49,transparent 42%);pointer-events:none}
    .edge{position:absolute;width:0;height:0;pointer-events:none}
    .page{position:absolute;inset:0;clip-path:url(#spathe-flute);background:var(--paper);color:var(--ink)}
    .name{display:block;position:absolute;top:2.5cqh;left:4.2cqw;width:60cqw;height:32cqh;
      font:400 280px/1 'Instrument Serif',Georgia,serif;letter-spacing:-.043em;fill:currentColor;overflow:visible}
    .copy{position:absolute;left:44.2cqw;right:1.8cqw;top:31cqh;bottom:13cqh;color:var(--ink)}
    .annotations,.proof{position:absolute;inset:0}
    .proof{pointer-events:none;display:grid;grid-template-rows:minmax(0,1fr) 17%;
      background:var(--paper);padding:4% 8% 2%;gap:4%;clip-path:inset(0 0 100% 0)}
    .proof[aria-hidden=false]{pointer-events:auto}
    .read{display:grid;align-items:center;min-height:0}
    blockquote{margin:0;text-align:center;text-wrap:balance;font:440 min(4.65cqw,7.8cqh)/1.07 var(--font);
      letter-spacing:-.042em;overflow-wrap:anywhere;white-space:pre-wrap}
    .flower{justify-self:center;display:block;height:100%;width:40%;color:var(--accent)}
    .toggle{position:absolute;bottom:4.9cqh;left:49cqw;background:none;border:0;display:flex;
      align-items:center;gap:.55em;cursor:pointer;color:var(--ink);font:550 clamp(13px,min(1.46cqw,2.4cqh),38px)/1.3 "DM Sans",sans-serif;
      letter-spacing:-.025em;padding:.6em 0;white-space:nowrap;max-width:45cqw}
    .toggle svg{display:block;flex:none;width:1.35em;height:1.35em}
    .toggle:focus-visible{outline:2px solid currentColor;outline-offset:3px}
    @media(hover:hover) and (pointer:fine){.toggle:hover{color:var(--accent)}}
    @container(max-aspect-ratio:1/1){
      .bloom{width:100%;height:54%;object-position:43% 62%}
      .page{clip-path:url(#spathe-fold)}
      .name{top:3cqh;left:5cqw;width:90cqw;height:min(20.5cqh,39cqw)}
      .copy{left:1.5cqw;right:1.5cqw;top:46.5cqh;bottom:10cqh}
      .toggle{left:10.1cqw;bottom:2.4cqh;font-size:clamp(13px,min(3.75cqw,2.6cqh),28px);max-width:78cqw}
      blockquote{font-size:min(9.4cqw,5.6cqh)}
      .proof{padding:4% 9% 1%}
    }
    @container(min-aspect-ratio:2/1){
      .name{width:52cqw}
      .copy{left:46cqw;right:3.5cqw}
      .toggle{left:51.55cqw}
    }
  `)
  const mastheadText=p.masthead==null||p.masthead===meta.defaults.masthead?brandName:String(p.masthead)
  const spread=api.el('section',{class:'spread','aria-label':mastheadText+' editorial proof'},root)
  const edge=api.svg('svg',{class:'edge','aria-hidden':'true'},spread)
  const defs=api.svg('defs',{},edge)
  for(const [id,d] of [
    ['spathe-flute','M.65 0C.34 .05 .51 .59 .24 1H1V0Z'],
    ['spathe-fold','M0 .465C.15 .306 .79 .53 1 .24V1H0Z']
  ]){
    const clip=api.svg('clipPath',{id,clipPathUnits:'objectBoundingBox'},defs)
    api.svg('path',{d},clip)
  }
  if(p.images?.[0])api.el('img',{class:'bloom',src:p.images[0],alt:p.subject,draggable:'false'},spread)
  api.el('div',{class:'wash','aria-hidden':'true'},spread)
  // Two registered impressions keep the masthead legible as it crosses
  // the curling edge between the photographic and typeset surfaces.
  function masthead(parent,hidden){
    const name=api.svg('svg',{class:'name',viewBox:'0 0 670 280',preserveAspectRatio:'none',
      role:hidden?null:'img','aria-label':hidden?null:mastheadText,'aria-hidden':hidden?'true':null},parent)
    const title=api.svg('text',{x:5,y:211,textLength:651,lengthAdjust:'spacingAndGlyphs'},name)
    title.textContent=mastheadText
    if(mastheadText===meta.defaults.masthead||!mastheadText)return
    const meter=api.el('canvas').getContext('2d')
    function fitMasthead(){
      meter.font='280px "Instrument Serif",Georgia,serif'
      const box=meter.measureText(mastheadText)
      const width=Math.max(1,box.width-280*.043*Array.from(mastheadText).length)
      const rise=Math.max(197,box.actualBoundingBoxAscent),fall=Math.max(12,box.actualBoundingBoxDescent)
      const scale=Math.min(1,748/width,262/(rise+fall))
      title.style.fontSize=280*scale+'px'
      title.style.letterSpacing='-.043em'
      title.setAttribute('textLength',Math.min(646,width*scale*1.04))
      title.setAttribute('y',140+(rise-fall)*scale/2)
    }
    fitMasthead()
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitMasthead()})
  }
  masthead(spread,false)
  const page=api.el('div',{class:'page','aria-hidden':'true'},spread)
  masthead(page,true)
  const copy=api.el('div',{class:'copy'},spread)
  const host=api.el('div',{class:'annotations'},copy)
  const proof=api.el('div',{class:'proof','aria-hidden':'true'},copy)
  const read=api.el('div',{class:'read'},proof)
  const line=api.el('blockquote',{},read,Array.isArray(p.segments)?p.segments.join(''):'')
  const flower=api.svg('svg',{class:'flower',viewBox:'0 0 140 68',fill:'none',stroke:'currentColor',
    'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},proof)
  api.svg('path',{'stroke-width':1.65,d:'M7 56C45 58 51 35 71 26C92 16 112 26 132 6C126 28 110 50 86 48C72 47 60 39 61 38C79 26 105 27 123 15M64 37C79 35 92 44 112 31M51 40C64 26 70 11 67 5Q48 9 44 23Q40 37 28 49M43 40Q54 35 59 20'},flower)
  api.svg('path',{fill:'currentColor',stroke:'none',d:'M78 34Q96 31 107 34Q96 38 78 34Z'},flower)
  const toggle=api.el('button',{class:'toggle',type:'button','aria-pressed':'false'},spread)
  const book=api.svg('svg',{viewBox:'0 0 26 26',fill:'none',stroke:'currentColor','stroke-width':1.65,
    'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},toggle)
  const glyph=api.svg('path',{},book)
  const label=api.el('span',{},toggle)
  let amount=0,reading=false
  function fit(){
    if(!read.clientWidth||!read.clientHeight)return
    line.style.fontSize=''
    if(line.offsetHeight<=read.clientHeight)return
    let lo=1,hi=Number.parseFloat(getComputedStyle(line).fontSize)
    for(let i=0;i<8;i++){
      const mid=(hi+lo)/2
      line.style.fontSize=mid+'px'
      if(line.offsetHeight>read.clientHeight)hi=mid
      else lo=mid
    }
    line.style.fontSize=lo+'px'
  }
  function setReading(value){
    reading=value
    toggle.setAttribute('aria-pressed',String(value))
    label.textContent=value?'Back to edits':'Read proof'
    glyph.setAttribute('d',value?'M10 5 2 13l8 8M2 13H24':'M13 7Q8 4 2 5V20Q8 19 13 22Q18 19 24 20V5Q18 4 13 7V22')
    proof.setAttribute('aria-hidden',String(!value))
    host.inert=value
    if(value)fit()
  }
  function reveal(t){
    amount=t
    proof.style.clipPath='inset(0 0 '+(100-100*t)+'% 0)'
  }
  api.on(host,'linemendchange',e=>{
    line.textContent=e.detail.text
    if(reading)fit()
  })
  for(const name of ['keydown','pointerdown'])api.on(host,name,()=>{
    api.stop()
    if(amount>0){setReading(false);reveal(0)}
  },true)
  const editor=api.part('line-mend',host,{segments:p.segments,revisions:p.revisions,paper:p.paper,
    ink:p.ink,accent:p.accent,font:p.font,duration:p.duration*.65})
  api.on(toggle,'click',()=>{
    const start=amount
    setReading(!reading)
    const end=reading?1:0
    api.tween(380,t=>reveal(start+(end-start)*(1-(1-t)**3)))
  })
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  setReading(false)
  function seek(t){
    editor.seek(Math.min(1,t/.65))
    const k=Math.min(1,Math.max(0,(t-.67)/.19))
    if(reading!==(k>0))setReading(k>0)
    reveal(k*k*(3-2*k))
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
