// Intervals within a named local operating day. The host resolves time zones.
// A booking requires ALL its resources for [start, end). No record is written.
const key = s => typeof s === 'string' && s.trim().length > 0
function check(value) {
  if (!value || !key(value.day) ||
      !Number.isInteger(value.start) || !Number.isInteger(value.end) ||
      value.start < 0 || value.end > 1440 || value.end <= value.start ||
      !Array.isArray(value.resources) || !value.resources.length ||
      !Array.from(value.resources).every(key) ||
      new Set(value.resources).size !== value.resources.length ||
      (value.id !== undefined && !key(value.id))) {
    throw new TypeError('Expected a local day, valid minute range and distinct resource IDs.')
  }
}

function occupied(records, candidate, ignoreId) {
  check(candidate)
  if (!Array.isArray(records) || (ignoreId !== undefined && !key(ignoreId))) {
    throw new TypeError('Expected an array of bookings and an optional ID for edits.')
  }
  const wanted = new Set(candidate.resources)
  const ids = new Set(), busy = []
  for (const row of records) {
    check(row)
    if (row.id !== undefined) {
      if (ids.has(row.id)) throw new TypeError('Duplicate booking ID.')
      ids.add(row.id)
      if (row.id === ignoreId) continue
    }
    if (row.day === candidate.day && row.end > candidate.start && row.resources.some(v => wanted.has(v))) busy.push(row)
  }
  return busy.sort((a,b) => a.start-b.start || a.end-b.end ||
    ((a.id ?? '') < (b.id ?? '') ? -1 : (a.id ?? '') > (b.id ?? '') ? 1 : 0))
}

export function conflicts(records, candidate, ignoreId) {
  return occupied(records, candidate, ignoreId).filter(row => row.start < candidate.end)
}

export function nextSlot(records, candidate, limit = 1440, ignoreId) {
  if (!Number.isInteger(limit) || limit < 0 || limit > 1440) throw new RangeError('End of day must be 0…1440.')
  const busy = occupied(records, candidate, ignoreId)
  const duration = candidate.end - candidate.start
  let start = candidate.start
  for (const other of busy) {
    if (start + duration <= other.start) break
    start = Math.max(start, other.end)
  }
  return start + duration <= limit ? start : null
}

// In-memory example. The same candidate is checked during editing and at
// commit. In a shared product the server must check and write atomically.
const minutes = m => String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
const span = t => minutes(t.start)+'–'+minutes(t.end)
const clone = t => ({...t,resources:[...t.resources]})

