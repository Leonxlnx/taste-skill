// Drafts belong to an exact thread and recipient, never a row index or a name.
// No network or browser storage. The host controls persistence and retention.
export function createDrafts(initial = []) {
  if (!Array.isArray(initial)) throw new TypeError('Expected a draft array.')
  const drafts = new Map()
  function key(id, to) {
    if (![id,to].every(v => typeof v === 'string' && v.trim().length > 0)) {
      throw new TypeError('Use stable string IDs for both thread and recipient.')
    }
    return JSON.stringify([id, to])
  }
  function set(id, to, body) {
    const pair = key(id,to)
    if (typeof body !== 'string') throw new TypeError('A draft must be text.')
    if (body === '') drafts.delete(pair)
    else drafts.set(pair, {id,to,body})
  }
  const seen = new Set()
  for (const row of initial) {
    const pair = key(row?.id,row?.to)
    if (seen.has(pair)) throw new TypeError('Repeated conversation and recipient.')
    seen.add(pair)
    set(row.id,row.to,row.body)
  }
  return {
    get(id,to) { return drafts.get(key(id,to))?.body ?? '' },
    set,
    clear(id,to) { return drafts.delete(key(id,to)) },
    entries() { return Array.from(drafts.values(), v => ({...v})) }
  }
}

