const instances = new WeakMap()

export function mount(root, options = {}) {
  instances.get(root)?.()
  const doc = root.ownerDocument
  const map = (options.map || root.querySelector('template').content.querySelector('svg')).cloneNode(true)
  const camera = map.firstElementChild
  const legs = [...camera.querySelectorAll('[data-stage]')]
  const el = (parent, tag, cls, text) => {
    const n = doc.createElement(tag)
    if (cls) n.className = cls
    if (text) n.textContent = text
    parent?.append(n)
    return n
  }
  const button = (parent, text, label, action) => {
    const b = el(parent, 'button', '', text)
    b.type = 'button'
    if (label) b.setAttribute('aria-label', label)
    b.onclick = action
    return b
  }
  const shell = el(null, 'section')
  shell.dataset.wbMerge = ''
  const head = el(shell, 'header')
  const h1 = el(head, 'h1', '', options.title || 'Merge')
  if (options.logo) h1.prepend(options.logo.cloneNode(true))
  const total = el(head, 'output')
  total.setAttribute('aria-label', 'Course length')
  const undo = button(head, '↶ Undo', 'Undo last choice', revert)
  const frame = el(shell, 'div', 'wm-frame')
  map.setAttribute('aria-hidden', 'true')
  frame.append(map)
  const panel = el(shell, 'footer')
  const nav = el(panel, 'div', 'wm-nav')
  const prev = button(nav, '←', 'Previous stage', () => move(index - 1))
  const name = el(nav, 'h2')
  name.setAttribute('aria-live', 'polite')
  const count = el(nav, 'span')
  const next = button(nav, '→', 'Next stage', () => move(index + 1))
  const picks = el(panel, 'div', 'wm-picks')
  const review = el(panel, 'div', 'wm-review')
  const choices = [0, 1].map(j => {
    const b = button(picks, '', '', () => choose(j))
    const sample = doc.createElementNS(map.namespaceURI, 'svg')
    sample.setAttribute('aria-hidden', 'true')
    b.append(sample)
    return { b, sample, label: el(b, 'strong'), km: el(b, 'span') }
  })
  let index = 0, selected = [], dead = false
  const history = []
  root.append(shell)
  const stages = legs.map((leg, i) => {
    const paths = [...leg.children].map((p, j) => {
      const group = doc.createElementNS(map.namespaceURI, 'g')
      group.classList.add('wm-line')
      leg.append(group)
      for (const role of ['hit','edge','ink','fill']) {
        const path = p.cloneNode(false)
        path.classList.add('wm-' + role)
        if (role === 'fill') path.setAttribute('pathLength', '1')
        group.append(path)
      }
      p.remove()
      group.onclick = () => { if (index === i) choose(j) }
      return {p, group, m: Number(p.dataset.m)}
    })
    const p = leg.querySelector('path')
    const dots = [0,p.getTotalLength()].map(n => {
      const q = p.getPointAtLength(n)
      return 'M'+q.x+' '+q.y+'h.01'
    }).join('')
    for (const style of ['outer','inner']) {
      const node = doc.createElementNS(map.namespaceURI,'path')
      node.setAttribute('d',dots)
      node.classList.add('wm-stop',style)
      leg.append(node)
    }
    return {leg, paths, edit: button(review, '', '', () => move(i))}
  })
  const bounds = node => {
    const {x,y,width,height} = node.getBBox()
    return [x,y,width,height]
  }
  for (const s of stages) {
    s.box = bounds(s.leg)
    s.paths.forEach(p => p.box = bounds(p.group))
  }
  function fit() {
    if (dead) return
    const {clientWidth:w,clientHeight:h} = frame
    const [x,y,a,b] = stages[index]?.box || bounds(legs[0].parentNode)
    const turn = w < h && a > b * 1.3
    const k = Math.min((w-54)/(turn?b:a), (h-46)/(turn?a:b)) * .94
    camera.style.transform = 'translate('+w/2+'px,'+h/2+'px) rotate('+(turn?90:0)+'deg) scale('+k+') translate('+(-x-a/2)+'px,'+(-y-b/2)+'px)'
    map.toggleAttribute('data-turn', turn)
  }
  function move(i) {
    if (i < 0 || i >= stages.length) return
    index = i
    render()
  }
  function choose(j) {
    if (index >= stages.length) return
    if (selected[index] !== j) history.push([index, selected.slice()])
    selected[index] = j
    if (stages.every((_,i) => selected[i] != null)) index = stages.length
    else do { index = (index+1) % stages.length } while (selected[index] != null)
    render()
    options.onChange?.(selected.slice())
  }
  function revert() {
    if (!history.length) return
    const prior = history.pop()
    index = prior[0]
    selected = prior[1]
    render()
    options.onChange?.(selected.slice())
  }
  shell.onkeydown = e => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      revert()
    }
  }
  const km = m => (m / 1000).toFixed(1)
  function render() {
    const active = stages[index]
    const focus = doc.activeElement
    let low = 0, high = 0
    stages.forEach(({leg, paths, edit}, i) => {
      const winner = paths[selected[i]]
      const vals = paths.map(p => p.m)
      low += winner?.m ?? Math.min(...vals)
      high += winner?.m ?? Math.max(...vals)
      leg.toggleAttribute('data-current', i === index)
      paths.forEach(p => p.group.toggleAttribute('data-picked', winner === p))
      if (winner) {
        edit.textContent = (i+1) + '  ' + winner.p.dataset.choice
        edit.setAttribute('aria-label', 'Edit ' + leg.dataset.stage + ', ' + edit.textContent)
      }
    })
    active?.leg.parentNode.append(active.leg)
    shell.toggleAttribute('data-merged', !active)
    total.textContent = (low === high ? '' : km(low)+'–') + km(high) + ' km'
    undo.setAttribute('aria-disabled', !history.length)
    name.textContent = active?.leg.dataset.stage || 'Course merged'
    count.textContent = active ? (index+1)+' / '+stages.length : ''
    prev.disabled = index === 0
    next.disabled = index >= stages.length - 1
    prev.hidden = next.hidden = picks.hidden = !active
    review.hidden = !!active
    if (active) {
      choices.forEach(({b,sample,label,km:distance}, j) => {
        const {p,box,m} = active.paths[j]
        b.setAttribute('aria-pressed', selected[index] === j)
        const who = options.authors?.[j]
        label.textContent = (who ? who + ' via ' : '') + p.dataset.choice
        distance.textContent = km(m) + ' km'
        sample.setAttribute('viewBox', box.join(' '))
        sample.replaceChildren(p.cloneNode(false))
      })
      if (review.contains(focus)) choices[selected[index] ?? 0].b.focus({preventScroll:true})
      if (focus === prev && prev.disabled) next.focus({preventScroll:true})
      if (focus === next && next.disabled) prev.focus({preventScroll:true})
    } else if (picks.contains(focus)) stages[0].edit.focus({preventScroll:true})
    fit()
  }
  render()
  frame.getBoundingClientRect()
  shell.setAttribute('data-live','')
  const observer = new ResizeObserver(fit)
  observer.observe(frame)
  const cleanup = () => {
    if (dead) return
    dead = true
    instances.delete(root)
    observer.disconnect()
    shell.remove()
  }
  instances.set(root, cleanup)
  return cleanup
}
