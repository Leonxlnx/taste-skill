const owners = new WeakMap()
const defaults = [
  {name:'calls.tsv', before:'Meet at', values:['05:40','21:15','00:30','16:05'], included:true, width:2.4},
  {name:'stops.tsv', before:'by', values:['Pier 7','Gion Gate','Pont Neuf','Porta Alba'], after:'.', width:4.1},
  {name:'drivers.tsv', before:'Look for', values:['Inês','Haru','Émile','Luca'], included:true, width:2.2},
  {name:'cars.tsv', before:'in', values:['a blue van','a black cab','a red Fiat','a teal Mini'], after:'.', width:4.9}
]

function el(tag, cls, text) {
  const x = document.createElement(tag)
  if (cls) x.className = cls
  if (text != null) x.textContent = text
  return x
}

function pencil() {
  const ns = 'http://www.w3.org/2000/svg'
  const icon = document.createElementNS(ns,'svg')
  const path = document.createElementNS(ns,'path')
  icon.setAttribute('viewBox','0 0 24 24')
  icon.setAttribute('aria-hidden','true')
  path.setAttribute('d','M4 20l1-5L17 3l4 4L9 19z M14 6l4 4')
  icon.append(path)
  return icon
}

function settle(row) {
  for (const a of row.motion) {
    a.onfinish = null
    a.cancel()
  }
  row.motion = []
  row.ghost.textContent = ''
}

// Track the visible edge of a slot. The punctuation and insertion caret
// follow it, including when a second change interrupts the first.
function typeset(row, next, reduce) {
  if (row.answer === next) return
  const {slot, word, ghost, frame, caret, stop} = row
  const animate = row.answer !== undefined && !reduce && !!frame.animate
  const old = animate && slot.getBoundingClientRect()
  const opened = animate && frame.getBoundingClientRect().width
  const edge = animate && stop.getBoundingClientRect().left
  const imprint = ghost.textContent && +getComputedStyle(ghost).opacity > .5
  const prior = opened > .5 ? null : imprint ? ghost.textContent : row.answer
  settle(row)
  row.answer = next
  word.textContent = next ?? '\u00a0'
  slot.classList.toggle('blank',next === null)
  row.missing.hidden = next !== null
  if (!animate) return
  const box = slot.getBoundingClientRect()
  const width = Math.max(0,edge-old.left)
  if (!box.width || Math.abs(old.left-box.left) > 1 ||
      Math.abs(old.height-box.height) > 1 || Math.abs(old.top-box.top) > 1 ||
      box.height > parseFloat(getComputedStyle(slot).lineHeight)*1.1 ||
      Math.abs(stop.getBoundingClientRect().left-box.right) > 2) return

  const same = prior === next
  const points = same ? [width,box.width] : [width,0,box.width]
  const duration = same ? 270 : 590
  function play(target, keys) {
    const a = target.animate({easing:'cubic-bezier(.45,0,.22,1)',...keys},{duration})
    row.motion.push(a)
    return a
  }
  const move = x=>'translateX('+x+'px)'
  const reveal = x=>'inset(-.2em calc(100% - '+x+'px) -.2em 0)'
  if (prior && !same) {
    ghost.textContent = prior
    play(ghost,{offset:[0,.5,.5,1],opacity:[1,1,0,0],
      clipPath:[width,0,0,0].map(reveal)})
  }
  if (next) {
    const end = box.width + box.height * .08
    play(word,{clipPath:(same ? [width,end] : [0,0,end]).map(reveal)})
  }
  const start = opened / (frame.offsetWidth || 1)
  const finish = next ? 0 : 1
  play(frame,{transform:(same ? [start,finish] : [start,0,finish]).map(x=>'scaleX('+x+')')})
  play(stop,{transform:points.map(x=>move(x-box.width))})
  play(caret,{transform:points.map(move)})
  play(caret,{offset:[0,.27,.68,1],opacity:[0,1,1,0]}).onfinish = () => settle(row)
}

