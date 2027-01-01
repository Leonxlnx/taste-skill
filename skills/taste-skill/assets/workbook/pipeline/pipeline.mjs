// A bounded, local collection. Treat the opportunity, not the account,
// as the unit of a move. Keep all amounts in one currency's minor units.
const active=new WeakMap()
const fold=value=>value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('ß','ss')
const required=s=>typeof s==='string'&&s.trim()!==''
function date(value){
  if(typeof value!=='string'||!/^\d{4}-\d\d-\d\d$/.test(value)||value.startsWith('0000'))return false
  const d=new Date(value+'T00:00:00Z')
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value
}
function unique(map,row){
  if(!required(row.id)||map.has(row.id))throw Error('Use a unique, stable string ID.')
  map.set(row.id,Object.freeze(row))
}
function summary(rows){
  let amount=0,unquoted=0
  for(const row of rows){
    if(row.amount===null)unquoted++
    else amount+=row.amount
  }
  return {count:rows.length,amount,unquoted}
}

export function createPipeline({stages,deals,currency,today}){
  if(!date(today))throw Error('Supply the local business date as YYYY-MM-DD.')
  if(typeof currency!=='string'||!/^[A-Z]{3}$/.test(currency))throw Error('Use a single three-letter currency.')
  if(!Array.isArray(stages)||!stages.length||!Array.isArray(deals))throw Error('Supply an ordered stage list and an array of deals.')
  const steps=new Map(),rows=new Map(),keys=new Map(),history=[]
  for(const source of stages){
    const {id,name,outcome}=source
    if(!required(name)||!(outcome===undefined||outcome==='won'||outcome==='lost'))throw Error('Name each stage and identify any won or lost outcome.')
    unique(steps,{id,name,outcome})
  }
  if(!stages.some(s=>!s.outcome))throw Error('Include an open stage.')
  let sum=0
  for(const source of deals){
    const {id,stage,account,name,owner,amount,next=null,due=null,locked=false}=source
    if(!steps.has(stage))throw Error('Unknown deal stage.')
    if(![account,name,owner].every(required))throw Error('Supply the account, project and owner.')
    if(source.currency!==undefined&&source.currency!==currency)throw Error('Separate currencies before totaling fees.')
    if(amount!==null&&(!Number.isSafeInteger(amount)||amount<0))throw Error('Use nonnegative integer minor units or null for an unquoted fee.')
    sum+=amount??0
    if(!Number.isSafeInteger(sum))throw Error('Total exceeds safe integer precision.')
    if(next!==null&&!required(next))throw Error('Provide a specific next action or null.')
    if(due!==null&&(!date(due)||!next))throw Error('A due date needs an action and a valid YYYY-MM-DD date.')
    if(typeof locked!=='boolean')throw Error('Specify locked as true or false.')
    unique(rows,{id,stage,account,name,owner,amount,next,due,locked})
    keys.set(id,fold([account,name,owner,next,id].join(' ')))
  }
  function inspect(id){
    if(!rows.has(id))throw Error('Unknown deal ID.')
    return rows.get(id)
  }
  function timing(row){
    if(steps.get(row.stage).outcome)return 'closed'
    if(!row.due)return 'unscheduled'
    return row.due<today?'overdue':row.due===today?'today':'later'
  }
  const urgency={overdue:0,today:1,unscheduled:2,later:3,closed:4}
  function snapshot(query='',filter='all'){
    if(typeof query!=='string'||!['all','open','due','unscheduled','unquoted'].includes(filter))throw Error('Choose a supported filter and text query.')
    const parts=fold(query).trim().split(/\s+/)
    const result=[]
    const groups=new Map(Array.from(steps,([key,stage])=>[key,{stage,rows:[]}]))
    for(const row of rows.values()){
      if(!parts.every(part=>keys.get(row.id).includes(part)))continue
      const status=timing(row)
      if(filter==='open'&&status==='closed'||filter==='due'&&status!=='today'&&status!=='overdue'||
         filter==='unscheduled'&&status!=='unscheduled'||filter==='unquoted'&&row.amount!==null)continue
      result.push({...row,status})
    }
    // Same-day ties retain input order. A move changes only the stage.
    result.sort((a,b)=>urgency[a.status]-urgency[b.status]||
      (a.status==='closed'||a.due===b.due?0:a.due<b.due?-1:1))
    for(const row of result)groups.get(row.stage).rows.push(row)
    const columns=Array.from(groups.values(),g=>({...g,...summary(g.rows)}))
    return {columns,open:summary(result.filter(row=>row.status!=='closed')),rows:result,
      total:rows.size,canUndo:!!history.length,currency,today}
  }
  function move(id,to,from=inspect(id).stage){
    const row=inspect(id)
    if(!steps.has(to))throw Error('Unknown destination.')
    if(row.stage!==from)throw Error('The stage has changed. Check the current deal before moving it.')
    if(to===from)return null
    if(row.locked)throw Error('This deal is read-only.')
    const change=Object.freeze({id,from,to})
    rows.set(id,Object.freeze({...row,stage:to}))
    history.push(change)
    return change
  }
  function undo(){
    if(!history.length)return null
    const {id,from,to}=history.pop()
    rows.set(id,Object.freeze({...inspect(id),stage:from}))
    return Object.freeze({id,from:to,to:from})
  }
  return {inspect,snapshot,move,undo}
}

