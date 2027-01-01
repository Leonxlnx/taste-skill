// Compare additive amounts in one unit. Pair by group ID and aligned date
// before summing. Source amounts are safe integers, e.g. cents or watt-hours.
const label=x=>typeof x==='string'&&x.trim().length>0
const valid=n=>n===null||Number.isSafeInteger(n)
function exact(n) {
  if(!Number.isSafeInteger(n))throw Error('The combined amount exceeds the safe integer range.')
  return n
}
const base=()=>({current:0,previous:0,matched:0,expected:0,unfinished:0,missing:0})
function outcome(a){
  const {current,previous,matched}=a
  const change=matched?exact(current-previous):null
  return {...a,current:matched?current:null,previous:matched?previous:null,change,
    fraction:matched&&previous>0?change/previous:null}
}
function include(target,v){
  for(const key of ['current','previous','matched','expected','unfinished','missing'])
    target[key]=exact(target[key]+v[key])
}
export function breakdown({periods,groups}){
  if(!Array.isArray(periods)||!periods.length)throw Error('Supply paired period labels.')
  const names=new Set()
  const dates=Array.from(periods,p=>{
    if(!p||!label(p.id)||names.has(p.id)||!label(p.current)||!label(p.previous)||
      p.unfinished!==undefined&&typeof p.unfinished!=='boolean')throw Error('Give each date pair distinct identification and two labels.')
    names.add(p.id)
    return {id:p.id,current:p.current,previous:p.previous,unfinished:p.unfinished===true}
  })
  if(!Array.isArray(groups)||!groups.length)throw Error('Supply at least one group.')
  const dataset=new Map()
  for(const item of groups){
    if(!item||!label(item.id)||!label(item.name)||dataset.has(item.id))throw Error('Use distinct group IDs and readable names.')
    const {id,name,current,previous}=item
    for(const a of [current,previous]){
      if(!Array.isArray(a)||a.length!==dates.length||!Array.from(a).every(valid))
        throw Error('Supply one integer or null per group and period on both sides.')
    }
    dataset.set(id,{id,name,current:current.slice(),previous:previous.slice()})
  }
  function selected(selection){
    if(selection===undefined)return [...dataset.values()]
    if(typeof selection==='string'||typeof selection?.[Symbol.iterator]!=='function')throw Error('Use an iterable of group IDs.')
    const ids=new Set(selection)
    return Array.from(ids,id=>{
      if(!dataset.has(id))throw Error('Unknown group.')
      return dataset.get(id)
    })
  }
  function range(index){
    if(index===null)return [0,dates.length]
    if(!Number.isSafeInteger(index)||index<0||index>=dates.length)throw Error('Choose a valid period index.')
    return [index,index+1]
  }
  function measure(index,subset,detail){
    const [start,end]=range(index)
    const total=base(),rows=[]
    for(const group of subset){
      const row=base()
      for(let j=start;j<end;j++){
        const a=group.current[j],b=group.previous[j]
        row.expected++
        if(dates[j].unfinished){row.unfinished++;continue}
        if(a===null||b===null){row.missing++;continue}
        row.current=exact(row.current+a)
        row.previous=exact(row.previous+b)
        row.matched++
      }
      include(total,row)
      if(detail)rows.push({id:group.id,name:group.name,...outcome(row)})
    }
    return {index,period:index===null?null:{...dates[index]},...outcome(total),...(detail&&{rows})}
  }
  return {
    inspect(index=null,selection){return measure(index,selected(selection),true)},
    series(selection){
      const subset=selected(selection)
      return dates.map((_,i)=>measure(i,subset,false))
    },
    gaps(index=null,selection){
      const [start,end]=range(index)
      const skipped=[]
      for(const group of selected(selection)){
        for(let i=start;i<end;i++){
          const current=group.current[i],previous=group.previous[i],period=dates[i]
          if(period.unfinished||current===null||previous===null)
            skipped.push({id:group.id,name:group.name,index:i,period:{...period},current,previous,
              reason:period.unfinished?'unfinished':current===null&&previous===null?'both':current===null?'current':'previous'})
        }
      }
      return skipped
    }
  }
}

