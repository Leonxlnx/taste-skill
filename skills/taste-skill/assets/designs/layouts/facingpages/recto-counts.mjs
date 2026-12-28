export const meta={
  id:'recto-counts',title:'How many swallows?',brand:'Recto',kind:'layout',role:'feature',
  tags:['Czech','plurals','illustration','translation'],parts:['plural-flight'],ratio:1.6,
  use:'Test all three Czech forms in a counting book against the English edition. A live number sets both the flock size and the wording.',
  interaction:'Type a digit into the large numeral, drag across the birds, or use the plus, minus or arrow keys. Examine what happens at two and five.',
  defaults:{
    brandName:'Recto',
    paper:'#cde4f0',ink:'#171636',accent:'#ffcf38',font:'Fraunces, Georgia, serif',duration:5300,
    count:4,forms:{one:'vlaštovka',few:'vlaštovky',other:'vlaštovek'},english:['swallow','swallows']
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const clamp=n=>Math.min(9,Math.max(1,Math.round(Number(n)||1)))
  const forms={...meta.defaults.forms,...p.forms}
  let count=clamp(p.count)
  api.css(`
    .leaf{position:absolute;inset:0;display:grid;grid-template-columns:66% 34%;grid-template-rows:81% 19%}
    .flock{min-height:0;width:100%;height:100%}
    .rule{display:flex;align-items:center;justify-content:center;gap:1em;padding:0 6cqw 2.8cqh;line-height:1.3}
    .rule svg{width:2.55em;height:2.25em;flex-shrink:0}
    .rule,.ask{font:500 min(1.86cqw,3.05cqh)/1.22 'DM Sans',Arial,sans-serif;letter-spacing:-.03em}
    .rule span{width:23em;max-width:90%;text-wrap:pretty;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
    .panel{grid-area:1/2/3/3;min-height:0;display:grid;grid-template-rows:64% 17% 19%;color:var(--accent);background:var(--ink);place-items:center;cursor:text}
    .numeral{display:block;width:94%;min-width:0;height:100%;min-height:0;padding:0;background:transparent;border:0;text-align:center;appearance:textfield;border-radius:0;font:900 min(49cqw,65cqh)/1 Archivo,Arial,sans-serif;font-variant-numeric:lining-nums tabular-nums;caret-color:var(--paper)}
    .numeral::-webkit-inner-spin-button,.numeral::-webkit-outer-spin-button{appearance:none;margin:0}
    .numeral:focus-visible{outline-offset:-1.6cqw}
    .numeral::selection{background:var(--paper);color:var(--ink)}
    .noun{font:680 min(6.6cqw,9.3cqh)/1 Archivo,Arial,sans-serif;letter-spacing:-.075em;text-align:center;max-width:95%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 .075em .09em}
    .ask{padding-bottom:2.8cqh;color:var(--paper);text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:1px}
    .panel:hover .ask{color:var(--accent)}
    @container(max-aspect-ratio: 1/1){
      .leaf{grid-template-columns:100%;grid-template-rows:52% 14% 34%}
      .rule,.ask{font-size:min(4.5cqw,2.7cqh)}
      .rule{padding:0 7cqw 3.2cqh}
      .rule svg{width:2.15em;height:1.92em}
      .panel{grid-area:3/1/4/2;grid-template-columns:40% 60%;grid-template-rows:56% 44%}
      .numeral{grid-row:1/3;font-size:min(54cqw,32cqh)}
      .noun,.ask{justify-self:start}
      .noun{font-size:min(11.9cqw,8.5cqh);align-self:end}
      .ask{align-self:start;padding:1.25cqh 0 0 .1em}
    }
    @container(max-aspect-ratio: 3/5){
      .leaf{grid-template-rows:50% 17% 33%}
      .rule{padding-bottom:4cqh}
      .rule,.ask{font-size:4.7cqw}
      .panel{grid-template-columns:41% 59%;grid-template-rows:54% 46%}
      .numeral{font-size:59cqw}
    }
  `)
  const leaf=api.el('section',{class:'leaf','aria-label':brandName+' counting book in Czech and English'},root)
  const sky=api.el('div',{class:'flock'},leaf)
  const rule=api.el('div',{class:'rule'},leaf)
  const mark=api.svg('svg',{viewBox:'0 0 90 80','aria-hidden':true,fill:'currentColor'},rule)
  api.svg('path',{d:'M0 16Q22 16 42 39V80Q22 57 0 57ZM90 16Q68 16 48 39V80Q68 57 90 57ZM13 0Q33 4 42 18V31Q29 16 13 12ZM77 0Q57 4 48 18V31Q61 16 77 12Z'},mark)
  const note=api.el('span',{'aria-live':'polite'},rule)
  const panel=api.el('label',{class:'panel',lang:'en'},leaf)
  const field=api.el('input',{class:'numeral',type:'number',inputmode:'numeric',min:1,max:9,step:1,value:count,'aria-label':'Number of swallows, one to nine'},panel)
  const noun=api.el('span',{class:'noun'},panel)
  api.el('span',{class:'ask'},panel,'Type a number from 1 to 9')
  const flock=api.part('plural-flight',sky,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration,count,locale:'cs',forms})
  function write(n){
    count=clamp(n)
    if(field.value!==String(count))field.value=count
    const single=count===1
    noun.textContent=p.english?.[Number(!single)] || meta.defaults.english[Number(!single)]
    const copy=single?'One bird takes the Czech singular, '+forms.one+'.':
      count<5?'For two to four birds, Czech uses '+forms.few+'.':
      'From five to nine, the Czech noun changes again to '+forms.other+'.'
    if(note.textContent!==copy)note.textContent=copy
  }
  function change(n){
    api.stop()
    const value=clamp(n)
    // Invert the child's smoothstep so each typed integer is a precise frame.
    const u=(value-1)/8
    flock.seek(.5-Math.sin(Math.asin(1-2*u)/3))
    write(value)
    root.dispatchEvent(new CustomEvent('select',{detail:{index:value-1},bubbles:true,composed:true}))
  }
  api.on(leaf,'pointerdown',api.stop,true)
  api.on(leaf,'keydown',api.stop,true)
  api.on(field,'focus',()=>{api.stop();field.select()})
  api.on(field,'click',()=>field.select())
  api.on(field,'keydown',event=>{
    if(event.altKey||event.metaKey||event.ctrlKey)return
    if(/^[1-9]$/.test(event.key)){event.preventDefault();change(Number(event.key));return}
    const next={Home:1,End:9,ArrowLeft:count-1,ArrowRight:count+1,ArrowDown:count-1,ArrowUp:count+1,Escape:count,Enter:count}[event.key]
    if(next!=null){event.preventDefault();change(next)}
  })
  api.on(field,'input',()=>{
    if(!field.value)return
    const digit=field.value.match(/[1-9]/g)?.at(-1)
    change(digit?Number(digit):count)
  })
  api.on(field,'blur',()=>write(count))
  function follow(e){
    if(Number.isInteger(e.detail?.index))write(e.detail.index+1)
  }
  api.on(sky,'input',follow)
  // The select event reports the requested count before the flock reaches it.
  function seek(t){flock.seek(t);write(1+8*t*t*(3-2*t))}
  write(count)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
