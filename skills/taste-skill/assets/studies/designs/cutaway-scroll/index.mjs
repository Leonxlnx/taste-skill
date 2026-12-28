const clamp=(x,low=0,high=1)=>Math.min(high,Math.max(low,x))
function blend(x){x=clamp(x);return x*x*(3-2*x)}
export function mount(root, options){
  const frames=options.frames||[]
  if(!frames.length)return ()=>{}
  const d=root.ownerDocument,w=d.defaultView
  const motion=w.matchMedia('(prefers-reduced-motion: reduce)')
  const el=(parent,tag,kind,text)=>{
    const node=d.createElement(tag)
    node.className='sst-'+kind
    if(text!=null)node.textContent=text
    parent.append(node)
    return node
  }
  const main=el(root,'section','sequence')
  const host=options.scrollHost||main, embedded=host!==main
  main.setAttribute('aria-label',options.name)
  main.dataset.inside=embedded?'article':'standalone'
  if(!embedded)main.tabIndex=0
  for(const name of ['ink','paper','font','captionFont']){
    if(options[name])main.style.setProperty('--sst-'+name,options[name])
  }
  const track=el(main,'div','track')
  const screen=el(track,'div','screen')
  const elements=frames.map((data,i)=>{
    const section=el(screen,'div','frame')
    const view=el(section,'div','window')
    const image=el(view,'img','photo')
    image.alt=data.alt||''
    image.src=data.src
    image.draggable=false
    image.style.objectPosition=data.position||'50% 50%'
    const text=el(section,'div','text')
    if(data.kicker)el(text,'p','kicker',data.kicker)
    el(text,i===0?'h2':'h3','headline',data.title)
    if(data.detail)el(text,'p','body',data.detail)
    const side=data.side||(i%2?'left':'right')
    section.dataset.side=side
    return {section,text,view,image,data,direction:side==='right'?1:-1}
  })
  let last=-1,step=0,dead=false,lastProgress=-1
  const indices=new Set(frames.map((_,i)=>i))
  function update(){
    step=0
    if(dead)return
    const box=track.getBoundingClientRect()
    const offset=embedded?host.getBoundingClientRect().top-box.top:main.scrollTop
    const progress=clamp(offset/Math.max(1,box.height-screen.offsetHeight))
    const n=frames.length
    const cursor=progress*Math.max(0,n-1)
    const active=Math.round(cursor)
    const short=motion.matches
    const narrow=screen.clientWidth<680 || screen.clientWidth/screen.clientHeight<.88
    const width=clamp(options.transition??.63,.18,1)
    if(active!==last){
      screen.dataset.active=String(active)
      const prev=last
      last=active
      if(prev>=0)options.onChange?.(active,frames[active])
    }
    const affected=new Set(indices)
    indices.clear()
    affected.add(active)
    if(active>0)affected.add(active-1)
    if(active<n-1)affected.add(active+1)
    for(const i of affected){
      const f=elements[i],dist=cursor-i
      const opacity=short?+(i===active):blend((.5+width*.5-Math.abs(dist))/width)
      f.section.setAttribute('aria-hidden',String(i!==active))
      f.section.style.visibility=opacity<=.001?'hidden':'visible'
      if(opacity<=.001)continue
      indices.add(i)
      const move=short?0:clamp(dist,-.92,.92)
      const zoom=clamp(f.data.zoom??1,.6,3)
      const approach=short?1:1+move*(options.travel??.2)
      const scale=zoom*clamp(approach,.4,2.4)
      const alphaText=short?opacity:blend((.48-Math.abs(dist))/.26)
      const dx=narrow?0:f.direction*move*22
      const dy=narrow?move*-10:move*-6
      f.view.style.opacity=String(opacity)
      f.view.style.transform='translate3d('+dx+'%,'+dy+'%,0)'
      f.image.style.transform='scale('+scale+')'
      f.text.style.opacity=String(alphaText)
      f.text.style.transform='translate3d(0,'+(-move*31)+'%,0)'
    }
    if(lastProgress!==progress){lastProgress=progress;options.onProgress?.(progress)}
  }
  const paint=()=>{if(!dead&&!step)step=w.requestAnimationFrame(update)}
  const size=()=>{
    if(dead)return
    const h=Math.max(250,host.clientHeight||root.clientHeight||w.innerHeight)
    const scroll=Math.max(.35,options.distance??1)*(frames.length-1)*h
    track.style.height=h+scroll+'px'
    screen.style.height=h+'px'
    update()
  }
  const resize=new w.ResizeObserver(size)
  resize.observe(host)
  if(embedded)resize.observe(root)
  host.addEventListener('scroll',paint,{passive:true})
  motion.addEventListener('change',paint)
  function jump(e){
    if(embedded||!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
    e.preventDefault()
    const n=frames.length-1
    const to=e.key==='Home'?0:e.key==='End'?n:clamp(last+(e.key==='ArrowRight'?1:-1),0,n)
    main.scrollTo({top:(main.scrollHeight-main.clientHeight)*(to/Math.max(1,n)),behavior:motion.matches?'instant':'smooth'})
  }
  main.addEventListener('keydown',jump)
  size()
  return ()=>{
    dead=true
    resize.disconnect()
    host.removeEventListener('scroll',paint)
    motion.removeEventListener('change',paint)
    main.removeEventListener('keydown',jump)
    w.cancelAnimationFrame(step)
    main.remove()
  }
}
