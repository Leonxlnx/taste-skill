export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
  const el = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const button = (cls, parent, label, caption) => {
    const node = el('button', cls, parent, caption)
    node.type = 'button'
    if (label) node.setAttribute('aria-label', label)
    return node
  }
  const shell = el('div', 'key-legends', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#c5b9ab')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#282322')
  shell.style.setProperty('--stock', win.CSS.supports('color', options.stock || '') ? options.stock : '#fff7ed')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#00ffe3')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 120
  shell.style.setProperty('--duration', duration + 'ms')
  const hex = (value,fallback) => /^#[0-9a-f]{6}$/i.test(value) ? value : fallback
  const caps = (options.keys || []).filter(Boolean).map(cap => {
    const labels = Array.from({length:9},(_,i) => String(cap.labels?.[i] || '').slice(0,6))
    return { labels, plastic:hex(cap.plastic,'#262424'), legend:hex(cap.legend,'#fafafa') }
  })
  if (!caps.length) return () => shell.remove()
  const wrap = el('div','wrap',shell)
  const left = el('div','left',wrap)
  el('h2','',left,options.title)
  const board = el('div','board',left)
  board.style.setProperty('--columns',clamp(Math.round(Number(options.columns) || 4),2,8))
  const panel = el('div','panel',wrap)
  const head = el('div','head',panel)
  const caption = el('strong','',head)
  const undo = button('undo',head,'Undo edit','Undo')
  const redo = button('redo',head,'Redo edit','Redo')
  el('p','',panel,options.note)
  const legend = el('div','legend',panel)
  const paint = el('div','paint',panel)
  const history=[],future=[]
  let index=0, draft
  const keys = caps.map((cap,i) => {
    const key = button('key',board)
    const face = el('span','face',key)
    const cells = cap.labels.map(()=>el('span','slot',face))
    listen(key,'click',() => {
      commit()
      index=i
      show()
    })
    return {key,cells}
  })
  const fields = caps[0].labels.map((_,i) => {
    const field = el('input','',legend)
    field.type = 'text'
    field.maxLength=6
    field.autocomplete='off'
    field.spellcheck=false
    field.setAttribute('aria-label',['Top','Middle','Bottom'][Math.floor(i/3)]+' '+['left','centre','right'][i%3]+' legend')
    listen(field,'input',() => {
      begin()
      caps[index].labels[i]=field.value
      render(index)
    })
    listen(field,'change',commit)
    return field
  })
  const colors = [['Key colour','plastic'],['Legend colour','legend']].map(([label,property]) => {
    const row = el('label','colour',paint)
    el('span','',row,label)
    const value = el('span','hex',row)
    const field = el('input','',row)
    field.type='color'
    field.setAttribute('aria-label',label)
    listen(field,'input',() => {
      begin()
      value.textContent=field.value
      caps[index][property]=field.value
      render(index)
    })
    listen(field,'change',commit)
    return {field,property,value}
  })
  function render(i) {
    const cap=caps[i], {key,cells}=keys[i]
    key.style.setProperty('--cap',cap.plastic)
    key.style.setProperty('--legend',cap.legend)
    cells.forEach((cell,j) => { cell.textContent=cap.labels[j] })
    key.setAttribute('aria-label','Key '+(i+1)+' '+cap.labels.filter(Boolean).join(' '))
  }
  function show() {
    keys.forEach(({key},i) => key.setAttribute('aria-pressed',String(i===index)))
    fields.forEach((field,i) => { field.value=caps[index].labels[i] })
    colors.forEach(({field,property,value}) => {
      field.value=caps[index][property]
      value.textContent=field.value
    })
    caption.textContent='Key '+(index+1)
    undo.disabled=!history.length
    redo.disabled=!future.length
  }
  const snapshot = () => ({index,key:{...caps[index],labels:[...caps[index].labels]}})
  function begin() {
    if (!draft) draft=snapshot()
    undo.disabled=false
    redo.disabled=true
  }
  function commit() {
    if (!draft) return
    history.push(draft)
    if (history.length > 100) history.shift()
    future.length=0
    draft=null
  }
  function apply(from,to) {
    commit()
    const prior=from.pop()
    if (!prior) return
    index=prior.index
    to.push(snapshot())
    caps[index]=prior.key
    render(index)
    show()
  }
  listen(undo,'click',()=>apply(history,future))
  listen(redo,'click',()=>apply(future,history))
  listen(board,'keydown',e => {
    const columns=Number(board.style.getPropertyValue('--columns'))
    const delta=({ArrowUp:-columns,ArrowDown:columns,ArrowLeft:-1,ArrowRight:1})[e.key]
    if (!delta) return
    e.preventDefault()
    const at=keys.findIndex(x=>x.key===e.target)
    const next=keys[clamp(at+delta,0,keys.length-1)].key
    next.click()
    next.focus({preventScroll:true})
  })
  keys.forEach((_,i)=>render(i))
  show()

  return () => {
    events.abort()
    shell.remove()
  }
}
