// Coordinates belong to the supplied drawing or map. Never infer its extent
// from the outermost records. The same image may be used for many filters.
const text=s=>typeof s==='string' && !!s.trim()
const time=t=>Number.isSafeInteger(t)&&Math.abs(t)<=8.64e15
const whole=x=>Number.isSafeInteger(x)&&x>=0
const pair=(p,x,y)=>Array.isArray(p)&&p.length===2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=x&&Math.abs(p[1])<=y
const between=x=>x>=0&&x<=1
const northing=lat=>Math.asinh(Math.tan(lat*Math.PI/180))
const limit=Math.atan(Math.sinh(Math.PI))*180/Math.PI

// Geographic bounds are [west, south, east, north] in degrees. A smaller
// east edge means the map crosses +180. A plan uses measured fractions.
export function projector(bounds){
  if(bounds==null)return point=>{
    if(!pair(point,1,1)||!point.every(between))throw Error('Use two fractions measured from the top left.')
    return {x:point[0],y:point[1]}
  }
  if(!Array.isArray(bounds)||bounds.length!==4||!bounds.every(Number.isFinite))throw Error('Supply the four map edges.')
  const [west,south,east,north]=bounds
  const span=east-west+(east<west?360:0)
  if(Math.abs(west)>180||Math.abs(east)>180||span<=0||south>=north||south< -limit-1e-8||north>limit+1e-8)throw Error('Invalid Web Mercator bounds.')
  const top=northing(north),height=top-northing(south)
  if(!(height>0))throw Error('Map has no height.')
  return point=>{
    if(!pair(point,180,90))throw Error('Use [longitude, latitude] in degrees.')
    const [lon,lat]=point
    let across=lon-west
    if(across<0)across+=360
    if(across===360&&span!==360)across=0
    if(across>span||lat<south||lat>north)return null
    return {x:across/span,y:(top-northing(lat))/height}
  }
}

function keys(list){
  if(!Array.isArray(list))throw Error('Expected locations.')
  const ids=new Set()
  for(const row of list){
    if(!text(row?.id)||ids.has(row.id))throw Error('Give each location a unique, stable ID.')
    ids.add(row.id)
  }
}
const compareId=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0

// Optional priority policy for a count that occupies a finite capacity.
// The cutoff and the target percentage refer to the same quantity, either
// available units or free spaces. Invalid observations never enter the queue.
export function capacityOrder(rows,{at,maxAgeMs,measure,belowOrEqual,target,rounding='up'}){
  if(!time(at)||!whole(maxAgeMs)||!['up','down'].includes(rounding)||!['available','space'].includes(measure)||
     !whole(belowOrEqual)||!whole(target)||target>100||target<=belowOrEqual)
    throw Error('Supply an observation time, maximum age, measured quantity and two increasing whole percentages.')
  keys(rows)
  const readings=rows.map(({id,count,capacity,measuredAt,closed=false})=>{
    if(typeof closed!=='boolean'||(capacity!=null&&(!whole(capacity)||!whole(capacity*100)))||(count!=null&&!whole(count))||
       (count!=null&&capacity!=null&&count>capacity)||(measuredAt!=null&&!time(measuredAt)))
      throw Error('Check count, capacity, time and closed state.')
    const state=closed?'closed':measuredAt==null||count==null||!capacity?'missing':
      measuredAt>at?'future':at-measuredAt>maxAgeMs?'stale':null
    if(state)return {id,state,value:null,need:null,rank:null,capacity}
    const value=measure==='available'?count:capacity-count
    const goal=(rounding==='up'?Math.ceil:Math.floor)(capacity*target/100)
    const due=value*100<=capacity*belowOrEqual&&goal>value
    return {id,state:due?'due':'within',value,capacity,rank:null,need:due?goal-value:0}
  })
  const due=readings.filter(x=>x.state==='due')
  due.sort((a,b)=>a.value-b.value||b.capacity-a.capacity||compareId(a,b))
  due.forEach((v,i)=>{v.rank=i+1})
  return [...due,...readings.filter(x=>x.state!=='due')].map(({capacity,...row})=>row)
}

