// A work date is a civil day, never a playback timestamp. A duration is an
// integer number of minutes. Empty, explicit zero and locked are independent.
const named=v=>typeof v==='string'&&v.trim()!==''&&!/[\u0000-\u001f\u007f]/.test(v)
const valid=n=>Number.isSafeInteger(n)&&n>=0
const check=(condition,message)=>{if(!condition)throw new TypeError(message)}
const sum=items=>items.reduce((a,b)=>a+(b??0),0)

/** H:MM, whole or decimal hours, and explicit minutes. Never round an entry. */
export function parseHours(text){
  if(typeof text!=='string'||text.length>40)return undefined
  const s=text.trim().toLowerCase()
  if(!s)return null
  let m=/^(\d{1,2}):([0-5]\d)$/.exec(s)
  if(m)return +m[1]*60 + +m[2]
  m=/^(\d{1,2})\s*h\s*([0-5]?\d)\s*(?:m|min)?$/.exec(s)
  if(m)return +m[1]*60 + +m[2]
  m=/^(\d{1,4})\s*(m|min)$/.exec(s)
  if(m)return +m[1]
  m=/^(\d{1,2})(?:[.,](\d{1,2}))?\s*h?$/.exec(s)
  if(!m)return undefined
  const minutes=+m[1]*60+Number((m[2]||'').padEnd(2,'0'))*60/100
  return valid(minutes)?minutes:undefined
}
export function formatHours(value){
  if(value===null)return ''
  check(valid(value),'Use whole minutes.')
  return Math.floor(value/60)+':'+String(value%60).padStart(2,'0')
}
function weekDates(start,n){
  const first=new Date(start+'T00:00:00Z')
  check(/^\d{4}-\d\d-\d\d$/.test(start)&&Number.isFinite(+first)&&first.toISOString().slice(0,10)===start,'Invalid first work date.')
  const list=Array.from({length:n},(_,i)=>new Date(+first+i*86400000).toISOString().split('T')[0])
  check(list[n-1].length===10,'Invalid last work date.')
  return list
}

