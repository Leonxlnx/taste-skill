export function mount(root, options = {}) {
  const d=root.ownerDocument
  const w=d.defaultView
  const el=(parent,tag,name,text)=>{
    const node=d.createElement(tag)
    node.className='wad-'+name
    if(tag==='button') node.type='button'
    if(text!=null) node.textContent=text
    parent.append(node)
    return node
  }
  const main=el(root,'section','wall')
  main.className='work-actions'
  for(const name of ['ink','paper','accent','headFont','font','typeColor']){
    if(options[name])main.style.setProperty('--wad-'+name,options[name])
  }
  main.setAttribute('aria-label',options.title||'Collection')
  const view=el(main,'div','view')
  view.tabIndex=0
  const grid=el(view,'div','grid')
  grid.style.setProperty('--wad-columns',Math.max(2,Math.min(options.columns||4,8)))
  const filter=el(grid,'div','filter')
  const name=el(filter,'h2','title',options.title)
  const reset=el(filter,'button','reset',options.reset)
  const empty=el(view,'p','empty',options.empty)
  const tray=el(main,'div','tray')
  const info=el(tray,'span','status')
  info.setAttribute('role','status')
  const cancel=el(tray,'button','cancel',options.cancel)
  const saved=el(tray,'button','saved')
  const dialog=el(main,'div','display')
  dialog.hidden=true
  dialog.setAttribute('role','dialog')
  dialog.setAttribute('aria-modal','true')
  dialog.setAttribute('aria-label',options.inspect)
  const photos=el(dialog,'div','photos')
  const close=el(dialog,'button','close',options.close)
  const items=options.items||[]
  const tiles=[],marked=new Set((options.saved||[]).filter(n=>items[n]))
  let picked=-1,open=-1,mode='all',group='',focus
  let pointer=-1
  function picture(box,n,cls){
    const item=items[n]
    const img=el(box,'img',cls)
    img.src=item.src
    img.alt=item.alt
    img.draggable=false
    return img
  }
  function showMenu(id){
    if(open!==-1){
      tiles[open].menu.hidden=true
      tiles[open].toggler.setAttribute('aria-expanded','false')
      tiles[open].tile.classList.remove('wad-open')
    }
    open=id
    if(open>=0){
      const {menu,toggler,tile}=tiles[open]
      tile.classList.add('wad-open')
      toggler.setAttribute('aria-expanded','true')
      menu.hidden=false
      const space=main.getBoundingClientRect()
      const box=toggler.getBoundingClientRect()
      menu.style.left=Math.max(0,Math.min(box.right-space.left-menu.offsetWidth,space.width-menu.offsetWidth))+'px'
      const top=box.bottom-space.top+menu.offsetHeight<=space.height-2?box.bottom-space.top:box.top-space.top-menu.offsetHeight
      menu.style.top=Math.max(0,Math.min(space.height-menu.offsetHeight,top))+'px'
    }
  }
  const pointing=()=>picked>=0
  function refresh(){
    let count=0
    for(const [index,entry]of tiles.entries()){
      const {tile,star,button,toggler}=entry
      const active=marked.has(index)
      tile.hidden=mode==='saved'?!active:mode==='group'&&items[index].group!==group
      star.textContent=active?options.unsave:options.save
      toggler.textContent=active?'✓':'+'
      tile.classList.toggle('wad-pending',index===picked)
      button.setAttribute('aria-pressed',String(index===picked))
      if(!tile.hidden)count++
    }
    saved.textContent=options.savedLabel+' ('+marked.size+')'
    saved.setAttribute('aria-pressed',String(mode==='saved'))
    name.textContent=mode==='saved'?options.savedLabel:mode==='group'?group:options.title
    reset.hidden=mode==='all'
    empty.hidden=count>0
    info.hidden=cancel.hidden=!pointing()
    info.textContent=pointing()?options.second:''
    main.classList.toggle('wad-pair',pointing())
  }
  function filterBy(next,tag=''){
    showMenu(-1)
    mode=next
    group=tag
    view.scrollTop=0
    refresh()
  }
  function pick(id){
    const previous=picked
    picked=previous===id?-1:id
    showMenu(-1)
    if(previous!==id&&previous>=0){
      picked=-1
      display(previous,id)
    }
    refresh()
  }
  function display(...ids){
    showMenu(-1)
    focus=tiles[ids.at(-1)].button
    photos.replaceChildren()
    for(const n of ids){
      const figure=el(photos,'figure','piece')
      picture(figure,n,'full')
      const caption=el(figure,'figcaption','caption')
      el(caption,'strong','piece-title',items[n].title)
      el(caption,'span','description',items[n].group)
    }
    dialog.hidden=false
    view.inert=tray.inert=true
    close.focus({preventScroll:true})
    if(ids.length===2)options.onCompare?.(items[ids[0]],items[ids[1]])
    else options.onInspect?.(items[ids[0]])
  }
  close.onclick=()=>{
    dialog.hidden=true
    view.inert=tray.inert=false
    photos.replaceChildren()
    focus?.focus({preventScroll:true})
  }
  saved.onclick=()=>filterBy(mode==='saved'?'all':'saved')
  reset.onclick=()=>filterBy('all')
  cancel.onclick=()=>{picked=-1;refresh()}
  const menus=el(main,'div','menus')
  for(const [n,item]of items.entries()){
    const tile=el(grid,'div','tile')
    const button=el(tile,'button','open-work')
    button.setAttribute('aria-label',item.title)
    const preview=picture(button,n,'image')
    if(n>=12)preview.loading='lazy'
    button.onclick=()=>pointing()?pick(n):display(n)
    const toggler=el(tile,'button','plus','+')
    toggler.setAttribute('aria-label',options.actions+' · '+item.title)
    toggler.setAttribute('aria-expanded','false')
    const menu=el(menus,'div','menu')
    menu.hidden=true
    menu.setAttribute('role','group')
    menu.setAttribute('aria-label',item.title)
    const star=el(menu,'button','action')
    const same=el(menu,'button','action',options.related)
    const detail=el(menu,'button','action',options.inspect)
    const compare=el(menu,'button','action',options.compare)
    tiles.push({tile,button,star,toggler,menu})
    toggler.onpointerenter=e=>{
      if(e.pointerType==='mouse'&&open!==n){pointer=n;showMenu(n)}
    }
    toggler.onclick=e=>{
      if(e.detail&&pointer===n&&open===n){pointer=-1;return}
      showMenu(open===n?-1:n)
      if(!e.detail&&open===n)star.focus({preventScroll:true})
    }
    tile.onpointerenter=()=>{if(open!==n)showMenu(-1)}
    menu.onpointerleave=e=>{
      if(e.pointerType==='mouse'&&!tile.contains(e.relatedTarget)){pointer=-1;showMenu(-1)}
    }
    menu.onkeydown=e=>{
      if(e.key!=='Tab')return
      if(e.target===(e.shiftKey?star:compare)){
        e.preventDefault();showMenu(-1);toggler.focus({preventScroll:true})
      }
    }
    star.onclick=()=>{
      if(marked.has(n))marked.delete(n);else marked.add(n)
      showMenu(-1)
      refresh()
      options.onSave?.([...marked].map(n=>items[n]))
      if(!tile.hidden)toggler.focus({preventScroll:true})
      else saved.focus({preventScroll:true})
    }
    same.onclick=()=>filterBy('group',item.group)
    detail.onclick=()=>display(n)
    compare.onclick=()=>{pick(n);if(picked>=0)button.focus({preventScroll:true})}
  }
  main.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(!dialog.hidden)close.click()
      else if(open!==-1){
        const {toggler}=tiles[open]
        showMenu(-1);toggler.focus({preventScroll:true})
      }
      else if(pointing()){picked=-1;refresh()}
      else if(mode!=='all')filterBy('all')
    }else if(!dialog.hidden&&e.key==='Tab'){e.preventDefault();close.focus()}
  })
  main.onpointerdown=e=>{
    if(!menus.contains(e.target)&&!e.target.closest('.wad-plus'))showMenu(-1)
  }
  view.onscroll=()=>{pointer=-1;showMenu(-1)}
  const observer=new w.ResizeObserver(()=>showMenu(-1))
  observer.observe(main)
  refresh()
  return ()=>{observer.disconnect();view.onscroll=null;main.remove()}
}
