// Counts are whole, non-negative units. Keep the row key and location key
// stable even when a view hides fields, sorts or changes its visible rows.
// A paste either fits the view exactly or leaves the entire draft untouched.
const limit = 5000
const reject = (code,row='',column='')=>({
  ok:false,code,row:typeof row==='string'?row:'',column:typeof column==='string'?column:''
})
const idOK = id=>typeof id==='string' && id.trim().length>0
const countOK = n=>Number.isSafeInteger(n) && n>=0
const quantity = value=>{
  if(countOK(value))return value||0
  if(typeof value!=='string')return NaN
  const digits=value.trim()
  return /^[0-9]+$/.test(digits)?Number(digits):NaN
}
function table(data){
  const {rows,columns}=data
  function keys(entries){
    if(!Array.isArray(entries)||!entries.length)throw Error('Use a nonempty sheet axis.')
    const index=new Map()
    for(const entry of entries){
      if(!idOK(entry?.id)||!idOK(entry.label)||index.has(entry.id))throw Error('Each axis needs unique IDs and readable labels.')
      index.set(entry.id,index.size)
    }
    return index
  }
  const rIndex=keys(rows),cIndex=keys(columns)
  const cells=[]
  const rowIds=[...rIndex.keys()],columnIds=[...cIndex.keys()]
  const width=columnIds.length
  for(const row of rows){
    const fixed=row.locked===undefined?[]:row.locked
    if(!Array.isArray(fixed)||Array.from(fixed).some(key=>!cIndex.has(key))||!row.cells||typeof row.cells!=='object'||Array.isArray(row.cells))
      throw Error('Provide cell values and known locked column IDs.')
    const locked=new Set(fixed)
    for(const column of columns){
      const max=column.max===undefined?Number.MAX_SAFE_INTEGER:column.max
      const value=row.cells[column.id]
      if(!countOK(max)||!Object.hasOwn(row.cells,column.id)||(value!==null&&(!countOK(value)||value>max)))
        throw Error('Provide a whole count in range or an explicit null.')
      cells.push({row:row.id,column:column.id,max,locked:locked.has(column.id),base:value,current:value})
    }
  }
  const index=(row,column)=>rIndex.get(row)*width+cIndex.get(column)
  function read(row,column){
    const cell=cells[index(row,column)]
    if(!cell)throw RangeError('Unknown row or column.')
    return cell
  }
  return {rIndex,cIndex,rowIds,columnIds,cells,index,read}
}
function prepare(sheet,entries,applying=false){
  if(!Array.isArray(entries)||!entries.length)return reject('empty')
  if(!applying&&entries.length>limit)return reject('size')
  if(applying&&entries.length>sheet.cells.length)return reject('size')
  const seen=new Set(),cells=[]
  for(const item of entries){
    const {row,column}=item||{}
    const ix=sheet.index(row,column)
    const cell=sheet.cells[ix]
    const fail=code=>reject(code,row,column)
    if(!cell)return fail('unknown')
    if(seen.has(ix))return fail('duplicate')
    seen.add(ix)
    if(cell.locked)return fail('locked')
    if(applying&&(!Object.hasOwn(item,'from')||item.from!==cell.current))return fail('stale')
    const to=applying?item.to:quantity(item.value)
    if(!countOK(to))return fail('invalid')
    if(to>cell.max)return fail('range')
    if(to!==cell.current)cells.push({row,column,from:cell.current,to})
  }
  return {ok:true,cells}
}

