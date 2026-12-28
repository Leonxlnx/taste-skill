export function mount(root, options){
  const d=root.ownerDocument,w=d.defaultView
  const items=options.items||[]
  if(!items.length)return ()=>{}
  const cssVars={paper:'paper',ink:'ink',font:'face',captionFont:'face2',radius:'curve'}
  const el=(parent,tag,kind,text)=>{
    const e=parent.appendChild(d.createElement(tag))
    e.className='its-'+kind
    if(text!=null)e.textContent=text
    return e
  }
  const main=el(root,'section','stories')
  for(const [key,prop] of Object.entries(cssVars))if(options[key]!=null){
    main.style.setProperty('--its-'+prop,options[key]+(key==='radius'?'px':''))
  }
  main.setAttribute('aria-label',options.heading)
  main.setAttribute('aria-roledescription',options.description||'Slideshow')
  const h=el(main,'h2','heading',options.heading)
  if(!options.heading)h.hidden=true
  const stage=el(main,'div','stage')
  const lane=el(stage,'div','lane')
  const foot=el(main,'div','foot')
  const rail=el(foot,'div','rail')
  const toggle=el(foot,'button','toggle')
  toggle.type='button'
  const all=items.map((item,i)=>{
    const panel=el(lane,'figure','item')
    panel.dataset.place=item.place||'top'
    panel.dataset.tone=item.tone||'dark'
    const img=el(panel,'img','photo')
    img.alt=item.alt
    img.src=item.src
    img.draggable=false
    img.style.objectPosition=item.position||'50% 50%'
    const video=item.video?el(panel,'video','film'):null
    if(video){
      video.loop=true
      video.muted=true
      video.playsInline=true
      video.preload='none'
      video.poster=item.src
      video.style.objectPosition=img.style.objectPosition
      video.setAttribute('aria-hidden','true')
      video.src=item.video
    }
    const caption=el(panel,'figcaption','caption')
    if(item.label)el(caption,'span','label',item.label)
    el(caption,'strong','title',item.title)
    const dot=el(rail,'button','dot')
    dot.type='button'
    dot.setAttribute('aria-label',(i+1)+' / '+items.length+' · '+item.title)
    const track=el(dot,'span','track')
    const fill=el(track,'span','fill')
    dot.onclick=()=>choose(i,true)
    return {panel,video,img,dot,fill}
  })
  const media=w.matchMedia('(prefers-reduced-motion: reduce)')
  let reduced=media.matches
  const bound=n=>(Math.round(n)+all.length)%all.length
  let index=bound(Math.max(0,options.initial||0)),phase=0,now=0,id=0,seen=false,off=false,run=options.autoplay!==false&&!reduced
  let drag=null
  function place(){
    const a=all[0].panel,b=all[index].panel
    lane.style.setProperty('--its-shift',a.offsetLeft-b.offsetLeft+'px')
  }
  function select(){
    for(const [i,s]of all.entries()){
      const on=i===index
      s.panel.setAttribute('aria-hidden',String(!on))
      s.dot.setAttribute('aria-current',String(on))
      s.fill.style.transform='scaleX(0)'
      if(s.video&&!on){s.video.pause();if(s.video.readyState)s.video.currentTime=0}
      s.img.style.transform=''
    }
    place()
    paint()
  }
  function paint(){
    const s=all[index]
    s.fill.style.transform='scaleX('+phase+')'
    const scale=reduced?1:1+Math.min(.5,Math.abs(options.zoom??.05))*phase
    s.img.style.transform='scale('+scale+')'
  }
  function choose(i,user){
    index=bound(i);phase=0
    if(user)run=false
    select();sync()
    options.onChange?.(index,items[index])
  }
  function tick(stamp){
    if(off||!run||!seen||d.hidden||drag)return
    const dur=Math.max(1.5,items[index].seconds??options.seconds??6)
    if(now)phase+=Math.min(stamp-now,100)/1000/dur
    now=stamp
    if(phase>=1){choose(index+1,false);return}
    paint()
    id=w.requestAnimationFrame(tick)
  }
  function sync(){
    if(off)return
    w.cancelAnimationFrame(id)
    now=0
    const active=run&&seen&&!d.hidden&&!drag
    const video=all[index].video
    toggle.textContent=run?'Ⅱ':'▶'
    toggle.setAttribute('aria-label',run?options.pause||'Pause':options.play||'Play')
    lane.setAttribute('aria-live',run?'off':'polite')
    if(active){
      id=w.requestAnimationFrame(tick)
      video?.play().catch(()=>{})
    }else video?.pause()
  }
  toggle.onclick=()=>{run=!run;sync();options.onPlayback?.(run)}
  foot.hidden=items.length<2&&!items[0].video
  function onKey(e){
    if(!['ArrowLeft','ArrowRight','End','Home'].includes(e.key))return
    e.preventDefault()
    choose(e.key==='End'?all.length-1:e.key==='Home'?0:index+(e.key==='ArrowRight'?1:-1),true)
    all[index].dot.focus({preventScroll:true})
  }
  main.addEventListener('keydown',onKey)
  stage.onpointerdown=e=>{
    if(e.button!==0||drag||all.length<2)return
    drag={id:e.pointerId,x:e.clientX,move:0}
    lane.dataset.drag='true'
    stage.setPointerCapture(e.pointerId)
    sync()
  }
  stage.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    drag.move=e.clientX-drag.x
    const resist=(index===0&&drag.move>0)||(index===all.length-1&&drag.move<0)
    lane.style.setProperty('--its-dx',(resist ? .18 : 1)*drag.move+'px')
  }
  stage.onpointerup=stage.onpointercancel=e=>{
    if(drag?.id!==e.pointerId)return
    const {move}=drag;drag=null
    delete lane.dataset.drag
    lane.style.setProperty('--its-dx','0px')
    const step=e.type==='pointercancel'||Math.abs(move)<Math.min(60,stage.offsetWidth*.13)?0:Math.sign(-move)
    if(step&&all[index+step])choose(index+step,true)
    else sync()
  }
  const resize=new w.ResizeObserver(place)
  resize.observe(stage)
  const watch=new w.IntersectionObserver(([r])=>{seen=r.isIntersecting&&r.intersectionRatio>.25;sync()},{threshold:[0,.25,.5]})
  watch.observe(stage)
  const follow=e=>{reduced=e.matches;run=options.autoplay!==false&&!reduced;sync();paint()}
  media.addEventListener('change',follow)
  d.addEventListener('visibilitychange',sync)
  select();sync()
  return ()=>{
    off=true
    resize.disconnect();watch.disconnect()
    media.removeEventListener('change',follow)
    d.removeEventListener('visibilitychange',sync)
    w.cancelAnimationFrame(id)
    for(const {video}of all)if(video){video.pause();video.removeAttribute('src');video.load()}
    main.remove()
  }
}
