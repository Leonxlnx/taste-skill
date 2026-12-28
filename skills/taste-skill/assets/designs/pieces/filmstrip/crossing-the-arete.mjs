export const meta={
  id:'crossing-the-arete',title:'Crossing the arête',kind:'component',ratio:1.55,
  tags:['alpine','collage','panorama','parallax'],
  use:'Move through a mountain story in overlapping profiles cut from the next and previous landscapes.',
  interaction:'Pull to the left to raise the next ridge, tap a cut edge, or use the arrow keys.',
  defaults:{paper:'#e3edf2',ink:'#142638',accent:'#fafaf8',images:['@alpine/2','@alpine/8','@alpine/0','@alpine/4','@alpine/6','@alpine/5','@alpine/9'],duration:1710}
}
export function mount(root,p,api){
  const files=p.images.filter(Boolean),n=files.length,mod=i=>(i%n+n)%n
  api.css(`
    .massif{position:absolute;inset:0;cursor:grab;touch-action:pan-y pinch-zoom;user-select:none;overflow:hidden}
    .massif:active{cursor:grabbing}.massif:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}
    .layer{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;
      filter:drop-shadow(0 -.52cqmin .63cqmin #0a162145)}
    .ridge{position:absolute;inset:0;pointer-events:auto;background:var(--accent);overflow:hidden}
    .emulsion{position:absolute;inset:0;pointer-events:none;overflow:hidden}
    .ridge img{position:absolute;top:0;left:-9%;width:118%;height:100%;object-fit:cover;pointer-events:none}
    .ridge:after{position:absolute;content:'';inset:0;background:linear-gradient(to bottom,var(--paper),transparent 39%,transparent 73%,var(--ink));opacity:.14;pointer-events:none}
  `)
  const stage=api.el('div',{class:'massif',tabindex:'0',role:'slider','aria-label':'Alpine crossing','aria-orientation':'vertical',
    'aria-valuemin':1,'aria-valuemax':Math.max(n,1),'aria-valuenow':1},root)
  const parts=Array.from({length:5},(_,i)=>{
    const sheet=api.el('div',{class:'layer'},stage)
    const cut=api.el('div',{class:'ridge'},sheet)
    const film=api.el('div',{class:'emulsion'},cut)
    const photo=api.el('img',{alt:'',draggable:false},film)
    return {sheet,cut,film,photo}
  })
  // A continuous contour per image keeps a crest identifiable as its depth changes.
  const contour=[
    [2,3,7,10,15,17,14,16,19,21,24,26,23,21,18,16,13,9,10,7,3],
    [23,21,20,16,17,15,14,16,13,11,8,7,5,3,2,4,0,3,4,7,9],
    [12,8,9,5,7,2,3,7,11,13,12,17,19,16,17,19,22,18,16,11,10],
    [7,11,12,15,17,9,10,5,3,6,9,7,12,14,17,16,20,21,18,17,14]
  ]
  let pos=0,chosen=0,hand=null
  function altitude(d){
    if(d< -1)return -.24+.38*(d+1)
    if(d<0)return -.24+.367*(d+1)
    if(d<1)return .127+.52*d
    return .647+.46*(d-1)
  }
  function draw(q){
    pos=q
    if(!n)return
    const base=Math.floor(q),u=q-base
    parts.forEach(({sheet,cut,film,photo},i)=>{
      const slot=i-2
      if(n===1&&slot!==0){sheet.hidden=true;return}
      const rel=slot-u,ix=mod(base+slot)
      if(photo.dataset.index!==String(ix)){
        photo.src=files[ix];photo.dataset.index=ix
        const ridge=contour[ix%contour.length]
        const path=ridge.map((v,k)=>(k*5)+'% '+v+'%')
        cut.style.clipPath=n===1?'none':`polygon(${path.join(',')},100% 100%,0 100%)`
      }
      cut.dataset.offset=slot
      const top=n===1?0:altitude(rel)
      const amplitude=Math.sin((rel+1)*Math.PI/2)
      sheet.style.transform=`translateY(${top*100}%)`
      photo.style.transform=`translate(${Math.max(-7,Math.min(7,rel*5))}%,${n===1?0:-.5+Math.abs(amplitude)*.35}%)`
      photo.style.objectPosition='center 52%'
      film.style.clipPath=cut.style.clipPath
      film.style.transform=n===1?'none':'translateY(.42%)'
      // The focused photograph spans from its edge to the next crest.
      const dim=Math.min(1,Math.abs(rel))
      photo.style.filter=`brightness(${1-.115*dim}) saturate(${1-.17*dim})`
    })
  }
  function pick(q){
    const index=mod(q)
    if(index===chosen)return
    chosen=index;stage.setAttribute('aria-valuenow',index+1)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function glide(goal,ms){
    if(n<2)return
    const start=pos
    api.tween(ms,t=>{
      draw(start+(goal-start)*(1-(1-t)**4*(1+4*t)))
      if(t===1)pick(goal)
    })
  }
  draw(0)
  api.on(stage,'pointerdown',e=>{
    if(n<2||e.button!==0||!e.isPrimary)return
    api.stop()
    hand={id:e.pointerId,x:e.clientX,y:e.clientY,start:pos,step:Number(e.target.dataset.offset)||1,
      span:Math.max(stage.clientWidth*.48,1),vertical:e.pointerType==='mouse'}
    stage.setPointerCapture(e.pointerId)
  })
  const delta=(e,g)=>(g.x-e.clientX+(g.vertical?g.y-e.clientY:0))/g.span
  api.on(stage,'pointermove',e=>{
    if(hand?.id===e.pointerId&&!api.reduced)draw(hand.start+delta(e,hand))
  })
  function end(e){
    if(hand?.id!==e.pointerId)return
    const g=hand;hand=null
    const d=delta(e,g)
    const target=e.type!=='pointerup'?Math.round(pos):Math.abs(d*g.span)<5?Math.floor(g.start)+g.step:
      Math.round(g.start+d+.205*Math.sign(d))
    glide(target,p.duration*(Math.abs(d*g.span)<5?.72:.51))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,end)
  api.on(stage,'keydown',e=>{
    const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1,Home:-mod(Math.round(pos)),End:n-1-mod(Math.round(pos)),' ':1,Enter:1}[e.key]
    if(typeof d!=='number'||n<2)return
    e.preventDefault();hand=null;glide(Math.round(pos)+d,p.duration*.7)
  })
  function seek(t){hand=null;if(n>1){draw(t*t*(3-2*t));if(t===0||t===1)pick(t)}}
  return {seek,play(){hand=null;glide(Math.round(pos)+1,p.duration)}}
}
