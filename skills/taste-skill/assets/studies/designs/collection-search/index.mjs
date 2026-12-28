export function mount(root, options = {}){
  const d=root.ownerDocument,w=d.defaultView
  const el=(p,tag,name,text)=>{
    const node=d.createElement(tag)
    node.className='qdk-'+name
    if(tag==='button') node.type='button'
    if(text!=null) node.textContent=text
    p.append(node)
    return node
  }
  const main=el(root,'section','main')
  main.className='collection-search'
  main.setAttribute('aria-label',options.title||'Search')
  for(const name of ['ink','paper','accent','headFont','font','onPhoto']){
    if(options[name])main.style.setProperty('--qdk-'+name,options[name])
  }
  const items=options.items||[]
  const allTags=[...new Set(items.map(x=>x.subject).filter(Boolean))]
  const categories=[...new Set(items.map(x=>x.section).filter(Boolean))]
  const builtIn=!options.overlay
  const view=el(main,'div','view')
  if(builtIn)view.tabIndex=0
  else{
    main.classList.add('qdk-layer')
    view.hidden=true
  }
  function img(parent,item,lazy=false){
    const pic=el(parent,'img','photo')
    if(lazy)pic.loading='lazy'
    pic.src=item.src;pic.alt=item.alt
  }
  const tiles=[]
  let release
  if(builtIn){
    const hero=el(view,'div','lead')
    const pic=el(hero,'img','cover')
    pic.src=options.cover.src;pic.alt=options.cover.alt
    const heading=el(hero,'h1','heading',options.title)
    const grid=el(view,'div','grid')
    if(options.renderCollection){
      grid.hidden=true
      release=options.renderCollection(view,choose)
    }
    if(!options.renderCollection)for(const [i,item]of items.entries()){
      const button=el(grid,'button','card')
      tiles.push(button)
      img(button,item,i>2)
      el(button,'span','name',item.title)
      button.onclick=()=>choose(item,i,button)
    }
  }
  const shade=el(main,'button','shade')
  shade.tabIndex=-1
  shade.setAttribute('aria-label',options.close)
  shade.hidden=true
  const dock=el(main,'div','dock')
  const resultBox=el(dock,'div','results')
  resultBox.hidden=true
  const choices=el(dock,'div','choices')
  choices.setAttribute('role','group')
  choices.setAttribute('aria-label',options.categoryLabel)
  let section='',topic='',sort=0,expanded=true,filtering=false,browsing=false,focused=-1
  const buttons=[]
  for(const name of ['',...categories]){
    const button=el(choices,'button','choice',name||options.all)
    buttons.push([button,name])
    button.onclick=()=>{
      section=name
      input.focus({preventScroll:true})
      showResults()
    }
  }
  const row=el(dock,'div','row')
  const mini=el(row,'button','expand',options.open)
  mini.setAttribute('aria-expanded','false')
  const form=el(row,'form','form')
  form.setAttribute('role','search')
  const input=el(form,'input','field')
  input.type='search';input.autocomplete='off'
  input.placeholder=options.placeholder
  input.setAttribute('aria-label',options.placeholder||'Search')
  input.setAttribute('aria-autocomplete','list')
  const submit=el(form,'button','submit','↗')
  submit.type='submit';submit.setAttribute('aria-label',options.go)
  const filter=el(row,'button','filter')
  filter.setAttribute('aria-expanded','false')
  const side=el(main,'div','side')
  side.hidden=true
  const bar=el(side,'div','bar')
  el(bar,'h2','subtitle',options.filter)
  const dismiss=el(bar,'button','dismiss',options.close)
  const by=el(side,'label','by',options.sortBy)
  const order=el(by,'select','order')
  for(const label of [options.curated,options.alphabetic])el(order,'option','option',label)
  order.onchange=()=>{sort=order.selectedIndex;summary()}
  const groups=[]
  const accordion=(name,entries,get,set)=>{
    const block=el(side,'details','group')
    const head=el(block,'summary','summary',name)
    const list=el(block,'div','subjects')
    const choices=[]
    for(const v of ['',...entries]){
      const button=el(list,'button','topic',v||options.all)
      choices.push([button,v])
      button.onclick=()=>{set(v);summary()}
    }
    groups.push({get,choices})
    return block
  }
  accordion(options.categoryLabel,categories,()=>section,v=>section=v)
  accordion(options.subjectLabel,allTags,()=>topic,v=>topic=v).open=true
  const end=el(side,'div','end')
  const reset=el(end,'button','reset',options.reset)
  const apply=el(end,'button','apply')
  const inspect=el(main,'div','inspect')
  inspect.hidden=true
  inspect.setAttribute('role','dialog');inspect.setAttribute('aria-modal','true')
  const figure=el(inspect,'figure','piece')
  const back=el(inspect,'button','back',options.close)
  let backTo=null
  function state(){
    for(const [btn,value] of buttons)btn.setAttribute('aria-pressed',String(section===value))
    main.classList.toggle('qdk-mini',!expanded)
    mini.hidden=expanded
    form.hidden=choices.hidden=!expanded
    mini.setAttribute('aria-expanded',String(expanded))
    filter.setAttribute('aria-expanded',String(filtering))
    filter.textContent=options.filter+(topic?' · 1':'')
    shade.hidden=!filtering&&!browsing
    side.hidden=!filtering
    resultBox.hidden=!browsing||filtering
    dock.inert=filtering
    view.inert=filtering||browsing||!inspect.hidden
  }
  const canon=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  function matches(){
    const terms=canon(input.value).trim().split(/\s+/)
    const rows=items.map((item,id)=>({item,id})).filter(({item})=>{
      if(section&&item.section!==section||topic&&item.subject!==topic)return false
      const value=canon([item.title,item.subject,item.section,item.subtitle].join(' '))
      return terms.every(q=>value.includes(q))
    })
    if(sort)rows.sort((a,b)=>a.item.title.localeCompare(b.item.title))
    return rows
  }
  function summary(){
    for(const {get,choices}of groups)for(const [a,v]of choices)a.setAttribute('aria-pressed',String(v===get()))
    apply.textContent=options.apply+' ('+matches().length+')'
  }
  function finish(){
    browsing=filtering=false
    focused=-1
    state()
    input.blur()
  }
  function choose(item,i,origin){
    finish()
    const useBack=origin||mini
    if(builtIn&&!options.onSelect){
      figure.replaceChildren()
      img(figure,item)
      const caption=el(figure,'figcaption','caption')
      el(caption,'strong','art',item.title)
      el(caption,'span','date',item.subtitle)
      backTo=useBack
      inspect.hidden=false
      inspect.setAttribute('aria-label',item.title)
      dock.inert=true;view.inert=true
      back.focus({preventScroll:true})
    }
    options.onSelect?.(item,i)
  }
  back.onclick=()=>{
    inspect.hidden=true
    figure.replaceChildren()
    state()
    if(backTo===mini&&expanded)submit.focus({preventScroll:true})
    else backTo?.focus({preventScroll:true})
  }
  function showResults(){
    expanded=browsing=true;filtering=false;focused=-1
    const results=matches()
    state()
    resultBox.replaceChildren()
    const label=el(resultBox,'div','res-label')
    const count=el(label,'span','count',results.length?options.results+' ('+results.length+')':options.empty)
    count.setAttribute('role','status')
    const close=el(label,'button','done',options.close)
    close.onclick=finish
    for(const {item,id}of results){
      const button=el(resultBox,'button','result')
      img(button,item,true)
      const line=el(button,'span','result-copy')
      el(line,'strong','result-name',item.title)
      el(line,'span','result-sub',item.subject+' · '+item.section)
      el(button,'span','pointer','↗').setAttribute('aria-hidden','true')
      button.onclick=()=>choose(item,id)
    }
    resultBox.scrollTop=0
    options.onResults?.(results.map(x=>x.item))
  }
  form.onsubmit=e=>{
    e.preventDefault()
    if(focused<0){showResults();return}
    const current=resultBox.querySelectorAll('.qdk-result')[focused]
    if(current)current.click()
  }
  mini.onclick=()=>{expanded=true;state();input.focus({preventScroll:true})}
  filter.onclick=()=>{
    filtering=true;summary();state()
    dismiss.focus({preventScroll:true})
  }
  dismiss.onclick=()=>{filtering=false;state();filter.focus({preventScroll:true})}
  reset.onclick=()=>{section=topic=input.value='';sort=order.selectedIndex=0;summary()}
  apply.onclick=()=>{showResults();input.focus({preventScroll:true})}
  shade.onclick=finish
  input.onfocus=()=>{if(!browsing)showResults()}
  input.oninput=showResults
  input.onkeydown=e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return
    e.preventDefault()
    if(!browsing)showResults()
    const rows=resultBox.querySelectorAll('.qdk-result')
    if(!rows.length)return
    focused=focused<0?(e.key==='ArrowDown'?0:rows.length-1):(focused+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length
    rows.forEach((q,i)=>q.classList.toggle('qdk-focus',i===focused))
    const row=rows[focused]
    resultBox.scrollTop=row.offsetTop-Math.min(100,resultBox.clientHeight/3)
  }
  main.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      e.preventDefault()
      if(!inspect.hidden)back.click()
      else if(filtering)dismiss.click()
      else if(browsing){finish();submit.focus({preventScroll:true})}
      else {expanded=false;state();mini.focus({preventScroll:true})}
    }
    if(e.key==='Tab'&&(filtering||!inspect.hidden)){
      if(!inspect.hidden){e.preventDefault();back.focus()}
      else if(e.shiftKey&&e.target===dismiss){e.preventDefault();apply.focus()}
      else if(!e.shiftKey&&e.target===apply){e.preventDefault();dismiss.focus()}
    }
  })
  const scrollParent=options.scrollParent||view
  function scroll(){
    if(filtering||browsing)return
    expanded=scrollParent.scrollTop<Math.max(1,options.collapseAfter??150)
    state()
  }
  scrollParent.addEventListener('scroll',scroll,{passive:true})
  scroll()
  return ()=>{scrollParent.removeEventListener('scroll',scroll);release?.();main.remove()}
}
