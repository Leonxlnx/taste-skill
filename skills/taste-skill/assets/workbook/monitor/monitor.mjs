// Exact observed durations in milliseconds, grouped by frequency. These
// are NOT cumulative buckets or quantiles that have already been computed.
const text=value=>typeof value==='string'&&value.trim().length>0
const instant=value=>Number.isSafeInteger(value)&&Math.abs(value)<=8.64e15
const whole=value=>Number.isSafeInteger(value)&&value>=0
const plus=(a,b)=>{
  const n=a+b
  if(!whole(n))throw Error('Request count outside the safe integer range.')
  return n
}
function distribution(pairs){
  if(!Array.isArray(pairs))throw Error('Supply an array of [duration in ms, frequency].')
  const bins=new Map()
  let calls=0
  for(const entry of pairs){
    if(!Array.isArray(entry)||entry.length!==2)throw Error('Expected [duration in ms, frequency].')
    const [ms,n]=entry
    if(!Number.isFinite(ms)||ms<0||!whole(n)||n===0)throw Error('Use finite nonnegative durations and positive whole frequencies.')
    bins.set(ms,plus(bins.get(ms)??0,n))
    calls=plus(calls,n)
  }
  return {calls,bins}
}
// Nearest rank over the union of observations. Avoid multiplying the
// integer total by 95 when it is already close to MAX_SAFE_INTEGER.
function nearest(bins,calls,p){
  if(!calls)return null
  let rank=Math.floor(calls/100)*p+Math.ceil((calls%100)*p/100)
  for(const [ms,n] of [...bins].sort((a,b)=>a[0]-b[0])){
    rank-=n
    if(rank<=0)return ms
  }
  throw Error('Inconsistent frequency table.')
}
const empty=Object.freeze({calls:null,failed:null,rate:null,latency:null})
function values(bins,calls,failed,p){
  return {calls,failed,rate:calls?failed/calls:null,latency:nearest(bins,calls,p)}
}
function reading({id,name,points},sample,p){
  const cell=points.get(sample)
  return Object.freeze({id,name,...(cell?values(cell.bins,cell.calls,cell.failed,p):empty)})
}
export function monitor({start,step,count,routes,percentile=95}){
  if(!instant(start)||start%1000!==0||!whole(step)||step<1000||step%1000!==0||
     !whole(count)||count<1||count>10000||!Number.isSafeInteger(count*step)||!instant(start+count*step))
    throw Error('Use an epoch start, an interval in milliseconds (both whole seconds) and 1 to 10000 intervals.')
  if(!Number.isInteger(percentile)||percentile<1||percentile>100)
    throw Error('Use a whole percentile between 1 and 100.')
  if(!Array.isArray(routes)||routes.length===0)throw Error('Supply at least one route.')
  const end=start+step*count
  const aligned=at=>instant(at)&&at>=start&&at<end&&(at-start)%step===0
  const byKey=new Map()
  for(const route of routes){
    if(!route||!text(route.id)||!text(route.name)||byKey.has(route.id)||!Array.isArray(route.points))
      throw Error('Supply unique route IDs, visible names and points.')
    const points=new Map()
    for(const point of route.points){
      if(!point||!aligned(point.at)||points.has(point.at))throw Error('Expected one aligned reading per route and time inside the window.')
      const {bins,calls}=distribution(point.durations)
      if(!whole(point.failed)||point.failed>calls)throw Error('A failed count must be between zero and the request count.')
      points.set(point.at,{bins,calls,failed:point.failed})
    }
    byKey.set(route.id,{name:route.name,id:route.id,points})
  }
  function scope(keys){
    if(keys===undefined)return [...byKey.values()]
    if(keys===null||typeof keys==='string'||typeof keys?.[Symbol.iterator]!=='function')throw Error('Supply an iterable of route IDs.')
    const result=Array.from(new Set(keys),id=>{
      const group=byKey.get(id)
      if(!group)throw Error('Unknown route.')
      return group
    })
    if(!result.length)throw Error('Select at least one route.')
    return result
  }
  function frame(at,selected){
    let reported=0,calls=0,failed=0
    const bins=new Map()
    for(const route of selected){
      const cell=route.points.get(at)
      if(!cell)continue
      reported++
      calls=plus(calls,cell.calls)
      failed=plus(failed,cell.failed)
      for(const [ms,n] of cell.bins)bins.set(ms,plus(bins.get(ms)??0,n))
    }
    const expected=selected.length
    const state=reported===0?'missing':reported<expected?'partial':calls?'measured':'idle'
    return {at,end:at+step,percentile,reported,expected,state,
      ...(reported===expected?values(bins,calls,failed,percentile):empty)}
  }
  return Object.freeze({
    start,end,step,count,percentile,
    includes:aligned,
    series(keys){
      const selected=scope(keys)
      return Array.from({length:count},(_,i)=>frame(start+step*i,selected))
    },
    inspect(at,keys){
      if(!aligned(at))throw Error('Select the start of an interval in this window.')
      const selected=scope(keys)
      return {...frame(at,selected),rows:selected.map(route=>reading(route,at,percentile))}
    }
  })
}