// Format from integer minor units without rounding away a last cent at
// the upper end of the safe integer range. The currency supplies precision.
function money(locale,currency){
  const nf=new Intl.NumberFormat(locale,{style:'currency',currency})
  const digits=nf.resolvedOptions().maximumFractionDigits
  if(!digits)return n=>nf.format(n)
  const radix=10n**BigInt(digits)
  const fraction=new Intl.NumberFormat(locale,{minimumIntegerDigits:digits,useGrouping:false})
  return n=>nf.formatToParts(BigInt(n)/radix)
    .map(p=>p.type==='fraction'?fraction.format(BigInt(n)%radix):p.value).join('')
}
const english={
  search:'Search opportunities',filter:'Show',all:'All opportunities',open:'Open',
  due:'Due or overdue',unscheduled:'Unscheduled',unquoted:'Unquoted',
  board:'Board',list:'List',stage:'Stage',move:'Move',close:'Close',undo:'Undo',reset:'Clear filters',
  overdue:'Overdue',today:'Today',locked:'Read only',empty:'No opportunities',
  shown:(n,total)=>n+' of '+total,
  outstanding:n=>n+' unquoted',
  moved:(name,stage)=>name+' moved to '+stage+'.',
  restored:(name,stage)=>name+' returned to '+stage+'.',
  hidden:'Outside the current filter.'
}

