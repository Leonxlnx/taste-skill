'use strict'
// A local, user-owned shortlist. The URL fragment is the only persistence.
;(()=>{
  const byId=id=>document.getElementById(id)
  const rows=JSON.parse(byId('data').textContent)
  const all=rows.map(r=>r.code)
  const selected=new Set()
  const surround=byId('surround'), choice=byId('choice'), save=byId('save')
  const keep=byId('keep'), target=byId('open'), sizes=[...document.querySelectorAll('[data-size]')]
  const viewports={fit:null,wide:[1280,800],phone:[390,844]}
  const bookmark=keep.querySelector('svg')
  const pad=i=>String(i).padStart(2,'0')
  let active=0, size='fit', notice, frame
  const tell=message=>{
    clearTimeout(notice)
    byId('status').textContent=message
    notice=setTimeout(()=>byId('status').textContent='',2400)
  }
  function changeHash() {
    const hash='#'+all[active]+(size==='fit'?'':'/'+size)+(selected.size?'+'+all.filter(c=>selected.has(c)).join(','):'')
    if(location.hash===hash)return
    try {history.replaceState(null,'',hash)}catch{location.hash=hash}
  }
  function tag(name,className,text) {
    const x=document.createElement(name)
    if(className)x.className=className
    if(text)x.textContent=text
    return x
  }
  const buttons=rows.map(({code,type,name,fit},idx)=>{
    const label=fit ? (fit.index===0?'Opening':fit.role)+' · '+type:type
    const node=tag('button')
    node.type='button'
    const kind=tag('span','kind')
    kind.append(tag('span','code',code),document.createTextNode(label))
    const mark=tag('span','kept')
    mark.append(bookmark.cloneNode(true))
    node.append(kind,mark,tag('span','line',name))
    node.addEventListener('click',()=>show(idx))
    const li=tag('li')
    li.append(node)
    byId('rows').append(li)
    const option=tag('option',null,code+' · '+name)
    option.value=String(idx)
    choice.append(option)
    return node
  })
  function sync() {
    const on=selected.has(all[active])
    keep.setAttribute('aria-pressed',String(on))
    keep.querySelector('span').textContent=on?'Kept':'Keep'
    keep.title=on?'Remove from list':'Keep in list'
    save.disabled=!selected.size
    save.title=selected.size?'Download the selected IDs, guide paths and sources':'Keep a study first'
    save.querySelector('.save-count').textContent=String(selected.size)
    buttons.forEach((b,i)=>{
      const isKept=selected.has(all[i])
      b.querySelector('.kept').hidden=!isKept
      b.setAttribute('aria-label',all[i]+' '+rows[i].name+(isKept?', kept':''))
      b.setAttribute('aria-current',String(i===active))
      choice.options[i].textContent=(isKept?'✓ ':'')+all[i]+' · '+rows[i].name
    })
    choice.value=String(active)
    byId('position').textContent=pad(active+1)+' / '+pad(rows.length)
    sizes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.size===size)))
    surround.className=size
    changeHash()
  }
  function resize() {
    if(!frame)return
    const w=surround.clientWidth,h=surround.clientHeight
    const [vw,vh]=viewports[size]||[w,h]
    if(w<1||h<1)return
    const scale=size==='fit'?1:Math.min(w/vw,h/vh)
    frame.style.width=vw+'px'
    frame.style.height=vh+'px'
    frame.style.transform='scale('+scale+') translate(-50%,-50%)'
  }
  new ResizeObserver(resize).observe(surround)
  function load() {
    frame=document.createElement('iframe')
    frame.title=rows[active].name+' preview'
    frame.setAttribute('sandbox','allow-scripts')
    frame.referrerPolicy='no-referrer'
    frame.src=target.getAttribute('href')
    resize()
    surround.replaceChildren(frame)
  }
  function link(id,url,label) {
    const a=byId(id)
    a.hidden=!url
    if(url)a.setAttribute('href',url)
    else a.removeAttribute('href')
    if(label)(a.querySelector('span')||a).textContent=label
  }
  function show(index,move=false) {
    active=(index+rows.length)%rows.length
    const row=rows[active],prefix='./parts/'+row.code+'/'
    document.title=row.code+' · '+row.name+' · Taste'
    byId('name').textContent=row.name
    byId('observed').textContent=row.observation
    byId('change').textContent=row.adaptation
    link('source',row.url||row.source,row.site)
    link('evidence',row.source,row.award||row.sourceLabel)
    link('motion',row.recording)
    link('open',prefix+'preview.html')
    link('guide',prefix+'SKILL.md')
    link('html',prefix+'preview.html')
    link('react',prefix+'Component.tsx')
    link('options',prefix+(row.type==='text'?'settings.json':'example.json'))
    byId('fit').hidden=!row.fit
    if(row.fit) {
      byId('role').textContent=row.fit.index===0?'Opening':pad(row.fit.index)+' / '+row.fit.role
      byId('reason').textContent=row.fit.reason
    }
    sync()
    load()
    const menu=byId('index'), b=buttons[active]
    if(move)b.focus({preventScroll:true})
    if(b.getClientRects().length){
      const offset=b.getBoundingClientRect().top-menu.getBoundingClientRect().top
      if(offset<0)menu.scrollTop+=offset-6
      else if(offset+b.offsetHeight>menu.clientHeight)menu.scrollTop+=offset+b.offsetHeight-menu.clientHeight+6
    }
  }
  function fromHash() {
    const [id,kept='']=location.hash.slice(1).split('+')
    const [code,width]=id.split('/')
    size=Object.hasOwn(viewports,width)?width:'fit'
    selected.clear()
    kept.split(',').filter(c=>all.includes(c)).forEach(c=>selected.add(c))
    show(Math.max(0,all.indexOf(code)))
  }
  function exportList(){
    const items=rows.filter(r=>selected.has(r.code))
    if(!items.length)return
    const lines=['# Taste studies','',items.map(r=>r.code).join(','),'']
    for(const row of items){
      lines.push('## '+row.code+' · '+row.name,'')
      if(row.fit)lines.push(row.fit.role+' · '+row.fit.reason,'')
      lines.push(row.adaptation,'',row.site+' · '+(row.award||row.sourceLabel),row.source)
      if(row.recording)lines.push(row.recording)
      if(row.url&&row.url!==row.source)lines.push(row.url)
      lines.push('','Guide in this board: parts/'+row.code+'/SKILL.md','')
    }
    const a=tag('a')
    a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/markdown;charset=utf-8'}))
    a.download='taste-studies.md'
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  if(rows.length===1)byId('next').parentElement.hidden=true
  choice.onchange=()=>show(Number(choice.value))
  byId('prev').onclick=()=>show(active-1)
  byId('next').onclick=()=>show(active+1)
  byId('refresh').onclick=load
  keep.onclick=()=>{
    const id=all[active]
    const added=!selected.has(id)
    if(added)selected.add(id)
    else selected.delete(id)
    sync()
    tell(id+(added?' added':' removed'))
  }
  for(const b of sizes)b.onclick=()=>{
    size=b.dataset.size
    sync()
    resize()
  }
  save.onclick=exportList
  addEventListener('keydown',e=>{
    if(e.target===choice||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
    const nav=buttons.includes(e.target)
    if(e.key==='ArrowRight'||nav&&e.key==='ArrowDown'){e.preventDefault();show(active+1,nav)}
    else if(e.key==='ArrowLeft'||nav&&e.key==='ArrowUp'){e.preventDefault();show(active-1,nav)}
    else if(nav&&['Home','End'].includes(e.key)){e.preventDefault();show(e.key==='Home'?0:rows.length-1,true)}
  })
  addEventListener('hashchange',fromHash)
  fromHash()
})()