// Validate against the latest records at the write boundary. The caller
// persists these changes in its own transaction and checks permissions there.
export function applySheet(data,patch){
  return prepare(table(data),patch,true)
}
export function createSheet(data){
  const sheet=table(data)
  const history=[],future=[],dirty=new Set()
  function update(group,field){
    const affected=[]
    for(const change of group){
      const {row,column}=change
      const ix=sheet.index(row,column)
      const cell=sheet.cells[ix]
      cell.current=change[field]
      if(cell.current===cell.base)dirty.delete(ix)
      else dirty.add(ix)
      affected.push({row,column})
    }
    return affected
  }
  function edit(edits){
    const result=prepare(sheet,edits)
    if(result.ok&&result.cells.length){
      update(result.cells,'to')
      history.push(result.cells.map(t=>({...t})))
      if(history.length>100)history.shift()
      future.length=0
    }
    return result
  }
  function paste(row,column,text,order={}){
    const fail=code=>reject(code,row,column)
    if(typeof text!=='string'||!text)return fail('empty')
    if(text.length>262144)return fail('size')
    const rows=order.rows===undefined?sheet.rowIds:order.rows
    const columns=order.columns===undefined?sheet.columnIds:order.columns
    for(const [ids,known] of [[rows,sheet.rIndex],[columns,sheet.cIndex]]){
      if(!Array.isArray(ids)||!ids.length||Array.from(ids).some(id=>!known.has(id)))return fail('unknown')
      if(new Set(ids).size!==ids.length)return fail('duplicate')
    }
    const startRow=rows.indexOf(row),startColumn=columns.indexOf(column)
    if(startRow<0||startColumn<0)return fail('bounds')
    const lines=text.replace(/\r\n?/g,'\n').replace(/\n$/,'').split('\n')
    if(lines.length>limit)return fail('size')
    if(startRow+lines.length>rows.length)return fail('bounds')
    const edits=[]
    let width
    for(const [i,line] of lines.entries()){
      const values=line.split('\t')
      if(i===0)width=values.length
      if(width!==values.length)return fail('shape')
      if(width*lines.length>limit)return fail('size')
      if(width+startColumn>columns.length)return fail('bounds')
      for(const [j,value] of values.entries())edits.push({row:rows[i+startRow],column:columns[j+startColumn],value})
    }
    return edit(edits)
  }
  return {
    value:(r,c)=>sheet.read(r,c).current,
    locked:(r,c)=>sheet.read(r,c).locked,
    changed:(r,c)=>{const a=sheet.read(r,c);return a.current!==a.base},
    edit,paste,
    get canUndo(){return history.length>0},
    get canRedo(){return future.length>0},
    undo(){
      if(!history.length)return []
      const group=history.pop()
      future.push(group)
      return update(group,'from')
    },
    redo(){
      if(!future.length)return []
      const group=future.pop()
      history.push(group)
      return update(group,'to')
    },
    changes(){
      return [...dirty].sort((a,b)=>a-b).map(ix=>{
        const {row,column,base:from,current:to}=sheet.cells[ix]
        return {row,column,from,to}
      })
    },
    discard(){
      for(const ix of dirty)sheet.cells[ix].current=sheet.cells[ix].base
      dirty.clear()
      history.length=0
      future.length=0
    }
  }
}

// A small standalone reference UI. For a virtualized table, reuse the
// model above and pass the actual visible order for each paste operation.
const messages={
  en:{
    item:'Item',undo:'Undo',redo:'Redo',pending:'Changed cells',empty:'Not counted',locked:'Locked',
    added:'New',more:'Scroll sideways for more locations.',from:'Previously',cancel:'Change cancelled.',saved:'Draft updated.',unchanged:'Count unchanged.',
    hint:'Move with arrows. Press Enter to edit, Escape to cancel. A dash means not counted.',
    touch:'Tap a count to edit. A dash means not counted.',
    errors:{
      invalid:'Enter a whole number, zero or higher.',range:'Check the maximum count.',
      locked:'This count is locked.',shape:'Use the same number of columns in each line.',
      bounds:'The block does not fit here.',empty:'Enter a count. An empty field is not zero.',
      size:'Paste a smaller block.',other:'Check the row and location.'
    }
  },
  de:{
    item:'Artikel',undo:'Zurück',redo:'Wiederholen',pending:'Geänderte Felder',empty:'Nicht gezählt',locked:'Gesperrt',
    added:'Neu',more:'Weitere Standorte findest du rechts.',from:'Bisher',cancel:'Änderung verworfen.',saved:'Entwurf aktualisiert.',unchanged:'Wert unverändert.',
    hint:'Mit Pfeiltasten wechseln, mit Eingabe bearbeiten, mit Escape abbrechen. Ein Strich bedeutet noch nicht gezählt.',
    touch:'Zum Bearbeiten eine Zahl antippen. Ein Strich bedeutet noch nicht gezählt.',
    errors:{
      invalid:'Ganze Zahl ab null eingeben.',range:'Höchstmenge prüfen.',
      locked:'Dieser Eintrag ist gesperrt.',shape:'Jede Zeile muss gleich viele Spalten enthalten.',
      bounds:'Der Bereich passt hier nicht hinein.',empty:'Bitte eine Menge eingeben. Leer bedeutet nicht null.',
      size:'Weniger Felder auf einmal einfügen.',other:'Artikel und Standort prüfen.'
    }
  }
}