const mounted=new WeakMap()
const defaultText={
  latency:'Latency',errors:'Server errors',calls:'Requests',failures:'Failed',scope:'Endpoint',
  earlier:'Previous interval',later:'Next interval',choose:'Inspect interval',latest:'Latest',
  held:'New window available. Keeping the time you were inspecting.',idle:'No requests',
  missing:'No reading',gaps:'Gaps mark missing, incomplete or idle intervals.',
  partial:(received,total)=>received+' of '+total+' endpoints reporting',
  counts:(bad,total)=>bad+' of '+total+' failed'
}

// The chart stays still during inspection. A real time selector and
// adjacent buttons offer the same choices as clicking either plot.
export function mount(root,options){
  const doc=root.ownerDocument
  const {title,locale,timeZone='UTC',labels={},onPoint,ready}=options
  if(!text(title))throw Error('Name the service being inspected.')
  const t={...defaultText,...labels}
  const when=new Intl.DateTimeFormat(locale,{month:'short',day:'numeric',year:'numeric',timeZone})
  const clock=new Intl.DateTimeFormat(locale,{timeZone,hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZoneName:'shortOffset'})
  const offset=at=>clock.formatToParts(at).find(t=>t.type==='timeZoneName')?.value
  let showSeconds=true,showZone=false
  const short=at=>clock.formatToParts(at).filter(part=>['hour','minute','second'].includes(part.type)).map(item=>item.value).slice(0,showSeconds?3:2).join(':')
  const moment=at=>short(at)+(showZone?' '+offset(at):'')
  const pair=(a,b)=>a+(showZone?' – ':'–')+b
  const fmt=new Intl.NumberFormat(locale,{maximumFractionDigits:2})
  const tiny=new Intl.NumberFormat(locale,{maximumSignificantDigits:3})
  const amount=v=>v!==null?fmt.format(v):'—'
  const duration=v=>v===null?'—':(v>0&&v<.01?tiny.format(v):amount(v))+' ms'
  const percent=new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:2})
  function rate(v){
    if(v===null)return '—'
    if(v>0&&v<.0001)return '<'+percent.format(.0001)
    if(v<1&&v>.9999)return '>'+percent.format(.9999)
    return percent.format(v)
  }
  const timeLabel=at=>when.format(at)+' · '+moment(at)
  const describe=d=>d.state==='partial'?t.partial(d.reported,d.expected):
    d.state==='missing'?t.missing:d.state==='idle'?t.idle:t.counts(amount(d.failed),amount(d.calls))
  const announce=detail=>[
    describe(detail),t.latency+' p'+detail.percentile+' '+duration(detail.latency),
    t.errors+' '+rate(detail.rate)
  ].join(' · ')
  const node=(parent,tag,cls,value)=>{
    const el=doc.createElement(tag)
    el.className='wm-'+cls
    if(value!==undefined)el.textContent=String(value)
    parent.append(el)
    return el
  }
  const draw=(parent,tag,props)=>{
    const el=doc.createElementNS('http://www.w3.org/2000/svg',tag)
    for(const [key,value] of Object.entries(props))el.setAttribute(key,String(value))
    parent.append(el)
    return el
  }
  function button(parent,cls,word,action,hint){
    const btn=node(parent,'button',cls,word)
    btn.type='button'
    if(hint){btn.setAttribute('aria-label',hint); btn.title=hint}
    btn.addEventListener('click',action)
    return btn
  }
  function dataset(input){
    const clockwork=monitor(input)
    if(clockwork.count>720)throw Error('Provide at most 720 displayed intervals. Pool source distributions first.')
    return {model:clockwork,frames:clockwork.series()}
  }
  let live=dataset(options),pending=null
  let selected=options.at??live.model.end-live.model.step
  if(!live.model.includes(selected))throw Error('Initial selection is outside the data.')
  let gone=false
  const shell=doc.createElement('section')
  shell.className='wm-root'
  shell.setAttribute('aria-label',title)
  const header=node(shell,'div','header')
  const heading=node(header,'div','heading')
  node(heading,'strong','title',title)
  const span=node(heading,'div','period')
  const nav=node(header,'div','nav')
  const previous=button(nav,'prev','←',()=>move(-1),t.earlier)
  const select=node(nav,'select','select')
  select.setAttribute('aria-label',t.choose)
  select.addEventListener('change',()=>show(Number(select.value)))
  const next=button(nav,'next','→',()=>move(1),t.later)
  const last=button(nav,'latest',t.latest,()=>{
    if(!pending&&selected===live.model.end-live.model.step)return
    if(pending){live=pending;pending=null;paint()}
    show(live.model.end-live.model.step)
  })
  const held=node(shell,'div','held',t.held)
  held.setAttribute('role','status')
  const plots=node(shell,'div','plots')
  const info=node(plots,'div','legend')
  const measures={}
  for(const key of ['latency','rate']){
    const box=node(info,'div','measure')
    const label=node(box,'span','label')
    const value=node(box,'strong','value')
    measures[key]={label,value}
  }
  const plot=node(plots,'div','graphic')
  plot.setAttribute('aria-hidden','true')
  plot.dir='ltr'
  const svg=draw(plot,'svg',{viewBox:'0 0 1000 200',preserveAspectRatio:'none'})
  const timeLabels=node(plot,'div','times')
  const cursor=node(plot,'div','cursor')
  const marker=node(plot,'div','marker')
  const stamp=node(plot,'span','stamp')
  const hint=node(plot,'div','hint')
  const ticks=[]
  for(const key of ['latency','rate']){
    ticks.push(node(plot,'span','tick wm-'+key+'Max'))
    node(plot,'span','tick wm-'+key+'Base',key==='rate'?rate(0):amount(0))
  }
  const outcome=node(shell,'div','outcome')
  outcome.setAttribute('aria-live','polite')
  outcome.setAttribute('aria-atomic','true')
  const picked=node(outcome,'strong','selected')
  const summary=node(outcome,'span','summary')
  const description=node(outcome,'span','reader')
  summary.setAttribute('aria-hidden','true')
  const note=node(shell,'p','note',t.gaps)
  const table=node(shell,'table','table')
  const head=node(node(table,'thead','thead'),'tr','cols')
  const headers=[t.scope,t.calls,t.latency,t.failures,t.errors].map(word=>{
    const th=node(head,'th','th',word);th.scope='col';return th
  })
  const body=node(table,'tbody','body')
  // CSS grid on narrow screens can otherwise strip table associations.
  for(const [item,role] of [[table,'table'],[head.parentNode,'rowgroup'],[head,'row'],[body,'rowgroup'],...headers.map(th=>[th,'columnheader'])])
    item.setAttribute('role',role)
  let maxLatency
  function move(direction){
    if(gone)return
    const at=selected+direction*live.model.step
    if(live.model.includes(at))show(at)
  }
  function bin(event){
    const bounds=plot.getBoundingClientRect()
    return Math.min(live.frames.length-1,Math.max(0,Math.floor((event.clientX-bounds.left)/bounds.width*live.frames.length)))
  }
  function point(index){return (index+.5)/live.frames.length}
  function leave(){hint.hidden=true}
  plot.addEventListener('click',event=>show(live.frames[bin(event)].at))
  plot.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse')return
    const i=bin(event),m=live.frames[i]
    if(m.at===selected){leave();return}
    const x=point(i)
    hint.style.left=x*100+'%'
    hint.style.transform='translateX(-'+x*100+'%)'
    const time=when.format(live.model.start)===when.format(live.model.end-1)?moment(m.at):timeLabel(m.at)
    hint.textContent=time+' · '+(m.state==='measured'?duration(m.latency)+' · '+rate(m.rate):describe(m))
    hint.hidden=false
  })
  plot.addEventListener('pointerleave',leave)
  function paint(){
    const {frames,model}=live,n=frames.length
    const p='p'+model.percentile
    showSeconds=!!(model.step%60000||model.start%60000)
    const shift=offset(model.start)
    showZone=offset(model.end)!==shift||frames.some(m=>offset(m.at)!==shift)
    const long=when.format(model.start)!==when.format(model.end-1)
    nav.classList.toggle('wm-wide',showZone||long||showSeconds)
    const label=at=>long?timeLabel(at):moment(at)
    const last=when.format(model.start)!==when.format(model.end)?timeLabel(model.end):moment(model.end)
    span.textContent=pair(timeLabel(model.start),last)+' '+timeZone
    measures.latency.label.textContent=t.latency+' · '+p
    measures.rate.label.textContent=t.errors
    headers[2].textContent=p+' · ms'
    select.replaceChildren()
    for(const step of frames)node(select,'option','interval',label(step.at)).value=String(step.at)
    const hasReadings=frames.some(f=>f.state==='measured')
    const ms=Math.max(...frames.map(f=>f.latency??0))||1
    maxLatency=ms
    const pc=Math.max(...frames.map(f=>f.rate??0))||.01
    ticks[0].textContent=duration(ms)
    ticks[1].textContent=rate(pc)
    for(const tick of plot.querySelectorAll('.wm-tick'))tick.hidden=!hasReadings
    note.hidden=!frames.some(f=>f.state!=='measured')
    svg.replaceChildren()
    for(const y of [6,49,92,108,151,194])
      draw(svg,'line',{x1:0,x2:1000,y1:y,y2:y,class:'wm-guide'})
    const x=i=>point(i)*1000
    const y=i=>92-86*(frames[i].latency/ms)
    const measured=i=>frames[i]?.state==='measured'
    let points=[]
    function segment(){
      if(points.length>=2)draw(svg,'polyline',{points:points.join(' '),class:'wm-line'})
      points=[]
    }
    frames.forEach((f,i)=>{
      const w=1000/n
      if(!measured(i)){
        segment()
        draw(svg,'rect',{x:i*w,y:6,width:w,height:188,class:'wm-gap wm-'+f.state})
        return
      }
      points.push(x(i)+','+y(i))
      const h=86*(f.rate/pc)
      const width=Math.min(25,w*.68)
      draw(svg,'rect',{class:'wm-bar',x:x(i)-width/2,y:194-h,width,height:h})
      if(!measured(i-1)&&!measured(i+1))
        draw(svg,'line',{x1:x(i)-Math.min(4,w*.36),x2:x(i)+Math.min(4,w*.36),y1:y(i),y2:y(i),class:'wm-line'})
    })
    segment()
    timeLabels.replaceChildren()
    const first=node(timeLabels,'time','time',short(model.start))
    first.dateTime=new Date(model.start).toISOString()
    const end=node(timeLabels,'time','time',short(model.end))
    end.dateTime=new Date(model.end).toISOString()
    held.hidden=!pending
  }
  function show(at,notify=true){
    if(gone)return
    const detail=live.model.inspect(at)
    leave()
    selected=at
    const index=(selected-live.model.start)/live.model.step
    previous.setAttribute('aria-disabled',String(index===0))
    next.setAttribute('aria-disabled',String(index===live.frames.length-1))
    last.setAttribute('aria-disabled',String(!pending&&index===live.frames.length-1))
    cursor.style.left=point(index)*100+'%'
    select.value=String(selected)
    const x=point(index)*100
    stamp.textContent=moment(at)
    stamp.style.left=x+'%'
    stamp.style.transform='translateX(-'+x+'%)'
    marker.hidden=detail.latency===null
    if(!marker.hidden){
      marker.style.left=x+'%'
      marker.style.top=(92-86*(detail.latency/maxLatency))*.5+'%'
    }
    const a=when.format(live.model.start)===when.format(live.model.end-1)?moment(at):timeLabel(at)
    picked.textContent=pair(a,when.format(at)===when.format(detail.end)?moment(detail.end):timeLabel(detail.end))
    measures.latency.value.textContent=duration(detail.latency)
    measures.rate.value.textContent=rate(detail.rate)
    summary.textContent=describe(detail)
    description.textContent=detail.state==='measured'?announce(detail):describe(detail)
    body.replaceChildren()
    table.hidden=detail.state==='missing'
    for(const row of detail.rows){
      const tr=node(body,'tr','item')
      const th=node(tr,'th','name',row.name)
      th.scope='row'
      th.setAttribute('role','rowheader')
      tr.setAttribute('role','row')
      if(row.calls===null)node(th,'small','state',t.missing)
      else if(row.calls===0)node(th,'small','state',t.idle)
      const list=[amount(row.calls),row.latency===null?'—':duration(row.latency).slice(0,-3),amount(row.failed),rate(row.rate)]
      list.forEach((v,i)=>{
        const cell=node(tr,'td','cell')
        cell.setAttribute('role','cell')
        const hint=node(cell,'span','mini',headers[i+1].textContent)
        hint.setAttribute('aria-hidden','true')
        node(cell,'span','number',v)
      })
    }
    if(notify)onPoint?.(detail)
  }
  // An old cursor is never clamped by index into a different interval.
  function update(data){
    if(gone)return false
    const candidate=dataset(data)
    if(candidate.model.step!==live.model.step||!candidate.model.includes(selected)){
      pending=candidate;held.hidden=false
      last.setAttribute('aria-disabled','false')
      return false
    }
    live=candidate;pending=null
    paint();show(selected)
    return true
  }
  function dispose(){
    if(gone)return
    gone=true
    shell.remove()
    mounted.delete(root)
  }
  paint();show(selected,false)
  mounted.get(root)?.()
  mounted.set(root,dispose)
  root.append(shell)
  try{ready?.({at:()=>live.model.inspect(selected),select:at=>show(at),update})}
  catch(error){dispose();throw error}
  return dispose
}