export function mount(root, options) {
  const {
    title,days,resources,bookings=[], open=0, close=1440,
    initialDay=days?.[0]?.id, labels:custom, ready, onChange
  }=options
  const label={
    day:'Day',resources:'Resources',title:'Booking',start:'Start',duration:'Minutes',
    add:'New booking',save:'Save',cancel:'Cancel',undo:'Undo',available:'Available',
    unavailable:'No later slot on this day',collision:'Already booked',invalid:'Select resources and a time inside opening hours.',
    use:'Use',saved:'Saved',undone:'Undone',...custom
  }
  function keys(items) {
    if(!Array.isArray(items)||!items.length||!Array.from(items).every(t=>key(t?.id)&&key(t?.label)))throw new TypeError('Supply named resources and operating days.')
    const index=new Map(items.map(t=>[t.id,t.label]))
    if(index.size!==items.length)throw new TypeError('Repeated row or day ID.')
    return index
  }
  const axes=keys(days),names=keys(resources)
  if(!key(title)||!axes.has(initialDay)||!Number.isInteger(open)||!Number.isInteger(close)||open<0||close>1440||open>=close)
     throw new TypeError('Specify a title and a valid time window.')
  let rows=[]
  const ids=new Set()
  for (const t of bookings) {
    check(t)
    if(!key(t.id)||!key(t.title)||ids.has(t.id)||!axes.has(t.day)||t.start<open||t.end>close||t.resources.some(s=>!names.has(s)))
      throw new TypeError('A booking is missing its title, unique ID, visible day or resource, or falls outside the working window.')
    if(conflicts(rows,t).length)throw new Error('Resolve overlapping source bookings before mounting this planner.')
    ids.add(t.id)
    rows.push(clone(t))
  }
  const doc=root.ownerDocument
  function node(tag,name,text) {
    const n=doc.createElement(tag)
    if(name)n.className='wk-'+name
    if(text!==undefined)n.textContent=text
    return n
  }
  function button(name,text,fn){
    const b=node('button',name,text)
    b.type='button'; b.addEventListener('click',fn)
    return b
  }
  function dateChoice() {
    const pick=node('select','days')
    for(const [id,title] of axes){
      const o=node('option','',title);o.value=id;pick.append(o)
    }
    pick.setAttribute('aria-label',label.day)
    return pick
  }
  const ui=node('section','root')
  ui.setAttribute('aria-label',title)
  const head=node('header','head')
  const compactDay=dateChoice()
  compactDay.classList.add('wk-small')
  compactDay.value=initialDay
  const add=button('add',label.add,()=>edit())
  const undo=button('undo',label.undo,revert)
  head.append(node('h2','title',title),compactDay,undo,add)
  const message=node('div','message')
  message.setAttribute('role','status')
  const board=node('div','board')
  const form=node('form','edit')
  form.hidden=true
  function field(text,el) {
    const label=node('label','field',text);label.append(el);return label
  }
  const what=node('input','what');what.required=true
  const day=dateChoice()
  const at=node('input','at');at.type='time';at.required=true;at.min=minutes(open);at.max=minutes(close-1)
  const howLong=node('input','duration')
  howLong.type='number';howLong.required=true;howLong.min='1';howLong.max=String(close-open)
  const set=node('fieldset','resources')
  set.append(node('legend','',label.resources))
  const picks=new Map()
  for(const [key,name] of names){
    const pick=node('input')
    pick.type='checkbox';pick.value=key;picks.set(key,pick)
    const group=node('label');group.append(pick,doc.createTextNode(name));set.append(group)
  }
  const verdict=node('div','verdict')
  verdict.setAttribute('role','status')
  const suggest=button('suggest','',()=>{
    if(alternative===null)return
    at.value=minutes(alternative)
    verify()
    at.focus()
  })
  const cancel=button('cancel',label.cancel,()=>dismiss(editing))
  const save=node('button','save',label.save)
  save.type='submit'
  const controls=node('div','controls')
  controls.append(suggest,cancel,save)
  const details=node('div','details')
  details.append(field(label.title,what),field(label.day,day),field(label.start,at),field(label.duration,howLong))
  form.append(details,set,verdict,controls)
  ui.append(head,message,form,board)
  root.replaceChildren(ui)
  let editing,alternative=null,previous,counter=0,compact=false
  const origins=new Map()
  function draw() {
    const table=node('table','table')
    table.setAttribute('aria-label',title)
    const columns=compact?days.filter(t=>t.id===compactDay.value):days
    const thead=table.createTHead(),header=thead.insertRow()
    for(const [i,name] of [label.resources,...columns.map(t=>t.label)].entries()){
      const th=node('th',i===0?'category':'day',name);th.scope='col';header.append(th)
    }
    origins.clear()
    const tbody=table.createTBody()
    const ordered=rows.slice().sort((a,b)=>a.start-b.start)
    for(const [resource,name] of names) {
      const row=tbody.insertRow()
      const th=node('th','resource',name);th.scope='row';row.append(th)
      for(const date of columns){
        const td=row.insertCell()
        for(const t of ordered){
          if(t.day!==date.id||!t.resources.includes(resource))continue
          const pick=button('slot','',()=>edit(t.id))
          pick.dataset.id=t.id
          pick.append(node('span','time',span(t)),node('span','name',t.title))
          pick.setAttribute('aria-label',[t.title,date.label,span(t),...t.resources.map(s=>names.get(s))].join(', '))
          if(t.id===editing)pick.setAttribute('aria-current','true')
          pick.disabled=!form.hidden
          td.append(pick)
          if(!origins.has(t.id))origins.set(t.id,pick)
        }
        if(!td.childElementCount)td.append(node('span','free','–'))
      }
    }
    board.replaceChildren(table)
    undo.disabled=!previous||!form.hidden
    add.disabled=!form.hidden
    compactDay.disabled=!form.hidden
  }
  compactDay.addEventListener('change',draw)
  function edit(id) {
    if(!form.hidden)return
    const t=rows.find(t=>t.id===id)
    const first=resources[0].id
    const duration=Math.min(60,close-open)
    const seed={day:compactDay.value,start:open,end:open+duration,resources:[first]}
    const start=t?.start??nextSlot(rows,seed,close)??open
    editing=t?.id
    what.value=t?.title??''
    day.value=t?.day??compactDay.value
    at.value=minutes(start)
    howLong.value=String(t?t.end-t.start:duration)
    for(const [s,n] of picks)n.checked=t?t.resources.includes(s):s===first
    message.textContent=''
    form.hidden=false
    verify();draw();what.focus()
  }
  function verify() {
    // Blur can dispatch change between pointerdown and click. Keep the
    // pressed target mounted and enabled when the verdict is unchanged.
    alternative=null
    const [hour,min]=at.value.split(':').map(Number)
    const start=hour*60+min
    const end=start+howLong.valueAsNumber
    const selected=[...picks].filter(([,n])=>n.checked).map(([v])=>v)
    if(!selected.length||!axes.has(day.value)||!Number.isInteger(start)||!Number.isInteger(end)||start<open||start>=end||end>close) {
      save.disabled=true;suggest.hidden=true
      verdict.textContent=label.invalid;delete verdict.dataset.state;return
    }
    const candidate={day:day.value,start,end,title:what.value.trim(),resources:selected}
    const busy=conflicts(rows,candidate,editing)
    verdict.dataset.state=busy.length?'busy':'free'
    if(busy.length) {
      save.disabled=true
      const parts=busy.map(t=>{
        const same=t.resources.filter(id=>selected.includes(id)).map(id=>names.get(id))
        return same.join(', ')+' · '+span(t)+' · '+t.title
      })
      verdict.textContent=label.collision+' — '+parts.join(' / ')
      alternative=nextSlot(rows,candidate,close,editing)
      suggest.hidden=alternative===null
      if(alternative===null)verdict.append(doc.createTextNode(' · '+label.unavailable))
      else {
        const name=label.use+' '+span({start:alternative,end:alternative+end-start})
        if(name!==suggest.textContent)suggest.textContent=name
      }
      return
    }
    verdict.textContent=label.available+' · '+span(candidate)
    suggest.hidden=true
    save.disabled=!candidate.title
    if(!candidate.title)return
    return candidate
  }
  function dismiss(id) {
    editing=undefined
    form.hidden=true
    draw()
    ;(origins.get(id)??add).focus()
  }
  function issueId() {
    let n
    do n='local-'+(++counter)
    while(ids.has(n))
    ids.add(n)
    return n
  }
  const snapshot=()=>rows.map(clone)
  form.addEventListener('submit',e=>{
    e.preventDefault()
    if(form.hidden)return
    const t=verify()
    if(!t)return
    t.id=editing??issueId()
    previous={rows,day:compactDay.value,id:editing}
    rows=editing?rows.map(r=>r.id===editing?t:r):[...rows,t]
    compactDay.value=t.day
    message.textContent=[label.saved,t.title,axes.get(t.day),span(t)].join(' · ')
    dismiss(t.id)
    onChange?.(snapshot(),'save')
  })
  function revert(){
    if(!form.hidden||!previous)return
    const prior=previous
    previous=undefined
    rows=prior.rows
    compactDay.value=prior.day
    message.textContent=label.undone
    dismiss(prior.id)
    onChange?.(snapshot(),'undo')
  }
  form.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();dismiss(editing)}
  })
  form.addEventListener('input',verify)
  form.addEventListener('change',e=>{
    if(e.target===day||e.target.type==='checkbox')verify()
  })
  function size() {
    const small=days.length>1&&ui.clientWidth<146+days.length*132
    if(compact===small&&board.firstChild)return
    const origin=board.contains(doc.activeElement)?doc.activeElement.dataset.id:undefined
    const date=rows.find(t=>t.id===origin)?.day
    if (date)compactDay.value=date
    compact=small
    compactDay.hidden=!compact
    ui.dataset.compact=String(compact)
    draw()
    if(origin)origins.get(origin)?.focus({preventScroll:true})
  }
  size()
  const observer=new doc.defaultView.ResizeObserver(size)
  observer.observe(ui)
  ready?.({snapshot})
  return ()=>{observer.disconnect();ui.remove()}
}
