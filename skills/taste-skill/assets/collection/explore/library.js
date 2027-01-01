import { catalogue,words } from '../search.mjs'
import { readIndex,packageReader,frameFor,download,saveFile } from './preview.js'
import { translate,t } from './copy.js'

const $=id=>document.getElementById(id)
const selectAll=q=>[...document.querySelectorAll(q)]
const tag=(name,value,className)=>{
  const el=document.createElement(name)
  if(value!==undefined)el.textContent=value
  if(className)el.className=className
  return el
}
const pressed=(button,on)=>button.setAttribute('aria-pressed',String(on))
const plural=(n,one,many)=>n+' '+t(n===1?one:many)
const types=['component','text','layout']
const categories=['gallery','identity','field','figures','product','photo','flow','screen','objects','pointer','words','sound','map','reveal','social']
const triggers=['Entry','Scroll','Loop','Pointer','Change','Sequence']
const labels={'Official site':'official'}
const kind=row=>row.type==='text'?row.trigger:row.group
const root=$('results'),detail=$('item'),sources=$('source-table')
const narrow=matchMedia('(max-width:720px)'),mid=matchMedia('(max-width:1140px)')
const store='taste.collection.v3.saved'
const count=36
const isPointer=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
let timeout
function tell(text){
  clearTimeout(timeout)
  const toast=$('toast')
  ;(document.querySelector('dialog[open]')||document.body).append(toast)
  toast.textContent=text
  toast.classList.add('on')
  timeout=setTimeout(()=>toast.classList.remove('on'),2000)
}
async function copy(text) {
  try{await navigator.clipboard.writeText(text);tell(t('copied'))}
  catch{tell(t('failed'))}
}
function link(text,href){
  const a=tag('a',text)
  const url=new URL(href)
  if(!['https:','http:'].includes(url.protocol))throw Error('Invalid source')
  a.href=url.href
  a.target='_blank'
  a.rel='noopener noreferrer'
  a.append($('out').content.cloneNode(true))
  return a
}
function links(row,node,includeSite=true){
  node.replaceChildren()
  const shown=new Set()
  const add=(name,url)=>{
    if(!url||shown.has(url))return
    shown.add(url)
    node.append(link(name,url))
  }
  if(includeSite)add(row.site,row.url)
  else shown.add(row.url)
  add(row.sourceLabel==='Awwwards'?row.award||'Awwwards':t(labels[row.sourceLabel]||row.sourceLabel),row.source)
  add(t('record'),row.recording)
  for(const url of row.links||[])add(url.includes('/inspiration/')?t('record'):t('official'),url)
}
function exportRows(rows,title,filename){
  const lines=['# Taste Skill · '+title,'']
  if(rows.length&&rows.length<=12)lines.push('    node scripts/parts.mjs --board '+rows.map(row=>row.code).join(',')+' --out ./taste-board','')
  for(const row of rows){
    lines.push('## '+row.code+' · '+row.name,'',row.site+' · '+(row.award||row.sourceLabel),'')
    for(const url of new Set([row.url,row.source,row.recording]))if(url)lines.push('- <'+url+'>')
    lines.push('',row.observation,'',row.adaptation,'','    node scripts/parts.mjs --take '+row.code+' --out ./'+row.code,'')
  }
  saveFile(new Blob([lines.join('\n')],{type:'text/markdown;charset=utf-8'}),filename+'.md')
}
translate()
async function start(){
  const [rows,shared]=await Promise.all([readIndex('parts'),readIndex('shared')])
  const index=catalogue(rows),allSources=index.sources()
  const scope=new URL(location.href).searchParams.get('set')
  const shortlist=[...new Set((scope||'').split(',').map(index.entry).filter(Boolean))]
  let limited=shortlist.length>0&&shortlist.length<=64
  function full(){
    if(!limited)return
    limited=false
    const here=new URL(location.href)
    here.searchParams.delete('set')
    history.replaceState(history.state,'',here.href)
  }
  const pack=packageReader(new Set(shared))
  let tab='component',group='',partner='',picks=false,saved=false,visible=[],shown=0,mode='fit'
  let active,files,frame,req,origin,nav=[],lastLink,dirty=false
  let hover,timer,hoverRequest
  let kept=new Set()
  try{
    const initial=JSON.parse(localStorage.getItem(store)||'[]')
    if(Array.isArray(initial))kept=new Set(initial.filter(x=>index.entry(x)?.code===x))
  }catch{}
  const keptRows=()=>[...kept].map(id=>index.entry(id)).filter(Boolean)
  const study=id=>'#'+id
  function saveState(){
    let ok=true
    try{localStorage.setItem(store,JSON.stringify([...kept]))}
    catch{ok=false}
    return ok
  }
  function mark(btn,row){
    const selected=kept.has(row.code)
    pressed(btn,selected)
    const verb=t(selected?'remove':'save')
    btn.title=verb
    btn.setAttribute('aria-label',verb+' · '+row.name)
    if(btn.id==='star')btn.querySelector('span').textContent=selected?t('saved'):verb
  }
  function update(){
    $('total').textContent=kept.size
    pressed($('kept'),saved)
    $('save-list').hidden=saved?!kept.size:!limited
    $('selection').hidden=!saved&&!limited
    if(active)mark($('star'),active)
    for(const el of root.querySelectorAll('.bookmark'))mark(el,index.entry(el.dataset.code))
  }
  function bookmark(row){
    if(kept.has(row.code))kept.delete(row.code)
    else kept.add(row.code)
    const ok=saveState()
    tell(row.code+' · '+t(kept.has(row.code)?'added':'removed')+(ok?'':' · '+t('temporary')))
    if(saved&&detail.open)dirty=true
    if(saved&&!detail.open)draw()
    else update()
  }
  // At most one hover preview. The static image remains in place until the
  // selected template has loaded. No hover or preloading on reduced motion.
  function stopHover(){
    clearTimeout(timer)
    hoverRequest?.abort()
    hoverRequest=null
    hover?.querySelector('iframe')?.remove()
    hover=null
  }
  function animate(photo,row){
    stopHover()
    if(!isPointer.matches||detail.open||sources.open)return
    hover=photo
    timer=setTimeout(async()=>{
      const controller=hoverRequest=new AbortController()
      try{
        const pkg=await pack(row,controller.signal)
        if(hover!==photo||controller.signal.aborted)return
        const thumb=frameFor(pkg,row.name)
        thumb.tabIndex=-1
        thumb.setAttribute('aria-hidden','true')
        thumb.inert=true
        Object.assign(thumb.style,{width:'1152px',height:'702px',transform:'scale('+photo.clientWidth/1152+')'})
        thumb.onload=()=>thumb.classList.add('ready')
        photo.append(thumb)
      }catch{ /* Always leave the original plate as the static fallback. */ }
    },360)
  }
  function append(){
    const frag=document.createDocumentFragment()
    for(const row of visible.slice(shown,shown+count)){
      const tile=$('tile').content.firstElementChild.cloneNode(true)
      const open=tile.querySelector('.open'),b=tile.querySelector('.bookmark')
      const pic=tile.querySelector('.photo')
      const img=pic.querySelector('img')
      img.src='plates/'+row.code+'.webp'
      if(shown<5)img.loading='eager'
      open.href=study(row.code)
      open.dataset.code=b.dataset.code=row.code
      open.querySelector('h2').textContent=row.name
      open.querySelector('.code').textContent=row.code
      open.querySelector('.company').textContent=row.site
      mark(b,row)
      b.onclick=()=>bookmark(row)
      open.onpointerenter=()=>animate(pic,row)
      open.onpointerleave=()=>{if(pic===hover)stopHover()}
      frag.append(tile)
      shown++
    }
    root.append(frag)
    $('more').hidden=shown>=visible.length
    $('status').textContent=shown+' '+t('count')+' '+visible.length
  }
  function options(id,values,value,label){
    const select=$(id),parent=select.parentNode
    select.replaceChildren(new Option(t(label),''))
    for(const key of values)select.add(new Option(t(labels[key]||key),key))
    select.value=value
    parent.querySelector('span').textContent=select.selectedOptions[0].text
    parent.classList.toggle('active',!!value)
    parent.title=select.selectedOptions[0].text
  }
  function filters(){
    const items=tab==='component'?categories:tab==='text'?triggers:[]
    const chips=narrow.matches?[]:items.slice(0,mid.matches?2:4)
    $('families').replaceChildren()
    const keys=['',...(tab==='component'?['picks']:[]),...chips]
    for(const key of keys){
      const b=tag('button',t(key||'all'))
      b.dataset.family=key
      pressed(b,key===(picks?'picks':group))
      b.onclick=()=>{group=key==='picks'?'':key;picks=key==='picks';draw(true)}
      $('families').append(b)
    }
    options('group',items,group,'allgroups')
    $('category').hidden=!items.length
    $('families').hidden=keys.length===1
    options('filter',['Awwwards','Mobbin','Official site'],partner,'providers')
  }
  function choose(key){
    tab=key
    group=''
    picks=false
  }
  function reset(){
    choose(tab)
    partner=''
    $('query').value=''
  }
  function draw(fromStart=false,searching=false){
    stopHover()
    const previous=document.activeElement?.dataset
    const focus=previous?.kind!==undefined?'[data-kind="'+previous.kind+'"]':previous?.family!==undefined?'[data-family="'+previous.family+'"]':''
    const query=$('query').value.trim()
    const all=saved?keptRows():limited?shortlist:rows
    const hits=query?index.find(query,{type:'all',limit:rows.length}).filter(r=>all===rows||all.includes(r)):all
    const filtered=hits.filter(r=>!partner||r.sourceLabel===partner)
    const tabs=types.map(key=>[key,filtered.filter(r=>r.type===key)])
    if(searching&&filtered.length&&!tabs.find(([key])=>key===tab)[1].length)choose(filtered[0].type)
    $('kinds').replaceChildren()
    const simple=saved||limited
    document.querySelector('.filters').hidden=simple
    if(simple){
      const title=tag('h2',t(saved?'saved':'selection'))
      title.append(tag('b',all.length))
      $('kinds').append(title)
      $('scope').textContent=tabs.filter(([,a])=>a.length).map(([k,a])=>
        a.length+' '+t(a.length===1?k+'One':k)).join(' · ')
    }else for(const [key,items] of tabs){
      const el=tag('button',t(key))
      el.dataset.kind=key
      pressed(el,key===tab)
      el.append(tag('b',items.length))
      el.onclick=()=>{choose(key);draw(true)}
      $('kinds').append(el)
    }
    filters()
    visible=simple?filtered:filtered.filter(r=>r.type===tab&&(!picks||r.preferred)&&(!group||kind(r)===group||r.also?.includes(group)))
    root.replaceChildren()
    shown=0
    append()
    update()
    $('activity').hidden=!(query||partner||picks||group)
    $('matches').textContent=plural(visible.length,'one','matches')
    $('none').hidden=!!visible.length
    const empty=saved&&!kept.size
    $('none').querySelector('h2').textContent=t(empty?'nosaved':'empty')
    $('none').querySelector('p').textContent=t(empty?'bookmark':'tip')
    if(fromStart)window.scrollTo(0,0)
    if(focus)document.querySelector(focus)?.focus({preventScroll:true})
    dirty=false
  }
  $('kept').onclick=()=>{saved=!saved;reset();draw(true,true)}
  $('save-list').onclick=()=>exportRows(saved?keptRows():shortlist,t(saved?'saved':'selection'),saved?'taste-saved':'taste-selection')
  $('whole').onclick=()=>{saved=false;full();reset();choose('component');draw(true)}
  $('query').oninput=()=>{draw(true,true)}
  $('more').onclick=append
  $('group').onchange=e=>{group=e.target.value;picks=false;draw(true)}
  $('filter').onchange=e=>{partner=e.target.value;draw(true)}
  $('reset').onclick=()=>{reset();draw(true,true)}
  $('restore').onclick=()=>{reset();saved=false;full();draw(true,true)}
  $('up').onclick=()=>{window.scrollTo(0,0);$('home').focus()}
  $('home').onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return
    e.preventDefault()
    saved=false;full();tab='component';reset();draw(true)
  }
  ;[narrow,mid].forEach(m=>m.addEventListener('change',filters))
  // A single, isolated live preview. The full code and the preview use the
  // same bytes, down to the embedded media and the font notices.
  function resize(){
    if(!frame)return
    const box=$('screen'),width=box.clientWidth,height=box.clientHeight
    const [w,h]=mode==='wide'?[1280,800]:mode==='phone'?[390,844]:[width,height]
    if(!w||!h)return
    const ratio=mode==='fit'?1:Math.min(width/w,height/h)
    Object.assign(frame.style,{width:w+'px',height:h+'px',transform:'scale('+ratio+') translate(-50%,-50%)'})
  }
  const watch=new ResizeObserver(resize)
  watch.observe($('view'))
  function clear(){
    req?.abort()
    req=null
    frame=null
    files=null
    $('screen').replaceChildren()
    $('download').disabled=true
    $('loading').textContent=t('loading')
  }
  function play(){
    if(!files)return
    frame=frameFor(files,active.name+' · '+t('preview'))
    frame.onload=()=>{$('loading').textContent=''}
    $('screen').replaceChildren(frame)
    resize()
  }
  async function load(row){
    clear()
    const own=req=new AbortController()
    try{
      const data=await pack(row,own.signal)
      if(own.signal.aborted)return
      files=data
      play()
      $('download').disabled=false
    }catch(error){
      if(own.signal.aborted)return
      $('loading').textContent=t('error')
      console.error(error)
    }
  }
  function display(row){
    const first=!detail.open
    if(first||!nav.some(r=>r.code===row.code)){
      if(!visible.some(r=>r.code===row.code)){
        if(!shortlist.includes(row))full()
        saved=false
        choose(row.type)
        reset()
        draw(true)
      }
      nav=visible.slice()
    }
    if(first){
      origin=document.activeElement
      detail.showModal()
      $('exit').focus({preventScroll:true})
    }
    active=row
    lastLink=location.href
    document.title=row.code+' · '+row.name+' · Taste Skill'
    const position=nav.findIndex(r=>r.code===row.code)
    $('position').textContent=(position+1)+' / '+nav.length
    $('prev').disabled=$('next').disabled=nav.length===1
    $('code').textContent=row.code
    $('type').textContent=t(kind(row))
    $('name').textContent=row.name
    $('description').textContent=row.adaptation
    $('observation').textContent=row.observation
    $('format').textContent=t('format')
    $('cli').title=t('scripts')+' · '+command()
    links(row,$('links'))
    mark($('star'),row)
    detail.scrollTop=0
    detail.querySelector('aside').scrollTop=0
    load(row)
  }
  function command(){return 'node scripts/parts.mjs --take '+active.code+' --out ./'+active.code}
  function go(delta){
    const i=nav.findIndex(item=>item.code===active.code)
    const row=nav[(i+nav.length+delta)%nav.length]
    if(row===active)return
    history.replaceState(history.state,'',study(row.code))
    display(row)
  }
  function dismiss(){
    if(!detail.open)return
    clear()
    const code=active.code
    active=null
    detail.close()
    document.title=t('collection')+' · Taste Skill'
    if(dirty)draw()
    if(!origin?.isConnected||origin===document.body){
      const i=visible.findIndex(r=>r.code===code)
      while(i>=shown&&shown<visible.length)append()
      const a=root.querySelector('a[data-code="'+code+'"]')
      if(a){a.focus({preventScroll:true});a.scrollIntoView({block:'center'})}
      else $('kept').focus({preventScroll:true})
    }else origin.focus({preventScroll:true})
    origin=null
  }
  function back(){
    if(history.state?.study)history.back()
    else{history.replaceState(null,'',location.pathname+location.search);dismiss()}
  }
  function follow(){
    stopHover()
    const row=index.entry(location.hash.slice(1))
    if(row){
      if(sources.open)sources.close()
      if(row!==active)display(row)
    }else dismiss()
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]')
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return
    e.preventDefault()
    history.pushState({study:true},'',a.getAttribute('href'))
    follow()
  })
  $('prev').onclick=()=>go(-1)
  $('next').onclick=()=>go(1)
  $('copy').onclick=()=>copy(lastLink)
  $('star').onclick=()=>bookmark(active)
  $('cli').onclick=()=>copy(command())
  $('download').onclick=()=>download(active,files)
  $('replay').onclick=()=>files?play():load(active)
  $('exit').onclick=back
  detail.oncancel=e=>{e.preventDefault();back()}
  addEventListener('message',e=>{
    if(frame&&e.source===frame.contentWindow&&e.origin==='null'&&e.data==='dismiss-study')back()
  })
  const modes=selectAll('[data-view]')
  for(const button of modes)button.onclick=()=>{
    mode=button.dataset.view
    modes.forEach(b=>pressed(b,b===button))
    document.querySelector('.studio').classList.toggle('phone',mode==='phone')
    resize()
  }
  // Retain every reference under the corresponding website, including
  // separate Mobbin sections and award recordings for the same project.
  let activeCodes=[]
  const prepared=allSources.map(item=>[item,words([item.site,item.award,item.sourceLabel,...item.codes,item.url].join(' '))])
  function renderSources(){
    const kw=words($('ref-query').value)
    const found=new Set()
    const sourceHits=prepared.filter(([,s])=>kw.split(' ').every(k=>s.includes(k))).map(([x])=>x)
    const groups=new Map()
    for(const item of sourceHits){
      if(!groups.has(item.site))groups.set(item.site,[])
      groups.get(item.site).push(item)
    }
    const frag=document.createDocumentFragment()
    for(const [name,items] of groups){
      const section=tag('div',undefined,'source')
      const title=tag('strong')
      title.append(link(name,items[0].url))
      section.append(title)
      for(const item of items){
        const refs=tag('div',undefined,'links')
        if(item.url!==items[0].url)links({...item,site:new URL(item.url).pathname},refs)
        else links(item,refs,false)
        if(!refs.childElementCount)refs.append(tag('span',t('official')))
        const codes=tag('div',undefined,'studies')
        for(const id of item.codes){
          found.add(id)
          const a=tag('a',id)
          a.href=study(id)
          a.title=index.entry(id).name
          codes.append(a)
        }
        section.append(refs,codes)
      }
      frag.append(section)
    }
    activeCodes=[...found].map(id=>index.entry(id))
    $('ref-rows').replaceChildren(frag)
    $('ref-rows').scrollTop=0
    $('ref-count').textContent=groups.size+' '+t('websites')+' · '+found.size+' '+t('studies')
    $('ref-download').disabled=!found.size
  }
  $('references').onclick=()=>{
    stopHover()
    $('ref-query').value=''
    renderSources()
    sources.showModal()
    $('ref-query').focus()
  }
  $('ref-download').onclick=()=>exportRows(activeCodes,t('sources'),'taste-sources')
  $('close-ref').onclick=()=>sources.close()
  $('ref-query').oninput=renderSources
  sources.onclick=e=>{if(e.target===sources)sources.close()}
  addEventListener('hashchange',follow)
  addEventListener('popstate',follow)
  addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.target.matches('input,select,textarea'))return
    if(detail.open){
      if(e.key==='ArrowRight')go(1)
      if(e.key==='ArrowLeft')go(-1)
    }else if(e.key==='/'){
      e.preventDefault()
      $(sources.open?'ref-query':'query').focus()
    }
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHover()})
  addEventListener('scroll',stopHover,{passive:true})
  addEventListener('resize',stopHover)
  if(limited)choose(shortlist[0].type)
  draw()
  follow()
}
start().catch(error=>{$('status').textContent=t('failure');console.error(error)})
