const mounted = new WeakMap()

const paths = {
  layers: 'M3 3h12v12H3z M9 15v6h12V9h-6',
  plus: 'M5 12h14 M12 5v14', minus: 'M5 12h14',
  prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7',
  flag: 'M5 21V4c6-5 8 4 15 0v10c-7 4-9-5-15 0',
  accept: 'M4 12l5 5L20 6'
}

export function mount(root, options={}) {
  const {base, head, name='Layout review', onReview} = options
  if (!base || !head) throw new TypeError("Difference requires base and head elements")
  const pages = [base,head].map(node => node.cloneNode(true))
  const watched = pages.map(page => new Map(
    Array.from(page.querySelectorAll(':scope > [data-watch]'), el => [el.dataset.watch,el])
  ))
  const pairs = []
  for (const [label,after] of watched[1]) {
    const before = watched[0].get(label)
    if (before) pairs.push({label, before, after, reviews:new Map()})
  }
  mounted.get(root)?.()

  function add(parent, cls, tag='div', text='') {
    const el = document.createElement(tag)
    el.className = 'wb-difference-' + cls
    el.textContent = text
    parent.append(el)
    return el
  }
  function icon(parent, key) {
    const ns = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(ns,'svg')
    const line = document.createElementNS(ns,'path')
    svg.setAttribute('viewBox','0 0 24 24')
    svg.setAttribute('aria-hidden','true')
    line.setAttribute('d',paths[key])
    svg.append(line)
    parent.prepend(svg)
  }
  function button(parent, cls, label, action, glyph, text) {
    const b = add(parent,cls,'button',text)
    b.classList.add('wb-difference-control')
    b.type = 'button'
    b.setAttribute('aria-label',label)
    b.title = label
    b.onclick = action
    if (glyph) icon(b,glyph)
    return b
  }
  const ui = add(root,'review','section')
  ui.dataset.wbDifference = ''
  ui.setAttribute('aria-label',name)
  const top = add(ui,'top')
  const project = add(top,'project')
  icon(project,'layers')
  const summary = add(project,'summary')
  add(summary,'name','strong',name)
  const tally = add(summary,'tally','span')
  tally.setAttribute('role','status')
  const modes = add(top,'modes')
  const buttons = ['Base','Compare','Head'].map((text,index) => {
    const hash = [base,null,head][index]?.dataset.commit || ''
    const b = button(modes,'mode',text + (hash ? ' '+hash : ''),() => {
      mode = index
      paint()
    },null,text)
    if (hash) add(b,'hash','code',hash)
    return b
  })
  const zooms = add(top,'zooms')
  const minus = button(zooms,'minus','Zoom out',() => zoomBy(1/1.5),'minus')
  const reset = button(zooms,'reset','Fit page',fit)
  const plus = button(zooms,'plus','Zoom in',() => zoomBy(1.5),'plus')
  const view = add(ui,'view')
  view.tabIndex = 0
  view.setAttribute('role','group')
  view.setAttribute('aria-label',options.description || name + ' preview')
  const world = add(view,'world')
  world.setAttribute('aria-hidden','true')
  for (const page of [...pages].reverse()) {
    page.inert = true
    world.append(page)
  }
  const oldBox = add(world,'old')
  const newBox = add(world,'new')
  for (const p of pairs) {
    p.pin = button(view,'pin',p.label,() => select(p,true))
    p.pin.hidden = true
  }
  const bottom = add(ui,'bottom')
  const inspector = add(bottom,'inspector')
  const prev = button(inspector,'prev','Previous change',() => step(-1),'prev')
  const details = add(inspector,'details')
  details.setAttribute('role','status')
  const title = add(details,'title','strong')
  const delta = add(details,'delta','span')
  const next = button(inspector,'next','Next change',() => step(1),'next')
  const actions = add(bottom,'actions')
  const flag = button(actions,'flag','Flag',() => decide('flagged'),'flag','Flag')
  const accept = button(actions,'accept','Accept',() => decide('accepted'),'accept','Accept')

  let changes=[], active, mode=1, scale=1, zoom=1, left=0, topY=0
  let w,h,pw,ph,drag
  const clamp = (n,min,max) => Math.max(min,Math.min(n,max))
  const move = (x,y) => 'translate('+x+'px,'+y+'px)'
  const rect = el => ({x:el.offsetLeft,y:el.offsetTop,w:el.offsetWidth,h:el.offsetHeight})
  const press = (b,yes) => b.setAttribute('aria-pressed',String(yes))
  function position(x,y) {
    const sw=pw*scale, sh=ph*scale
    left = sw<=w ? (w-sw)/2 : clamp(x,w-sw,0)
    topY = sh<=h ? (h-sh)/2 : clamp(y,h-sh,0)
    view.dataset.zoom = String(zoom>1)
    world.style.transform = move(left,topY)+' scale('+scale+')'
    world.style.setProperty('--wd-line',2/scale+'px')
    reset.textContent = zoom===1 ? 'Fit' : Math.round(100*scale)+'%'
    minus.disabled = zoom<=1
    plus.disabled = zoom>=6
    for (const p of changes) {
      const r=p.b
      const x=left+(r.x+(r.x>pw/2 ? 0 : r.w))*scale, y=topY+r.y*scale
      p.pin.style.transform = move(clamp(x,22,w-22)-22,clamp(y,22,h-22)-22)
      const hidden = mode!==1 || x<0 || y<0 || x>w || y>h
      if (hidden && document.activeElement===p.pin) view.focus({preventScroll:true})
      p.pin.hidden = hidden
    }
  }
  function camera(z,x,y) {
    zoom=clamp(z,1,6)
    scale=zoom*Math.min(w/pw,h/ph)
    position(w/2-x*scale,h/2-y*scale)
  }
  function fit() { camera(1,pw/2,ph/2) }
  function center(z) {
    const r=active.b
    camera(z,r.x+r.w/2,r.y+r.h/2)
  }
  function zoomBy(factor) {
    const z=zoom*factor
    if (zoom===1 && active) center(z)
    else camera(z,(w/2-left)/scale,(h/2-topY)/scale)
  }
  function select(p,focus) {
    if (!p) return
    const resetView = focus && active===p && zoom>1
    active=p
    if (resetView) fit()
    else if (focus || zoom>1) {
      const ratio=Math.min(w/p.b.w,h/p.b.h)/Math.min(w/pw,h/ph)
      center(clamp(ratio*.76,1.3,3))
    }
    paint()
  }
  function step(n) {
    select(changes[(changes.indexOf(active)+n+changes.length)%changes.length])
  }
  function decide(decision) {
    const p=active
    p.decision=p.decision===decision ? null : decision
    p.reviews.set(p.key,p.decision)
    const i=changes.indexOf(p)
    const pending=changes.slice(i+1).concat(changes.slice(0,i)).find(item=>!item.decision)
    if (p.decision && pending) select(pending)
    else paint()
    onReview?.({label:p.label,decision:p.decision,base:{...p.a},head:{...p.b}})
  }
  function place(box,r) {
    box.style.transform=move(r.x,r.y)
    box.style.width=r.w+'px'
    box.style.height=r.h+'px'
  }
  function paint() {
    const total=changes.length
    const flagged=changes.filter(p=>p.decision==='flagged').length
    const done=changes.filter(p=>p.decision).length
    tally.textContent=done+' / '+total+' reviewed'+(flagged ? ' · '+flagged+' flagged' : '')
    buttons.forEach((b,i)=>press(b,mode===i))
    prev.disabled=next.disabled=total<2
    flag.disabled=accept.disabled=!active
    press(flag,active?.decision==='flagged')
    press(accept,active?.decision==='accepted')
    ui.dataset.mode=['base','compare','head'][mode]
    for (const [i,p] of changes.entries()) {
      const {a,b,pin}=p
      p.after.style.transform=mode===0 ?
        move(a.x-b.x,a.y-b.y)+' scale('+a.w/b.w+','+a.h/b.h+')' : ''
      pin.dataset.number=i+1
      pin.dataset.decision=p.decision || ''
      pin.setAttribute('aria-current',String(p===active))
      pin.setAttribute('aria-label',p.label+(p.decision ? ', '+p.decision : ''))
    }
    position(left,topY)
    oldBox.hidden=newBox.hidden=!active
    if (!active) {
      title.textContent='No layout changes'
      delta.textContent=''
      return
    }
    const {a,b,label}=active
    place(oldBox,a)
    place(newBox,mode===0 ? a : b)
    const values=[]
    for (const [key,term] of Object.entries({x:'x',y:'y',w:'width',h:'height'})) {
      const n=b[key]-a[key]
      if (n) values.push(term+' '+(n>0?'+':'')+n+'px')
    }
    title.textContent=(changes.indexOf(active)+1)+' / '+total+'   '+label
    delta.textContent=values.join(' · ')
    const inset=[a.y,pw-a.x-a.w,ph-a.y-a.h,a.x].map(v=>v+'px').join(' ')
    pages[0].style.clipPath=mode===1 ? 'inset('+inset+')' : ''
  }

  function measure() {
    w=view.clientWidth; h=view.clientHeight
    pw=pages[1].offsetWidth; ph=pages[1].offsetHeight
    if (!pw || !ph || !w || !h) return
    changes=pairs.filter(p=>{
      p.a=rect(p.before)
      p.b=rect(p.after)
      p.key=JSON.stringify([p.a,p.b])
      p.decision=p.reviews.get(p.key)
      if (p.a.w*p.a.h*p.b.w*p.b.h && Object.keys(p.a).some(k=>p.a[k]!==p.b[k])) return true
      p.pin.hidden=true
      p.after.style.transform=''
      return false
    })
    if (!changes.includes(active)) active=changes[0]
    if (zoom>1 && active) center(zoom)
    else fit()
    paint()
  }
  view.onkeydown=e=>{
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const arrows={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
    if (Object.hasOwn(arrows,e.key)) {
      const [x,y]=arrows[e.key]
      if (zoom>1) position(left-x*60,topY-y*60)
      else step(x+y)
    } else if (e.key==='+' || e.key==='=') zoomBy(1.5)
    else if (e.key==='-') zoomBy(1/1.5)
    else if (e.key==='Escape' || e.key==='Home') fit()
    else return
    e.preventDefault()
  }
  view.onpointerdown=e=>{
    if (zoom<=1 || e.target!==view || !e.isPrimary || e.button!==0) return
    view.setPointerCapture(e.pointerId)
    drag=[e.clientX-left,e.clientY-topY]
    view.dataset.drag=''
  }
  view.onpointermove=e=>{
    if (drag && view.hasPointerCapture(e.pointerId)) position(e.clientX-drag[0], e.clientY-drag[1])
  }
  view.onlostpointercapture=()=>{
    drag=null
    delete view.dataset.drag
  }
  const observer=new ResizeObserver(measure)
  for (const el of [view,...pages,...watched[0].values(),...watched[1].values()]) observer.observe(el)
  measure()
  function dispose() {
    if (mounted.get(root)!==dispose) return
    observer.disconnect()
    ui.remove()
    mounted.delete(root)
  }
  mounted.set(root,dispose)
  return dispose
}