export function mount(root,options){
  if(!idOK(options?.label))throw Error('Provide a name for the worksheet.')
  const model=createSheet(options)
  const doc=root.ownerDocument
  const lang=options.lang??(root.closest('[lang]')?.lang?.startsWith('de')?'de':'en')
  const t=lang==='de'?messages.de:messages.en
  const rows=options.rows.map(({id,label})=>({id,label}))
  const cols=options.columns.map(({id,label,max})=>({id,label,max}))
  const initial=rows.map(({id})=>cols.map(c=>model.value(id,c.id)))
  const all=rows.map(()=>[]),rPos=new Map(rows.map(({id},i)=>[id,i])),cPos=new Map(cols.map(({id},i)=>[id,i]))
  function el(tag,parent,text,cls){
    const n=doc.createElement(tag)
    if(text!==undefined)n.textContent=text
    if(cls)n.className=cls
    parent?.append(n)
    return n
  }
  const host=el('div',null,undefined,'ws-root')
  host.lang=lang
  const bar=el('div',host,undefined,'ws-bar')
  const total=el('strong',bar)
  const back=el('button',bar,t.undo),forward=el('button',bar,t.redo)
  back.type=forward.type='button'
  const wrap=el('div',host,undefined,'ws-region')
  const grid=el('table',wrap,undefined,'ws-grid')
  grid.setAttribute('role','grid')
  grid.setAttribute('aria-label',options.label)
  grid.style.setProperty('--ws-cols',String(cols.length))
  const header=el('tr',el('thead',grid))
  for(const name of [t.item,...cols.map(c=>c.label)])el('th',header,name).scope='col'
  const body=el('tbody',grid)
  const coarse=doc.defaultView.matchMedia?.('(pointer:coarse)').matches
  const hint=el('p',host,coarse?t.touch:t.hint,'ws-hint')
  const guide=()=>{
    hint.textContent=[coarse?t.touch:t.hint,wrap.scrollWidth>wrap.clientWidth+1&&t.more].filter(Boolean).join(' ')
  }
  const status=el('p',host,'','ws-report')
  status.setAttribute('role','status')
  status.setAttribute('aria-atomic','true')
  let selected,editor,removed=false
  const name=cell=>rows[cell.i].label+' · '+cell.row+' · '+cols[cell.j].label
  function report(message='',error=false){
    status.textContent=message
    status.toggleAttribute('data-error',error)
  }
  function feedback(result,cell){
    if(result.ok)return report(result.cells.length?t.saved:t.unchanged)
    const target=all[rPos.get(result.row)]?.[cPos.get(result.column)]||cell
    const cap=result.code==='range'?' ('+cols[target.j].max+')':''
    report(name(target)+' — '+(t.errors[result.code]||t.errors.other)+cap,true)
  }
  function render(cell){
    const {row,column,td,i,j}=cell
    const value=model.value(row,column)
    const changed=model.changed(row,column)
    const prior=initial[i][j]
    const before=prior===null?t.empty:String(prior)
    td.replaceChildren()
    td.toggleAttribute('data-changed',changed)
    if(changed){
      if(prior===null)el('small',td,t.added)
      else el('del',td,prior)
    }
    if(cell.fixed)el('small',td,t.locked)
    td.append(doc.createTextNode(value??'—'))
    td.setAttribute('aria-label',[name(cell),value??t.empty,changed&&t.from+' '+before,cell.fixed&&t.locked].filter(x=>x!==false).join(', '))
  }
  function sync(addresses){
    for(const {row,column} of addresses)render(all[rPos.get(row)][cPos.get(column)])
    const changes=model.changes()
    total.textContent=t.pending+' · '+changes.length
    back.disabled=!model.canUndo
    forward.disabled=!model.canRedo
    if(addresses.length)options.onChange?.(changes)
  }
  function reveal(td){
    const bounds=wrap.getBoundingClientRect()
    const offset=td.getBoundingClientRect()
    const left=header.firstElementChild.getBoundingClientRect()
    const top=left.bottom
    const isRTL=doc.defaultView.getComputedStyle(grid).direction==='rtl'
    const min=isRTL?bounds.left+1:left.right
    const max=isRTL?left.left:bounds.left+wrap.clientWidth
    if(offset.left<min)wrap.scrollLeft+=offset.left-min-1
    else if(offset.right>max)wrap.scrollLeft+=offset.right-max+1
    if(offset.top<top)wrap.scrollTop+=offset.top-top-1
    else if(offset.bottom>bounds.top+wrap.clientHeight)wrap.scrollTop+=offset.bottom-bounds.top-wrap.clientHeight+1
  }
  function select(cell,focus=true){
    if(selected&&selected!==cell)selected.td.tabIndex=-1
    selected=cell
    cell.td.tabIndex=0
    if(focus){
      cell.td.focus({preventScroll:true})
      reveal(cell.td)
      const bounds=cell.td.getBoundingClientRect()
      if(bounds.top<0||bounds.bottom>doc.defaultView.innerHeight)
        wrap.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
    }
  }
  function finish(mode){
    if(!editor)return
    const {cell,field}=editor
    const cancel=mode==='cancel'
    const result=cancel?null:model.edit([{row:cell.row,column:cell.column,value:field.value}])
    if(result&&!result.ok&&mode==='accept'){
      field.setAttribute('aria-invalid','true')
      feedback(result,cell)
      field.select()
      return
    }
    editor=null
    render(cell)
    select(cell,mode!=='blur')
    if(result){
      feedback(result,cell)
      if(result.ok&&result.cells.length)sync(result.cells)
    }else report(t.cancel)
  }
  function begin(cell,seed){
    if(editor?.cell===cell)return
    if(editor)finish('blur')
    select(cell)
    if(cell.fixed){report(name(cell)+' — '+t.errors.locked,true);return}
    const field=doc.createElement('input')
    field.type='text'
    field.inputMode='numeric'
    field.autocomplete='off'
    field.value=seed??(model.value(cell.row,cell.column)??'')
    field.setAttribute('aria-label',name(cell))
    editor={cell,field}
    report()
    field.addEventListener('keydown',e=>{
      if(e.isComposing)return
      if(['Escape','Enter','F2'].includes(e.key)){
        e.preventDefault()
        e.stopPropagation()
        finish(e.key==='Escape'?'cancel':'accept')
      }
    })
    field.addEventListener('input',()=>{field.removeAttribute('aria-invalid');report()})
    field.addEventListener('blur',()=>{if(editor?.field===field)finish('blur')})
    cell.td.tabIndex=-1
    cell.td.replaceChildren(field)
    field.focus({preventScroll:true})
    if(seed===undefined)field.select()
  }
  function step(redo){
    if(editor)return
    const affected=redo?model.redo():model.undo()
    if(!affected.length)return
    const {row,column}=affected[0]
    select(all[rPos.get(row)][cPos.get(column)])
    report((redo?t.redo:t.undo)+' · '+affected.length)
    sync(affected)
  }
  function navigate(e,cell){
    if(e.isComposing||e.target!==cell.td||e.altKey)return
    const mod=e.ctrlKey||e.metaKey
    if(mod&&['z','y'].includes(e.key.toLowerCase())){
      e.preventDefault()
      step(e.key.toLowerCase()==='y'||e.shiftKey)
      return
    }
    if(!mod&&(['Enter','F2'].includes(e.key)||/^[0-9]$/.test(e.key))){
      e.preventDefault()
      begin(cell,e.key.length===1?e.key:undefined)
      return
    }
    const last=rows.length-1,far=cols.length-1
    const jump=Math.max(1,Math.floor((wrap.clientHeight-header.offsetHeight)/Math.max(1,cell.td.offsetHeight))-1)
    const rtl=doc.defaultView.getComputedStyle(grid).direction==='rtl'
    let {i,j}=cell
    switch(e.key){
      case 'ArrowLeft':j+=rtl?1:-1;break
      case 'ArrowRight':j+=rtl?-1:1;break
      case 'ArrowUp':i--;break
      case 'ArrowDown':i++;break
      case 'PageDown':i+=jump;break
      case 'PageUp':i-=jump;break
      case 'Home':j=0;if(mod)i=0;break
      case 'End':j=far;if(mod)i=last;break
      default:return
    }
    e.preventDefault()
    select(all[Math.max(0,Math.min(i,last))][Math.max(0,Math.min(j,far))])
  }
  function paste(e,cell){
    if(!e.clipboardData)return
    const text=e.clipboardData.getData('text/plain')
    if(editor&&!/[\t\r\n]/.test(text))return
    e.preventDefault()
    const result=model.paste(cell.row,cell.column,text)
    if(result.ok){
      if(editor){
        editor=null
        render(cell)
      }
      select(cell)
      sync(result.cells)
    }
    feedback(result,cell)
  }
  for(const [i,row] of rows.entries()){
    const tr=el('tr',body)
    const label=el('th',tr,row.label)
    label.scope='row'
    if(row.label!==row.id)el('small',label,row.id)
    for(const [j,col] of cols.entries()){
      const td=el('td',tr)
      const cell={row:row.id,column:col.id,i,j,td,fixed:model.locked(row.id,col.id)}
      all[i].push(cell)
      td.setAttribute('role','gridcell')
      td.setAttribute('aria-readonly',String(cell.fixed))
      td.tabIndex=-1
      td.addEventListener('focus',()=>select(cell,false))
      td.addEventListener('click',()=>begin(cell))
      td.addEventListener('keydown',e=>navigate(e,cell))
      td.addEventListener('paste',e=>paste(e,cell))
      render(cell)
    }
  }
  back.addEventListener('click',()=>step(false))
  forward.addEventListener('click',()=>step(true))
  sync([])
  select(all[0][0],false)
  root.append(host)
  guide()
  const observer=typeof doc.defaultView.ResizeObserver==='function'
    ?new doc.defaultView.ResizeObserver(guide):null
  observer?.observe(wrap)
  observer?.observe(grid)
  return ()=>{
    if(removed)return
    removed=true
    observer?.disconnect()
    editor=null
    host.remove()
  }
}