// The host supplies its identity and revision. No network, storage or implicit
// payroll policy. The optional day limit applies to the sum across all projects.
export function createWeek(input){
  const {id,revision,start,projects,dayLimit=1440}=input
  check(named(id)&&named(revision)&&named(start),'Identify the sheet, revision and first date.')
  check(Array.isArray(projects)&&projects.length>0&&projects.length<=2000,'Use 1 to 2000 projects.')
  const n=projects[0]?.minutes?.length
  check(Number.isInteger(n)&&n>0&&n<=7,'Use one through seven consecutive days.')
  const dates=weekDates(start,n),index=new Map()
  check(valid(dayLimit)&&dayLimit>0&&dayLimit<=1500,'Invalid daily limit.')
  const rows=Array.from(projects,(p,i)=>{
    check(p&&named(p.id)&&!index.has(p.id)&&named(p.name)&&(p.client==null||named(p.client)),'Give projects distinct IDs and labels.')
    index.set(p.id,i)
    check(Array.isArray(p.minutes)&&p.minutes.length===n,'Missing work date.')
    const minutes=Array.from(p.minutes)
    check(minutes.every(v=>v===null||valid(v)&&v<=dayLimit),'Invalid minutes.')
    const locked=Array.from(p.locked??[])
    check(locked.every(date=>dates.includes(date)),'Lock a date from this sheet.')
    return {id:p.id,name:p.name,client:p.client??'',minutes,locked}
  })
  const dayTotals=()=>dates.map((_,j)=>sum(rows.map(r=>r.minutes[j])))
  check(dayTotals().every(n=>n<=dayLimit),'A day exceeds its limit.')
  const past=[],future=[]
  let status='draft',receipt
  const snapshot=()=>{
    const daily=dayTotals()
    return {id,revision,start,dates:[...dates],status,receipt,dayLimit,daily,total:sum(daily),
      projects:rows.map(p=>({...p,locked:[...p.locked],minutes:[...p.minutes],total:sum(p.minutes)}))}
  }
  const fail=(code,project,date)=>({ok:false,code,project,date})
  const apply=(changes,key)=>{
    for(const cell of changes)rows[cell.i].minutes[cell.j]=cell[key]
    return {ok:true,cells:changes.map(({i,j})=>({project:rows[i].id,date:dates[j]}))}
  }
  function edit(entries){
    if(status!=='draft')return fail('closed')
    if(!Array.isArray(entries)||!entries.length||entries.length>rows.length*n)return fail('shape')
    const seen=new Set(),changes=[],daily=dayTotals()
    for(const e of entries){
      const {project,date,text}=e??{}
      const i=index.get(project),j=dates.indexOf(date)
      if(i===undefined||j<0)return fail('bounds',project,date)
      if(rows[i].locked.includes(date))return fail('locked',project,date)
      const key=i*n+j
      if(seen.has(key))return fail('duplicate',project,date)
      seen.add(key)
      const to=parseHours(text)
      if(to===undefined)return fail('format',project,date)
      const from=rows[i].minutes[j]
      if(to===from)continue
      changes.push({i,j,from,to})
      daily[j]+=(to??0)-(from??0)
    }
    // A transfer can temporarily exceed the limit. Check only the final state.
    for(const c of changes)if(daily[c.j]>dayLimit&&c.to>(c.from??0))
      return fail('limit',rows[c.i].id,dates[c.j])
    if(changes.length){
      past.push(changes)
      if(past.length>100)past.shift()
      future.length=0
    }
    return apply(changes,'to')
  }
  function paste(project,date,text,order={}){
    if(status!=='draft')return fail('closed')
    if(typeof text!=='string'||text.length>262144)return fail('shape')
    const lines=text.replace(/\r\n?/g,'\n').replace(/\n$/,'').split('\n').map(line=>line.split('\t'))
    const ids=order.projects??rows.map(r=>r.id),days=order.dates??dates
    if(!Array.isArray(ids)||!Array.isArray(days)||lines.some(cells=>cells.length!==lines[0].length))return fail('shape')
    const r=ids.indexOf(project),c=days.indexOf(date)
    if(r<0||c<0||r+lines.length>ids.length||c+lines[0].length>days.length)return fail('bounds',project,date)
    return edit(lines.flatMap((cells,i)=>cells.map((text,j)=>({project:ids[r+i],date:days[c+j],text}))))
  }
  function move(a,b,key){
    if(status!=='draft')return fail('closed')
    if(!a.length)return fail('empty')
    const items=a.pop()
    b.push(items)
    return apply(items,key)
  }
  async function submit(send){
    if(status!=='draft')return fail('closed')
    const data=snapshot()
    if(!data.projects.some(p=>p.minutes.some(n=>n!==null)))return fail('empty')
    status='sending'
    try {
      const match=await send(data)
      if(match?.id!==id||match.revision!==revision||!named(match.reference))return fail('receipt')
      receipt=match.reference
      status='submitted'
      past.length=future.length=0
      return {ok:true,reference:receipt}
    }catch{return fail('delivery')}
    finally{if(status==='sending')status='draft'}
  }
  return {snapshot,edit,paste,submit,
    undo:()=>move(past,future,'from'),redo:()=>move(future,past,'to'),
    get canUndo(){return status==='draft'&&past.length>0},
    get canRedo(){return status==='draft'&&future.length>0}}
}


// Column values are integer minutes. Keep a blank separate from an explicit
// zero. Treat names from the project directory as text in spreadsheet apps.
export function timesheetCSV(data){
  const quote=s=>{
    const value=String(s??'')
    return '"'+(/^\s*[+=@\-]/.test(value)?"'":'')+value.replaceAll('"','""')+'"'
  }
  return [
    ['Project ID','Client','Project',...data.dates,'Minutes'],
    ...data.projects.map(row=>[row.id,row.client,row.name,...row.minutes,row.total]),
    ['','','Minutes',...data.daily,data.total]
  ].map(cells=>cells.map(quote).join(',')).join('\r\n')+'\r\n'
}