// Keep actual points separate from the size of their hit areas. Only a
// button center can move inward at an edge. Group by proximity to a fixed
// center, never a transitive chain across the map.
export function targets(rows,width,height,size=44){
  if(![width,height,size].every(n=>Number.isFinite(n)&&n>0))throw Error('Measure the visible map before placing targets.')
  const d=Math.min(width,height,size),half=d/2,out=[]
  const fit=(n,max)=>Math.max(half,Math.min(max-half,n*max))
  for(const row of rows){
    if(!row.xy)continue
    const x=fit(row.xy.x,width),y=fit(row.xy.y,height)
    let target,closest=Infinity
    for(const t of out){
      const dx=Math.abs(t.x-x),dy=Math.abs(t.y-y)
      if(dx>=d||dy>=d)continue
      const dist=dx*dx+dy*dy
      if(dist<closest){closest=dist;target=t}
    }
    if(!target){target={x,y,ids:[]};out.push(target)}
    target.ids.push(row.id)
  }
  return out
}

const fold=s=>s.normalize('NFKD').toLowerCase().replace(/\p{Mark}+/gu,'').replaceAll('ß','ss')
export function locations({rows,bounds,selected}){
  const project=projector(bounds)
  function prepare(input){
    keys(input)
    const list=input.map(({id,name,area='',status,reading='',note='',marker='',rank=null,tone='neutral',point=null})=>{
      if(!text(name)||!text(status)||![area,reading,note,marker].every(s=>typeof s==='string')||Array.from(marker).length>4||
         !['neutral','attention','urgent','unknown'].includes(tone)||(rank!=null&&!(whole(rank)&&rank>0)))
        throw Error('Check the name, status, reading and priority of each location.')
      const xy=point==null?null:project(point)
      const place=point==null?'missing':xy?'shown':'outside'
      return Object.freeze({id,name,area,status,reading,note,marker,tone,rank,place,xy:xy&&Object.freeze(xy)})
    })
    list.sort((a,b)=>a.rank===b.rank?0:(a.rank??Infinity)-(b.rank??Infinity))
    return new Map(list.map(row=>[row.id,row]))
  }
  let all=prepare(rows),id=selected===undefined?all.keys().next().value??null:selected,query=''
  if(id!==null&&!all.has(id))throw Error('Select a known location.')
  function view(){
    const tokens=fold(query).split(/\s+/).filter(Boolean)
    const visible=Array.from(all.values()).filter(row=>{
      if(!tokens.length)return true
      const haystack=fold([row.id,row.name,row.area,row.status].join(' '))
      return tokens.every(token=>haystack.includes(token))
    })
    const active=all.get(id)??null
    return Object.freeze({rows:Object.freeze(visible),total:all.size,query,selected:active,hidden:!!active&&!visible.includes(active)})
  }
  function select(key){
    if(key!==null&&!all.has(key))throw Error('Select a known location.')
    id=key
    return view()
  }
  function filter(value){
    if(typeof value!=='string')throw Error('Type a site, area or status.')
    query=value
    return view()
  }
  function update(input){
    all=prepare(input)
    if(!all.has(id))id=null
    return view()
  }
  return {view,select,filter,update}
}

// Positive changes are delivered from the vehicle, negative ones collected.
// The initial load must cover every prefix, not just the final balance.
export function transferLoad(changes){
  if(!Array.isArray(changes))throw Error('Use an ordered list of changes.')
  let balance=0,start=0,low=0
  const cumulative=[]
  for(const delta of changes){
    if(!Number.isSafeInteger(delta)||!Number.isSafeInteger(balance+delta))throw Error('Use safe whole quantities.')
    balance+=delta
    start=Math.max(start,balance)
    low=Math.min(low,balance)
    cumulative.push(balance)
  }
  if(!Number.isSafeInteger(start-low))throw Error('Quantity exceeds the safe integer range.')
  return {start,finish:start-balance,peak:start-low,after:cumulative.map(n=>start-n)}
}

