export const meta={
  id:'understory-portrait',title:'Understory portrait',kind:'component',
  tags:['paintings','depth','inspection','lettering'],
  use:'Read Henri Rousseau’s name through the foliage, then move in for a close look at the painting.',
  interaction:'Click a detail to enlarge it, then drag or use the arrow keys to explore. Escape restores the wide view.',
  ratio:1.55,
  defaults:{paper:'#162314',ink:'#f8eab9',accent:'#ffd582',font:'Anton, Impact, sans-serif',
    images:['@art/5'],artist:'Rousseau',caption:'Fight Between a Tiger and a Buffalo, 1908',zoom:2.55,duration:1850}
}
export function mount(root,p,api) {
  api.css(`
    .forest{position:absolute;inset:0;cursor:zoom-in;touch-action:pan-y;user-select:none;overflow:hidden}
    .forest:focus-visible{outline-offset:-6px}
    .forest[aria-pressed=true]{cursor:grab}
    .forest[aria-pressed=true]:active{cursor:grabbing}
    svg{width:100%;height:100%;display:block;pointer-events:none}
    text{font-family:var(--font);letter-spacing:-.025em;fill:var(--ink)}
    .underprint{position:absolute;left:0;bottom:0;right:0;display:flex;justify-content:space-between;align-items:flex-end;gap:3%;padding:11cqh 4.65cqw 4.9cqh;background:linear-gradient(transparent,color-mix(in srgb,var(--paper) 89%,transparent));font:400 min(2.42cqw,4.55cqh)/1.07 "Newsreader",Georgia,serif;pointer-events:none}
    .work{max-width:72%;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow-wrap:anywhere;overflow:hidden}
    button{pointer-events:all;border:0;background:none;color:var(--accent);font:600 min(1.47cqw,3cqh) Manrope,Arial,sans-serif;cursor:pointer;padding:0 0 .2em;text-decoration:underline;text-underline-offset:.25em}
    @container(max-aspect-ratio: 1/1){.underprint{font-size:min(4.7cqw,4cqh)}.work{max-width:64%}button{font-size:3.3cqw}}
  `)
  const forest=api.el('div',{class:'forest',role:'button',tabindex:'0','aria-label':p.artist+', '+p.caption+'. Inspect the painting.'},root)
  const art=api.svg('svg',{'aria-hidden':'true'},forest)
  const defs=api.svg('defs',{},art)
  const original=api.svg('image',{id:'understory-art',href:p.images[0]||null,width:600,height:600,preserveAspectRatio:'none'},defs)
  const ground=api.svg('use',{href:'#understory-art'},art)
  const title=api.svg('text',{'text-anchor':'middle',lengthAdjust:'spacingAndGlyphs'},art,String(p.artist).toUpperCase())
  // Isolate actual leaves at both picture edges. At rest each mask registers against the underlying image.
  const paths=[
    'M0 0L42 0Q122 4 131 43Q98 25 38 38Q96 17 141 87Q116 76 60 82Q113 78 136 115Q88 91 0 174Q105 126 134 172Q83 146 5 241Q61 182 127 214Q71 212 31 293Q41 250 111 247Q61 254 18 347Q64 279 150 326Q61 306 0 425Z',
    'M600 0L525 0Q564 31 582 105L525 19Q573 100 570 159Q551 93 505 58Q554 122 564 210Q552 162 521 144Q553 220 569 229Q543 206 501 193Q555 228 557 275Q518 204 474 195Q518 231 546 294Q496 247 447 258Q539 291 551 368Q522 345 478 340Q533 377 565 414L600 494Z',
    'M327 368Q386 288 385 206Q408 300 346 385Q416 292 449 288Q383 356 349 429Q391 369 509 366Q411 381 389 430Q418 408 516 399Q417 442 373 508L324 528Z'
  ]
  const leaves=paths.map((d,i)=>{
    const clip=api.svg('clipPath',{id:'understory-leaf-'+i},defs)
    api.svg('path',{d},clip)
    return api.svg('use',{href:'#understory-art','clip-path':'url(#understory-leaf-'+i+')'},art)
  })
  const foot=api.el('div',{class:'underprint'},root)
  api.el('div',{class:'work'},foot,p.caption)
  const action=api.el('button',{type:'button'},foot)
  const zoom=Math.max(1.3,Math.min(5,Number(p.zoom)||2.55))
  let w=1,h=1,state=[0,267,456],target=0,pan=null,box=[0,0,600,600]
  const clamp=(a,b,c)=>Math.min(c,Math.max(a,b))
  function draw(q,x,y){
    state=[q,x,y]
    const r=w/h*.8956
    const width=Math.min(600,600*r)/(1+(zoom-1)*q),height=width/r
    const left=clamp(0,300+(x-300)*q-width/2,600-width)
    const top=clamp(0,600-height-Math.min(18,Math.max(0,600-height))+(y+height*.48-582)*q,600-height)
    box=[left,top,width,height]
    const matrix=`scale(${w/width} ${h/height}) translate(${-left} ${-top})`
    ground.setAttribute('transform',matrix)
    const font=Math.min(.325*h,.194*w)
    title.setAttribute('font-size',font)
    title.setAttribute('textLength',w*(.925+q*.5))
    title.setAttribute('x',w/2)
    title.setAttribute('y',h*(.07-.66*q)+font*.95)
    title.setAttribute('opacity',Math.max(0,1-2*q))
    leaves.forEach((leaf,i)=>{
      const x=(i===0?-1:1)*q*w*(i===2?.18:.36),dy=(i===2?1:-1)*q*h*.22
      leaf.setAttribute('transform',`translate(${x} ${dy}) ${matrix}`)
      leaf.setAttribute('opacity',Math.max(0,1-q*1.6))
    })
    forest.setAttribute('aria-pressed',String(target===1))
    action.textContent=target?'Wide view':'Look closer'
  }
  function focus(index,x=267,y=456){
    const from=state
    target=index
    api.tween(.66*p.duration,t=>{
      const k=t*t*t*(t*(t*6-15)+10)
      draw(from[0]+(index-from[0])*k,from[1]+(x-from[1])*k,from[2]+(y-from[2])*k)
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(action,'click',()=>focus(1-target))
  api.on(forest,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    pan={x:e.clientX,y:e.clientY,id:e.pointerId,box:[...box]}
    forest.setPointerCapture(e.pointerId)
  })
  api.on(forest,'pointermove',e=>{
    if(e.pointerId!==pan?.id||!target)return
    const dx=e.clientX-pan.x,dy=e.clientY-pan.y
    if(Math.hypot(dx,dy)<5)return
    api.stop()
    const [left,top,width,height]=pan.box
    draw(1,left+width*(.5-dx/w),top+height*(.52-dy/h))
  })
  api.on(forest,'pointerup',e=>{
    if(e.pointerId!==pan?.id)return
    const tap=Math.hypot(e.clientX-pan.x,e.clientY-pan.y)<5
    pan=null
    if(!tap)return
    const rect=forest.getBoundingClientRect()
    if(target)focus(0)
    else focus(1,box[0]+(e.clientX-rect.left)*box[2]/rect.width,box[1]+(e.clientY-rect.top)*box[3]/rect.height)
  })
  api.on(forest,'lostpointercapture',()=>{pan=null})
  api.on(forest,'click',e=>{if(e.detail===0)focus(1-target)})
  api.on(root,'keydown',e=>{
    if(e.key==='Escape'){focus(0);return}
    if(e.target!==forest)return
    if([' ','Enter'].includes(e.key)){e.preventDefault();focus(1-target);return}
    if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))return
    e.preventDefault()
    if(!target){focus(1);return}
    const [x,y,a,b]=box
    focus(1,x+a*(.5+.24*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))),y+b*(.52+.24*((e.key==='ArrowDown')-(e.key==='ArrowUp'))))
  })
  api.resize((W,H)=>{w=Math.max(W,1);h=Math.max(H,1);draw(...state)})
  function seek(t){target=Number(t>.5);draw(.5-.5*Math.cos(t*Math.PI),267,456)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