const labels={
  en:{
    week:'Week',total:'Total',day:'Day',hours:'Hours',project:'Project',locked:'Locked',
    hint:'1:30 = 1 h 30 min',undo:'Undo',redo:'Redo',review:'Review week',edit:'Edit week',
    send:'Submit week',download:'Download CSV',sending:'Submitting…',sent:'Submitted',
    local:'CSV contains minutes for each project and date. The file stays local.',
    confirm:'Check all dates and the total before submitting. Submitted entries are read-only.',
    changed:'Updated',blank:'No entries yet.',check:'Correct the marked entry first.',
    invalid:'Use 1:30, 1.5 or 90 min. Press Esc to revert.',limit:'Day exceeds the limit of',
    fixed:'This entry is locked.',shape:'Paste a rectangle within this week.',
    paste:'Nothing pasted.',delivery:'Submission unconfirmed. Your entries are intact. Check the status before trying again.',
    exported:'CSV prepared locally.',active:'Shown day',empty:'Blank'
  },
  de:{
    week:'Woche',total:'Gesamt',day:'Tag',hours:'Stunden',project:'Projekt',locked:'Gesperrt',
    hint:'1:30 = 1 Std. 30 Min.',undo:'Rückgängig',redo:'Wiederholen',review:'Woche prüfen',edit:'Bearbeiten',
    send:'Woche abgeben',download:'CSV laden',sending:'Wird abgegeben…',sent:'Abgegeben',
    local:'Die CSV enthält Minuten pro Projekt und Datum. Die Datei bleibt lokal.',
    confirm:'Prüfe alle Tage und die Summe. Nach der Abgabe sind die Einträge gesperrt.',
    changed:'Geändert',blank:'Noch keine Einträge.',check:'Korrigiere zuerst den markierten Eintrag.',
    invalid:'Nutze 1:30, 1,5 oder 90 Min. Esc verwirft die Änderung.',limit:'Tagesgrenze überschritten.',
    fixed:'Dieser Eintrag ist gesperrt.',shape:'Füge einen rechteckigen Bereich innerhalb der Woche ein.',
    paste:'Nichts eingefügt.',delivery:'Abgabe unbestätigt. Die Einträge bleiben erhalten. Prüfe vor dem nächsten Versuch den Status.',
    exported:'CSV lokal vorbereitet.',active:'Angezeigter Tag',empty:'Leer'
  }
}