// Draw the original raster without stretching it. Use one camera for
// the image, the fine dots and the buttons. Zoom is relative to contain.
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
export function frame(rows,width,height,imageWidth,imageHeight,camera){
  if(![width,height,imageWidth,imageHeight].every(n=>Number.isFinite(n)&&n>0))throw Error('Use measured dimensions.')
  const base=Math.min(width/imageWidth,height/imageHeight)
  let x=.5,y=.5,zoom=1
  if(camera){
    if(![camera.x,camera.y,camera.zoom].every(Number.isFinite))throw Error('Check the map center and zoom.')
    x=camera.x;y=camera.y;zoom=clamp(camera.zoom,1,16)
  }else{
    let l=1,r=0,t=1,b=0
    for(const {xy} of rows)if(xy){
      l=Math.min(l,xy.x);r=Math.max(r,xy.x)
      t=Math.min(t,xy.y);b=Math.max(b,xy.y)
    }
    if(l<=r){
      x=(l+r)/2;y=(t+b)/2
      zoom=clamp(Math.min((width-88)/(Math.max(.01,r-l)*imageWidth*base),
        (height-88)/(Math.max(.01,b-t)*imageHeight*base)),1,4)
    }
  }
  const w=imageWidth*base*zoom,h=imageHeight*base*zoom
  const offset=(view,size,c)=>size<view?(view-size)/2:clamp(view/2-size*c,view-size,0)
  const left=offset(width,w,x),top=offset(height,h,y)
  const points=[]
  for(const row of rows)if(row.xy){
    const u=(left+row.xy.x*w)/width,v=(top+row.xy.y*h)/height
    if(u>=-1e-8&&u<=1+1e-8&&v>=-1e-8&&v<=1+1e-8)
      points.push({id:row.id,xy:{x:clamp(u,0,1),y:clamp(v,0,1)}})
  }
  return {left,top,width:w,height:h,points,camera:{x:(width/2-left)/w,y:(height/2-top)/h,zoom}}
}