export function mount(root, options={}) {
  const {title='Pickup in', choices:keys=['Lisbon','Kyoto','Paris','Naples'],
    files=defaults, limit=192, onChange} = options
  const choices = keys.slice()
  const encoder = new TextEncoder()
  const source = values => choices.map((c,i)=>c+'\t'+values[i]).join('\n')
  const bytes = values => encoder.encode(source(values)).length
  const valid = x => typeof x === 'string' && x.trim() && !/[\t\r\n]/.test(x)
  if (!Number.isSafeInteger(limit) || limit < 1 || !choices.length ||
      !choices.every(valid) || new Set(choices).size !== choices.length ||
      !files.length || new Set(files.map(f=>f.name)).size !== files.length ||
      files.some(f=>!valid(f.name) || f.values.length !== choices.length || !f.values.every(valid)))
    throw new TypeError('Expected unique choices and files with one TSV value per choice.')
  const rows = files.map(f=>({...f,answer:undefined,values:f.values.slice(),size:bytes(f.values),motion:[]}))
  const used = () => rows.reduce((n,r)=>n+(r.included ? r.size : 0),0)
  if (used() > limit) throw new RangeError('Initial context exceeds the byte limit.')
  owners.get(root)?.()

  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const page = el('section')
  page.setAttribute('data-wb-context','')
  const header = el('header')
  const heading = el('h2','',title+' ')
  const picker = el('span','picker')
  const select = el('select')
  select.setAttribute('aria-label',title)
  choices.forEach(c=>select.append(el('option','',c)))
  picker.append(select)
  heading.append(picker)
  const status = el('div','budget')
  status.setAttribute('role','status')
  const count = el('strong')
  const spoken = el('span','missing')
  const notice = el('div','notice')
  status.append(el('span','','Local context '),count,notice,spoken)
  header.append(heading,status)
  const lines = el('div','lines')
  page.append(header,lines)
  const dialog = el('dialog')
  page.append(dialog)
  root.append(page)

  function update(notify=true) {
    notice.textContent = ''
    count.textContent = used()+' / '+limit+' bytes'
    const context = new Map()
    const choice = choices[select.selectedIndex]
    for (const r of rows) {
      r.check.checked = !!r.included
      r.amount.textContent = r.size+' bytes'
      if (r.included) context.set(r.name,source(r.values))
      const table = context.get(r.name)
      const value = table?.split('\n').find(line=>line.startsWith(choice+'\t'))?.split('\t')[1] ?? null
      typeset(r,value,media.matches)
    }
    spoken.textContent = rows.map(r=>[r.before,r.answer ?? 'unknown'].join(' ')+(r.after || '')).join(' ')
    if (notify) onChange?.({choice, bytes:used(), context})
  }
  select.onchange = () => update()

  function edit(r) {
    const form = el('form')
    const name = el('h3','',r.name)
    dialog.setAttribute('aria-label','Edit '+r.name)
    const budget = el('div','estimate')
    budget.setAttribute('role','status')
    form.append(name)
    const inputs = choices.map((c,i)=>{
      const label = el('label','',c)
      const input = el('input')
      input.value = r.values[i]
      input.required = true
      input.autofocus = i === select.selectedIndex
      label.append(input)
      form.append(label)
      return input
    })
    const cancel = el('button','','Cancel')
    cancel.type = 'button'
    cancel.onclick = () => dialog.close()
    const save = el('button','save','Save file')
    const actions = el('div','actions')
    actions.append(cancel,save)
    form.append(budget,actions)
    function estimate() {
      const values = inputs.map(x=>x.value)
      const size = bytes(values)
      const extra = size+(r.included ? used()-r.size : 0)-limit
      const problem = !values.every(valid) ? 'Fill each field without tabs.'
        : extra > 0 ? 'Over the limit by '+extra+' bytes.' : ''
      budget.textContent = size+' UTF-8 bytes. '+(problem ||
        (r.included ? used()-r.size+size+' / '+limit+' in context.' : 'Excluded from context.'))
      save.disabled = !!problem
      return {values,size}
    }
    form.oninput = estimate
    form.onsubmit = e => {
      e.preventDefault()
      const change = estimate()
      if (save.disabled) return
      Object.assign(r,change)
      dialog.close()
      update()
    }
    dialog.replaceChildren(form)
    estimate()
    dialog.showModal()
  }

  for (const r of rows) {
    const line = el('div','line')
    const label = el('label')
    const prose = el('span','prose',r.before ? r.before+' ' : '')
    const slot = el('span','slot')
    slot.style.setProperty('--extent',(Number(r.width) || 3)+'em')
    const word = el('span','word')
    const ghost = el('span','ghost')
    ghost.setAttribute('aria-hidden','true')
    const frame = el('span','frame')
    frame.setAttribute('aria-hidden','true')
    frame.append(el('span','plus'))
    const caret = el('span','caret')
    const missing = el('span','missing','Missing from '+r.name)
    const stop = el('span','stop',r.after)
    slot.append(word,ghost,frame,caret,missing)
    prose.append(slot,stop)
    const file = el('span','file')
    const check = el('input')
    check.type = 'checkbox'
    check.setAttribute('aria-label','Include '+r.name)
    const info = el('span','info')
    const amount = el('small')
    info.append(el('b','',r.name),amount)
    file.append(check,info)
    const pen = el('button','edit')
    pen.type = 'button'
    pen.setAttribute('aria-label','Edit '+r.name)
    pen.title = 'Edit '+r.name
    pen.append(pencil())
    pen.onclick = () => edit(r)
    check.onchange = () => {
      const over = used()+r.size-limit
      if (check.checked && !r.included && over > 0) {
        check.checked = false
        notice.textContent = 'Free '+over+' bytes to add '+r.name+'.'
        return
      }
      r.included = check.checked
      update()
    }
    Object.assign(r,{word,slot,ghost,frame,caret,missing,stop,check,amount})
    label.append(prose,file)
    line.append(label,pen)
    lines.append(line)
  }
  update(false)
  const reduce = () => rows.forEach(settle)
  media.addEventListener('change',reduce)
  function cleanup() {
    if (owners.get(root) !== cleanup) return
    owners.delete(root)
    media.removeEventListener('change',reduce)
    reduce()
    if (dialog.open) dialog.close()
    page.remove()
  }
  owners.set(root,cleanup)
  return cleanup
}
