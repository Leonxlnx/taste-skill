// An image review keeps source coordinates independent of display size.
// Local notes only. The caller owns shared persistence and approvals.
const alive=new WeakMap()
const unit=n=>Number.isFinite(n)&&n>=0&&n<=1
const check=p=>{
  if(!unit(p?.x)||!unit(p?.y))throw Error('Use fractions of the original width and height.')
}
const label=s=>typeof s==='string'&&s.trim()
export function register(width,height,box,fit='contain'){
  if(![width,height,box.width,box.height].every(n=>Number.isFinite(n)&&n>0)||
    !Number.isFinite(box.left)||!Number.isFinite(box.top)||!['contain','cover'].includes(fit))throw Error('Supply a measured, centred image box.')
  const scale=(fit==='contain'?Math.min:Math.max)(box.width/width,box.height/height)
  const w=width*scale,h=height*scale,left=box.left+(box.width-w)/2,top=box.top+(box.height-h)/2
  const contains=(x,y)=>x>=box.left&&x<=box.left+box.width&&y>=box.top&&y<=box.top+box.height
  return {
    project(point){
      check(point)
      const x=left+w*point.x,y=top+h*point.y
      return {x,y,visible:contains(x,y)}
    },
    locate(x,y){
      if(!contains(x,y))return null
      const u=(x-left)/w,v=(y-top)/h
      return unit(u)&&unit(v)?{x:u,y:v}:null
    }
  }
}

// Work in the displayed image's local CSS pixels. Keep the saved points
// immutable. Nearby buttons can move one step, crowded targets share a slot.
export function pinTargets(points,width,height,spacing=36){
  if(![width,height,spacing].every(v=>Number.isFinite(v)&&v>0))throw Error('Use positive image dimensions and spacing.')
  const placed=[],cells=new Map()
  const key=(a,b)=>a+','+b
  function nearby(x,y){
    const a=Math.floor(x/spacing),b=Math.floor(y/spacing)
    let hit,dist=spacing
    for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
      for(const pin of cells.get(key(i,j))||[]){
        const d=Math.hypot(pin.x-x,pin.y-y)
        if(d<dist){dist=d;hit=pin}
      }
    }
    return hit
  }
  points.forEach((point,i)=>{
    check(point)
    const x=point.x*width,y=point.y*height
    const next=nearby(x,y)
    let left=x,top=y
    if(next){
      const theta=x===next.x&&y===next.y?0:Math.atan2(y-next.y,x-next.x)
      let found=false
      for(const step of [0,2,-2,4,-4,6,-6,8,1,-1,3,-3,5,-5,7]){
        const angle=theta+step*Math.PI/8
        left=x+(spacing+1)*Math.cos(angle)
        top=y+(spacing+1)*Math.sin(angle)
        if(left>=0&&top>=0&&left<=width&&top<=height&&!nearby(left,top)){found=true;break}
      }
      if(!found){next.members.push(i);return}
    }
    const pin={x:left,y:top,members:[i]}
    placed.push(pin)
    const k=key(Math.floor(left/spacing),Math.floor(top/spacing))
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(pin)
  })
  return placed
}

export function review({versions,notes=[],initial}){
  const ids=new Set(versions.map(v=>v.id))
  if(!ids.size||ids.size!==versions.length||![...ids].every(label))throw Error('Use a distinct ID for each revision.')
  let version=initial??versions[0].id,selected=null,next=0
  if(!ids.has(version))throw Error('Unknown revision.')
  const entries=new Map()
  function record({id,version,x,y,text,resolved=false}){
    if(!ids.has(version)||!label(id)||entries.has(id)||!label(text)||typeof resolved!=='boolean')throw Error('Check the note, ID and revision.')
    check({x,y})
    entries.set(id,{id,version,x,y,text:text.trim(),resolved})
  }
  notes.forEach(record)
  function current(){
    return [...entries.values()].filter(n=>n.version===version).map(n=>({...n}))
  }
  function state(){return {version,selected,notes:current()}}
  function get(id){
    const row=entries.get(id)
    if(!row||row.version!==version)throw Error('Open the matching revision first.')
    return row
  }
  return {
    state,all:()=>[...entries.values()].map(n=>({...n})),
    switchTo(id){
      if(!ids.has(id))throw Error('Unknown revision.')
      if(id!==version){version=id;selected=null}
      return state()
    },
    add(point,text){
      check(point)
      let id
      do{id='p'+(++next)}while(entries.has(id))
      record({id,version,x:point.x,y:point.y,text})
      selected=id
      return state()
    },
    select(id){if(id!==null)get(id);selected=id;return state()},
    resolve(id,done=true){
      if(typeof done!=='boolean')throw Error('Choose a resolution state.')
      get(id).resolved=done;selected=id;return state()
    }
  }
}

