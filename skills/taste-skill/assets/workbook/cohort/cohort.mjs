// Rates for groups observed on a common, equally spaced axis. Null is
// unobserved, zero is measured. All counts refer to distinct eligible units.
const alive=new WeakMap()
const natural=n=>Number.isSafeInteger(n)&&n>=0
export function rates({axis,groups}){
  const valid=s=>typeof s==='string'&&s.trim()
  if(!Array.isArray(axis)||axis.length<2||new Set(axis).size!==axis.length||!Array.from(axis).every(valid))throw Error('Label distinct, equally spaced observations.')
  if(!Array.isArray(groups)||!groups.length)throw Error('Supply at least one group.')
  const ids=new Set()
  const data=Array.from(groups,group=>{
    const {id,name,base,counts}=group||{}
    if(!valid(id)||!valid(name)||ids.has(id))throw Error('Use a name and a distinct ID for each group.')
    ids.add(id)
    const vector=Array.isArray(counts)||ArrayBuffer.isView(counts)&&Number.isInteger(counts.length)
    const readings=vector&&counts.length===axis.length?Array.from(counts):null
    if(!natural(base)||base===0||!readings?.every(n=>n===null||natural(n)&&n<=base))throw Error('Check the denominator and observed counts. Mark unavailable readings with null.')
    return {id,name,base,counts:readings}
  })
  const times=[...axis]
  function inspect(index,selection=ids){
    if(!natural(index)||index>=times.length)throw Error('Choose an observed position on the axis.')
    const selected=new Set(selection)
    for(const id of selected)if(!ids.has(id))throw Error('Unknown group.')
    const rows=[]
    let count=0,base=0,included=0
    for(const row of data){
      if(!selected.has(row.id))continue
      const value=row.counts[index]
      if(value!==null){
        count+=value;base+=row.base;included++
        if(!natural(base))throw Error('The combined population exceeds numeric precision.')
      }
      rows.push({id:row.id,name:row.name,base:row.base,count:value,rate:value===null?null:value/row.base})
    }
    return {
      index,time:times[index],rows,
      aggregate:{included,total:rows.length,base,count:base?count:null,rate:base?count/base:null}
    }
  }
  return {inspect,series:(selection=ids)=>{const subset=[...selection];return times.map((_,i)=>inspect(i,subset))}}
}

const english={previous:'Previous point',next:'Next point',population:'Group',eligible:'Eligible',
  measured:'Observed',rate:'Rate',unavailable:'Unavailable',pooled:'Combined',points:'Choose a time',
  coverage:(n,total)=>n+' of '+total+' groups measured',table:'Values at the selected time'}

