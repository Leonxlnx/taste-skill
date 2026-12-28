export const meta={
  id:'arch-compound',title:'Arch compound',kind:'component',
  tags:['vector','boolean operations','mark design','paths'],
  use:'Cut an identity mark from two sets of concentric arches. Each option previews the actual paths at their current offset.',
  interaction:'Pull the second fan across the first or nudge it with the arrow keys. Choose a path operation to see it at full size. Escape restores the original offset.',
  ratio:1.55,defaults:{paper:'#edeecc',ink:'#142d25',accent:'#aa331f',font:'Archivo, Arial, sans-serif',
    offsetX:0,offsetY:0,duration:3200}
}

export function mount(root,p,api){
  api.css(`
    .compound{position:absolute;inset:0;display:grid;grid-template-columns:66% 34%;align-items:center}
    .canvas{position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center}
    .mark{display:block;width:min(64cqw,97cqh);aspect-ratio:1;cursor:move;touch-action:none;color:var(--ink)}
    .mark:focus-visible{outline-offset:-1.6cqmin}
    .outline{stroke:var(--accent);stroke-width:1.4;stroke-dasharray:4 4;fill:none;opacity:0}
    .mark:hover .outline,.mark:focus-visible .outline,.mark.dragging .outline{opacity:1}
    .paths{display:grid;justify-self:start;gap:1.2cqh}
    button{display:flex;align-items:center;gap:.88em;border:0;background:none;font-weight:500;
      letter-spacing:-.043em;font-size:min(3.2cqw,6cqh);cursor:pointer;padding:.33em .15em;line-height:1}
    button svg{width:2.2em;height:2.2em;flex:none}
    button:hover,button[aria-pressed=true]{color:var(--accent)}
    button[aria-pressed=true] span{text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:.065em}
    @container (aspect-ratio < 11/10){
      .compound{grid-template-columns:100%;grid-template-rows:76% 24%}
      .mark{width:min(97cqw,76cqh)}
      .paths{display:flex;justify-self:center;gap:4.7cqw}
      button{font-size:min(3.7cqw,4.2cqh);flex-direction:column;gap:.5em;letter-spacing:-.025em}
      button svg{width:2.8em;height:2.8em}
    }
  `)
  const wrapper=api.el('div',{class:'compound'},root)
  const pad=api.el('div',{class:'canvas'},wrapper)
  const board=api.svg('svg',{class:'mark',viewBox:'-36 -30 552 552',tabindex:0,role:'group',
    'aria-label':'Position of second fan. Drag or use arrow keys.'},pad)
  const defs=api.svg('defs',{},board)
  const clip=api.svg('clipPath',{id:'wp-arch-crop'},defs)
  const clipPath=api.svg('path',{},clip)
  const mask=api.svg('mask',{id:'wp-arch-cut',maskUnits:'userSpaceOnUse',x:-40,y:-40,width:560,height:560},defs)
  api.svg('rect',{x:-40,y:-40,width:560,height:560,fill:'#fff'},mask)
  const cutPath=api.svg('path',{fill:'#000'},mask)
  const labels=['Unite','Subtract','Intersect','Exclude']
  const normalize=v=>Math.min(52,Math.max(-52,Number(v)||0))
  const initial=[normalize(p.offsetX),normalize(p.offsetY)]
  let offset=initial,mode=3,grab=null,paths=[]
  // Both fans have the same winding. Nonzero combines them, evenodd keeps only the non-overlapping areas.
  function fan(left,base,dir){
    let d=''
    for(const r of [400,319,238,157,76]){
      const q=r-49
      if(dir===1)d+='M'+left+' '+(base-r)+'a'+r+' '+r+' 0 0 1 '+r+' '+r+'h-49a'+q+' '+q+' 0 0 0 -'+q+' -'+q+'Z'
      else d+='M'+(left-r)+' '+base+'a'+r+' '+r+' 0 0 1 '+r+' -'+r+'v49a'+q+' '+q+' 0 0 0 -'+q+' '+q+'Z'
    }
    return d
  }
  const main=api.svg('path',{fill:'currentColor'},board)
  const outline=api.svg('path',{class:'outline'},board)
  const menu=api.el('div',{class:'paths',role:'group','aria-label':'Path operation'},wrapper)
  const choices=labels.map((label,i)=>{
    const button=api.el('button',{type:'button'},menu)
    const miniature=api.svg('svg',{viewBox:'-20 -20 520 520','aria-hidden':true},button)
    const sample=api.svg('path',{fill:'currentColor'},miniature)
    api.el('span',{},button,label)
    api.on(button,'click',()=>{api.stop();draw(offset,i);emit()})
    return {button,sample}
  })
  function draw(point,i){
    mode=i
    offset=point.map(normalize)
    const a=fan(40,428,1),b=fan(440+offset[0],428+offset[1],-1)
    paths=[a,b]
    cutPath.setAttribute('d',b)
    clipPath.setAttribute('d',b)
    outline.setAttribute('d',b)
    function compose(node,n){
      node.setAttribute('d',n===1||n===2?a:a+b)
      node.setAttribute('fill-rule',n===3?'evenodd':'nonzero')
      node.setAttribute('mask',n===1?'url(#wp-arch-cut)':'none')
      node.setAttribute('clip-path',n===2?'url(#wp-arch-crop)':'none')
    }
    compose(main,i)
    choices.forEach(({button,sample},n)=>{
      button.setAttribute('aria-pressed',String(n===mode))
      compose(sample,n)
    })
  }
  function emit(){
    const detail={index:mode,operation:labels[mode],offset:[...offset],operands:[...paths]}
    root.dispatchEvent(new CustomEvent('select',{detail,bubbles:true,composed:true}))
  }
  api.on(board,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    board.classList.add('dragging')
    board.setPointerCapture(e.pointerId)
    grab={id:e.pointerId,x:e.clientX,y:e.clientY,offset}
  })
  api.on(board,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const unit=552/board.getBoundingClientRect().width
    draw([grab.offset[0]+(e.clientX-grab.x)*unit,grab.offset[1]+(e.clientY-grab.y)*unit],mode)
  })
  function end(e){
    if(grab?.id!==e.pointerId)return
    if(e.type==='pointercancel')draw(grab.offset,mode)
    else emit()
    board.classList.remove('dragging')
    grab=null
  }
  api.on(board,'pointerup',end)
  api.on(board,'pointercancel',end)
  api.on(board,'keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(!d&&e.key!=='Escape')return
    api.stop();e.preventDefault()
    draw(d?offset.map((v,j)=>v+d[j]*(e.shiftKey?10:1)):initial,mode)
    emit()
  })
  function seek(t){
    const stages=[initial,[-46,-24],[42,-43],[10,33]]
    const i=Math.min(2,Math.floor(t*3)),u=.5-.5*Math.cos(Math.PI*(t*3-i))
    draw(stages[i].map((v,j)=>v+(stages[i+1][j]-v)*u),[3,0,2,1][Math.min(3,Math.floor(t*3+.4))])
  }
  draw(initial,mode)
  return {seek,play(){api.tween(p.duration,seek)}}
}