// Mount inside a task surface. Use createWeek separately for custom cells,
// virtual rows or the host's own persistence and permission system.
export function mount(root,options){
  const week=createWeek(options),base=week.snapshot(),{dates,projects}=base
  check(named(options.label),'Give the timesheet a label.')
  const {onChange,onSubmit}=options
  check(!onSubmit||typeof onSubmit==='function','Provide a submission handler.')
  let which=dates.indexOf(options.selected??dates[0])
  check(which>=0,'Select a date in the week.')
  const de=options.lang==='de',t=de?labels.de:labels.en
  const fmt=style=>new Intl.DateTimeFormat(de?'de-DE':'en-GB',{...style,timeZone:'UTC'})
  const wd=fmt({weekday:'short'}),short=fmt({day:'numeric',month:'short'}),long=fmt({day:'numeric',month:'short',year:'numeric'})
  const days=dates.map(k=>new Date(k+'T00:00:00Z'))
  const doc=root.ownerDocument
  function node(parent,tag,cls='',text){
    const e=doc.createElement(tag)
    if(cls)e.className='wh-'+cls
    if(text!=null)e.textContent=text
    parent.append(e)
    return e
  }
  function button(parent,cls,text,click){
    const b=node(parent,'button',cls,text)
    b.type='button'
    b.addEventListener('click',click)
    return b
  }
  const panel=node(root,'section','root')
  panel.setAttribute('aria-label',options.label)
  const head=node(panel,'div','head')
  const intro=node(head,'div','dates')
  node(intro,'strong','title',options.label)
  node(intro,'span','range',days.length>1?long.formatRange(days[0],days.at(-1)):long.format(days[0]))
  const tally=node(head,'div','tally')
  node(tally,'span','muted',t.week)
  const total=node(tally,'strong','amount')
  const tabs=node(panel,'div','tabs')
  tabs.setAttribute('role','group')
  tabs.setAttribute('aria-label',t.active)
  const dayButtons=days.map((day,j)=>{
    const b=button(tabs,'date','',()=>select(j))
    node(b,'span','day',wd.format(day).replace(/\.$/,''))
    node(b,'strong','number',day.getUTCDate())
    b.setAttribute('aria-label',long.format(day))
    return b
  })
  const scroll=node(panel,'div','scroll')
  const table=node(scroll,'table','grid')
  table.setAttribute('aria-label',options.label)
  const headers=node(node(table,'thead'),'tr')
  node(headers,'th','key',t.project).scope='col'
  const columns=dates.map(()=>[])
  function column(row,tag,j){
    const el=node(row,tag,'cell')
    columns[j].push(el)
    return el
  }
  days.forEach((d,j)=>{
    const th=column(headers,'th',j)
    th.scope='col'
    node(th,'span','day',wd.format(d).replace(/\.$/,''))
    node(th,'span','number',short.format(d))
  })
  node(headers,'th','sum',t.total).scope='col'
  const body=node(table,'tbody'),rowTotals=[],where=new WeakMap(),bad=new Set()
  const inputs=projects.map((p,i)=>{
    const line=node(body,'tr')
    const name=node(line,'th','project')
    name.scope='row'
    node(name,'span','name',p.name)
    if(p.client)node(name,'small','client',p.client)
    const cells=dates.map((date,j)=>{
      const td=column(line,'td',j)
      const input=node(td,'input','value')
      const locked=p.locked.includes(date)
      const label=[p.name,p.client,wd.format(days[j]),long.format(days[j])].filter(Boolean).join(', ')
      input.setAttribute('aria-label',label+(locked?', '+t.locked:''))
      input.disabled=locked
      if(locked)input.title=t.locked
      input.placeholder='–'
      input.autocomplete='off'
      input.spellcheck=false
      input.dir='ltr'
      where.set(input,{i,j,project:p.id,date})
      return input
    })
    rowTotals.push(node(line,'td','sum'))
    return cells
  })
  const foot=node(node(table,'tfoot'),'tr')
  node(foot,'th','key',t.total).scope='row'
  const amounts=days.map((_,j)=>column(foot,'td',j))
  const grand=node(foot,'td','sum')
  const controls=node(panel,'div','controls')
  const history=node(controls,'div','history')
  const undo=button(history,'prev',t.undo,()=>step(false))
  const redo=button(history,'next',t.redo,()=>step(true))
  const hint=node(controls,'span','hint',t.hint)
  const back=button(controls,'back',t.edit,()=>mode(false))
  const action=button(controls,'action',t.review,proceed)
  const message=node(panel,'div','status')
  message.setAttribute('role','status')
  let review=false,disposed=false
  function write(el,value){if(el.textContent!==value)el.textContent=value}
  const say=text=>write(message,text)
  function select(index){
    which=index
    dayButtons.forEach((b,j)=>{
      b.setAttribute('aria-pressed',String(j===which))
      for(const td of columns[j])td.classList.toggle('wh-current',j===which)
    })
  }
  function paint(data=week.snapshot()){
    const frozen=data.status!=='draft'
    const editing=!review&&!frozen
    const accepted=data.status==='submitted'
    panel.dataset.mode=editing?'entry':accepted?'submitted':'review'
    write(total,formatHours(data.total))
    write(grand,total.textContent)
    for(const [j,n] of data.daily.entries())write(amounts[j],formatHours(n))
    for(const [i,row] of data.projects.entries()){
      write(rowTotals[i],formatHours(row.total))
      for(const [j,input] of inputs[i].entries()){
        if(input.readOnly===editing)input.readOnly=!editing
        const value=formatHours(row.minutes[j])
        if(!bad.has(input)&&input!==doc.activeElement&&input.value!==value)input.value=value
      }
    }
    history.hidden=hint.hidden=!editing
    undo.disabled=!week.canUndo||bad.size>0
    redo.disabled=!week.canRedo||bad.size>0
    back.hidden=!review||frozen
    write(action,accepted?t.sent:data.status==='sending'?t.sending:
      review?onSubmit?t.send:t.download:t.review)
    action.disabled=frozen
  }
  function report(error){
    const {code,project,date}=error
    const name=projects.find(p=>p.id===project)?.name
    const d=days[dates.indexOf(date)]
    const detail=name&&d?name+' · '+short.format(d)+' — ':''
    return detail+(code==='format'?t.invalid:code==='locked'?t.fixed:code==='limit'?t.limit+' '+formatHours(base.dayLimit):t.shape)
  }
  function done(change,note=''){
    const view=week.snapshot()
    say(note||(bad.size?t.check:''))
    paint(view)
    if(change.cells.length)onChange?.(view)
  }
  function commit(input){
    const {project,date}=where.get(input)
    const result=week.edit([{project,date,text:input.value}])
    if(!result.ok){
      input.setAttribute('aria-invalid','true')
      bad.add(input)
      say(report(result))
      undo.disabled=redo.disabled=true
      return false
    }
    input.removeAttribute('aria-invalid')
    bad.delete(input)
    input.value=formatHours(parseHours(input.value))
    done(result)
    return true
  }
  // Some browsers leave a text field focused when a button is clicked.
  // Commit before a day switch or a handoff, even on those browsers.
  panel.addEventListener('click',e=>{
    if(!e.target.closest('button'))return
    const input=doc.activeElement
    if(where.has(input)&&!input.readOnly)input.blur()
  },true)
  function step(redo){
    if(bad.size||review)return
    const result=redo?week.redo():week.undo()
    if(!result.ok)return
    const first=result.cells[0]
    select(dates.indexOf(first.date))
    done(result,(redo?t.redo:t.undo)+' · '+result.cells.length)
  }
  function focus(input){
    const j=where.get(input).j
    if(j!==which&&dayButtons[0].offsetWidth)select(j)
    input.focus()
    input.select()
  }
  body.addEventListener('focusin',e=>{
    if(where.has(e.target)&&!e.target.readOnly){
      const {j}=where.get(e.target)
      if(which!==j)select(j)
      e.target.select()
    }
  })
  body.addEventListener('focusout',e=>{
    if(!disposed&&where.has(e.target)&&!e.target.readOnly)commit(e.target)
  })
  body.addEventListener('keydown',e=>{
    const input=e.target,loc=where.get(input)
    if(!loc||input.readOnly||e.isComposing)return
    if(e.key==='Escape'){
      e.preventDefault()
      input.value=formatHours(week.snapshot().projects[loc.i].minutes[loc.j])
      input.removeAttribute('aria-invalid')
      bad.delete(input)
      say(bad.size?t.check:'')
      paint()
      input.select()
      return
    }
    if(!['Enter','ArrowDown','ArrowUp'].includes(e.key)||e.ctrlKey||e.altKey||e.metaKey)return
    e.preventDefault()
    if(!commit(input))return
    const direction=e.key==='ArrowUp'||e.key==='Enter'&&e.shiftKey?-1:1
    let i=loc.i+direction
    while(inputs[i]?.[loc.j].disabled)i+=direction
    if(inputs[i])focus(inputs[i][loc.j])
    else input.select()
  })
  body.addEventListener('paste',e=>{
    const input=e.target,loc=where.get(input),text=e.clipboardData?.getData('text/plain')
    if(!loc||input.readOnly||!text||!/[\n\r\t]/.test(text))return
    e.preventDefault()
    if(bad.size){say(t.check);return}
    const result=week.paste(loc.project,loc.date,text)
    if(!result.ok){say(t.paste+' '+report(result));return}
    input.value=formatHours(week.snapshot().projects[loc.i].minutes[loc.j])
    input.select()
    done(result,t.changed+' · '+result.cells.length)
  })
  function mode(checking){
    review=checking
    paint()
    say(!checking?'':onSubmit?t.confirm:t.local)
    // Keep the initiating button away from a second rapid tap.
    if(checking)back.focus()
    else action.focus()
  }
  async function proceed(e){
    if(disposed||review&&e.detail>1)return
    if(bad.size){focus(bad.values().next().value);say(t.check);return}
    const data=week.snapshot()
    if(data.status!=='draft')return
    if(!data.projects.some(p=>p.minutes.some(n=>n!==null))){say(t.blank);return}
    if(!review){mode(true);return}
    if(!onSubmit){
      const a=doc.createElement('a')
      a.download='hours-'+base.start+'.csv'
      a.href=URL.createObjectURL(new Blob(['\ufeff',timesheetCSV(data)],{type:'text/csv;charset=utf-8'}))
      panel.append(a)
      a.click()
      a.remove()
      setTimeout(()=>URL.revokeObjectURL(a.href),30000)
      say(t.exported)
      return
    }
    const delivery=week.submit(onSubmit)
    paint()
    say(t.sending)
    const result=await delivery
    if(disposed)return
    paint()
    say(result.ok?t.sent+' · '+result.reference:t.delivery)
    if(!result.ok)back.focus()
  }
  select(which)
  paint(base)
  return ()=>{disposed=true;panel.remove()}
}
