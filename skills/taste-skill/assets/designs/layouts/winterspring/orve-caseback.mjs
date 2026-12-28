export const meta={
  id:'orve-caseback',title:'Initials under glass',kind:'layout',brand:'Orvé',role:'feature',
  parts:['rose-engine-loupe'],ratio:1.55,tags:['horology','engraving','initials','magnification'],
  use:'Preview initials in the silver centre of the Cap 39’s engine-turned caseback.',
  interaction:'Edit up to four letters. Move the glass by touch, pointer or arrow keys. Click or press Space to change the magnification.',
  defaults:{brandName:'Orvé',paper:'#061725',ink:'#ecefea',accent:'#397e9c',font:'Newsreader, Georgia, serif',
    initials:'OV',metal:'#03243a',engravingFont:'"Bodoni Moda", Georgia, serif',duration:4550}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .field{position:absolute;inset:0 0 29% 0;overflow:hidden}
    .glass{position:absolute;left:45%;top:50%;transform:translate(-40.6%,-52.6%);width:124cqw;height:max(107cqh,70cqw)}
    .field:focus-within::after{content:'';position:absolute;inset:.5cqh;pointer-events:none;border:2px solid var(--ink)}
    .field::before{content:'';position:absolute;pointer-events:none;z-index:1;inset:0;box-shadow:inset 0 -3cqh 4cqh -3cqh #0009}
    .inscription{position:absolute;inset:71% 0 0;display:grid;align-content:center;justify-items:center;gap:2.4cqh;background:linear-gradient(180deg,#ffffff06,transparent)}
    label{display:flex;align-items:baseline;justify-content:center;gap:.32em;font:380 min(5.2cqw,8cqh)/1.07 var(--font);letter-spacing:-.05em;cursor:text}
    input{border:0;border-bottom:1px solid color-mix(in srgb,var(--ink) 70%,transparent);border-radius:0;text-align:center;padding:0 .06em .02em;color:var(--ink);background:none;width:3.85em;font:500 .85em/1.26 var(--engraving);letter-spacing:.025em;caret-color:var(--ink);outline:none}
    input:hover{border-color:var(--ink)}
    input:focus{box-shadow:0 2px var(--accent);border-color:var(--accent)}
    p{margin:0;color:color-mix(in srgb,var(--ink) 82%,var(--paper));font:400 min(1.34cqw,2.1cqh)/1.45 Archivo,Arial,sans-serif;max-width:83%;text-align:center;text-wrap:balance}
    @container (max-aspect-ratio:6/5){
      .glass{width:156cqw;height:91cqh;left:41%}
    }
    @container (max-aspect-ratio:4/5){
      .field{bottom:38%}.glass{width:215cqw;height:68cqh;left:33%}
      .inscription{inset:62% 0 0;gap:2.6cqh}
      label{font-size:min(10.2cqw,6.45cqh);flex-wrap:wrap;row-gap:.22em;padding:0 3cqw}
      .back{flex-basis:100%;text-align:center}
      p{font-size:min(3.9cqw,2.5cqh);max-width:32ch}
    }
  `)
  const field=api.el('div',{class:'field'},root)
  const glass=api.el('div',{class:'glass'},field)
  const area=api.el('div',{class:'inscription'},root)
  area.style.setProperty('--engraving',p.engravingFont)
  const phrase=api.el('label',{},area)
  api.el('span',{},phrase,'Engrave')
  const input=api.el('input',{type:'text','aria-label':(brandName===meta.brand?'':brandName+' ')+'Cap 39 caseback initials, up to four letters',autocomplete:'off',autocapitalize:'characters',spellcheck:'false',maxlength:4},phrase)
  api.el('span',{class:'back'},phrase,'on the caseback.')
  api.el('p',{},area,'Enter up to four letters. Tap the glass to change magnification.')
  const clean=v=>Array.from(String(v??'').normalize('NFC').toUpperCase().replace(/[^\p{L}\p{M}]/gu,'')).slice(0,4).join('')
  // Only the sample engraving follows the maker. Personal initials take precedence.
  let text=clean(p.initials)
  if(brandName!==meta.brand&&p.initials===meta.defaults.initials){
    const words=brandName.match(/\p{L}[\p{L}\p{M}]*/gu)||[]
    text=clean(words.length>1?words.map(w=>Array.from(w)[0]).join(''):Array.from(words[0]||'').slice(0,2).join(''))
  }
  function size(){
    input.style.width=([3,3,3,3.8,4.92][Array.from(input.value).length]||4.92)+'em'
  }
  input.value=text
  size()
  const loupe=api.part('rose-engine-loupe',glass,{paper:p.paper,ink:p.metal,accent:p.accent,font:p.engravingFont,text,duration:p.duration})
  loupe.seek(0)
  function inscribe(){
    const next=clean(input.value)
    if(next!==input.value){
      const offset=clean(input.value.slice(0,input.selectionStart)).length
      input.value=next
      input.setSelectionRange(offset,offset)
    }
    if(next===text)return
    text=next
    size()
    api.stop()
    loupe.update({text})
    loupe.seek(0)
  }
  api.on(input,'input',e=>{if(!e.isComposing)inscribe()})
  api.on(input,'compositionend',inscribe)
  api.on(input,'focus',()=>input.select())
  api.on(input,'keydown',e=>{if(e.key==='Enter'&&!e.isComposing)input.blur()})
  return {seek(t){loupe.seek(t)},play(){loupe.play()}}
}