const alive=new WeakMap()
const defaults={
  all:'Full period', compare:'Inspect date pair', current:'Current', previous:'Previous',
  change:'Change', group:'Group', uncovered:'Not compared', unfinished:'In progress',
  missing:'No reading', blank:'No matching pair',
  coverage:(n,total)=>n+' of '+total+' matched',
  detail:(_name,n,total)=>n+' of '+total+' matched',
  range:(a,b)=>a+' / '+b
}
export function mount(root,options){
  const {title,currentLabel,previousLabel,locale='en',onPoint,onGroup,ready}=options
  if(![title,currentLabel,previousLabel].every(label))throw Error('Label the measure and both comparison windows.')
  const model=breakdown(options)
  const series=model.series(),n=series.length
  const labels={...defaults,...options.labels}
  const number=new Intl.NumberFormat(locale)
  const format=options.format||((v)=>number.format(v))
  const short=options.tick||format
  const amount=v=>v===null?'—':String(format(v))
  const delta=v=>v===null?'—':(v>0?'+':'')+String(format(v))
  const choices=series.map(({period:p})=>String(labels.range(p.current,p.previous)))
  const doc=root.ownerDocument
  function add(parent,tag,cls,content){
    const el=doc.createElement(tag)
    if(cls)el.className='wd-'+cls
    if(content!==undefined)el.textContent=String(content)
    parent.append(el)
    return el
  }
  function svg(parent,tag,attrs){
    const el=doc.createElementNS('http://www.w3.org/2000/svg',tag)
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v))
    parent.append(el)
    return el
  }
  const initial=options.index??null
  model.inspect(initial)
  alive.get(root)?.()
  let selected=initial,disposed=false
  const shell=add(root,'div','root')
  const header=add(shell,'div','header')
  add(header,'strong','title',title)
  const pick=add(header,'span','pick')
  const date=add(pick,'select','date')
  date.setAttribute('aria-label',labels.compare)
  add(date,'option','',labels.all).value=''
  choices.forEach((value,i)=>{add(date,'option','',value).value=String(i)})
  date.onchange=()=>show(date.value===''?null:Number(date.value))
  if(n<2)pick.hidden=true

  const values=add(shell,'dl','summary')
  const totals=['current','previous','change'].map(key=>{
    const col=add(values,'div',key)
    const label=add(col,'dt','',labels[key])
    const value=add(col,'dd')
    return {label,value}
  })
  const note=add(shell,'div','note')
  note.setAttribute('role','status')
  const table=add(shell,'table','table')
  const caption=add(table,'caption','sr',title)
  const head=add(add(table,'thead'),'tr')
  head.setAttribute('role','row')
  table.setAttribute('role','table')
  for(const key of ['group','current','previous','change']){
    const th=add(head,'th','',labels[key])
    th.scope='col'
    th.setAttribute('role','columnheader')
  }
  const body=add(table,'tbody')
  body.setAttribute('role','rowgroup')
  const skipped=add(shell,'details','excluded')
  const explain=add(skipped,'summary')
  const gapList=add(skipped,'ul')
  let mark=()=>{}
  const x=i=>n<2?50:100*i/(n-1)
  if(n>1){
    const box=add(shell,'div','plot')
    shell.insertBefore(box,table)
    const ticks=add(box,'div','labels')
    const graph=add(box,'div','graph')
    box.setAttribute('aria-hidden','true')
    let min=0,max=0
    for(const row of series)for(const y of [row.current,row.previous]){
      if(y!==null){min=Math.min(min,y);max=Math.max(max,y)}
    }
    const span=max-min||1
    const unit=10**Math.floor(Math.log10(span/3))
    const step=[1,2,2.5,5,10].map(v=>Math.max(1,Math.ceil(v*unit))).find(v=>v>=span/4)||span
    const lo=Math.floor(min/step)*step,hi=Math.ceil(max/step)*step
    const height=hi-lo||step
    const y=v=>100*(hi-v)/height
    const lines=svg(graph,'svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none'})
    const path=(d,cls)=>svg(lines,'path',{d,class:'wd-'+cls,fill:'none','vector-effect':'non-scaling-stroke'})
    if(min!==max){
      for(let i=0;i<=Math.round(height/step);i++){
        const val=hi-i*step
        const l=add(ticks,'span','',short(val))
        l.style.top=y(val)+'%'
        path('M0 '+y(val)+' H100',val?'guide':'zero')
      }
    }else{
      add(ticks,'span','',short(0)).style.top='100%'
      path('M0 100 H100','zero')
    }
    const localY=v=>min===max?100:y(v)
    for(const key of ['previous','current']){
      let d='',pen=false
      series.forEach((row,i)=>{
        if(row[key]===null){pen=false;return}
        d+=(pen?' L':' M')+x(i)+' '+localY(row[key])
        if(!pen&&(series[i+1]?.[key]??null)===null){
          const dot=add(graph,'span','isolated')
          dot.classList.add('wd-'+key)
          dot.style.left=x(i)+'%';dot.style.top=localY(row[key])+'%'
        }
        pen=true
      })
      if(d)path(d.trim(),key)
    }
    for(const point of series){
      if(point.matched<point.expected){
        const flag=add(graph,'span','partial')
        flag.style.left=x(point.index)+'%'
      }
    }
    const first=add(box,'div','ends')
    add(first,'span','',series[0].period.current)
    add(first,'span','',series[n-1].period.current)
    const pin=add(graph,'span','pin')
    const dots=['current','previous'].map(key=>{
      const dot=add(pin,'i',key)
      return [key,dot]
    })
    graph.onclick=event=>{
      const rect=graph.getBoundingClientRect()
      if(rect.width>0){
        const id=Math.min(n-1,Math.max(0,Math.round((event.clientX-rect.left)/rect.width*(n-1))))
        show(id===selected?null:id)
      }
    }
    mark=index=>{
      pin.hidden=index===null
      if(index===null)return
      pin.style.left=x(index)+'%'
      for(const [key,dot] of dots){
        const value=series[index][key]
        dot.hidden=value===null
        if(value!==null)dot.style.top=localY(value)+'%'
      }
    }
  }
  let listed=false
  function listGaps(){
    if(!skipped.open||skipped.hidden||listed)return
    for(const gap of model.gaps(selected)){
      const {name,period,reason}=gap
      const part=reason==='current'?period.current:reason==='previous'?period.previous:choices[gap.index]
      const text=reason==='unfinished'?labels.unfinished:labels.missing
      const item=add(gapList,'li')
      add(item,'span','',name)
      add(item,'span','',part+' · '+text)
    }
    listed=true
  }
  skipped.ontoggle=listGaps
  const lines=options.groups.map(group=>{
    const tr=add(body,'tr')
    tr.setAttribute('role','row')
    const th=add(tr,'th')
    th.scope='row'
    th.setAttribute('role','rowheader')
    if(onGroup){
      const open=add(th,'button','inspect',group.name)
      open.type='button'
      const key=group.id
      open.onclick=()=>{
        if(disposed)return
        const data=model.inspect(selected)
        onGroup(data.rows.find(row=>row.id===key),data)
      }
    }else add(th,'span','',group.name)
    const detail=add(th,'small','row-note')
    const cells=['current','previous','change'].map(key=>{
      const td=add(tr,'td',key)
      td.setAttribute('role','cell')
      return td
    })
    const last=add(cells[2],'div','diff')
    const track=add(last,'span','track')
    track.setAttribute('aria-hidden','true')
    const bar=add(track,'i')
    return {detail,cells,track,bar,result:add(last,'span')}
  })
  function show(index,notify=true){
    if(disposed)return
    const data=model.inspect(index)
    const {period,current,previous,change,matched,expected,rows}=data
    selected=data.index
    mark(selected)
    date.value=selected===null?'':String(selected)
    totals[0].label.textContent=period?.current??currentLabel
    totals[1].label.textContent=period?.previous??previousLabel
    totals[0].value.textContent=amount(current)
    totals[1].value.textContent=amount(previous)
    totals[2].value.textContent=delta(change)
    const context=selected===null?labels.all:choices[selected]
    caption.textContent=title+' · '+context
    const covered=matched?labels.coverage(matched,expected):labels.blank
    note.textContent=covered
    note.classList.toggle('wd-warning',matched!==expected)
    add(note,'span','sr',' '+context+' · '+labels.change+' '+delta(change))
    let max=0
    for(const row of rows)max=Math.max(max,Math.abs(row.change??0))
    rows.forEach((row,i)=>{
      const {detail,cells,track,bar,result}=lines[i]
      const {name,matched,expected,change}=row
      detail.hidden=matched===expected
      if(!detail.hidden)detail.textContent=matched?labels.detail(name,matched,expected):labels.blank
      cells[0].textContent=amount(row.current)
      cells[1].textContent=amount(row.previous)
      result.textContent=delta(change)
      track.hidden=change===null||max===0
      const len=max===0?0:50*Math.abs(change??0)/max
      bar.style.left=(change<0?50-len:50)+'%'
      bar.style.width=len+'%'
      bar.classList.toggle('wd-minus',change<0)
    })
    skipped.hidden=matched===expected
    if(skipped.hidden)skipped.open=false
    explain.textContent=labels.uncovered+' ('+number.format(expected-matched)+')'
    gapList.replaceChildren()
    listed=false
    listGaps()
    if(notify)onPoint?.(data)
  }
  function dispose(){
    if(disposed)return
    disposed=true
    shell.remove()
    alive.delete(root)
  }
  alive.set(root,dispose)
  try {
    show(initial,false)
    ready?.({at:()=>model.inspect(selected),select:index=>show(index??null)})
  }catch(error){dispose();throw error}
  return dispose
}
