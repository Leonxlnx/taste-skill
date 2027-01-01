// Layered document paths. World coordinates are derived from the host, never from the page.
const limit=(v,min,max)=>Math.min(max,Math.max(min,v))
function element(parent,cls,text,tag='span'){
  const node=document.createElement(tag)
  if(cls)node.className='pf-'+cls
  if(text!=null)node.textContent=String(text)
  parent.append(node)
  return node
}
function photo(parent,p){
  const img=element(parent,'',null,'img')
  img.draggable=false
  img.alt=''
  img.decoding='async'
  if(p.src)img.src=p.src
  img.style.objectPosition=(p.focusX??50)+'% '+(p.focusY??50)+'%'
  return img
}
const rad=Math.PI/180
export function mount(root,options={}){
  const op={label:'Proofs',collection:'Collection',indexTitle:'Index',paletteLabel:'Colors',initial:0,
    scale:1,depth:1,spread:1,tilt:-11,rotation:-147,duration:740,speed:0,interactive:true,...options}
  const proofs=Array.from(op.proofs||[]),n=proofs.length
  if(!n)return ()=>{}
  const host=element(root,'',null,'div')
  host.className='proof-flow'
  if(op.documentMode)host.classList.add('pf-document')
  if(Number.isFinite(op.weight))host.style.setProperty('--pf-weight',String(limit(op.weight,100,900)))
  host.setAttribute('role','group')
  host.setAttribute('aria-label',op.label)
  for(const [key,value] of Object.entries({route:op.route,ink:op.ink,paper:op.paper,shadow:op.shadow,caption:op.captionFont,spread:limit(op.spread,.2,1.6)}))host.style.setProperty('--pf-'+key,value)
  host.style.fontFamily=op.font
  host.style.background='radial-gradient(ellipse at 53% 44%, '+op.halo+', '+op.background+' 72%)'
  const layer=element(host,'',null,'canvas')
  layer.setAttribute('aria-hidden','true')
  const ctx=layer.getContext('2d')
  let current=limit(Math.floor(op.initial),0,n-1),from=[],state=[],goals=[],start=0,request=0,visible=true,ready=false,w=0,h=0,size=0,closed=false
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const shear=limit(op.tilt,-26,26)
  const d=limit(op.depth,0,1.5)
  function badge(parent,p){
    const status=['review','approved','waiting'].includes(p.status)?p.status:'review'
    const mark=element(parent,'status')
    if(p.icon)photo(mark,{src:p.icon})
    else mark.classList.add('pf-'+status)
    mark.style.setProperty('--pf-status',op[status])
    return mark
  }
  const decks=proofs.map((p,i)=>{
    const node=element(host,'deck',null,op.interactive?'button':'div')
    node.setAttribute('aria-label',(op.documentMode?[p.title,p.alt]:[p.title,p.alt,p.status,p.heading,p.note]).filter(Boolean).join('. '))
    if(op.interactive){
      node.type='button'
      node.addEventListener('click',()=>select(i===current?(i+1)%n:i,true))
    }else node.setAttribute('role','img')
    const index=element(node,'sheet')
    index.classList.add('pf-index')
    if(op.documentMode){
      if(op.paired)index.remove()
      else photo(index,proofs[(i+1)%n])
      const front=element(node,'sheet')
      front.classList.add('pf-proof')
      if(p.content?.nodeType===1)front.append(p.content)
      else photo(front,p)
      return node
    }
    const cap=element(index,'book')
    element(cap,'',op.indexTitle)
    element(cap,'chapter',op.collection)
    const grid=element(index,'contacts')
    for(let k=0;k<6;k++)photo(grid,proofs[(i+k)%n])
    const sheet=element(node,'sheet')
    sheet.classList.add('pf-proof')
    const folio=element(sheet,'folio')
    element(folio,'name',p.title)
    element(folio,'chapter',String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0'))
    const image=element(sheet,'figure')
    const hero=photo(image,p)
    hero.alt=p.alt||p.title
    const legend=element(sheet,'swatches')
    element(legend,'chapter',op.paletteLabel)
    const inks=element(legend,'swatch-list')
    for(const c of p.colors??[])element(inks,'').style.background=c
    const note=element(node,'note')
    badge(note,p)
    element(note,'subject',p.heading)
    element(note,'feedback',p.note)
    return node
  })
  const live=element(host,'live')
  live.setAttribute('aria-live','polite')
  live.setAttribute('aria-atomic','true')
  function targets(){
    const phone=w<540||h>w*1.12
    host.classList.toggle('pf-small',phone)
    size=limit(op.scale,.6,1.35)*Math.min(w*(phone?.475:.315),h*.46)
    if(op.documentMode)size=Math.min(size,w*.51,h*.635)
    if(op.paired)size=Math.min(w*.592,h*.592)
    host.style.setProperty('--pf-size',size+'px')
    const x=w*.508, y=h*.515
    return decks.map((node,i)=>{
      const active=i===current
      node.dataset.current=String(active)
      node.querySelector('.pf-note')?.classList.toggle('pf-quiet',!active)
      if(op.interactive){
        node.setAttribute('aria-pressed',String(active))
        node.tabIndex=active?0:-1
        node.title=active?op.nextLabel||'Show next':proofs[i].title
      }
      if(op.paired) {
        const d=i===0?-1:1
        return {x:x+size*d*(active?.169:.218),y:y+size*(active?.042:-.064),s:active?1:.925,turn:d*(active?4:9),alpha:1,z:active?1:.4}
      }
      if(active)return {x,y,s:1,turn:2.4,alpha:1,z:1}
      const count=n-1, k=(i-current+n-1)%n, ring=Math.floor(k/7)
      const theta=(op.rotation+360*(k%7)/Math.min(7,count-7*ring)+ring*29)*rad
      const far=(Math.sin(theta*3)*.5+.5)
      const mul=(1+ring*.18)*(op.documentMode?.84:1)
      return {x:x+Math.cos(theta)*w*(phone?.502:.421)*mul,y:y+Math.sin(theta)*h*(phone?.466:.48)*mul,
        s:limit(.53-(.10+.109*far)*d,.2,.6)*(phone?.92:1),turn:-4.6+Math.cos(theta*1.2)*2.5,
        alpha:limit((.95-(.25+.49*far)*d)/(1+ring*.68),.105,.98),z:.4-.11*far-.06*ring}
    })
  }
  function draw(now){
    request=0
    if(closed||!ready||!visible)return
    const t=motion.matches||!op.duration?1:limit((now-start)/limit(op.duration,70,2600),0,1)
    const ease=1-Math.pow(1-t,4)
    state=goals.map((goal,i)=>{
      const p=from[i]||goal
      if(t===1)return goal
      const result={}
      for(const key in goal)result[key]=p[key]+(goal[key]-p[key])*ease
      return result
    })
    ctx.clearRect(0,0,w,h)
    ctx.lineWidth=limit(w/800,.95,1.75)
    ctx.lineCap='round'
    ctx.strokeStyle=op.route
    const dash=Math.max(size*.015,3),angle=Math.tan(shear*rad)
    ctx.setLineDash([.3,dash])
    ctx.lineDashOffset=motion.matches?0:-now*.019*op.speed
    for(let i=0;i<state.length;i++){
      const {x,y,s,turn,alpha,z}=state[i],node=decks[i],active=i===current
      node.style.transform='translate3d('+(x-size/2)+'px,'+(y-size*(op.documentMode?.65:.46))+'px,0) skewX('+shear+'deg) rotate('+turn+'deg) scale('+s+')'
      node.style.opacity=String(alpha)
      node.style.zIndex=String((active&&!op.paired?500:0)+Math.max(1,Math.round(100*z)))
      if(active||op.paired)continue
      const tx=goals[current].x,ty=goals[current].y
      const dx=x-tx,dy=y-ty
      const signX=dx<0?-1:1,signY=dy<0?-1:1
      const bend=tx+dx*(.38+.08*(i%4))
      const rr=Math.min(size*.063,Math.abs(dx)*.16,Math.abs(dy)*.38)
      const step=angle*dy
      ctx.globalAlpha=.22+alpha*.53
      ctx.beginPath()
      ctx.moveTo(tx,ty)
      ctx.lineTo(bend-signX*rr,ty)
      ctx.quadraticCurveTo(bend,ty,bend+signY*angle*rr,ty+signY*rr)
      ctx.lineTo(bend+step-signY*angle*rr,y-signY*rr)
      ctx.quadraticCurveTo(bend+step,y,bend+step+signX*rr,y)
      ctx.lineTo(x,y)
      if(w>480&&n<10)ctx.lineTo(signX>0?w:0,y)
      ctx.stroke()
    }
    if(t<1||op.speed&&!motion.matches)requestAnimation()
  }
  function requestAnimation(){
    if(!closed&&visible&&!request)request=requestAnimationFrame(draw)
  }
  function select(index,focus){
    if(index===current)return
    current=index
    from=state
    goals=targets()
    start=performance.now()
    const p=proofs[index]
    live.textContent=op.documentMode?p.title:[p.title,p.heading,p.note].join('. ')
    if(focus)decks[index].focus({preventScroll:true})
    requestAnimation()
    op.onChange?.(p,index)
  }
  function goto(e){
    const val=e.detail?.index
    if(Number.isInteger(val)&&val>=0&&val<n)select(val,false)
  }
  function keys(e){
    if(!op.interactive||e.altKey||e.ctrlKey||e.metaKey)return
    let pos
    if(e.key==='Home')pos=0
    else if(e.key==='End')pos=n-1
    else if(e.key==='ArrowRight'||e.key==='ArrowDown')pos=(current+1)%n
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')pos=(current+n-1)%n
    else return
    e.preventDefault();select(pos,true)
  }
  function fit(){
    w=host.clientWidth;h=host.clientHeight
    if(!w||!h)return
    const ratio=Math.min(2,devicePixelRatio||1)
    layer.width=Math.round(w*ratio);layer.height=Math.round(h*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    state=from=goals=targets()
    ready=true
    start=-Infinity
    requestAnimation()
  }
  const resize=new ResizeObserver(fit)
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)requestAnimation()})
  observer.observe(host)
  resize.observe(host)
  motion.addEventListener('change',requestAnimation)
  host.addEventListener('keydown',keys)
  root.addEventListener('proof:select',goto)
  fit()
  return ()=>{
    closed=true
    cancelAnimationFrame(request)
    resize.disconnect()
    observer.disconnect()
    motion.removeEventListener('change',requestAnimation)
    host.removeEventListener('keydown',keys)
    root.removeEventListener('proof:select',goto)
    host.remove()
  }
}
