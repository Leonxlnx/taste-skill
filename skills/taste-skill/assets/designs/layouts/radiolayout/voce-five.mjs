export const meta = {
  id:'voce-five', title:'La, le, li, lo, lu', kind:'layout', brand:'Voce Viva', role:'feature',
  tags:['choir','lettering','voice','rehearsal'],parts:['vowel-press'],ratio:1.55,
  use:'A silent rehearsal poster for the opening unison in a five-vowel choral work.',
  interaction:'Choose a vowel, swipe the mouth, or cue all five syllables. Sing along on a single note.',
  defaults:{
    brandName:'Voce Viva',
    paper:'#ffe74f',ink:'#260c23',accent:'#eb2041',font:'Archivo, Arial, sans-serif',
    ensemble:'Voce Viva',credit:'A study for voices in unison',cue:'Cue the chorus',
    directions:['Open wide','Lift the cheeks','Spread the lips','Round the lips','Narrow the opening'],
    duration:5200
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const ensemble=p.ensemble===meta.defaults.ensemble?brandName:p.ensemble
  api.css(`
    .rehearsal{position:absolute;inset:0;isolation:isolate;color:var(--ink);font-family:var(--font)}
    .bill{position:absolute;top:3.4%;left:0;right:0;height:12%;text-align:center;display:flex;align-items:center;flex-direction:column;justify-content:center;pointer-events:none}
    .signature{display:flex;align-items:center;justify-content:center;gap:.24em;max-width:92%;font-size:min(3.2cqw,5.1cqh);font-weight:900;letter-spacing:-.088em;line-height:1;font-stretch:111%}
    .signature svg{width:1.22em;flex:none;height:1.04em}
    .signature strong,.bill small,.instruction,.cue span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
    .signature strong{font-weight:inherit;padding-right:.09em}
    .bill small{margin-top:.39em;font-size:min(1.34cqw,2.4cqh);font-weight:550;letter-spacing:-.035em;max-width:85%}
    .word{position:absolute;inset:13% 2.8% 20%;pointer-events:none}
    .word svg{position:absolute;width:22%;height:100%;overflow:visible;fill:currentColor}
    .onset{left:0}
    .vowel{right:0;transform-origin:50% 80%}
    .mouth{position:absolute;left:16.5%;width:67%;top:15.5%;height:73%}
    .under{position:absolute;bottom:2.9%;left:3%;right:3%;height:7.5%;display:flex;align-items:center;justify-content:center;gap:min(2.4cqw,4cqh);letter-spacing:-.04em;font-size:min(1.77cqw,3.35cqh);font-weight:550}
    .instruction{max-width:42%}
    .instruction b{font-style:italic;letter-spacing:-.05em;font-weight:850;margin-right:.6em}
    .cue{max-width:45%;background:none;display:flex;gap:.45em;align-items:center;justify-content:center;flex:none;padding:.35em 0;letter-spacing:inherit;font-weight:750;border:none;cursor:pointer}
    .cue svg{width:1.28em;height:1.09em;flex:none;fill:currentColor}
    .cue:hover span{text-decoration:underline;text-decoration-thickness:.09em;text-underline-offset:.18em}
    @container(max-aspect-ratio: 11/10){
      .bill{top:3%;height:12%}
      .signature{font-size:min(6.6cqw,5.25cqh)}
      .bill small{font-size:min(3.3cqw,2.35cqh)}
      .word{inset:18% 5% 35%}
      .word svg{width:34%}
      .mouth{left:6%;width:88%;height:min(78cqw,55cqh);top:auto;bottom:14%}
      .under{font-size:min(3.55cqw,2.5cqh);gap:4cqw;bottom:3%}
      .instruction{max-width:49%}
    }
    @container(max-aspect-ratio: 7/10){
      .word{inset:17% 5.2% 41%}
      .word svg{width:47%}
      .signature{font-size:min(8.9cqw,5.3cqh)}
      .bill small{font-size:min(4cqw,2.4cqh)}
      .mouth{height:min(94cqw,43cqh);bottom:14%;width:100%;left:0}
      .under{height:9%;bottom:3%;font-size:min(4.5cqw,2.55cqh);flex-direction:column;gap:.25em}
      .instruction,.cue{max-width:94%}
      .cue{padding:.32em}
    }
    @container(min-aspect-ratio: 2/1){
      .word{inset:8% 2.8% 15%}
      .mouth{height:76%;top:13%;width:67%;left:16.5%}
      .signature{font-size:5.7cqh}
    }
  `)
  const scene=api.el('div',{class:'rehearsal'},root)
  const head=api.el('div',{class:'bill'},scene)
  const logo=api.el('div',{class:'signature'},head)
  const sign=api.svg('svg',{viewBox:'0 0 78 64','aria-hidden':'true',fill:'currentColor'},logo)
  // Two open songbooks make the V ligature.
  if(ensemble===meta.brand){
    api.svg('path',{d:'M0 5Q15 4 25 15L37 60Q23 50 11 51ZM27 10Q32 5 41 3L40 52ZM41 60L46 7Q56 1 66 3L58 21Q70 16 78 18L63 54Q48 52 41 60Z'},sign)
  }else{
    // Keep an open score in place of the V monogram.
    api.svg('path',{d:'M2 9Q22 5 37 16V57Q22 46 2 50ZM76 9Q56 5 41 16V57Q56 46 76 50Z'},sign)
    api.svg('path',{d:'M10 21Q20 20 30 25M10 31Q20 30 30 35M48 25Q58 20 68 21M48 35Q58 30 68 31',fill:'none',stroke:p.paper,'stroke-width':3},sign)
  }
  const choir=api.el('strong',{},logo,ensemble)
  if(ensemble!==meta.brand){
    function fit(){
      choir.style.fontSize=''
      choir.style.letterSpacing='-.075em'
      if(choir.clientWidth&&choir.scrollWidth>choir.clientWidth){
        choir.style.fontSize=.97*choir.clientWidth/choir.scrollWidth+'em'
      }
    }
    api.resize(fit)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  api.el('small',{},head,p.credit)
  const word=api.el('div',{class:'word','aria-hidden':'true'},scene)
  const glyph=cls=>api.svg('path',{'fill-rule':'evenodd'},api.svg('svg',{class:cls,viewBox:'0 0 300 500',preserveAspectRatio:'none'},word))
  // The cut terminals keep the letters heavy at either side of the lips.
  const onset=glyph('onset')
  onset.setAttribute('d','M2 5H180L149 84V397L297 355V495H2L15 420V80Z')
  const letter=glyph('vowel')
  const outlines=[
    'M0 495L69 5H239L300 495H174L168 419H122L115 495ZM129 328H162L148 103H146Z',
    'M15 5H282V144L148 106V200L262 182V316L148 300V394L291 355V495H15L27 413V84Z',
    'M20 5H280V99L218 91V409L280 401V495H20V401L82 409V91L20 99Z',
    'M150 0C274 0 298 69 298 250S274 500 150 500 2 431 2 250 26 0 150 0ZM150 94C127 94 127 119 127 250S127 406 150 406 173 381 173 250 173 94 150 94Z',
    'M0 5H142L127 86V363Q127 399 150 399T173 363V86L158 5H300L290 85V364Q290 500 150 500T10 364V85Z'
  ]
  const mouth=api.el('div',{class:'mouth'},scene)
  const singer=api.part('vowel-press',mouth,{paper:'transparent',ink:p.ink,accent:p.accent,font:'Instrument Serif, Georgia, serif',duration:p.duration})
  const bar=api.el('div',{class:'under'},scene)
  const info=api.el('div',{class:'instruction'},bar)
  const syllable=api.el('b',{},info)
  const direction=api.el('span',{},info)
  const button=api.el('button',{class:'cue',type:'button'},bar)
  const cue=api.svg('svg',{viewBox:'0 0 40 34','aria-hidden':'true'},button)
  const icon=api.svg('path',{},cue)
  const label=api.el('span',{},button)
  let current=-1,running=false
  function state(active){
    running=active
    label.textContent=active?'Hold':p.cue
    icon.setAttribute('d',active?'M6 2H16V32H6ZM25 2H35V32H25Z':'M1 3L22 17L1 31ZM18 3L39 17L18 31Z')
  }
  function announce(index,force=0){
    if(index!==current){
      letter.setAttribute('d',outlines[index])
      syllable.textContent=['La','Le','Li','Lo','Lu'][index]
      direction.textContent=p.directions?.[index]||meta.defaults.directions[index]
      current=index
    }
    letter.style.transformBox='fill-box'
    letter.style.transformOrigin='center bottom'
    letter.style.transform='scale('+(1-.065*force)+','+(1+.056*force)+')'
  }
  function draw(t){
    const value=t*4, index=Math.round(value)
    singer.seek(t)
    announce(index,Math.sin(Math.PI*(value-index))**2)
  }
  function seek(t){state(false);draw(t)}
  function hold(){
    api.stop()
    if(running)draw(current/4)
    state(false)
  }
  function play(){
    state(true)
    api.tween(p.duration,t=>{draw(t);if(t===1)state(false)})
  }
  api.on(mouth,'pointerdown',hold,{capture:true})
  api.on(mouth,'keydown',hold,{capture:true})
  api.on(mouth,'select',event=>{
    const i=event.detail?.index
    if(!Number.isInteger(i)||!outlines[i])return
    api.stop()
    state(false)
    api.tween(485,t=>announce(i,Math.sin(Math.PI*t)))
  })
  api.on(button,'click',()=>running?hold():play())
  announce(0)
  state(false)
  return {seek,play}
}