export function mount(root,options){
  if(!required(options.title))throw Error('Label the pipeline for assistive technology.')
  const model=createPipeline(options)
  const {locale='en',currency,today}=options
  const labels={...english,...options.labels}
  const amount=options.formatAmount??money(locale,currency)
  const calendar=year=>new Intl.DateTimeFormat(locale,{month:'short',day:'numeric',year,timeZone:'UTC'})
  const short=calendar(),long=calendar('numeric')
  const dateLabel=due=>(due.slice(0,4)===today.slice(0,4)?short:long).format(new Date(due+'T00:00:00Z'))
  const byId=new Map(model.snapshot().columns.map(({stage})=>[stage.id,stage]))
  const doc=root.ownerDocument
  function el(tag,cls='',text){
    const node=doc.createElement(tag)
    if(cls)node.className=cls
    if(text!==undefined)node.textContent=text
    return node
  }
  function button(cls,text,click){
    const node=el('button',cls,text)
    node.type='button'
    node.addEventListener('click',click)
    return node
  }
  function select(label,entries){
    const field=el('span','wl-select')
    const box=el('select')
    box.setAttribute('aria-label',label)
    for(const [key,text]of entries){
      const o=el('option','',text)
      o.value=key
      box.append(o)
    }
    field.append(box)
    return [field,box]
  }
  let view=options.view??(root.clientWidth>0&&root.clientWidth<720?'list':'board'),expanded=null,drag=null,region
  if(!['board','list'].includes(view))throw Error('Choose board or list.')
  const shell=el('section','wl-root')
  shell.setAttribute('aria-label',options.title)
  const top=el('div','wl-toolbar'),switcher=el('div','wl-switch')
  const board=button('',labels.board,()=>setView('board'))
  const list=button('',labels.list,()=>setView('list'))
  switcher.append(board,list)
  const search=el('input','wl-search')
  search.type='search'
  search.setAttribute('aria-label',labels.search)
  search.placeholder=labels.search
  const [field,filter]=select(labels.filter,['all','open','due','unscheduled','unquoted'].map(key=>[key,labels[key]]))
  const undo=button('wl-undo',labels.undo,()=>commit(model.undo(),true))
  top.append(switcher,search,field,undo)
  const summary=el('div','wl-summary'),status=el('span','wl-status')
  status.setAttribute('role','status')
  const tally=el('span','wl-tally')
  summary.append(tally,status)
  const surface=el('div','wl-surface')
  shell.append(top,summary,surface)
  function values(group){
    const figures=[String(group.count)]
    if(group.count>group.unquoted)figures.push(amount(group.amount))
    if(group.unquoted)figures.push(labels.outstanding(group.unquoted))
    return figures.join(' · ')
  }
  function read(){return model.snapshot(search.value,filter.value)}
  function setView(value){
    if(view===value)return
    view=value
    paint()
    if(expanded)region.get(expanded)?.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  function commit(change,reverse=false){
    if(!change)return
    const id=change.id,row=model.inspect(id),stage=byId.get(change.to)
    const message=(reverse?labels.restored:labels.moved)(row.account+' · '+row.name,stage.name)
    expanded=null
    paint(message,id)
    options.onChange?.(change,reverse?'undo':'move')
  }
  function stop(){
    drag=null
    for(const slot of shell.querySelectorAll('[data-drop]'))slot.removeAttribute('data-drop')
  }
  function timing(row){
    const note=el('span','wl-when')
    if(row.status==='closed')return note
    if(row.due){
      const label=row.status==='today'?labels.today:
        (row.status==='overdue'?labels.overdue+' · ':'')+dateLabel(row.due)
      const t=el('time','wl-'+row.status,label)
      t.dateTime=row.due
      note.append(t)
    }else note.textContent=labels.unscheduled
    if(row.next)note.append(el('span','wl-next',row.next))
    return note
  }
  function card(row){
    const {id,stage,locked}=row
    const group=el('article','wl-card')
    const interactive=!locked||!!options.detail
    const main=!interactive?el('div','wl-deal'):button('wl-deal',undefined,()=>{
      expanded=expanded===id?null:id
      paint('',id)
    })
    if(interactive)main.setAttribute('aria-expanded',String(expanded===id))
    const who=el('span','wl-who')
    who.append(el('strong','wl-account',row.account),el('span','wl-name',row.name))
    if(options.mark){
      const mark=options.mark(row,doc)
      if(mark){
        const art=el('span','wl-art')
        art.setAttribute('aria-hidden','true')
        art.append(mark)
        who.prepend(art)
      }
    }
    const label=byId.get(stage).name
    const badge=el('span',view==='list'?'wl-stage':'wl-sr',label)
    const price=el('span','wl-amount',row.amount===null?labels.unquoted:amount(row.amount))
    const owner=el('span','wl-owner',row.owner)
    main.append(who,badge,price,owner,timing(row))
    if(locked)main.append(el('span','wl-locked',labels.locked))
    if(interactive)main.append(el('span','wl-chevron'))
    region.set(id,main)
    group.append(main)
    if(view==='board'&&!locked&&options.drag!==false){
      main.draggable=true
      main.addEventListener('dragstart',e=>{
        if(!e.dataTransfer)return
        drag={id,stage}
        e.dataTransfer.effectAllowed='move'
        e.dataTransfer.setData('text/plain','')
      })
      main.addEventListener('dragend',stop)
    }
    if(expanded===id){
      const panel=el('div','wl-detail')
      const detail=options.detail?.(row,doc)
      if(detail)panel.append(detail)
      if(!locked){
        const controls=el('div','wl-actions')
        const [wrap,destination]=select(labels.stage,Array.from(byId,([key,s])=>[key,s.name]))
        destination.value=stage
        const send=button('wl-move',labels.move,()=>commit(model.move(id,destination.value,stage)))
        send.disabled=true
        destination.addEventListener('change',()=>{send.disabled=stage===destination.value})
        controls.append(wrap,send)
        panel.append(controls)
      }else if(!detail)panel.append(el('span','wl-current',label+' · '+labels.locked))
      panel.append(button('wl-close',labels.close,()=>{expanded=null;paint('',id)}))
      group.append(panel)
    }
    return group
  }
  function column({stage,rows,...totals}){
    const box=el('section','wl-column')
    box.setAttribute('aria-label',stage.name)
    const head=el('header','wl-head')
    head.append(el('strong','',stage.name),el('span','wl-sub',values(totals)))
    box.append(head,...rows.map(card))
    if(options.drag!==false){
      box.addEventListener('dragover',e=>{
        if(!drag||drag.stage===stage.id)return
        e.preventDefault()
        if(e.dataTransfer)e.dataTransfer.dropEffect='move'
        box.dataset.drop=''
      })
      box.addEventListener('dragleave',e=>{
        if(!box.contains(e.relatedTarget))box.removeAttribute('data-drop')
      })
      box.addEventListener('drop',e=>{
        if(!drag)return
        e.preventDefault()
        const previous=drag
        stop()
        commit(model.move(previous.id,stage.id,previous.stage))
      })
    }
    return box
  }
  function paint(message='',focusId=null){
    if(active.get(root)!==dispose)return
    const state=read()
    const before=surface.scrollLeft
    stop()
    region=new Map()
    board.setAttribute('aria-pressed',String(view==='board'))
    list.setAttribute('aria-pressed',String(view==='list'))
    undo.disabled=!state.canUndo
    tally.textContent=[labels.shown(state.rows.length,state.total),labels.open+' '+values(state.open)].join('   /   ')
    surface.dataset.view=view
    if(!state.rows.length){
      const empty=el('div','wl-empty',labels.empty)
      if(state.total)empty.append(button('wl-clear',labels.reset,()=>{
        search.value=''
        filter.value='all'
        paint()
        search.focus()
      }))
      surface.replaceChildren(empty)
    }else{
      const items=view==='board'?state.columns.map(column):state.rows.map(card)
      surface.replaceChildren(...items)
    }
    if(!region.has(expanded))expanded=null
    if(view==='board')surface.scrollLeft=before
    const missing=focusId&&!region.has(focusId)
    status.textContent=message+(missing?' '+labels.hidden:'')
    if(focusId){
      const target=region.get(focusId)??(undo.disabled?filter:undo)
      target.focus({preventScroll:true})
      target.scrollIntoView({block:'nearest',inline:'nearest'})
    }
  }
  function dispose(){
    if(active.get(root)!==dispose)return
    active.delete(root)
    shell.remove()
    region?.clear()
    drag=null
  }
  search.addEventListener('input',()=>{paint();surface.scrollLeft=0})
  filter.addEventListener('change',()=>{paint();surface.scrollLeft=0})
  surface.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.key!=='Escape'||!expanded)return
    const old=expanded
    expanded=null
    e.preventDefault()
    paint('',old)
  })
  active.get(root)?.()
  active.set(root,dispose)
  root.append(shell)
  try{
    paint()
    options.ready?.({snapshot:read})
  }catch(error){dispose();throw error}
  return dispose
}