// A local review surface. The product supplies its own labels, messages and
// evidence, and is responsible for access, retention and any external action.
export function mount(root, options) {
  const {
    threads, title, labels:custom, drafts=[], onDraft, onStatus, ready, evidence,
    initialId, copy
  } = options
  const label = {
    back:'All conversations', search:'Search conversations', empty:'No conversations',
    clearSearch:'Clear search', noMatch:'No matching conversations', draft:'Draft',
    recipient:'Reply to', recipientHint:'Only the reply text will be copied.',
    status:'Status', copy:'Copy reply', copied:'Copied', failure:'Select the text and copy it manually.',
    ...custom
  }
  const key = value => typeof value === 'string' && value.trim()
  const checkChoice = row => key(row?.id) && key(row?.label)
  const statuses=options.statuses??[]
  const statusById=new Map(statuses.map(s=>[s.id,s.label]))
  if (!key(title)||!Array.isArray(threads)||!statuses.every(checkChoice)||statuses.length!==statusById.size)
    throw new TypeError('Supply a title, threads and distinct status choices.')
  const all=threads.map(t=>{
    if (![t.id,t.to,t.name,t.subject].every(key)||!Array.isArray(t.messages)||
        t.messages.some(m=>![m.author,m.time,m.body].every(key))||
        (statuses.length&&!statusById.has(t.status))) throw new TypeError('Malformed conversation.')
    return {...t,messages:t.messages.map(m=>({...m}))}
  })
  const byId=new Map(all.map(t=>[t.id,t]))
  if (all.length!==byId.size||(initialId!==undefined&&!byId.has(initialId)))
    throw new TypeError('Supply unique conversation IDs and a valid initial ID.')
  const notes=createDrafts(drafts)
  const doc=root.ownerDocument
  function node(tag, name, text) {
    const n=doc.createElement(tag)
    if (name)n.className='wi-'+name
    if (text!==undefined)n.textContent=text
    return n
  }
  function button(name,text,fn){
    const b=node('button',name,text)
    b.type='button'
    b.addEventListener('click',fn)
    return b
  }
  const ui=node('section','root')
  ui.setAttribute('aria-label',title)
  const list=node('section','list')
  const heading=node('h2','title',title)
  const search=node('input','search')
  search.type='search'
  search.placeholder=label.search
  search.setAttribute('aria-label',label.search)
  const matches=node('div','matches')
  list.append(heading,search,matches)
  const read=node('section','read')
  const live=node('div','live')
  live.setAttribute('role','status')
  const back=button('back',label.back,()=>{
    ui.dataset.pane='list'
    const origin=matches.querySelector('[aria-current=true]')
    ;(origin||search).focus()
  })
  const header=node('header','header')
  const context=node('div','context')
  const subject=node('h3','subject')
  subject.tabIndex=-1
  const caseId=node('div','id')
  context.append(caseId,subject)
  const status=node('select','status')
  status.setAttribute('aria-label',label.status)
  for(const [id,title] of statusById) {
    const n=node('option','',title);n.value=id;status.append(n)
  }
  header.append(context)
  if (statusById.size) header.append(status)
  const history=node('div','history')
  const composer=node('div','composer')
  const field=node('label','field')
  const recipient=node('span','recipient')
  const body=node('textarea','draft')
  body.rows=4
  field.append(recipient,body)
  const line=node('div','end')
  const hint=node('span','hint',label.recipientHint)
  const take=button('copy',label.copy,copyReply)
  line.append(hint,take)
  composer.append(field,line,live)
  read.append(back,header,history,composer)
  ui.append(list,read)
  ui.dataset.pane=initialId===undefined?'list':'thread'
  let active=byId.get(initialId)??all[0],release,epoch=0,dead=false
  const normalize=s=>s.normalize('NFKD').replace(/\p{Mark}+/gu,'').toLowerCase().trim()
  const selectedButtons=new Map()
  function updateBadge(t) {
    const flag=selectedButtons.get(t.id)?.flag
    if(flag)flag.hidden=!notes.get(t.id,t.to)
  }
  function renderList() {
    const query=normalize(search.value)
    const shown=all.filter(t=>!query||[t.name,t.subject,t.id,t.to,statusById.get(t.status)||''].some(s=>normalize(s).includes(query)))
    selectedButtons.clear()
    matches.replaceChildren()
    for (const t of shown) {
      const row=button('row','',()=>open(t,true))
      const top=node('span','top')
      const who=node('strong','name',t.name)
      const flag=node('span','flag',label.draft)
      top.append(who,flag)
      const meta=node('span','meta',[t.id,statusById.get(t.status)].filter(Boolean).join(' · '))
      row.append(top,node('span','summary',t.subject),meta)
      row.dataset.id=t.id
      if (active===t) row.setAttribute('aria-current','true')
      matches.append(row)
      selectedButtons.set(t.id,{row,flag})
      updateBadge(t)
    }
    if (!shown.length) {
      const empty=node('div','empty',all.length?label.noMatch:label.empty)
      empty.setAttribute('role','status')
      if(all.length)empty.append(button('reset',label.clearSearch,()=>{
        search.value='';filter();search.focus()
      }))
      matches.append(empty)
    }
    return shown
  }
  function filter() {
    const shown=renderList()
    if(!shown.includes(active))open(shown[0],false)
  }
  function open(t,focus=false) {
    epoch++
    if (release) { release();release=undefined }
    active=t
    for(const [id,v] of selectedButtons) {
      if(id===active?.id)v.row.setAttribute('aria-current','true')
      else v.row.removeAttribute('aria-current')
    }
    read.hidden=!t
    if(!t)ui.dataset.pane='list'
    if(focus&&t)ui.dataset.pane='thread'
    history.replaceChildren()
    recipient.textContent='';body.value='';live.textContent='';take.disabled=true
    subject.textContent=t?.subject||''
    caseId.textContent=t?.id||''
    if(!t)return
    if(statusById.size)status.value=t.status
    for (const m of t.messages) {
      const item=node('article','message')
      const head=node('div','top')
      head.append(node('strong','name',m.author),node('span','time',m.time))
      item.append(head,node('p','body',m.body))
      history.append(item)
    }
    if(evidence) {
      const container=node('div','evidence')
      history.append(container)
      const dispose=evidence(container,t.id)
      if(typeof dispose==='function')release=dispose
    }
    recipient.textContent=label.recipient+' '+t.name+' · '+t.to
    body.value=notes.get(t.id,t.to)
    take.disabled=!body.value.trim()
    if(focus)subject.focus({preventScroll:true})
    history.scrollTop=0;read.scrollTop=0
  }
  async function copyReply() {
    if(!active||!body.value.trim())return
    const id=++epoch
    const current={id:active.id,to:active.to,body:body.value}
    take.disabled=true
    try {
      if(copy) await copy(current)
      else await doc.defaultView.navigator.clipboard.writeText(current.body)
      if(!dead&&id===epoch)live.textContent=label.copied
    } catch {
      if(!dead&&id===epoch){body.select();live.textContent=label.failure}
    } finally {
      if(!dead&&id===epoch)take.disabled=!body.value.trim()
    }
  }
  body.addEventListener('input',()=>{
    if(!active)return
    epoch++
    live.textContent=''
    notes.set(active.id,active.to,body.value)
    updateBadge(active)
    take.disabled=!body.value.trim()
    onDraft?.({id:active.id,to:active.to,body:body.value})
  })
  status.addEventListener('change',()=>{
    if(!active||!statusById.has(status.value))return
    const id=active.id
    active.status=status.value
    // Keep an open draft and its recipient in place even if the status left a filter.
    renderList()
    onStatus?.(id,status.value)
  })
  search.addEventListener('input',filter)
  root.replaceChildren(ui)
  renderList()
  open(active)
  ready?.({
    selected:()=>active?.id,
    drafts:()=>notes.entries(),
    open(id) {
      if(dead||!byId.has(id))throw new Error('Unknown conversation.')
      search.value=''
      renderList();open(byId.get(id),true)
    }
  })
  return ()=>{
    dead=true;epoch++
    release?.()
    ui.remove()
  }
}
