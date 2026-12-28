export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const controller = new win.AbortController()
  const listen = (element, type, fn, config = {}) =>
    element.addEventListener(type, fn, { ...config, signal: controller.signal })

  function make(tag, className, parent, label) {
    const node = doc.createElement(tag)
    node.className = className
    if (tag === 'button') node.type = 'button'
    if (label != null) node.textContent = label
    parent.append(node)
    return node
  }
  function picture(image, src) {
    if (typeof src !== 'string' || !src.trim()) return
    try {
      const url = new win.URL(src, doc.baseURI)
      if (url.origin === win.location.origin && /^(https?|blob|file):$/.test(url.protocol)) {
        image.src = url.href
      } else if (/^data:image\/(?:png|webp|jpeg|avif);base64,/i.test(src)) {
        image.src = src
      }
    } catch { image.removeAttribute('src') }
  }
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const stage = make('section', 'itinerary-bar', root)
  stage.setAttribute('aria-label',options.title || 'Navigation')
  if (typeof options.font === 'string') stage.style.fontFamily = options.font
  function image(parent, src, alt = '') {
    const node = make('img','',parent)
    node.alt = alt
    node.draggable = false
    picture(node,src)
    return node
  }
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 410))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent', 'soft']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const trips = options.trips || []
  const labels = options.labels || []
  const parties = options.party || []
  const counts = parties.map(p => Math.max(0,Number(p.start) || 0))
  const now = new Date()
  const origin = new Date(now.getFullYear(),now.getMonth(),1)
  const textDate = day => day.toLocaleDateString('en-GB',{day:'numeric',month:'short'})
  const total = () => counts.reduce((a,b) => a+b,0)
  let trip = -1, start = null, end = null, month = 1, active = -1
  const head = make('header','head',stage)
  const home = make('button','home',head,options.title)
  const nav = make('div','nav',head)
  const topics = [...new Set(trips.map(t=>t.region))]
  const tabs = topics.map(topic => {
    const button = make('button','topic',nav)
    image(button,trips.find(t => t.region===topic)?.src)
    make('span','name',button,topic)
    listen(button,'click',() => {
      trip = trips.findIndex(item => item.region===topic)
      submit()
    })
    return button
  })
  const background = make('div','background',stage)
  const cover = image(background,trips[0]?.src)
  const text = make('div','copy',background)
  const headline = make('div','headline',text,options.headline)
  const summary = make('div','summary',text,options.intro)
  summary.setAttribute('aria-live','polite')
  const box = make('div','box',stage)
  const row = make('div','bar',box)
  const fields = [0,1,2].map(i => {
    const button = make('button','field',row)
    make('span','label',button,labels[i]?.name)
    const value = make('span','value',button,labels[i]?.hint)
    listen(button,'click',e => switchTo(i===active ? -1 : i,!e.detail))
    return {button,value}
  })
  const go = make('button','submit',row)
  go.setAttribute('aria-label',options.submit || 'Plan')
  make('span','icon',go,'→')
  make('span','action',go,options.submit)
  const picker = make('div','picker',box)
  const pages = [0,1,2].map(i=>make('div','pane',picker))
  const suggestions = trips.map((item,i) => {
    const button = make('button','suggestion',pages[0])
    image(button,item.src)
    const desc = make('span','description',button)
    make('strong','place',desc,item.name)
    make('span','hint',desc,item.route)
    listen(button,'click',e => {
      trip = i
      update()
      switchTo(1,!e.detail)
    })
    return button
  })
  const monthHeader = make('div','month-header',pages[1])
  const earlier = make('button','earlier',monthHeader,'←')
  earlier.setAttribute('aria-label','Previous month')
  const reset = make('button','clear',monthHeader,options.clear)
  const later = make('button','later',monthHeader,'→')
  later.setAttribute('aria-label','Next month')
  const months = make('div','months',pages[1])
  const calendar = [0,1].map(() => {
    const block = make('div','month',months)
    const monthName = make('div','month-name',block)
    const grid = make('div','days',block)
    for (const day of ['M','T','W','T','F','S','S']) make('span','weekday',grid,day)
    const days = Array.from({length:31},(_,i) => {
      const day = make('button','day',grid,String(i+1))
      listen(day,'click',e => {
        const date = new Date(Number(day.dataset.time))
        if (start && !end && date>=start) end = date
        else { start = date; end = null }
        update()
        draw()
        if (end) switchTo(2,!e.detail)
      })
      return day
    })
    return {block,monthName,days}
  })
  const steppers = parties.map((entry,i) => {
    const line = make('div','step',pages[2])
    make('span','kind',line,entry.name)
    const minus = make('button','subtract',line,'−')
    const count = make('span','count',line,'0')
    const plus = make('button','add',line,'+')
    minus.setAttribute('aria-label','Remove '+entry.name)
    plus.setAttribute('aria-label','Add '+entry.name)
    listen(minus,'click',() => { counts[i]--; update() })
    listen(plus,'click',() => { counts[i]++; update() })
    return {minus,count,plus}
  })
  function draw() {
    earlier.disabled = month<=0
    const today = new Date(now.getFullYear(),now.getMonth(),now.getDate())
    calendar.forEach(({monthName,days},j) => {
      const first = new Date(origin.getFullYear(),origin.getMonth()+month+j,1)
      monthName.textContent = first.toLocaleDateString('en-GB',{month:'long',year:'numeric'})
      days.forEach((day,i) => {
        const stamp = new Date(first.getFullYear(),first.getMonth(),i+1)
        day.hidden = stamp.getMonth()!==first.getMonth()
        day.disabled = stamp < today
        day.dataset.time = String(stamp.getTime())
        day.style.gridColumnStart = i===0 ? String((stamp.getDay()+6)%7 + 1) : ''
        day.classList.toggle('between',!!end && stamp>start && stamp<end)
        day.setAttribute('aria-pressed',String(stamp.getTime()===start?.getTime() || stamp.getTime()===end?.getTime()))
        day.setAttribute('aria-label',stamp.toLocaleDateString('en-GB',{dateStyle:'long'}))
      })
    })
  }
  function update() {
    const dates = start ? textDate(start)+(end ? ' – '+textDate(end) : '') : ''
    const values = [trips[trip]?.name,dates,total() ? total()+' '+(total()===1?options.single:options.plural) : '']
    fields.forEach(({value},i) => { value.textContent = values[i] || labels[i]?.hint || '' })
    steppers.forEach(({minus,plus,count},i) => {
      minus.disabled = counts[i]<=0
      plus.disabled = counts[i]>=(parties[i].limit || 20)
      count.textContent = counts[i]
    })
    suggestions.forEach((suggestion,i) => suggestion.setAttribute('aria-pressed',String(i===trip)))
  }
  function switchTo(i,keyboard = false) {
    const previous = active
    active = i
    fields.forEach(({button},j) => button.setAttribute('aria-expanded',String(i===j)))
    picker.inert = i<0
    box.classList.toggle('open',i>=0)
    if (i>=0) {
      picker.dataset.position = ['left','full','right'][i]
      pages.forEach((pane,j) => { pane.hidden = i!==j })
      picker.scrollTop = 0
      if (keyboard) pages[i].querySelector('button:not([disabled])')?.focus({preventScroll:true})
      else fields[i].button.focus({preventScroll:true})
      if (!motion.matches) pages[i].animate([{opacity:0,translate:'0 -8px'},{opacity:1,translate:'0 0'}],{duration:duration*.72})
    } else if (previous>=0) fields[previous].button.focus({preventScroll:true})
  }
  function submit() {
    if (trip<0) { switchTo(0); return }
    const current = trips[trip]
    headline.textContent = current.name
    const date = start ? textDate(start)+(end?' – '+textDate(end):'') : ''
    const numbers = parties.map((party,i) => counts[i] ? party.name + ' × ' + counts[i] : '').filter(Boolean)
    summary.textContent = [current.route,date,...numbers].filter(Boolean).join('   ·   ')
    tabs.forEach((tab,i) => tab.setAttribute('aria-pressed',String(topics[i]===current.region)))
    picture(cover,current.src)
    cover.alt = current.name
    update()
    switchTo(-1)
    if (!motion.matches) cover.animate([{opacity:.25,transform:'scale(1.05)'},{opacity:1,transform:'scale(1)'}],{duration:duration*1.6,easing:'ease-out'})
  }
  listen(home,'click',() => {
    trip = -1
    start = end = null
    month = 1
    parties.forEach((party,i) => { counts[i] = Math.max(0,Number(party.start)||0) })
    tabs.forEach(tab => tab.setAttribute('aria-pressed','false'))
    headline.textContent = options.headline || ''
    summary.textContent = options.intro || ''
    picture(cover,trips[0]?.src)
    draw()
    update()
    switchTo(-1)
  })
  listen(go,'click',submit)
  listen(later,'click',() => { month++; draw() })
  listen(earlier,'click',() => { month--; draw() })
  listen(reset,'click',() => { start = end = null; update(); draw() })
  listen(background,'pointerdown',() => switchTo(-1))
  listen(stage,'keydown',e => {
    if (active<0) return
    if (e.key==='Escape') { e.preventDefault(); switchTo(-1); return }
    const ds = calendar.flatMap(c => c.block.offsetWidth ? c.days.filter(day => !day.hidden) : [])
    const from = ds.indexOf(e.target)
    const step = {ArrowRight:1,ArrowLeft:-1,ArrowDown:7,ArrowUp:-7}[e.key]
    if (from>=0 && step) { e.preventDefault(); ds[from+step]?.focus() }
  })
  draw()
  update()
  switchTo(-1)
  return () => { controller.abort(); stage.remove() }
}
