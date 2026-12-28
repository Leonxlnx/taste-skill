export function mount(root, options = {}) {
  const find = key => root.querySelector('[data-' + key + ']')
  const svg = find('plan')
  const range = find('travel')
  const toggle = find('toggle')
  const width = find('width')
  const counts = [...root.querySelectorAll('input[type=radio]')]
  const view = root.ownerDocument.defaultView
  const motion = view.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new view.AbortController()
  const on = (el, name, fn) => el.addEventListener(name, fn, {signal:events.signal})
  const fmt = new Intl.NumberFormat(options.locale, {maximumFractionDigits:0})
  const mm = n => fmt.format(n) + ' mm'
  const color = key => 'var(--hinge-' + key + ',currentColor)'
  const matrix = (...values) => 'matrix(' + values.join(' ') + ')'
  const node = (el, tag, attrs) => {
    const child = root.ownerDocument.createElementNS(svg.namespaceURI, tag)
    for (const k in attrs) child.setAttribute(k, attrs[k])
    el.append(child)
    return child
  }
  const path = (el, d, fill) => node(el, 'path', {d, fill:color(fill)})
  const group = (el, transform) => node(el, 'g', transform ? {transform} : {})
  const floor = matrix(1,.16,-.4,.4,0,0)
  const wall = matrix(1,.16,0,1,0,0)
  const stage = group(svg)
  let leaves, n, w, L, measure, span, shadow, guides, label
  let t = range.valueAsNumber / 100, goal = 1, frame = 0

  function build() {
    n = Number(counts.find(r => r.checked).value)
    w = width.valueAsNumber
    L = w*n
    find('minus').disabled = w <= Number(width.min)
    find('plus').disabled = w >= Number(width.max)
    find('pitch').textContent = mm(w)
    find('size').textContent = fmt.format(L + 200) + ' × ' + mm(2300)
    const start = -w*.4 - 220, end = L + 260
    svg.setAttribute('viewBox', [start,-2420,end-start,3270+L*.16].join(' '))
    stage.replaceChildren()
    const ground = group(stage, floor)
    // Each face casts onto the same ground plane as the sill.
    path(ground,'M-100 -52h'+(L+200)+'v104h228l-235 180H-100Z','shade')
    shadow = path(ground,'','shade')
    guides = node(ground,'path',{stroke:color('lip'),fill:'none','stroke-width':1,'vector-effect':'non-scaling-stroke'})
    const rail = group(ground, 'translate(-100 0)')
    for (const [y,h,fill] of [[-56,112,'alloy'],[-42,12,'edge'],[-24,44,'lip'],[30,12,'edge']])
      path(rail,'M0 '+y+'h'+(L+200)+'v'+h+'H0Z',fill)
    const front = group(stage, wall)
    path(front,'M-122 31h'+(L+200)+'v16h-'+(L+200)+'Z','edge')
    const post = (el,x) => {
      const col = group(el,'translate('+x+' 0)')
      path(col,'M-22 24V-2250h68V24Z','frame')
      path(col,'M46 24V-2250l44 -50V-26Z','edge')
      path(col,'M-18 24V-2250h5V24ZM39 24V-2250h4V24Z','glint')
    }
    post(front,-100)
    path(front,'M-32 0H22V-2210H-32Z','frame')
    path(front,'M-22 0H-16V-2210H-22Z','glint')
    leaves = Array.from({length:n}, (_,i) => {
      const box = group(stage)
      const side = path(box,'','edge')
      const cap = path(box,'','lip')
      const face = group(box)
      const a = i%2
      path(face,'M0 0H1000V2190H0ZM55 68V2108H945V68Z',a?'frame':'edge')
      path(face,'M55 68H945V2108H55Z',a?'glass':'tint')
      path(face,'M55 68H945V150L55 684ZM55 816L945 282V352L55 886Z','sky')
      path(face,'M55 2108V1830L945 1296V2108Z','reflection')
      path(face,'M55 68H945V78H67V2108H55Z','seal')
      path(face,'M55 2108H945V68H935V2098H55ZM5 0H995V5H10V2190H5Z','lip')
      path(face,'M991 0H1000V2190H991Z','glint')
      if (i===n-1) {
        path(face,'M949 1010h44v203h-44Z','seal')
        path(face,'M773 1082h203v31H773Z','edge')
        path(face,'M773 1074h203v22H773Z','lip')
      }
      const pin = group(box)
      path(pin,i===n-1?'M-22 0H32V2190H-22Z':'M-20 0H20V2190H-20Z','frame')
      if (a) path(pin,'M-29 2180H29V2210H-29Z','edge')
      path(pin,'M-16 0H-9V2190H-16Z','glint')
      for (const y of [114,1050,1986])
        path(pin,'M-26 '+y+'h52v90h-52ZM-26 '+(y+6)+'v78h52v-78Z','lip')
      return {side, cap, face, pin}
    })
    const top = group(stage,wall)
    post(top,L+32)
    const head = group(top,'translate(-122 -2275)')
    const len = L+200
    path(head,'M0 0h'+len+'v76H0Z','frame')
    path(head,'M0 0l44 -50h'+len+'l-44 50Z','lip')
    path(head,'M'+len+' 0l44 -50v76l-44 50Z','edge')
    path(head,'M0 4h'+len+'v4H0ZM0 66h'+len+'v3H0Z','glint')
    const dim = group(stage, matrix(1,.16,0,1,-500,500))
    measure = node(dim,'path',{stroke:color('ink'),fill:'none','stroke-width':1.4,'vector-effect':'non-scaling-stroke'})
    span = node(dim,'path',{stroke:color('ink'),fill:'none','stroke-width':2,'vector-effect':'non-scaling-stroke'})
    label = node(dim,'text',{fill:color('ink'),'text-anchor':'middle',y:205,'font-size':Math.max(108,(L+900)*.032)})
    draw(t)
  }

  function draw(value) {
    t = value
    // A folded leaf occupies 72 mm along the track, measured pin to pin.
    const pitch = w-(w-72)*t
    const depth = Math.sqrt((w-pitch)*(w+pitch))
    let cast = ''
    leaves.forEach(({face,side,cap,pin}, i) => {
      const d = i%2 ? -depth : depth
      const y = i%2 ? depth : 0
      const x = pitch*i-.4*y, z = .16*pitch*i+.4*y-2210
      const u = pitch-.4*d, v = pitch*.16+.4*d
      // Local normal of the extrusion. Switch faces on crossing edge-on.
      const k = (u<0?-24:24)/w
      const dx = (-d-.4*pitch)*k, dy = (.4*pitch-.16*d)*k
      const a = u*20/w, b = v*20/w
      const X = x+dx+a, Z = z+dy+b
      const U = u-2*a, V = v-2*b
      face.setAttribute('transform',matrix(U/1000,V/1000,0,1,X,Z))
      const q = v<0?0:1
      side.setAttribute('d','M'+(X+U*q)+' '+(Z+V*q)+'v2190l'+(-2*dx)+' '+(-2*dy)+'v-2190Z')
      cap.setAttribute('d','M'+X+' '+Z+'l'+U+' '+V+'l'+(-2*dx)+' '+(-2*dy)+'l'+(-U)+' '+(-V)+'Z')
      pin.setAttribute('transform','translate('+(x+u)+' '+(z+v)+')')
      cast += 'M'+(i*pitch)+' '+y+'l'+pitch+' '+d+'l300 180l'+(-pitch)+' '+(-d)+'Z'
    })
    shadow.setAttribute('d',cast)
    const left = pitch*n+32, right = L+32
    guides.setAttribute('d','M'+left+' 112V1320M'+right+' 112V1320')
    label.setAttribute('x',(left+right)/2)
    measure.setAttribute('d','M'+left+' 0H'+right)
    span.setAttribute('d','M'+left+' -46v92M'+right+' -46v92')
    label.textContent = mm(right-left)
    range.value = Math.round(t*100)
    range.setAttribute('aria-valuetext',range.value+'%, '+label.textContent)
    find('percent').textContent = range.value+'%'
    find('clear').textContent = label.textContent
    find('depth').textContent = mm(depth)
    toggle.textContent = (frame ? goal===1 : t===1) ? toggle.dataset.close : toggle.dataset.open
  }

  function stop() {
    view.cancelAnimationFrame(frame)
    frame = 0
  }
  function finish() { stop(); draw(goal) }
  on(toggle,'click',() => {
    goal = frame ? 1-goal : (t===1 ? 0 : 1)
    stop()
    if (motion.matches) return finish()
    const from = t, start = view.performance.now()
    const tick = time => {
      const p = Math.min(1,Math.max(0,(time-start)/(320+1000*Math.abs(goal-from))))
      if (p===1) return finish()
      frame = view.requestAnimationFrame(tick)
      draw(from+(goal-from)*p*p*(3-2*p))
    }
    tick(start)
  })
  on(motion,'change',() => { if (frame && motion.matches) finish() })
  on(range,'input',() => {stop(); draw(range.valueAsNumber/100)})
  on(find('minus'),'click',() => {width.stepDown(); build()})
  on(find('plus'),'click',() => {width.stepUp(); build()})
  on(width,'input',build)
  counts.forEach(r => on(r,'change',build))
  build()
  return () => { events.abort(); stop(); stage.remove() }
}
