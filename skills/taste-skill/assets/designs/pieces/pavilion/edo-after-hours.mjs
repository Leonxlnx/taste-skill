export const meta={
  id:'edo-after-hours',title:'Edo after hours',kind:'component',
  tags:['woodblock','window','remix','Hiroshige'],
  use:'Frame three Hiroshige prints inside the architecture of The Moon-Viewing Promontory.',
  interaction:'Pull sideways across the room or select a view. Arrow keys move the paper screens.',
  ratio:1.55,
  defaults:{paper:'#f4f4eb',ink:'#182437',accent:'#aa2b20',font:'"Newsreader",Georgia,serif',
    images:['@woodcut/3','@woodcut/5','@woodcut/9'],
    title:'Edo',artist:'Utagawa Hiroshige',views:['Moon','Snow','Fireworks'],
    scenes:['The Moon-Viewing Promontory, 1857','Meguro Drum Bridge and Sunset Hill, 1857','Fireworks at Ryōgoku, 1858'],duration:3300}
}
export function mount(root,p,api) {
  api.css(`
    .room{position:absolute;inset:0 0 23%;cursor:ew-resize;touch-action:pan-y;overflow:hidden}
    .room:focus-visible{outline-offset:-5px}
    svg{width:100%;height:100%;display:block}
    .imprint{position:absolute;inset:77% 4.1% 0;display:flex;align-items:center;justify-content:space-between}
    .title{font-size:min(10.3cqw,17cqh);letter-spacing:-.055em;line-height:.96;padding-top:.12em;max-width:23%;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
    .legend{display:flex;flex-direction:column;justify-content:center;flex:1;margin:0 3cqw;min-width:0}
    .artist{font-size:min(2.4cqw,4.2cqh);letter-spacing:-.035em}
    .work{font:500 min(1.13cqw,2.1cqh) Manrope,Arial,sans-serif;margin-top:.35em}
    .artist,.work{overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .times{display:flex;gap:2.4cqw;max-width:45%;justify-content:flex-end}
    button{font-size:min(2.73cqw,4.7cqh);letter-spacing:-.035em;background:none;padding:.35em 0;cursor:pointer;border:none;position:relative;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    button:hover,button[aria-pressed=true]{color:var(--accent)}
    button[aria-pressed=true]::after{content:'';position:absolute;left:1%;right:1%;bottom:.3em;height:1.5px;background:currentColor}
    @container(max-aspect-ratio: 11/10){
      .room{bottom:29%}.imprint{top:71%;display:grid;grid-template-columns:30% 67%;grid-template-rows:56% 40%;align-items:center}
      .title{font-size:min(16cqw,11cqh);max-width:100%}.artist{font-size:4.65cqw}.work{font-size:2.35cqw}
      .legend{margin:0}.times{grid-column:span 2;justify-content:space-between;max-width:none;gap:1em}
      button{font-size:min(6.6cqw,5.4cqh)}
    }
  `)
  const frame=api.el('div',{class:'room',tabindex:'0',role:'slider','aria-label':'View through the screens','aria-valuemin':0,'aria-valuemax':2},root)
  const art=api.svg('svg',{preserveAspectRatio:'none','aria-hidden':'true'},frame)
  const image=(parent,i,x,y,w,h)=>api.svg('image',{x,y,width:w,height:h,preserveAspectRatio:'none',href:p.images[i%p.images.length]||null},parent)
  const room=image(art,0,0,0,600,600)
  const defs=api.svg('defs',{},art)
  const opening=api.svg('clipPath',{id:'edo-balcony'},defs)
  // Leave the upright timbers, railing, lamp and hanging cartouche untouched.
  api.svg('path',{'clip-rule':'evenodd',d:'M100 88 L127 85 L165 95 L218 98 H229 L227 246 L98 262 Z M240 101 H251 L250 246 H239 Z M262 101 H524 L525 124 H551 V247 H400 V237 H408 L414 210 L385 210 L389 236 L398 238 V247 H261 Z'},opening)
  const views=api.svg('g',{'clip-path':'url(#edo-balcony)'},art)
  const snow=image(views,1,69,-150,505,511)
  const night=image(views,2,75,-172,499,508)
  const veil=api.svg('rect',{x:0,y:0,width:600,height:600,fill:'var(--ink)','pointer-events':'none'},art)
  // A pair of accordion screens uses the original paper texture and timber frame.
  const blinds=[0,1].map(side=>{
    const mount=api.svg('g',{},views)
    for(let i=0;i<5;i++){
      const pane=api.svg('svg',{viewBox:'14 33 80 350',x:i*47,y:75,width:47,height:197,preserveAspectRatio:'none',overflow:'hidden'},mount)
      image(pane,0,0,0,600,600)
      api.svg('rect',{x:14,y:33,width:80,height:350,fill:'var(--ink)',opacity:i%2?.13:.03,stroke:'var(--ink)','stroke-width':3},pane)
    }
    return mount
  })
  const imprint=api.el('div',{class:'imprint'},root)
  api.el('div',{class:'title'},imprint,p.title)
  const legend=api.el('div',{class:'legend'},imprint)
  api.el('div',{class:'artist'},legend,p.artist)
  const scene=api.el('div',{class:'work'},legend)
  const times=api.el('div',{class:'times',role:'group','aria-label':'Scenes'},imprint)
  const buttons=[0,1,2].map(i=>{
    const b=api.el('button',{type:'button'},times,p.views[i]||meta.defaults.views[i])
    api.on(b,'click',()=>go(i))
    return b
  })
  let progress=0,index=0,drag=null
  function draw(q){
    progress=q
    const part=q%1,amount=Math.pow(Math.sin(Math.PI*part),1.75)
    const n=Math.round(q)
    room.style.filter=`brightness(${1-.08*Math.min(1,q)-.27*Math.max(0,q-1)})`
    snow.setAttribute('opacity',Number(n===1))
    night.setAttribute('opacity',Number(n===2))
    veil.setAttribute('opacity',.105*q)
    blinds[0].setAttribute('transform',`translate(96 0) scale(${amount} 1)`)
    blinds[1].setAttribute('transform',`translate(553 0) scale(${-amount} 1)`)
    scene.textContent=p.scenes[n]||meta.defaults.scenes[n]
    scene.style.opacity=1-amount*.82
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
    frame.setAttribute('aria-valuenow',n)
    frame.setAttribute('aria-valuetext',scene.textContent)
  }
  function go(i){
    const from=progress
    index=Math.max(0,Math.min(2,i))
    api.tween(p.duration*.32*Math.max(.2,Math.abs(index-from)),t=>draw(from+(index-from)*(t*t*(3-2*t))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(frame,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={x:e.clientX,q:progress,id:e.pointerId}
    frame.setPointerCapture(e.pointerId)
  })
  api.on(frame,'pointermove',e=>{
    if(drag?.id===e.pointerId)draw(Math.min(2,Math.max(0,drag.q+(drag.x-e.clientX)/Math.max(1,frame.clientWidth*.53))))
  })
  api.on(frame,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const tap=Math.abs(e.clientX-drag.x)<4
    drag=null;go(tap?(Math.round(progress)+1)%3:Math.round(progress))
  })
  api.on(frame,'lostpointercapture',()=>{if(drag){drag=null;go(index)}})
  api.on(frame,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault();go(e.key==='Home'?0:e.key==='End'?2:index+(e.key==='ArrowRight'?1:-1))
  })
  api.resize((w,h)=>{
    const height=Math.min(574,Math.max(176,(w/h>1.1?.77:.71)*h/Math.max(1,w)*386))
    art.setAttribute('viewBox',`17 ${Math.max(12,172-height*.46)} 566 ${height}`)
  })
  function seek(t){
    const step=t<.51?0:1,u=Math.min(1,Math.max(0,(t-step*.51)/.4))
    const q=step+u*u*(3-2*u)
    index=Math.round(q);draw(q)
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
