// A bounded, client-side work list. Use the model alone for React or attach
// the optional native table. Callers own labels, permissions, I/O and records.
const active=new WeakMap()
const fold=value=>String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('ß','ss')
const missing=value=>value==null||value===''||typeof value==='number'&&!Number.isFinite(value)
const copy=row=>Object.freeze({...row})
function checkId(row){
  if(typeof row.id!=='string'||!row.id.trim())throw Error('Use a stable nonempty string ID for each row.')
  return row.id
}

export function createQueue({rows,columns,locale='en',pageSize=20,eligible=()=>true}){
  if(!Number.isSafeInteger(pageSize)||pageSize<1)throw Error('Use a positive integer page size.')
  const store=new Map(rows.map(row=>[checkId(row),copy(row)]))
  const fields=new Map(columns.map(c=>[c.key,c]))
  if(store.size!==rows.length||fields.size!==columns.length||!fields.size)throw Error('Use unique row IDs and distinct column keys.')
  for(const column of columns)if(!column.key||!column.label||typeof column.value!=='function')throw Error('Each column needs a key, label and value reader.')
  const compare=new Intl.Collator(locale,{numeric:true,sensitivity:'base'})
  let terms=[],query='',scope=()=>true,sort=null,page=1,selected=new Set(),last=null
  // Materialize the filtered order once. Toggling a checkbox only slices a page.
  const text=new WeakMap()
  function matches(row){
    if(!scope(row))return false
    if(!terms.length)return true
    if(!text.has(row))text.set(row,fold([row.id,...columns.filter(c=>c.searchable!==false)
      .map(c=>c.search?c.search(row):c.value(row))].join(' ')))
    return terms.every(t=>text.get(row).includes(t))
  }
  let order=[...store.values()]
  const pages=()=>Math.max(1,Math.ceil(order.length/pageSize))
  const current=()=>order.slice((page-1)*pageSize,page*pageSize)
  const ids=()=>order.filter(r=>selected.has(r.id)).map(r=>r.id)
  function refresh(){
    order=[...store.values()].filter(matches)
    if(sort){
      const {value}=fields.get(sort.key)
      const dir=sort.direction==='ascending'?1:-1
      order.sort((a,b)=>{
        const x=value(a),y=value(b)
        if(missing(x)||missing(y))return Number(missing(x))-Number(missing(y))
        return dir*(typeof x==='number'&&typeof y==='number'?x-y:compare.compare(String(x),String(y)))
      })
    }
    page=Math.min(page,pages())
    // Never let an invisible match from a different filter receive an edit.
    selected=new Set(order.filter(r=>selected.has(r.id)&&eligible(r)).map(r=>r.id))
    return snapshot()
  }
  function snapshot(){
    const visible=current()
    const targets=visible.filter(eligible)
    const n=targets.filter(r=>selected.has(r.id)).length
    return {visible,selected:new Set(selected),matches:order.length,total:store.size,page,pages:pages(),query,
      sort:sort&&{...sort},checked:n>0&&n===targets.length,mixed:n>0&&n<targets.length,
      selectable:targets.length,canUndo:!!last}
  }
  function change(update){
    const from=ids().map(id=>store.get(id))
    if(!from.length)return snapshot()
    // Validate the entire change before committing any of it.
    const to=from.map(row=>{
      if(!eligible(row))throw Error('The selection is no longer editable.')
      const next=copy(update(row))
      if(checkId(next)!==row.id)throw Error('A change must preserve the record ID.')
      return next
    })
    last=from
    for(const row of to)store.set(row.id,row)
    selected.clear()
    return refresh()
  }
  return {
    snapshot,
    search(value){query=value.trim();terms=fold(query).split(/\s+/).filter(Boolean);page=1;return refresh()},
    filter(predicate=()=>true){scope=predicate;page=1;return refresh()},
    sort(key,direction=sort?.key===key&&sort.direction==='ascending'?'descending':'ascending'){
      if(!fields.has(key)||fields.get(key).sortable===false||!['ascending','descending'].includes(direction))throw Error('Invalid sort.')
      sort={key,direction};page=1;return refresh()
    },
    go(n){
      if(!Number.isSafeInteger(n))throw Error('Invalid page.')
      page=Math.max(1,Math.min(pages(),n));return snapshot()
    },
    toggle(id,select=!selected.has(id)){
      if(select&&!current().some(row=>row.id===id&&eligible(row)))throw Error('Choose an editable record on the current page.')
      if(select)selected.add(id)
      else selected.delete(id)
      return snapshot()
    },
    selectPage(select=true){
      for(const row of current())if(eligible(row)){
        if(select)selected.add(row.id)
        else selected.delete(row.id)
      }
      return snapshot()
    },
    clear(){selected.clear();return snapshot()},
    result(which='matches'){
      if(which==='page')return current()
      if(which==='matches')return order.slice()
      if(which==='selection')return ids().map(id=>store.get(id))
      if(which==='all')return [...store.values()]
      throw Error('Name the record scope.')
    },
    change,
    undo(){
      if(last){
        for(const row of last)store.set(row.id,row)
        last=null
        selected.clear()
        return refresh()
      }
      return snapshot()
    }
  }
}