const english={
  revision:'Revision',add:'Add note',save:'Save note',cancel:'Cancel',resolve:'Resolve',reopen:'Reopen',
  empty:'No notes on this revision',place:'Choose a detail or move the marker with the arrow keys.',
  note:'Review note',resolved:'Resolved',move:'Move marker',point:n=>'Note '+n,
  nearby:n=>n+' nearby notes. Activate again to cycle.'
}
export function mount(root,options){
  const {versions,onChange}=options
  if(!versions.every(v=>label(v.src)&&label(v.name)&&label(v.alt)))throw Error('Each revision needs an image, a name and a description.')
  const model=review(options),doc=root.ownerDocument
  const labels={...english,...options.labels}
  const index=new Map(versions.map(v=>[v.id,v]))
  alive.get(root)?.()
  function el(parent,tag,cls,label){
    const n=doc.createElement(tag)
    if(cls)n.className='wp-'+cls
    if(label!=null)n.textContent=label
    parent.append(n);return n
  }
  function button(parent,title,fn,cls='control'){
    const b=el(parent,'button',cls,title);b.type='button';b.onclick=fn;return b
  }
  function move(e,pt){
    const d=e.shiftKey ? .05 : .01
    const keys={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}
    if(!Object.hasOwn(keys,e.key))return false
    e.preventDefault()
    const [dx,dy]=keys[e.key]
    pt.x=Math.max(0,Math.min(1,pt.x+dx))
    pt.y=Math.max(0,Math.min(1,pt.y+dy))
    return true
  }
  const shell=el(root,'div','root')
  const controls=el(shell,'div','tools')
  const select=el(controls,'select')
  select.setAttribute('aria-label',labels.revision)
  for(const v of versions)el(select,'option','',v.name).value=v.id
  select.hidden=versions.length<2
  const start=button(controls,labels.add,()=>begin({x:.5,y:.5}),'primary')
  const desk=el(shell,'div','desk')
  const stage=el(desk,'div','stage')
  const plate=el(stage,'div','plate')
  const picture=el(plate,'img','image')
  picture.draggable=false
  const pins=el(plate,'div','pins')
  const draft=button(plate,'+',()=>message.focus(),'draft')
  const side=el(desk,'div','aside')
  const form=el(side,'form','form')
  el(form,'p','hint',labels.place)
  const message=el(form,'textarea')
  message.rows=3;message.required=true
  message.setAttribute('aria-label',labels.note);message.placeholder=labels.note
  const actions=el(form,'div','controls')
  button(actions,labels.cancel,()=>{finish();start.focus()})
  const save=el(actions,'button','primary',labels.save)
  save.type='submit'
  const thread=el(side,'div','thread')
  const dots=new Map(),items=new Map()
  let editing=null
  function notify(){onChange?.(model.all(),model.state())}
  function place(node,pt){
    node.style.left=pt.x*100+'%'
    node.style.top=pt.y*100+'%'
  }
  function arrange(){
    const {notes,selected}=model.state()
    const width=picture.offsetWidth,height=picture.offsetHeight
    pins.hidden=!picture.naturalWidth||!width||!height
    if(pins.hidden||!notes.length)return
    const first=dots.get(notes[0].id)
    const size=parseFloat(doc.defaultView.getComputedStyle(first).width)||32
    for(const slot of pinTargets(notes,width,height,size+6)){
      const members=slot.members
      const current=Math.max(0,members.findIndex(i=>notes[i].id===selected))
      const i=members[current],point=notes[i],dot=dots.get(point.id)
      for(const j of members)dots.get(notes[j].id).hidden=i!==j
      dot.style.left=slot.x+'px';dot.style.top=slot.y+'px'
      const dx=slot.x-point.x*width,dy=slot.y-point.y*height
      const line=items.get(point.id).line
      line.hidden=Math.hypot(dx,dy)<1
      if(!line.hidden){
        place(line,point)
        line.style.width=Math.hypot(dx,dy)+'px'
        line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'
      }
      for(const j of members)if(j!==i)items.get(notes[j].id).line.hidden=true
      const group=members.length>1
      dot.textContent=String(i+1)+(group?'+':'')
      dot.setAttribute('aria-label',labels.point(i+1)+(point.resolved?' · '+labels.resolved:'')+(group?' · '+labels.nearby(members.length):''))
      dot.onclick=()=>selectNote(point.id===selected&&group?notes[members[(current+1)%members.length]].id:point.id,'image')
    }
  }
  const observer=new doc.defaultView.ResizeObserver(arrange)
  observer.observe(picture)
  function selectNote(id,source){
    model.select(id)
    for(const [key,dot] of dots){
      dot.setAttribute('aria-pressed',String(key===id))
      const item=items.get(key)
      item.button.setAttribute('aria-pressed',String(key===id))
      item.wrapper.toggleAttribute('data-current',key===id)
    }
    arrange()
    const match=items.get(id)
    if(match&&source==='image'){
      match.button.focus({preventScroll:true})
      match.wrapper.scrollIntoView({block:'nearest',inline:'nearest'})
    }
    if(match&&source==='thread'){
      dots.get(id).focus({preventScroll:true})
      dots.get(id).scrollIntoView({block:'nearest',inline:'nearest'})
    }
  }
  function render(){
    const {version,notes,selected}=model.state()
    dots.clear();items.clear();pins.replaceChildren();thread.replaceChildren()
    const v=index.get(version);select.value=version
    if(picture.getAttribute('src')!==v.src){
      picture.hidden=true;start.disabled=true
      picture.onload=()=>{picture.hidden=false;start.disabled=!!editing;arrange()}
      picture.onerror=()=>{picture.hidden=false;pins.hidden=true;start.disabled=true}
      picture.src=v.src
    }
    picture.alt=v.alt
    if(!notes.length)el(thread,'p','empty',labels.empty)
    notes.forEach(({id,text,resolved},i)=>{
      const line=el(pins,'span','leader')
      line.setAttribute('aria-hidden','true')
      const dot=button(pins,i+1,null,'dot')
      const wrap=el(thread,'div','item')
      const msg=button(wrap,'',()=>selectNote(id,'thread'),'message')
      el(msg,'span','number',i+1)
      el(msg,'span','text',text)
      const status=button(wrap,resolved?labels.reopen:labels.resolve,()=>{
        model.resolve(id,!resolved);render();items.get(id).status.focus({preventScroll:true});notify()
      },'status')
      wrap.toggleAttribute('data-resolved',resolved)
      dot.toggleAttribute('data-resolved',resolved)
      dots.set(id,dot);items.set(id,{button:msg,wrapper:wrap,status,line})
    })
    selectNote(selected)
  }
  function position(){
    place(draft,editing)
    draft.setAttribute('aria-label',labels.move+' · '+Math.round(editing.x*100)+'%, '+Math.round(editing.y*100)+'%')
  }
  function begin(pt){
    check(pt);editing={...pt}
    form.hidden=draft.hidden=false
    select.disabled=start.disabled=true
    plate.dataset.edit='true'
    pins.inert=thread.inert=true
    position();draft.focus({preventScroll:true})
    if(side.scrollTop)side.scrollTop=0
  }
  function finish(){
    editing=null;form.hidden=draft.hidden=true
    select.disabled=false
    start.disabled=!picture.naturalWidth
    delete plate.dataset.edit
    pins.inert=thread.inert=false
    message.value='';save.disabled=true
  }
  select.onchange=()=>{model.switchTo(select.value);render()}
  draft.onkeydown=e=>{if(editing&&move(e,editing))position()}
  shell.onkeydown=e=>{
    if(editing&&e.key==='Escape'){e.preventDefault();e.stopPropagation();finish();start.focus()}
  }
  picture.onclick=e=>{
    if(!editing||!picture.naturalWidth)return
    const pt=register(picture.naturalWidth,picture.naturalHeight,picture.getBoundingClientRect()).locate(e.clientX,e.clientY)
    if(pt){editing=pt;position();message.focus()}
  }
  form.onsubmit=e=>{
    e.preventDefault()
    if(!editing||!message.value.trim())return
    const {selected}=model.add(editing,message.value)
    finish();render();items.get(selected).button.focus();notify()
  }
  message.oninput=()=>{save.disabled=!message.value.trim()}
  finish();render()
  const dispose=()=>{if(alive.get(root)===dispose){observer.disconnect();alive.delete(root);shell.remove()}}
  alive.set(root,dispose)
  options.ready?.({state:model.state,all:model.all})
  return dispose
}
