export const meta={
  id:'rolling-cut',title:'Rolling cut',kind:'component',tags:['editing','timeline','still motion','frame rate'],
  use:'Move the cut between two animated photographs without changing the six-second sequence. The monitors show the last outgoing and first incoming frames.',
  interaction:'Scrub the join or tap the strip. Arrow keys move one frame and Shift moves one second. Use the magnifier for a fourfold closer view. Escape restores the original edit.',
  ratio:1.75,
  defaults:{paper:'#151516',ink:'#f6f5f2',accent:'#ffcf56',font:'IBM Plex Mono, monospace',
    images:['@motion/2','@motion/7'],labels:['Track','Road'],fps:24,cut:56,duration:3000}
}
export function mount(root,p,api){
  api.css(`
    .deck{position:absolute;inset:0;user-select:none;--mono:min(1.7cqw,3.2cqh);font-size:var(--mono);font-variant-numeric:tabular-nums}
    .monitors{position:absolute;inset:0 0 42%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:max(1px,.24cqw)}
    figure{margin:0;position:relative;min-width:0;display:grid;grid-template-rows:minmax(0,1fr) 15%}
    .shot,.tile{position:relative;overflow:hidden}
    img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
    figcaption{display:flex;align-items:center;gap:.72em;white-space:nowrap;overflow:hidden;padding-inline:1.65cqw;background:color-mix(in srgb,var(--ink) 5%,var(--paper))}
    figcaption span{overflow:hidden;text-overflow:ellipsis;opacity:.67}
    figcaption time{margin-left:auto;color:var(--accent)}
    .roll{position:absolute;inset:4% 4% 0}
    .track{position:absolute;top:59%;left:0;right:0;height:26%;cursor:ew-resize;touch-action:pan-y}
    .tracks,.ticks{position:absolute;inset:0;overflow:hidden}
    .tracks{top:35%;border-radius:.32em;isolation:isolate}
    .ticks{bottom:65%}
    .ticks span{position:absolute;bottom:0;background:currentColor;width:1px;opacity:.35;transform:translateX(-50%)}
    .ticks b{position:absolute;top:0;transform:translateX(-50%);font-size:.77em;font-weight:450;opacity:.78;white-space:nowrap}
    .strip{position:absolute;inset:0;display:flex}
    .tile{height:100%;flex:1}
    .tile+.tile{box-shadow:inset 1px 0 #0005}
    .tile img{position:relative;z-index:-1}
    .trim{position:absolute;top:20%;bottom:-6%;width:max(2px,.22em);background:var(--accent);transform:translateX(-50%);box-shadow:0 0 0 .11em var(--paper);pointer-events:none}
    .trim::before{content:'';position:absolute;top:-.4em;left:50%;transform:translateX(-50%);width:1.1em;height:1.12em;background:var(--accent);clip-path:polygon(0 0,100% 0,100% 54%,50% 100%,0 54%)}
    .grip{position:absolute;top:71%;left:50%;transform:translate(-50%,-50%);border-radius:.22em;background:var(--accent);color:var(--paper);width:2.1em;height:1.69em;padding:.23em}
    .tools{position:absolute;inset:86% 0 0;display:flex;align-items:center;justify-content:space-between}
    .tools span{opacity:.64;font-size:.88em}
    .step{display:flex;gap:.35em;align-items:center;position:absolute;left:50%;transform:translateX(-50%)}
    button{display:inline-flex;align-items:center;justify-content:center;gap:.48em;padding:.35em .64em;background:none;color:var(--ink);border:0;cursor:pointer;border-radius:.28em;height:2.05em}
    button:hover,button[aria-pressed=true]{background:color-mix(in srgb,var(--ink) 12%,transparent);color:var(--accent)}
    button svg{width:1.18em}
    output{font-size:1.23em;letter-spacing:-.04em}
    button:disabled{opacity:.35}
    @container(max-aspect-ratio:1.18){
      .deck{--mono:min(3cqw,3.45cqh)}
      figcaption{padding-inline:2.4cqw;font-size:.93em;gap:.4em}
      figcaption span{display:none}
      .grip{font-size:1.25em}
      button{height:2.7em;font-size:1.12em;padding:.38em}
      .ticks b{font-size:.88em}
      .step{gap:.1em}
    }
  `)
  const fps=Math.max(8,Math.min(60,Math.round(Number(p.fps)||24)))
  const total=fps*6
  const clamp=v=>Math.min(total-1,Math.max(1,Math.round(v)))
  const init=clamp(Number(p.cut)||total*.38)
  const tc=n=>'00:'+String(Math.floor(n/fps)).padStart(2,'0')+':'+String(n%fps).padStart(2,'0')
  const deck=api.el('div',{class:'deck'},root), screens=api.el('div',{class:'monitors'},deck)
  const roll=api.el('div',{class:'roll'},deck)
  const track=api.el('div',{class:'track',tabindex:'0',role:'slider','aria-label':'Rolling cut at frame','aria-valuemin':1,'aria-valuemax':total-1},roll)
  const ticks=api.el('div',{class:'ticks','aria-hidden':true},track)
  const channels=api.el('div',{class:'tracks','aria-hidden':true},track)
  const tool=api.el('div',{class:'tools'},roll)
  const symbol=(parent,d,cls='')=>{
    const svg=api.svg('svg',{class:cls,viewBox:'0 0 20 16',fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true},parent)
    api.svg('path',{d},svg)
  }
  const photos=p.images?.length?p.images:meta.defaults.images
  function picture(parent,i,alt){
    const img=api.el('img',{src:photos[i%photos.length],alt,draggable:'false'},parent)
    const focal=i?40:55
    img.style.objectPosition=focal+'% 44%'
    img.style.transformOrigin=focal+'% 43%'
    return img
  }
  function frame(img,i,n){
    const f=i?1-n/total:n/total
    img.style.transform='scale('+(1.025+.75*f)+')'
  }
  const clips=[0,1].map(i=>{
    const figure=api.el('figure',{},screens)
    const slot=api.el('div',{class:'shot'},figure)
    const name=p.labels?.[i]||meta.defaults.labels[i]
    const img=picture(slot,i,name)
    const bar=api.el('figcaption',{},figure)
    api.el('span',{},bar,name)
    api.el('div',{},bar,i?'IN':'OUT')
    const stamp=api.el('time',{},bar)
    const strip=api.el('div',{class:'strip'},channels)
    const cells=Array.from({length:10},()=>picture(api.el('div',{class:'tile'},strip),i,''))
    return {img,stamp,strip,cells}
  })
  const pin=api.el('div',{class:'trim','aria-hidden':true},track)
  symbol(pin,'M5 5 2 8l3 3M15 5l3 3-3 3M8 3v10M12 3v10','grip')
  api.el('span',{},tool,fps+' fps')
  const steps=api.el('div',{class:'step'},tool)
  const back=api.el('button',{type:'button','aria-label':'One frame earlier'},steps)
  symbol(back,'M13 3 8 8l5 5M5 3v10')
  const out=api.el('output',{'aria-live':'off'},steps)
  const next=api.el('button',{type:'button','aria-label':'One frame later'},steps)
  symbol(next,'M7 3l5 5-5 5M15 3v10')
  const zoom=api.el('button',{type:'button','aria-label':'Magnify the timeline four times'},tool)
  symbol(zoom,'M12.5 10.5 17 15M14 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 1 1 11 0Z')
  const scale=api.el('div',{},zoom)
  let current=init, factor=1, first=0, span=total, drag=null
  function ruler(focus,power){
    factor=power
    span=Math.ceil(total/factor)
    first=Math.max(0,Math.min(total-span,Math.round(focus-span*.5)))
    zoom.setAttribute('aria-pressed',String(factor>1))
    scale.textContent=factor+'×'
    ticks.replaceChildren()
    const stride=factor>1?1:Math.max(1,Math.floor(fps/6))
    const labelStep=factor===1?fps:Math.ceil(span/6)
    for(let i=first;i<=first+span;i++){
      const label=!(i%labelStep)
      if(!label&&i%stride)continue
      const x=(i-first)/span
      const mark=api.el('span',{},ticks)
      mark.style.left=x*100+'%'
      mark.style.height=label?'37%':'19%'
      if(label&&x>.054&&x<.946){
        const copy=api.el('b',{},ticks,factor===1?i/fps+'s':i+'f')
        copy.style.left=mark.style.left
      }
    }
    clips.forEach(({cells},i)=>cells.forEach((img,j)=>frame(img,i,first+span*(j+.5)/cells.length)))
  }
  function draw(n){
    current=clamp(n)
    if(current<first||current>first+span)ruler(current,factor)
    const x=(current-first)/span*100
    pin.style.left=x+'%'
    out.textContent=tc(current)
    back.disabled=current===1;next.disabled=current===total-1
    track.setAttribute('aria-valuenow',current)
    track.setAttribute('aria-valuetext',current+' frames before cut, '+(total-current)+' after')
    clips.forEach(({img,stamp,strip},i)=>{
      stamp.textContent=tc(current-1+i)
      frame(img,i,current-1+i)
      strip.style.clipPath=i?'inset(0 0 0 '+x+'%)':'inset(0 '+(100-x)+'% 0 0)'
    })
  }
  function notify(){root.dispatchEvent(new CustomEvent('select',{detail:{index:current,fps},bubbles:true,composed:true}))}
  function step(n){api.stop();draw(n);notify()}
  function magnify(){api.stop();ruler(current,factor===1?4:1);draw(current);track.focus({preventScroll:true})}
  api.on(zoom,'click',magnify)
  api.on(back,'click',()=>step(current-1))
  api.on(next,'click',()=>step(current+1))
  api.on(track,'keydown',e=>{
    if(['+','=','-'].includes(e.key)){e.preventDefault();magnify();return}
    const k=e.shiftKey?fps:1
    const to={ArrowLeft:current-k,ArrowRight:current+k,ArrowDown:current-k,ArrowUp:current+k,Home:1,End:total-1,Escape:init}[e.key]
    if(to==null)return
    e.preventDefault();step(to)
  })
  function scrub(e){
    if(drag?.id!==e.pointerId)return
    const rect=track.getBoundingClientRect()
    draw(first+Math.min(span,Math.max(0,(e.clientX-rect.left)/rect.width*span-drag.offset)))
  }
  api.on(track,'pointerdown',e=>{
    if(drag||e.button)return
    api.stop()
    const rect=track.getBoundingClientRect()
    const delta=e.clientX-rect.left-(current-first)/span*rect.width
    drag={id:e.pointerId,from:current,offset:Math.abs(delta)<Math.max(10,rect.width*.022)?delta/rect.width*span:0}
    track.setPointerCapture(e.pointerId)
    scrub(e)
  })
  api.on(track,'pointermove',scrub)
  function release(e){
    if(drag?.id!==e.pointerId)return
    if(e.type==='pointercancel')draw(drag.from)
    drag=null
    notify()
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(track,name,release)
  function seek(t){
    if(factor!==1)ruler(init,1)
    const ease=k=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,k)))
    draw(init+(total*.795-init)*ease((t-.05)/.58)-total*.147*ease((t-.63)/.32))
  }
  ruler(init,1);draw(init)
  return {seek,play(){api.tween(p.duration,seek)}}
}
