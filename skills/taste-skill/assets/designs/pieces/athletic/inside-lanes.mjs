export const meta={
  id:'inside-lanes',title:'Inside lanes',kind:'component',ratio:1.72,
  tags:['running','comparison','editorial','selection'],
  use:'Compare a relay start, runners splashing through water and a winter run in Ottawa.',
  interaction:'Point at a lane for a closer look. Tap to keep it open or use the arrow keys.',
  defaults:{paper:'#b0372d',ink:'#fdf3dd',accent:'#f4ef40',font:'Anton, Impact, sans-serif',images:['@motion/8','@motion/2','@motion/1'],names:['Relay start','Water crossing','Winter run'],alts:['A hand grips a relay baton at the starting line of a red track.','Water sprays around the legs of runners.','A hooded runner crosses a snowy street in Ottawa.'],duration:2100}
}
export function mount(root,p,api){
  api.css(`.lanes{position:absolute;inset:0;isolation:isolate;touch-action:pan-y;user-select:none}
    button{position:absolute;inset:0;display:block;width:100%;height:100%;padding:0;border:0;background:var(--paper);cursor:pointer;overflow:hidden}
    button:focus-visible{outline:none}button:focus-visible:after{content:'';position:absolute;inset:0;background:#ffffff25}
    img,.ink{position:absolute;inset:0;height:100%;width:100%;pointer-events:none}
    img{object-fit:cover;height:88%;max-width:none;transform:translateX(-50%);mix-blend-mode:normal}
    .ink{background:linear-gradient(to bottom,transparent 55%,color-mix(in srgb,var(--paper),transparent 80%) 66%,var(--paper) 87%)}
    svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}`)
  const lanes=api.el('div',{class:'lanes'},root),s=api.svg
  const runners=[0,1,2].map(i=>{
    const alt=p.alts?.[i%Math.max(1,p.images?.length||0)]||''
    const button=api.el('button',{type:'button','aria-label':p.names?.[i]||'Lane '+(i+1),'aria-description':alt},lanes)
    const photo=api.el('img',{src:p.images?.[i%p.images.length]||'',alt,draggable:false},button)
    photo.style.objectPosition=['46% 45%','53% 58%','50% 63%'][i]
    api.el('div',{class:'ink'},button)
    return {button,photo}
  })
  const paint=s('svg',{'aria-hidden':true,viewBox:'0 0 1000 650',preserveAspectRatio:'none'},lanes)
  const pattern=s('pattern',{id:'lanes-grain',width:11,height:8,patternUnits:'userSpaceOnUse'},s('defs',{},paint))
  s('path',{d:'M0 3H3M6 4H9M0 8H5M7 1H11',stroke:'#15120f','stroke-width':1.4,opacity:.22},pattern)
  const lines=[0,1].map(()=>s('path',{fill:'none',stroke:p.ink,'stroke-width':6},paint))
  for(const item of runners){
    item.stripe=s('path',{fill:p.ink},paint)
    item.digit=s('text',{'font-size':147,fill:p.ink,'text-anchor':'middle',textLength:117,lengthAdjust:'spacingAndGlyphs'},paint,runners.indexOf(item)+1)
  }
  s('rect',{y:455,width:1000,height:195,fill:'url(#lanes-grain)'},paint)
  let focus=[.2,.6,.2],committed=1,aim=1,aspect=1
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  const state=i=>[0,1,2].map(k=>k===i?1:0)
  function draw(weights){
    focus=weights
    let x=0
    const boost=aspect<.9?.245:.195
    const edge=(x,y)=>(x-.5)*(.85+.285*y)+.5+.125*(.5-y)
    runners.forEach(({button,photo,stripe,digit},i)=>{
      const w=(1-boost)/3+boost*weights[i]
      const x0=i===0?-.3:x,x1=i===2?1.3:x+w
      const poly=[[x0,0],[x1,0],[x1,1],[x0,1]].map(([v,u])=>`${edge(v,u)*100}% ${u*100}%`)
      button.style.clipPath=`polygon(${poly.join(',')})`
      const center=x+w*.5
      photo.style.left=100*edge(center,.48)+'%'
      photo.style.width=100*(w+[.21,.19,.12][i])+'%'
      photo.style.filter=`grayscale(${1-weights[i]}) contrast(1.05)`
      photo.style.opacity=.66+weights[i]*.34
      const a=edge(x,.77),b=edge(x+w,.77)
      const mid=Math.max(.098,Math.min(.902,edge(center,.965)))
      stripe.setAttribute('d',`M${1000*a} 500H${1000*b}L${1000*edge(x+w,.791)} 514H${1000*edge(x,.791)}Z`)
      digit.setAttribute('transform',`translate(${mid*1000} 631) skewX(${(center-.5)*32-14}) scale(${Math.min(1.7,w*3.9)} .85)`)
      digit.setAttribute('fill',weights[i]>.66?p.accent:p.ink)
      if(i<2)lines[i].setAttribute('d',`M${edge(x+w,0)*1000} 0L${edge(x+w,1)*1000} 650`)
      x+=w
    })
  }
  const ease=t=>t*t*(3-2*t)
  function choose(i,confirm=false){
    if(confirm){
      if(committed!==i)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
      committed=i
      runners.forEach(({button},j)=>button.setAttribute('aria-pressed',j===i))
    }
    const a=focus,b=state(i)
    aim=i
    api.tween(p.duration*.25,t=>draw(mix(a,b,ease(t))))
  }
  runners.forEach(({button},i)=>{
    button.setAttribute('aria-pressed',i===committed)
    api.on(button,'pointerenter',e=>{if(e.pointerType==='mouse'&&aim!==i)choose(i)})
    api.on(button,'click',()=>choose(i,true))
    api.on(button,'keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
      e.preventDefault()
      const next=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowLeft'?2:1))%3
      runners[next].button.focus({preventScroll:true});choose(next,true)
    })
  })
  api.on(lanes,'pointerleave',e=>{if(e.pointerType==='mouse'&&aim!==committed)choose(committed)})
  api.resize((w,h)=>{aspect=w/Math.max(1,h);draw(focus)})
  const seek=t=>draw(t<.5?mix(state(0),state(1),ease(2*t)):mix(state(1),state(2),ease(t*2-1)))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