const english={
  search:'Search',all:'Select eligible records on this page',clear:'Clear selection',
  select:id=>'Select '+id, empty:'No matching records',emptyList:'No records',
  rows:(n,total)=>n===total?n+' records':n+' of '+total+' records',selected:n=>n+' selected',
  prev:'Previous page',next:'Next page',page:(n,p)=>n+' / '+p,undo:'Undo',done:n=>n+' updated',
  undone:'Last change undone',resetFilter:'Clear filters'
}

export function mount(root,options){
  const model=createQueue(options)
  const {columns,action,open,eligible=()=>true,identify=row=>row.id,caption}=options
  if(!caption?.trim())throw Error('Label the table.')
  const labels={...english,...options.labels}
  const doc=root.ownerDocument
  active.get(root)?.()
  function el(parent,tag,cls,label){
    const node=doc.createElement(tag)
    if(cls)node.className='wq-'+cls
    if(label!=null)node.textContent=label
    parent.append(node)
    return node
  }
  function button(parent,title,run,cls='button'){
    const b=el(parent,'button',cls,title)
    b.type='button'
    b.addEventListener('click',run)
    return b
  }
  function check(parent,title,run){
    const box=el(parent,'input')
    box.type='checkbox'
    box.setAttribute('aria-label',title)
    box.addEventListener('change',()=>run(box.checked))
    return box
  }
  const shell=el(root,'div','root')
  const controls=el(shell,'div','tools')
  const find=el(controls,'div','search')
  const search=el(find,'input')
  search.type='search'
  search.setAttribute('aria-label',labels.search)
  search.placeholder=labels.search
  const clearFilter=button(controls,labels.resetFilter,reset)
  const summary=el(controls,'span','summary')
  summary.setAttribute('role','status')
  const actions=el(controls,'div','group')
  actions.hidden=!action
  const clear=button(actions,labels.clear,()=>{model.clear();paint("",true);search.focus()})
  const apply=action&&button(actions,action.label,()=>{
    const n=model.snapshot().selected.size
    model.change(action.update)
    paint(labels.done(n));undo.focus()
  },'primary')
  const undo=button(actions,labels.undo,()=>{model.undo();paint(labels.undone);search.focus()})
  const wrap=el(shell,'div','region')
  wrap.setAttribute('role','region')
  wrap.setAttribute('aria-label',caption)
  wrap.tabIndex=0
  const table=el(wrap,'table')
  el(table,'caption','sr',caption)
  const header=el(el(table,'thead'),'tr')
  const batch=action?check(el(header,'th','check'),labels.all,yes=>{model.selectPage(yes);paint("",true)}):null
  if(batch){batch.parentElement.scope='col';table.dataset.batch='true'}
  const headings=columns.map(({key,label,align,sortable})=>{
    const th=el(header,'th',align==='end'?'end':'')
    th.scope='col'
    if(sortable===false)th.textContent=label
    else button(th,label,()=>{model.sort(key);table.parentElement.scrollTop=0;paint()},'sort')
    return th
  })
  const body=el(table,'tbody')
  const foot=el(shell,'div','foot')
  const back=button(foot,labels.prev,()=>turn(-1))
  const location=el(foot,'span')
  const next=button(foot,labels.next,()=>turn(1))
  let external=false
  function turn(delta){
    model.go(model.snapshot().page+delta)
    paint()
    wrap.scrollTop=0
    if((delta>0?next:back).disabled)(delta>0?back:next).focus()
  }
  function reset(){
    if(external)options.resetFilter?.()
    external=false
    search.value=''
    model.filter()
    model.search('')
    paint()
    search.focus()
  }
  function paint(message='',toggleOnly=false){
    const {visible,selected,total,matches,page,pages,sort,selectable,checked,mixed,canUndo}=model.snapshot()
    const focused=doc.activeElement
    let restore
    const focusRows=body.contains(focused)
    if(toggleOnly) {
      // Preserve the actual focussed controls so keys and native change
      // events finish on the same row, even during rapid selection.
      for(const input of body.querySelectorAll('input[data-id]')){
        input.checked=selected.has(input.dataset.id)
        const tr=input.closest('tr')
        if(input.checked)tr.dataset.selected='true'
        else delete tr.dataset.selected
      }
    }else{
      const items=doc.createDocumentFragment()
      for(const row of visible){
        const tr=el(items,'tr')
        if(selected.has(row.id))tr.dataset.selected='true'
        if(batch){
          const id=row.id
          const box=check(el(tr,'td','check'),labels.select(identify(row)),yes=>{model.toggle(id,yes);paint("",true)})
          box.disabled=!eligible(row)
          box.dataset.id=id
          if(focusRows&&focused.dataset.id===id)restore=box
        }
        for(const [i,column] of columns.entries()){
          const cell=el(tr,i?'td':'th',column.align==='end'?'end':'')
          if(!i)cell.scope='row'
          const raw=column.value(row)
          const value=missing(raw)?'—':column.format?column.format(row):String(raw)
          if(i===0&&open){
            const link=button(cell,value,()=>open(row,link),'open')
            link.dataset.open=row.id
            if(focusRows&&focused.dataset.open===row.id)restore=link
          }else cell.textContent=value
        }
      }
      if(!visible.length)el(el(items,'tr'),'td','empty',total?labels.empty:labels.emptyList).colSpan=header.cells.length
      const offset=wrap.scrollTop,x=wrap.scrollLeft
      body.replaceChildren(items)
      wrap.scrollTop=offset
      wrap.scrollLeft=x
    }
    if(batch){
      batch.checked=checked
      batch.indeterminate=mixed
      batch.disabled=!selectable
    }
    headings.forEach((th,i)=>{
      if(sort?.key===columns[i].key)th.setAttribute('aria-sort',sort.direction)
      else th.removeAttribute('aria-sort')
    })
    clear.hidden=!selected.size
    clearFilter.hidden=!external&&!search.value
    if(apply)apply.disabled=!selected.size
    undo.hidden=!canUndo
    summary.textContent=[message,labels.rows(matches,total),selected.size?labels.selected(selected.size):''].filter(Boolean).join(' · ')
    foot.hidden=pages<2
    back.disabled=page===1
    next.disabled=page===pages
    location.textContent=labels.page(page,pages)
    if(!toggleOnly&&focusRows)(restore||search).focus({preventScroll:true})
  }
  search.addEventListener('input',()=>{model.search(search.value);wrap.scrollTop=0;paint()})
  paint()
  function dispose(){
    if(active.get(root)!==dispose)return
    active.delete(root);shell.remove()
  }
  active.set(root,dispose)
  options.ready?.({filter:fn=>{external=!!fn;model.filter(fn);wrap.scrollTop=0;paint()},
      result:model.result,snapshot:model.snapshot})
  return dispose
}
