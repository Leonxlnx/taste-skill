export function mount(root, options = {}) {
  const d=root.ownerDocument, w=d.defaultView
  const motion=w.matchMedia('(prefers-reduced-motion: reduce)')
  const {chapters=[]}=options
  function el(parent,tag,cls,text){
    const node=d.createElement(tag)
    node.className=cls
    if(tag==='button') node.type='button'
    if(text!=null) node.textContent=text
    parent.append(node)
    return node
  }
  const main=el(root,'section','collection-rail')
  main.setAttribute('aria-label',options.label||'Collections')
  for(const name of ['ink','text','paper','font','captionFont']){
    if(options[name])main.style.setProperty('--gcr-'+name,options[name])
  }
  main.style.setProperty('--gcr-visible',Math.min(8,Math.max(1,options.visible||3.33)))
  const header=el(main,'header','gcr-head')
  const tabs=el(header,'div','gcr-tabs')
  const all=el(header,'button','gcr-all',options.showMore)
  const body=el(main,'div','gcr-body')
  const tape=el(body,'div','gcr-tape')
  const prev=el(body,'button','gcr-prev','←'),next=el(body,'button','gcr-next','→')
  prev.setAttribute('aria-label',options.back||'Previous')
  next.setAttribute('aria-label',options.next||'Next')
  const spotlight=el(main,'div','gcr-view')
  spotlight.hidden=true
  const large=el(spotlight,'img','gcr-big')
  const name=el(spotlight,'p','gcr-name')
  const close=el(spotlight,'button','gcr-close',options.close||'Close')
  let last,selected=-1,overview=false,drag=null,denyClick=false
  const keys=chapters.map((item,n)=>{
    const tab=el(tabs,'button','gcr-tab',item.title)
    tab.onclick=()=>load(n)
    return tab
  })
  function update(){
    prev.hidden=overview||tape.scrollLeft<2
    next.hidden=overview||tape.scrollLeft>=tape.scrollWidth-tape.clientWidth-2
  }
  function advance(n){
    const width=tape.firstElementChild?.getBoundingClientRect().width||0
    tape.scrollBy({left:width*n,behavior:motion.matches?'instant':'smooth'})
  }
  prev.onclick=()=>advance(-1)
  next.onclick=()=>advance(1)
  close.onclick=()=>{
    spotlight.hidden=true
    body.inert=header.inert=false
    last?.focus({preventScroll:true})
  }
  function open(item,i,card){
    if(options.onSelect){options.onSelect(item,selected,i);return}
    last=card;large.src=item.src;large.alt=item.alt
    name.textContent=item.title
    body.inert=header.inert=true
    spotlight.hidden=false
    close.focus({preventScroll:true})
  }
  function setView(grid){
    overview=grid
    main.classList.toggle('gcr-grid',grid)
    all.textContent=grid?options.showLess:options.showMore
    all.setAttribute('aria-pressed',String(grid))
    tape.scrollTo({left:0,top:0,behavior:'instant'})
    update()
  }
  all.onclick=()=>setView(!overview)
  function load(n){
    if(selected===n||!chapters[n])return
    const chapter=chapters[n]
    const first=selected<0
    selected=n
    keys.forEach((key,i)=>key.setAttribute('aria-pressed',String(i===n)))
    tape.replaceChildren()
    chapter.items.forEach((item,i)=>{
      const card=el(tape,'button','gcr-card')
      const img=el(card,'img','gcr-img')
      img.alt=item.alt;img.src=item.src;img.draggable=false
      const title=el(card,'span','gcr-title')
      el(title,'small','gcr-series',chapter.title)
      el(title,'span','gcr-text',item.title)
      card.onclick=e=>{if(!e.detail||!denyClick)open(item,i,card)}
    })
    setView(false)
    if(!first&&!motion.matches){
      tape.getAnimations().forEach(a=>a.cancel())
      tape.animate([{opacity:.18},{opacity:1}],{duration:Math.max(0,options.duration??390),easing:'ease-out'})
    }
    if(!first)options.onChange?.(n)
  }
  tape.onpointerdown=e=>{
    denyClick=false
    if(e.pointerType==='touch'||overview||e.button!==0)return
    drag={id:e.pointerId,x:e.clientX,from:tape.scrollLeft}
  }
  tape.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId||e.buttons===0)return
    const x=e.clientX-drag.x
    if(Math.abs(x)>5&&!denyClick){
      denyClick=true;tape.setPointerCapture(e.pointerId)
      tape.style.scrollSnapType='none'
    }
    if(denyClick)tape.scrollLeft=drag.from-x
  }
  function release(){
    drag=null
    tape.style.scrollSnapType=''
  }
  tape.onpointerup=tape.onlostpointercapture=tape.onpointercancel=release
  tape.onpointerleave=()=>{if(!denyClick)release()}
  tape.onscroll=update
  main.onkeydown=e=>{
    if(!spotlight.hidden){if(e.key==='Escape')close.click();return}
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();e.stopPropagation()
    const step=e.key==='ArrowRight'?1:-1
    if(keys.includes(e.target)){
      const n=(selected+step+keys.length)%keys.length
      keys[n].focus();load(n)
    }else if(tape.contains(e.target)){
      const cards=Array.from(tape.children)
      const n=Math.max(0,Math.min(cards.length-1,cards.indexOf(e.target)+step))
      cards[n]?.focus()
    }else advance(step)
  }
  const observer=new w.ResizeObserver(update)
  observer.observe(tape)
  load(Math.max(0,Math.min(chapters.length-1,Math.round(options.initial||0))))
  return ()=>{
    observer.disconnect()
    for(const a of main.getAnimations({subtree:true}))a.cancel()
    main.remove()
  }
}