const mounted=new WeakMap()
const defaults={
  find:'Find a location, area or status',clear:'Clear search',list:'Locations',map:'Map',
  close:'Close',zoomIn:'Zoom in',zoomOut:'Zoom out',reset:'Show all',unavailable:'Map unavailable',
  outside:'Outside this map',missing:'No position',choose:'Choose a location',
  none:'No matching locations',hidden:'Selection outside this filter',empty:'No location selected',
  group:n=>n+' locations here',rank:n=>'Priority '+n
}
function element(host,tag,style,label){
  const node=host.ownerDocument.createElement(tag)
  if(style)node.className='wl-'+style
  if(label!=null)node.textContent=label
  host.append(node)
  return node
}
function action(host,style,title,label){
  const el=element(host,'button',style,label)
  el.type='button'
  if(title){el.title=title;el.setAttribute('aria-label',title)}
  return el
}
const focus=el=>el?.focus({preventScroll:true})
function reveal(container,el){
  if(!el)return
  const p=container.getBoundingClientRect(),r=el.getBoundingClientRect()
  if(r.top<p.top)container.scrollTop+=r.top-p.top
  else if(r.bottom>p.bottom)container.scrollTop+=r.bottom-p.bottom
}
function creditURL(value,doc){
  const url=new URL(value,doc.baseURI)
  if(url.protocol!=='https:'&&!(url.origin===doc.location.origin&&url.protocol==='http:'))
    throw Error('Use HTTPS or a local source link.')
  return url.href
}
export function mount(root,options){
  const {title,stamp,order,map,ready,onSelect}=options
  const model=locations(options),t={...defaults,...options.labels}
  const doc=root.ownerDocument
  if(!text(title)||!text(stamp)||!text(order))throw Error('Label the scope, snapshot and order of readings.')
  if(map&&(!text(map.src)||!text(map.alt)||!Array.isArray(map.credits)||!map.credits.length||
     map.credits.some(c=>!text(c?.text))))throw Error('Supply a described map with a visible source.')
  const box=doc.createElement('section')
  box.className='wl-root'
  box.setAttribute('aria-label',title)
  const head=element(box,'header','head')
  element(head,'strong','title',title)
  const when=element(head,'span','stamp',stamp)
  const body=element(box,'div','body')
  const board=element(body,'div','board')
  const search=element(board,'div','search')
  const input=element(search,'input','field')
  input.type='search'
  input.placeholder=t.find
  input.setAttribute('aria-label',t.find)
  const count=element(search,'span','count')
  count.setAttribute('aria-live','polite')
  element(board,'div','rule',order)
  const list=element(board,'div','list')
  list.setAttribute('role','group')
  list.setAttribute('aria-label',t.list)
  const stage=element(body,'div','stage')
  const nav=element(stage,'div','nav')
  const label=element(nav,'span','maplabel',t.map)
  const minus=action(nav,'out',t.zoomOut,'−')
  const plus=action(nav,'in',t.zoomIn,'+')
  const fit=action(nav,'fit',t.reset,t.reset)
  const surface=element(stage,'div','surface')
  surface.setAttribute('role','group')
  surface.setAttribute('aria-label',t.map)
  const image=element(surface,'img','image')
  image.draggable=false
  image.alt=map?.alt||''
  const marks=element(surface,'div','marks')
  const optionsBox=element(surface,'div','choices')
  optionsBox.setAttribute('role','group')
  optionsBox.setAttribute('aria-label',t.choose)
  optionsBox.hidden=true
  const credits=element(stage,'div','credit')
  for(const item of map?.credits||[]){
    const a=element(credits,item.href?'a':'span','source',item.text)
    if(item.href){a.href=creditURL(item.href,doc);a.target='_blank';a.rel='noopener noreferrer'}
  }
  const detail=element(stage,'div','detail')
  const info=element(detail,'div','info')
  info.setAttribute('role','status')
  const clear=action(detail,'clear',t.clear,t.clear)
  let current=model.view(),entries=new Map(),buttons=new Map(),geo=null,cam=null
  let loaded=false,gone=false,groupId=null,lastPin=null,drag=null,request=0
  if(!map)box.dataset.missing='true'
  const where=row=>row.place==='shown'?'':t[row.place]
  const describe=row=>[row.name,row.id,row.area,row.status,row.reading,where(row)].filter(Boolean).join(', ')
  function showInfo(){
    const row=current.selected
    info.replaceChildren()
    clear.hidden=!current.hidden
    if(!row||current.hidden){info.textContent=current.hidden?t.hidden:t.empty;return}
    const line=element(info,'div','line')
    element(line,'strong','name',row.name)
    element(line,'span','id',row.id)
    element(info,'div','caption',[row.area,row.status,row.reading,where(row)].filter(Boolean).join(' · '))
    if(row.note)element(info,'div','note',row.note)
  }
  function dismiss(restore=false){
    if(optionsBox.hidden)return
    optionsBox.hidden=true
    optionsBox.replaceChildren()
    if(restore)focus(buttons.get(groupId)||fit)
    groupId=null
  }
  function openGroup(ids,restore){
    dismiss()
    groupId=ids[0]
    optionsBox.hidden=false
    const top=element(optionsBox,'div','pickhead')
    element(top,'strong','name',t.choose)
    action(top,'close',t.close,'×').onclick=()=>dismiss(true)
    const group=element(optionsBox,'div','members')
    let active
    for(const id of ids){
      const row=entries.get(id)
      const pick=action(group,'member')
      pick.dataset.key=id
      pick.dataset.tone=row.tone
      const first=element(pick,'span','line')
      element(first,'strong','name',row.name)
      element(first,'span','id',row.id)
      element(pick,'span','caption',[row.area,row.status,row.reading].filter(Boolean).join(' · '))
      pick.setAttribute('aria-pressed',String(current.selected?.id===id))
      pick.onclick=()=>choose(id,'marker')
      if((restore??current.selected?.id)===id)active=pick
    }
    optionsBox.scrollTop=0
    const target=restore===null?top.querySelector('button'):active||group.firstElementChild
    focus(target);reveal(optionsBox,target)
  }
  optionsBox.onkeydown=event=>{
    if(event.key==='Escape'){event.preventDefault();dismiss(true)}
  }
  box.onfocusin=e=>{if(!optionsBox.contains(e.target))dismiss()}
  box.onfocusout=e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))dismiss()}
  function refocus(){
    const {selected,hidden}=current
    return !hidden&&selected?.xy?selected.xy:null
  }
  const tab=(el,yes)=>{el.tabIndex=yes?0:-1}
  function draw(){
    if(gone||!loaded)return
    const w=surface.clientWidth,h=surface.clientHeight
    if(w<46||h<46){marks.replaceChildren();buttons.clear();return}
    const hasFocus=marks.contains(doc.activeElement)
    const was=hasFocus?doc.activeElement.dataset.key:null
    geo=frame(current.rows,w,h,image.naturalWidth,image.naturalHeight,cam)
    const {left,top,width,height,points,camera}=geo
    Object.assign(image.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'})
    minus.setAttribute('aria-disabled',String(camera.zoom<=1))
    plus.setAttribute('aria-disabled',String(camera.zoom>=16))
    const movable=width>w+.5||height>h+.5
    surface.dataset.pan=String(movable)
    marks.replaceChildren()
    buttons=new Map()
    const active=current.selected?.id
    const locate=(el,x,y)=>{el.style.left=x+'px';el.style.top=y+'px'}
    for(const {id,xy} of points){
      const dot=element(marks,'i','point')
      dot.dataset.tone=entries.get(id).tone
      dot.dataset.active=String(id===active)
      locate(dot,xy.x*w,xy.y*h)
    }
    for(const group of targets(points,w,h,46)){
      const {x,y,ids}=group
      const many=ids.length>1,chosen=ids.includes(active)
      const row=entries.get(chosen?active:ids[0])
      const name=many?[t.group(ids.length),chosen||row.rank!=null?describe(row):''].filter(Boolean).join(' · '):describe(row)
      const button=action(marks,'marker',name)
      button.dataset.key=ids[0]
      button.dataset.tone=row.tone
      button.dataset.group=String(many)
      const face=row.marker||String(row.rank??'')
      if(face)button.dataset.value=face
      button.setAttribute('aria-pressed',String(chosen))
      const content=face||(many?ids.length+'×':'')
      const disc=element(button,'span','markerface',content)
      if(Array.from(content).length>2)disc.dataset.compact='true'
      if(many&&face)element(button,'span','extra','+'+(ids.length-1))
      locate(button,x,y)
      button.onclick=()=>many?openGroup(ids):choose(ids[0],'marker')
      for(const id of ids)buttons.set(id,button)
    }
    const activePin=buttons.get(was)||buttons.get(lastPin)||buttons.get(active)||marks.querySelector('button')
    for(const el of marks.querySelectorAll('button'))tab(el,el===activePin)
    if(hasFocus)focus(activePin||fit)
  }
  function schedule(){
    if(!request)request=requestAnimationFrame(()=>{request=0;draw()})
  }
  function zoom(factor){
    if(!geo||!loaded)return
    dismiss()
    const value=clamp(geo.camera.zoom*factor,1,16)
    if(value===geo.camera.zoom)return
    cam={...(refocus()||geo.camera),zoom:value}
    draw()
  }
  plus.onclick=()=>zoom(1.6)
  minus.onclick=()=>zoom(1/1.6)
  fit.onclick=()=>{dismiss();cam=null;draw()}
  const observer=new ResizeObserver(schedule)
  image.onload=()=>{
    if(gone)return
    loaded=true;image.hidden=false;nav.hidden=false;surface.hidden=false
    observer.observe(surface);schedule()
  }
  image.onerror=()=>{
    if(gone)return
    loaded=false;surface.hidden=true
    label.textContent=t.unavailable
    plus.hidden=minus.hidden=fit.hidden=true
    box.dataset.missing='true'
  }
  if(map){image.hidden=true;image.referrerPolicy='no-referrer';image.src=map.src}
  else {nav.hidden=surface.hidden=credits.hidden=true}
  // A drag is optional. Buttons and the list can reach every location.
  surface.onpointerdown=e=>{
    if(!e.target.closest('.wl-choices,button'))dismiss()
    if(!geo||e.button!==0||!e.isPrimary||e.target.closest('button,.wl-choices')||surface.dataset.pan!=='true')return
    const c=geo.camera
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,c,w:geo.width,h:geo.height}
    surface.setPointerCapture(e.pointerId)
  }
  surface.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    const {x,y,c,w,h}=drag
    cam={x:c.x-(e.clientX-x)/w,y:c.y-(e.clientY-y)/h,zoom:c.zoom}
    schedule()
  }
  surface.onlostpointercapture=()=>{drag=null}
  function markSelected(){
    const active=current.hidden?null:current.selected?.id
    const next=elements.get(active)||elements.values().next().value
    for(const [id,el] of elements){
      el.setAttribute('aria-pressed',String(id===active))
      tab(el,el===next)
    }
  }
  function choose(id,source){
    const was=current.selected?.id
    current=model.select(id)
    dismiss()
    const point=refocus()
    if(geo&&point&&(!buttons.has(id)||source==='list'&&buttons.get(id).dataset.group==='true')){
      cam={...point,zoom:geo.camera.zoom}
    }
    lastPin=id
    markSelected()
    showInfo();draw()
    if(!current.hidden){
      reveal(list,elements.get(id))
      if(source==='marker')focus(buttons.get(id)||elements.get(id))
    }
    if(id!==was)onSelect?.(current.selected)
    return current
  }
  // One tab stop per set. Every choice is also available by name.
  function keysFor(parent,isList){
    parent.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||!e.target.closest('button'))return
      const moves={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1,Home:-Infinity,End:Infinity}
      if(!Object.hasOwn(moves,e.key))return
      const group=Array.from(parent.querySelectorAll('button'))
      const target=group[clamp(group.indexOf(e.target.closest('button'))+moves[e.key],0,group.length-1)]
      if(!target)return
      e.preventDefault()
      for(const node of group)tab(node,node===target)
      focus(target)
      if(isList)reveal(list,target)
      else lastPin=target.dataset.key
    }
  }
  keysFor(marks,false);keysFor(list,true)
  const elements=new Map()
  function refresh(keep=false){
    const prior=list.contains(doc.activeElement)?doc.activeElement.dataset.key:null
    const inPicker=keep&&optionsBox.contains(doc.activeElement)
    const member=inPicker?doc.activeElement.dataset.key:null
    const previouslyOpen=groupId
    const previous=list.scrollTop
    dismiss()
    entries=new Map(current.rows.map(v=>[v.id,v]))
    elements.clear()
    input.value=current.query
    count.textContent=current.rows.length+' / '+current.total
    list.replaceChildren()
    if(!current.rows.length)element(list,'p','none',t.none)
    for(const row of current.rows){
      const el=action(list,'row')
      elements.set(row.id,el)
      el.dataset.key=row.id
      el.dataset.tone=row.tone
      element(el,'span','name',row.name)
      element(el,'span','value',row.reading)
      element(el,'span','area',[row.id,row.area,where(row)].filter(Boolean).join(' · '))
      element(el,'span','status',row.status)
      if(row.rank!=null){
        const rank=element(el,'span','rank',row.rank)
        rank.title=t.rank(row.rank)
        el.setAttribute('aria-label',rank.title+', '+describe(row))
      }
      el.onclick=()=>choose(row.id,'list')
    }
    markSelected()
    showInfo()
    if(keep)list.scrollTop=previous
    if(prior)focus(elements.get(prior)||input)
    if(prior||!keep)reveal(list,elements.get(prior||current.selected?.id))
    draw()
    if(inPicker){
      const pin=buttons.get(member||previouslyOpen)
      if(pin?.dataset.group==='true'){
        const ids=Array.from(buttons.keys()).filter(id=>buttons.get(id)===pin)
        openGroup(ids,member??null)
      }else focus(pin||elements.get(member)||input)
    }
  }
  function filter(value){
    if(gone)return model.view()
    current=model.filter(value)
    cam=null;lastPin=null;refresh()
    return current
  }
  input.oninput=()=>filter(input.value)
  input.onkeydown=e=>{
    if(e.key==='ArrowDown'&&elements.size){
      e.preventDefault();const el=list.querySelector('button[tabindex="0"]')
      focus(el);reveal(list,el)
    }
  }
  clear.onclick=()=>{filter('');focus(input)}
  function update(data){
    if(gone)return model.view()
    if(!text(data?.stamp))throw Error('Label the observation time.')
    const selected=current.selected?.id
    const inView=selected&&buttons.has(selected)
    current=model.update(data.rows)
    const point=refocus()
    if(cam&&point&&inView&&geo){
      // A new reading alone must not undo the operator's pan.
      const x=geo.left+point.x*geo.width,y=geo.top+point.y*geo.height
      if(x<0||y<0||x>surface.clientWidth||y>surface.clientHeight)cam={...cam,...point}
    }
    when.textContent=data.stamp
    refresh(true)
    if(selected&&!current.selected)onSelect?.(null)
    return current
  }
  function dispose(){
    if(gone)return
    gone=true
    observer.disconnect()
    if(request)cancelAnimationFrame(request)
    image.onload=image.onerror=null
    mounted.delete(root)
    box.remove()
  }
  refresh()
  mounted.get(root)?.()
  mounted.set(root,dispose)
  root.append(box)
  try{
    ready?.({view:model.view,select:id=>gone?model.view():choose(id,'host'),filter,update})
  }catch(error){dispose();throw error}
  return dispose
}
