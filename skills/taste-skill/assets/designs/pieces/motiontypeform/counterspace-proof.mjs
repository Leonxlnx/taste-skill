export const meta={
  id:'counterspace-proof',title:'Counterspace proof',kind:'component',ratio:1.55,
  tags:['foundry','lettering','kerning','specimen','typography'],
  use:'Review and adjust letter pairs in a type specimen. Each word retains its own spacing when you move to another pair.',
  interaction:'Choose a word, then pull the large letters apart or together. Left and Right set spacing. Up and Down choose a pair. Home restores its original fit.',
  defaults:{paper:'#fff1d4',ink:'#f24121',accent:'#1335be',font:'"Bodoni Moda","Times New Roman",serif',
    words:['AVANT','WATER','TYPE','YARD','VALE'],duration:3200}
}
export function mount(root,p,api){
  const words=(p.words?.length?p.words:meta.defaults.words).slice(0,7).map(w=>Array.from(String(w).trim().toUpperCase().padEnd(2,'A')))
  const n=words.length,defaults=words.map((_,i)=>[-.16,-.095,-.02,-.102,-.16][i%5]),fits=[...defaults]
  api.css(`
    .specimen{position:absolute;inset:0;isolation:isolate;user-select:none;background:var(--paper)}
    .proof{position:absolute;inset:0 20% 0 0;cursor:ew-resize;touch-action:pan-y;overflow:hidden}
    .proof:focus-visible{outline-offset:-5px;outline-color:var(--accent)}
    .proof svg,.key svg{height:100%;width:100%;display:block}
    .proof text{mix-blend-mode:multiply;font-weight:650}
    .words{position:absolute;inset:3% 2% 3% 79%;display:flex;flex-direction:column;justify-content:space-between}
    .key{flex:1;min-width:0;min-height:0;isolation:isolate;position:relative;cursor:pointer;background:none;padding:0;border:none;color:var(--accent)}
    .key:focus-visible{outline-offset:-2px}
    .key svg{position:absolute;inset:0}
    .key text{font-weight:620;letter-spacing:-.03em;fill:currentColor}
    .key[aria-pressed=true],.key:hover,.key:focus-visible{color:var(--ink)}
    .key .arrow{display:none}.key[aria-pressed=true] .arrow{display:block}
    @container(aspect-ratio < 1.08){
      .proof{inset:0 0 24%}.words{inset:74% 3% 1%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 3%}
      .key svg{height:90%}
    }
  `)
  let current=0,grab=null
  const scene=api.el('div',{class:'specimen'},root)
  const proof=api.el('div',{class:'proof',tabindex:0,role:'slider','aria-valuemin':-260,'aria-valuemax':120},scene)
  const svg=api.svg('svg',{viewBox:'0 0 840 640',preserveAspectRatio:'none','aria-hidden':true},proof)
  const left=api.svg('text',{x:0,y:551,'font-size':637,'text-anchor':'middle',textLength:466,lengthAdjust:'spacingAndGlyphs',fill:'var(--ink)'},svg)
  const right=api.svg('text',{x:0,y:551,'font-size':637,'text-anchor':'middle',textLength:466,lengthAdjust:'spacingAndGlyphs',fill:'var(--accent)'},svg)
  const rail=api.svg('g',{stroke:'var(--accent)','stroke-width':3,fill:'none'},svg)
  api.svg('path',{d:'M-16 0H-72M-55 -13L-72 0L-55 13M16 0H72M55 -13L72 0L55 13'},rail)
  api.svg('path',{d:'M-4 -11V11M4 -11V11',stroke:'var(--ink)'},rail)
  const list=api.el('div',{class:'words',role:'group','aria-label':'Kerning pairs'},scene)
  const buttons=words.map((chars,i)=>{
    const button=api.el('button',{class:'key',type:'button','aria-label':chars.join('')},list)
    const panel=api.svg('svg',{viewBox:'0 0 236 114',preserveAspectRatio:'xMidYMid meet','aria-hidden':true},button)
    const word=api.svg('text',{x:3,y:69,'font-size':56,textLength:230,lengthAdjust:'spacingAndGlyphs'},panel)
    api.svg('tspan',{},word,chars[0])
    const kern=api.svg('tspan',{},word,chars.slice(1).join(''))
    api.svg('path',{class:'arrow',d:'M2 91H230M209 80L230 91L209 102',stroke:'currentColor','stroke-width':3,fill:'none'},panel)
    api.on(button,'click',()=>pick(i))
    return {button,kern}
  })
  function render(i,fit,offset=0){
    current=i
    left.textContent=words[i][0];right.textContent=words[i][1]
    const space=466+fit*637
    const squeeze=1-1.82*Math.abs(offset)
    left.setAttribute('transform',`translate(${420-space/2} ${320+offset*260}) scale(1 ${squeeze}) translate(0 -320)`)
    right.setAttribute('transform',`translate(${420+space/2} ${320-offset*260}) scale(1 ${squeeze}) translate(0 -320)`)
    rail.setAttribute('transform',`translate(${420+fit*260} 597)`)
    buttons.forEach(({button,kern},j)=>{
      button.setAttribute('aria-pressed',String(i===j))
      kern.setAttribute('dx',56*(i===j?fit:fits[j]))
    })
    proof.setAttribute('aria-label',words[i].slice(0,2).join(' ')+' spacing')
    proof.setAttribute('aria-valuenow',Math.round(1000*fit))
    proof.setAttribute('aria-valuetext',Math.round(1000*fit)+' thousandths of an em')
  }
  function report(index){
    root.dispatchEvent(new CustomEvent('select',{detail:{index,kerning:fits[index],word:words[index].join('')},bubbles:true,composed:true}))
  }
  function pick(i){
    const from=current, to=Math.max(0,Math.min(n-1,i))
    if(from===to){proof.focus({preventScroll:true});return}
    api.tween(p.duration*.16,t=>{
      const phase=t<.5?t:t-1
      const j=t<.5?from:to
      render(j,fits[j]+Math.abs(phase)*.14,phase)
    })
    report(to)
  }
  function setFit(value,notify){
    api.stop()
    fits[current]=Math.max(-.26,Math.min(.12,value))
    render(current,fits[current])
    if(notify)report(current)
  }
  api.on(proof,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop()
    const b=proof.getBoundingClientRect()
    grab={x:e.clientX,sign:e.clientX<b.left+b.width*.5?-1:1,fit:fits[current],w:b.width,id:e.pointerId}
    proof.setPointerCapture(e.pointerId)
  })
  api.on(proof,'pointermove',e=>{
    if(grab?.id===e.pointerId)setFit(grab.fit+grab.sign*(e.clientX-grab.x)*2.65/Math.max(1,grab.w),false)
  })
  api.on(proof,'pointerup',e=>{if(grab?.id===e.pointerId){grab=null;report(current)}})
  api.on(proof,'lostpointercapture',()=>{if(grab){setFit(grab.fit,false);grab=null}})
  api.on(scene,'keydown',e=>{
    const d=e.shiftKey ? .05 : .01
    if(e.key==='ArrowRight')setFit(fits[current]+d,true)
    else if(e.key==='ArrowLeft')setFit(fits[current]-d,true)
    else if(e.key==='Home')setFit(defaults[current],true)
    else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      const i=(current+(e.key==='ArrowUp'?-1:1)+n)%n
      pick(i)
      if(e.target!==proof)buttons[i].button.focus({preventScroll:true})
    }else return
    e.preventDefault()
  })
  function seek(t){
    const x=t*n,i=Math.min(n-1,Math.floor(x)),s=x-i
    const u=Math.max(0,Math.min(1,(s-.15)/.7))
    const offset=i>0&&s<.15?-.5*(1-s/.15)**2:i<n-1&&s>.85 ? .5*((s-.85)/.15)**2:0
    render(i,defaults[i]+.127*Math.sin(Math.PI*u)**2,offset)
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