export function mount(root,options){
  const {axis,groups,title,windowLabel,onPoint,locale='en',pool=false,legend}=options
  if(!title?.trim()||!windowLabel?.trim())throw Error('Name the reading and the common observation window.')
  if(groups.length>4)throw Error('Choose up to four series. Filter a larger set before drawing.')
  const {inspect,series}=rates(options)
  const data=series()
  const labels={...english,...options.labels}
  const numbers=new Intl.NumberFormat(locale)
  const percent=new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:1})
  const integer=n=>n===null?'—':numbers.format(n)
  const ratio=n=>n===null?labels.unavailable:percent.format(n)
  const doc=root.ownerDocument
  let at=options.index??0
  inspect(at)
  alive.get(root)?.()
  function element(parent,tag,cls,label){
    const node=doc.createElement(tag)
    if(cls)node.className='wc-'+cls
    if(label!=null)node.textContent=label
    parent.append(node)
    return node
  }
  const shell=element(root,'section','root')
  shell.setAttribute('aria-label',title)
  const head=element(shell,'div','head')
  const description=element(head,'div')
  element(description,'strong','title',title)
  element(description,'div','window',windowLabel)
  const steps=element(head,'div','steps')
  const prev=element(steps,'button','button','←')
  const when=element(steps,'span','when')
  const next=element(steps,'button','button','→')
  for(const [button,label,d] of [[prev,labels.previous,-1],[next,labels.next,1]]){
    button.type='button';button.setAttribute('aria-label',label)
    button.onclick=()=>change(at+d)
  }
  const graph=element(shell,'div','graph')
  const marks=element(graph,'div','plot')
  function svgEl(parent,name,attributes){
    const node=doc.createElementNS('http://www.w3.org/2000/svg',name)
    for(const [k,v] of Object.entries(attributes))node.setAttribute(k,v)
    parent.append(node);return node
  }
  for(const tick of [0,.25,.5,.75,1]){
    const label=element(graph,'span','tick',ratio(tick));label.style.bottom=tick*100+'%'
    const line=element(marks,'i','grid');line.style.bottom=tick*100+'%'
  }
  const plot=svgEl(marks,'svg',{viewBox:'0 0 1000 300',preserveAspectRatio:'none','aria-hidden':'true'})
  const dash=['','9 5','2 4','12 4 2 4']
  const tint=i=>'var(--wc-'+(i+1)+')'
  const pin=element(marks,'i','pin')
  const x=i=>i/(axis.length-1)
  const dots=groups.map((group,i)=>{
    const points=data.map(p=>p.rows[i].rate)
    let path=''
    for(const [j,value] of points.entries()){
      if(value===null)continue
      const alone=points[j-1]==null&&points[j+1]==null
      if(alone){
        const isolated=element(marks,'i','dot')
        isolated.style.cssText='left:'+x(j)*100+'%;bottom:'+value*100+'%;color:'+tint(i)
      }
      path+=(points[j-1]==null?'M':'L')+x(j)*1000+' '+(1-value)*300+' '
    }
    if(path)svgEl(plot,'path',{d:path,stroke:tint(i),fill:'none','stroke-dasharray':dash[i]||'none',
      'stroke-linecap':'round','stroke-linejoin':'round','stroke-width':2.2,'vector-effect':'non-scaling-stroke'})
    const dot=element(marks,'i','dot')
    dot.style.color=tint(i)
    return dot
  })
  const pointer=element(marks,'div','cursor')
  pointer.setAttribute('role','slider')
  pointer.setAttribute('aria-label',labels.points)
  pointer.setAttribute('aria-valuemin','0')
  pointer.setAttribute('aria-valuemax',String(axis.length-1))
  pointer.tabIndex=0
  pointer.onkeydown=e=>{
    const jump=Math.max(1,Math.round(axis.length/10))
    const actions={ArrowLeft:at-1,ArrowRight:at+1,ArrowUp:at+1,ArrowDown:at-1,Home:0,End:axis.length-1,PageUp:at+jump,PageDown:at-jump}
    if(Object.hasOwn(actions,e.key)){e.preventDefault();change(actions[e.key])}
  }
  const choose=e=>{
    const box=pointer.getBoundingClientRect()
    if(box.width>0)change(Math.round((e.clientX-box.left)/box.width*(axis.length-1)))
  }
  // A scroll can begin anywhere on the plot. A touch becomes a selection
  // only on a deliberate tap or once motion clearly follows the time axis.
  let drag=null
  pointer.onpointerdown=e=>{
    if(e.button||!e.isPrimary||drag)return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,kind:e.pointerType==='touch'?'wait':'seek'}
    pointer.setPointerCapture(e.pointerId)
    if(drag.kind==='seek'){pointer.focus({preventScroll:true});choose(e)}
  }
  function direction(e){
    if(drag.kind!=='wait')return
    const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y)
    if(Math.max(dx,dy)<8)return
    drag.kind=dx>1.3*dy?'seek':'scroll'
  }
  pointer.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    direction(e)
    if(drag.kind==='seek')choose(e)
  }
  pointer.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    direction(e)
    const select=drag.kind!=='scroll'
    drag=null
    if(select){pointer.focus({preventScroll:true});choose(e)}
  }
  pointer.onpointercancel=pointer.onlostpointercapture=e=>{
    if(drag?.id===e.pointerId)drag=null
  }
  const range=element(shell,'div','range')
  element(range,'span','',axis[0]);element(range,'span','',axis.at(-1))
  const wrap=element(shell,'div','wrap')
  const table=element(wrap,'table')
  const cap=element(table,'caption','sr')
  const header=element(element(table,'thead'),'tr')
  for(const name of [labels.population,labels.measured,labels.eligible,labels.rate])element(header,'th','',name).scope='col'
  const body=element(table,'tbody')
  const cells=groups.map((group,i)=>{
    const row=element(body,'tr')
    const name=element(row,'th')
    name.scope='row'
    const key=svgEl(name,'svg',{width:20,height:10,'aria-hidden':'true'})
    svgEl(key,'path',{d:'M0 5H20',stroke:tint(i),'stroke-width':2.5,'stroke-dasharray':dash[i]||'none'})
    element(name,'span','',legend?legend(group):group.name)
    return [element(row,'td'),element(row,'td'),element(row,'td')]
  })
  if(pool){
    const foot=element(element(table,'tfoot'),'tr')
    element(foot,'th','',labels.pooled).scope='row'
    cells.push([element(foot,'td'),element(foot,'td'),element(foot,'td')])
  }
  const scope=element(shell,'div','coverage')
  const status=element(shell,'span','sr')
  status.setAttribute('role','status')
  function change(index,initial=false){
    if(!Number.isInteger(index))throw Error('Use an integer point index.')
    const i=Math.max(0,Math.min(axis.length-1,index))
    if(i===at&&!initial)return
    at=i
    const {rows,time,aggregate}=data[i]
    when.textContent=time;cap.textContent=labels.table+' · '+time
    prev.setAttribute('aria-disabled',String(i===0))
    next.setAttribute('aria-disabled',String(i===axis.length-1))
    const speech=time+' · '+rows.map(row=>row.name+' '+ratio(row.rate)).join(', ')
    pointer.setAttribute('aria-valuenow',String(i));pointer.setAttribute('aria-valuetext',speech)
    if(doc.activeElement!==pointer)status.textContent=speech
    pin.style.left=x(i)*100+'%'
    dots.forEach((dot,j)=>{
      const value=rows[j].rate
      dot.hidden=value===null
      dot.style.left=pin.style.left
      if(value!==null)dot.style.bottom=value*100+'%'
    })
    cells.forEach(([value,base,rate],j)=>{
      const row=rows[j]||aggregate
      value.textContent=integer(row.count)
      base.textContent=integer(row.base)
      rate.textContent=ratio(row.rate)
    })
    scope.textContent=labels.coverage(aggregate.included,aggregate.total)
    if(!initial)onPoint?.(inspect(i))
  }
  change(at,true)
  const dispose=()=>{if(alive.get(root)===dispose){alive.delete(root);shell.remove()}}
  alive.set(root,dispose)
  options.ready?.({at:()=>inspect(at),select:i=>change(i)})
  return dispose
}
