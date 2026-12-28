export function mount(root, options = {}) {
  const d=root.ownerDocument,w=d.defaultView
  const reduce=w.matchMedia('(prefers-reduced-motion: reduce)')
  const el=(parent,tag,name,text)=>{
    const node=d.createElement(tag)
    node.className='hjm-'+name
    if(tag==='button') node.type='button'
    if(text!=null) node.textContent=text
    parent.append(node)
    return node
  }
  const main=el(root,'section','page')
  main.className='hinged-masthead'
  main.setAttribute('aria-label',options.name||'Journal')
  for(const name of ['ink','paper','font','headingFont']){
    if(options[name])main.style.setProperty('--hjm-'+name,options[name])
  }
  const view=el(main,'div','view')
  view.tabIndex=0
  const mast=el(view,'div','top')
  mast.setAttribute('aria-hidden','true')
  const band=el(mast,'div','band')
  const rules=[]
  for(const side of ['left','right']){
    const wing=el(band,'div','wing')
    wing.classList.add('hjm-'+side)
    for(let i=0;i<2;i++)rules.push(el(wing,'i','rule'))
    if(side==='left')el(band,'span','brand',options.name)
  }
  const head=el(view,'header','head')
  const label=el(head,'button','label',options.subtitle)
  const issue=el(head,'span','issue',options.issue)
  const random=el(head,'button','shuffle',options.shuffle)
  const toggle=el(head,'button','toggle',options.menu)
  toggle.setAttribute('aria-expanded','false')
  const nav=el(head,'nav','nav')
  nav.setAttribute('aria-label',options.menu||'Contents')
  const intro=el(view,'p','intro',options.note)
  const feed=el(view,'div','feed')
  const {sections=[]}=options
  const menus=[],articles=[]
  let distance=0,last=0,startH=0,expanded=-1,pocket=false,hold=0
  function select(index){
    expanded=index
    menus.forEach(({button,panel},n)=>{
      button.setAttribute('aria-expanded',String(n===index))
      panel.hidden=n!==index
    })
  }
  function showNav(visible){
    pocket=visible
    main.classList.toggle('hjm-open',visible)
    toggle.setAttribute('aria-expanded',String(visible))
    toggle.textContent=visible?options.close:options.menu
    if(!visible)select(-1)
  }
  function jump(id){
    const target=articles[id]
    if(!target)return
    showNav(false)
    hold=0
    main.classList.remove('hjm-peek')
    const y=target.node.getBoundingClientRect().top-view.getBoundingClientRect().top+view.scrollTop-head.offsetHeight-12
    view.scrollTo({top:Math.max(0,y),behavior:reduce.matches?'instant':'smooth'})
    target.node.focus({preventScroll:true})
    options.onChoose?.(target.data,id)
  }
  for(const section of sections){
    const index=menus.length
    const box=el(nav,'div','group')
    const button=el(box,'button','section',section.title)
    const panel=el(box,'div','panel')
    panel.hidden=true
    button.setAttribute('aria-expanded','false')
    menus.push({box,button,panel})
    button.onclick=e=>select(index===expanded&&(compact()||!e.detail)?-1:index)
    button.onpointerenter=e=>{
      if(e.pointerType==='mouse'&&!compact())select(index)
    }
    box.onpointerleave=e=>{
      if(e.pointerType==='mouse'&&!compact()&&!box.contains(d.activeElement))select(-1)
    }
    for(const entry of section.articles){
      const id=articles.length
      const link=el(panel,'button','entry',entry.title)
      link.onclick=()=>jump(id)
      const node=el(feed,'article','article')
      node.tabIndex=-1
      articles.push({node,data:entry})
      const media=el(node,'img','photo')
      media.alt=entry.alt;media.src=entry.src
      if(id>1)media.loading='lazy'
      el(node,'p','subject',section.title+' / '+entry.subject)
      el(node,'h2','title',entry.title)
      el(node,'p','copy',entry.text)
    }
  }
  const compact=()=>main.clientWidth<720
  random.hidden=articles.length<2
  let chosen=-1
  random.onclick=()=>{
    chosen=(chosen+1+Math.floor(Math.random()*(articles.length-1)))%articles.length
    jump(chosen)
  }
  toggle.onclick=()=>showNav(!pocket)
  label.onclick=()=>{
    showNav(false)
    view.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'})
  }
  main.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(expanded!==-1){
        const button=menus[expanded].button
        select(-1)
        button.focus({preventScroll:true})
      }else if(pocket){
        showNav(false);toggle.focus({preventScroll:true})
      }
    }
  })
  main.onfocusout=e=>{
    if(!nav.contains(e.relatedTarget)&&e.relatedTarget!==toggle)showNav(false)
  }
  main.onpointerdown=e=>{if(!head.contains(e.target))showNav(false)}
  function paint(){
    const y=Math.max(0,view.scrollTop)
    const left=Math.max(0,startH-y)
    const r=reduce.matches?1:Math.min(1,left/startH)
    band.style.height=startH*r+'px'
    band.style.opacity=String(Math.min(1,left/32))
    band.style.transform='translateY('+Math.min(y,startH)+'px)'
    const title=band.children[1]
    title.style.transform='scale('+(reduce.matches?1:.55+.45*r)+')'
    // The title and connecting strokes share a shrinking baseline.
    const delta=Math.max(0,startH*r-1.3)
    for(let i=0;i<4;i++){
      const sign=i%2===0?1:-1
      const line=rules[i]
      const slope=Math.atan2(delta,Math.max(1,distance))
      line.style.width=Math.hypot(distance,delta)+'px'
      line.style.transform='rotate('+(sign*slope)+'rad)'
    }
    if(y>startH+head.clientHeight&&last-y>0)hold+=last-y
    else if(last<y||y<=startH)hold=0
    main.classList.toggle('hjm-away',y>startH+60)
    main.classList.toggle('hjm-peek',hold>24)
    last=y
  }
  function measure(){
    showNav(false)
    const height=main.clientHeight,width=main.clientWidth
    startH=Math.max(66,Math.min(height*.36,width*(compact() ? .378 : .203)))
    mast.style.height=startH+'px'
    const title=band.children[1]
    title.style.fontSize=Math.min(width*.14,width*(compact() ? .98 : .81)/Math.max(3,options.name?.length||3))+'px'
    distance=band.firstElementChild.clientWidth/2
    paint()
  }
  view.onscroll=paint
  const observer=new w.ResizeObserver(measure)
  observer.observe(main)
  measure()
  return ()=>{observer.disconnect();view.onscroll=null;main.remove()}
}
