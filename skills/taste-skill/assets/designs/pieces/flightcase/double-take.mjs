export const meta = {
  id:'double-take',title:'Double take',kind:'component',
  tags:['fashion','diptych','photobook','paper'],
  use:'Pair contrasting looks on opposite sides of a photographic folio.',
  interaction:'Pull a leaf across the binding or tap a page to turn it. The left and right arrows turn back and forward.',
  ratio:1.35,
  defaults:{
    paper:'#aeafaa',ink:'#180a0e',accent:'#efeae4',font:'Bodoni Moda, Georgia, serif',
    images:['@fashion/0','@fashion/1','@fashion/2','@fashion/3','@fashion/4','@fashion/5'],
    duration:1780, rotation:-5
  }
}

export function mount(root,p,api){
  api.css(`
    .desk{position:absolute;inset:0;overflow:hidden;background:var(--paper);touch-action:pan-y;cursor:grab;user-select:none}
    .desk:active{cursor:grabbing}
    .desk:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}
    .folio{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none;transform-style:preserve-3d}
    .block{position:absolute;left:calc(-1 * var(--pw));top:calc(-.5 * var(--ph));width:calc(2 * var(--pw));height:var(--ph);background:var(--accent);transform:translateZ(-1px);box-shadow:0 .2cqw 0 var(--accent),0 .36cqw .04cqw #12121444,0 .5cqw .5cqw #1105094a,.7cqw 1.4cqw 2cqw #09010538}
    .spread,.press,.side{position:absolute;top:calc(-.5 * var(--ph));width:var(--pw);height:var(--ph);overflow:hidden;background:var(--accent)}
    .l{left:calc(-1 * var(--pw))}
    .r{left:0}
    .folio img{display:block;position:absolute;top:0;width:var(--pw);height:var(--ph);object-fit:cover;max-width:none;pointer-events:none}
    .spread:after,.side:after{content:'';position:absolute;inset:0;background:var(--ink);opacity:var(--shade,0)}
    .press{background:linear-gradient(to right,transparent 0%,#1e120c0d 72%,#160d0a21 91%,#10070959 100%);transform:translateZ(.2px)}
    .press.r{transform:translateZ(.2px) scaleX(-1)}
    .leaf{position:absolute;top:calc(-.5 * var(--ph));left:0;transform-origin:left center;height:var(--ph);transform-style:preserve-3d}
    .side{inset:0;width:100%;height:100%;backface-visibility:hidden}
    .back{transform:rotateY(180deg)}
  `)
  const stage=api.el('div',{class:'desk',role:'group',tabindex:'0','aria-label':'Fashion folio. Pull a page or use the arrow keys to turn.'},root)
  const book=api.el('div',{class:'folio','aria-hidden':'true'},stage)
  const files=(p.images||[]).filter(Boolean)
  const wrap=i=>files.length?((i%files.length)+files.length)%files.length:0
  const clip=x=>Math.min(1,Math.max(0,x))
  const image=node=>api.el('img',{alt:'',draggable:'false'},node)
  const set=(img,id)=>{
    const url=files[wrap(id)]
    if(url&&img.getAttribute('src')!==url)img.setAttribute('src',url)
  }
  api.el('div',{class:'block'},book)
  const left=api.el('div',{class:'spread l'},book),right=api.el('div',{class:'spread r'},book)
  const a=image(left),d=image(right)
  api.el('div',{class:'press l'},book)
  api.el('div',{class:'press r'},book)
  const count=16
  const parts=Array.from({length:count},()=>{
    const strip=api.el('div',{class:'leaf'},book)
    const face=api.el('div',{class:'side'},strip)
    const reverse=api.el('div',{class:'side back'},strip)
    return {strip,face,reverse,b:image(face),c:image(reverse)}
  })
  let page=1,angle=0,width=1,drag=null
  function bind(first){
    if(first===page)return
    page=first
    set(a,first);set(d,first+3)
    for(const s of parts){
      set(s.b,first+1)
      set(s.c,first+2)
    }
  }
  function pose(t){
    angle=clip(t)
    const lift=Math.sin(angle*Math.PI)
    const length=width/count
    let x=0,z=.43
    left.style.setProperty('--shade',.37*lift*angle)
    right.style.setProperty('--shade',.46*lift*(1-angle))
    for(let i=0;i<count;i++){
      const {strip,face,reverse}=parts[i]
      const s=(i+.5)/count
      // Integrating the tangent along the sheet conserves its length through the turn.
      const theta=angle*Math.PI+lift*((.52-s)*.95+.19*Math.cos(angle*Math.PI))
      const gutter=.295*(1-s)**11
      const shine=.09*Math.sin(s*3.1)
      face.style.setProperty('--shade',gutter+lift*(.29*(1-Math.cos(theta))-shine))
      reverse.style.setProperty('--shade',gutter+lift*(.29*(1+Math.cos(theta))-shine))
      strip.style.transform=`translate3d(${x}px,0,${z}px) rotateY(${-theta}rad)`
      x+=Math.cos(theta)*length
      z+=Math.sin(theta)*length
    }
  }
  function spread(){
    return wrap(page+(angle>=.5?2:0))
  }
  function prepare(dir){
    const current=spread()
    bind(dir>0?current:wrap(current-2))
    pose(dir>0?0:1)
  }
  function turn(goal){
    const start=angle
    api.tween(Math.max(260,p.duration*Math.abs(goal-start)),t=>{
      const ramp=t*t*(3-2*t)
      pose(start+(goal-start)*ramp)
    })
  }
  function advance(dir){
    api.stop()
    prepare(dir)
    turn(dir>0?1:0)
  }
  function seek(t){bind(0);pose(t*t*(3-2*t))}
  api.resize((w,h)=>{
    width=Math.max(1,Math.min(.665*h,Math.max(.428*w,Math.min(.655*w,.503*h))))
    const height=Math.min(.818*h,width*1.62)
    const rotation=Math.min(16,Math.max(-16,Number(p.rotation)||0))
    stage.style.perspective=width*5.2+'px'
    book.style.transform=`rotateX(8deg) rotateZ(${rotation}deg)`
    book.style.setProperty('--pw',width+'px')
    book.style.setProperty('--ph',height+'px')
    for(let i=0;i<count;i++){
      const {strip,b,c}=parts[i]
      const step=width/count
      strip.style.width=(step+.62)+'px'
      b.style.left=-i*step+'px'
      c.style.right=-i*step+'px'
    }
    pose(angle)
  })
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||drag)return
    api.stop()
    const box=stage.getBoundingClientRect()
    const dir=e.clientX>=box.left+box.width*.5?1:-1
    prepare(dir)
    drag={id:e.pointerId,x:e.clientX,dir,angle,moved:false}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>4)drag.moved=true
    if(drag.moved)pose(drag.angle-dx/(1.45*width))
  })
  function drop(e){
    if(!drag||drag.id!==e.pointerId)return
    const complete=e.type==='pointerup'&&(!drag.moved||Math.abs(angle-drag.angle)>.21)
    const target=complete?(drag.dir>0?1:0):drag.angle
    drag=null
    turn(target)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,drop)
  api.on(stage,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key))return
    e.preventDefault()
    advance(e.key==='ArrowLeft'?-1:1)
  })
  seek(0)
  return {seek,play:()=>advance(1)}
}
