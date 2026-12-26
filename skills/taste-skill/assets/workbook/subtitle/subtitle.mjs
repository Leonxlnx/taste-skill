const mounts = new WeakMap()

export function mount(root, options = {}) {
  const {
    cues, duration, time = 0, styles = ['Bold', 'Italic', 'Mono'],
    onFrame, onChange, holdForReducedMotion = false
  } = options
  const ticks = s => Math.round(s * 10)
  const end = ticks(duration)
  const gap = Math.ceil(end / 5)
  const cuts = cues.map(c => ticks(c.start)).concat(end)
  const lines = cues.map(c => c.text)
  if (!Number.isFinite(end) || end < 10 || !lines.length || cuts[0] !== 0 ||
      lines.some((s, i) => !(cuts[i+1] - cuts[i] >= gap) || s.length > 40) ||
      !styles.length) throw new RangeError('Check cue lengths, duration and styles')

  mounts.get(root)?.()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const el = (parent, tag, name, label) => {
    const node = document.createElement(tag)
    node.className = 'st-' + name
    if (label) node.setAttribute('aria-label', label)
    if (tag === 'button') node.type = 'button'
    parent.append(node)
    return node
  }
  function icon(parent, d) {
    const ns = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(ns,'svg')
    const path = document.createElementNS(ns,'path')
    svg.setAttribute('viewBox','0 0 24 24')
    svg.setAttribute('aria-hidden','true')
    path.setAttribute('d', d)
    svg.append(path)
    parent.append(svg)
    return path
  }
  const clock = n => String(Math.floor(n/10)).padStart(2,'0') + '.' + n%10
  const pct = n => 100*n/end + '%'
  const line = el(root,'label','line')
  const field = el(line,'textarea','text','Caption')
  field.maxLength = 40
  field.rows = 1
  field.spellcheck = false
  icon(line,'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4')
  const box = el(root,'div','box')
  const play = el(box,'button','play','Play')
  const playIcon = icon(play,'')
  const counter = el(box,'span','clock')
  const type = el(box,'div','type')
  const track = el(box,'div','track')
  function range(parent, name, label) {
    const input = el(parent,'input',name,label)
    input.type = 'range'
    input.min = 0
    input.max = end
    input.onpointerdown = pause
    return input
  }
  const scrub = range(track,'scrub','Playhead')
  const fill = el(track,'span','fill')
  const strip = el(box,'div','strip')
  let index = -1, pos = 0, tone = 0, raf = 0, pulse, before
  const faces = styles.map((s,i) => {
    const b = el(type,'button','face')
    b.textContent = s
    b.dataset.face = i
    b.onclick = () => { style(i); reveal(); save() }
    return b
  })
  const clips = lines.map((s,i) => {
    const b = el(strip,'button','clip')
    b.textContent = s
    b.onclick = () => { pause(); seek(cuts[i]) }
    return b
  })
  const sliders = lines.slice(1).map((_,j) => {
    const i = j+1
    const input = range(strip,'cut','Cut between lines ' + i + ' and ' + (i+1))
    input.oninput = () => {
      pause()
      cuts[i] = +input.value
      layout()
      seek(cuts[i] - (index === i-1 ? 1 : 0))
      save()
    }
    return input
  })
  function layout() {
    clips.forEach((b,i) => b.style.width = pct(cuts[i+1]-cuts[i]))
    sliders.forEach((s,j) => {
      const min = cuts[j] + gap, max = cuts[j+2] - gap
      s.min = min
      s.max = max
      s.value = cuts[j+1]
      s.setAttribute('aria-valuetext',clock(cuts[j+1]) + ' seconds')
      s.style.left = 'calc(' + pct(min) + ' - 22px)'
      s.style.width = 'calc(' + pct(max-min) + ' + 44px)'
    })
  }
  function save() {
    if (mounts.get(root) !== cleanup) return
    onChange?.(lines.map((text,i) => ({
      text, start:cuts[i]/10, end:cuts[i+1]/10
    })), styles[tone])
  }
  function reveal() {
    pulse?.cancel()
    if (!motion.matches) pulse = line.animate?.(
      [{transform:'translateY(.16em)',opacity:.65}, {transform:'none',opacity:1}],
      {duration:160, easing:'ease-out'})
  }
  function style(i) {
    tone = i
    line.dataset.face = i
    faces.forEach((b,j) => b.setAttribute('aria-pressed',j===i))
  }
  function seek(t, playback = false) {
    pos = Math.max(0,Math.min(end,t))
    const i = cuts.slice(1,-1).filter(n => n <= pos).length
    if (index !== i) {
      if (index !== -1) reveal()
      index = i
      clips.forEach((b,j) => b.setAttribute('aria-current',j===i))
      field.value = line.dataset.copy = lines[i]
    }
    scrub.value = pos
    scrub.setAttribute('aria-valuetext',clock(pos) + ' seconds')
    fill.style.width = pct(pos)
    counter.textContent = clock(pos) + ' / ' + clock(end)
    if (!(playback && holdForReducedMotion && motion.matches)) {
      onFrame?.(pos/10,motion.matches)
    }
  }
  scrub.oninput = () => { pause(); seek(+scrub.value) }
  function pause() {
    const wasPlaying = !!raf
    cancelAnimationFrame(raf)
    raf = 0
    play.setAttribute('aria-label','Play')
    playIcon.setAttribute('d','M7 3L21 12L7 21Z')
    if (wasPlaying && holdForReducedMotion && motion.matches && mounts.get(root) === cleanup) {
      onFrame?.(pos/10,motion.matches)
    }
  }
  play.onclick = () => {
    if (raf) return pause()
    if (pos === end) seek(0)
    if (mounts.get(root) !== cleanup) return
    const origin = performance.now() - pos*100
    play.setAttribute('aria-label','Pause')
    playIcon.setAttribute('d','M5 4H10V20H5ZM14 4H19V20H14Z')
    function step(now) {
      const next = Math.floor((now-origin)/100)
      if (next !== pos) seek(next,true)
      if (!raf || mounts.get(root) !== cleanup) return
      if (pos === end) pause()
      else raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
  }
  field.onfocus = () => { pause(); before = field.value }
  field.oninput = () => {
    field.value = field.value.replace(/[\n\r]/g,' ')
    line.dataset.copy = clips[index].textContent = lines[index] = field.value
    save()
  }
  field.onkeydown = e => {
    if (e.isComposing) return
    if (e.key === 'Escape') { field.value = before; field.oninput() }
    if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); field.blur() }
  }
  field.onblur = () => {
    if (!field.value.trim()) { field.value = before; field.oninput() }
  }
  function adapt() { pulse?.cancel(); seek(pos) }
  motion.addEventListener('change',adapt)
  function cleanup() {
    if (mounts.get(root) !== cleanup) return
    mounts.delete(root)
    pause()
    motion.removeEventListener('change',adapt)
    pulse?.cancel()
    line.remove()
    box.remove()
  }
  mounts.set(root,cleanup)
  layout()
  style(0)
  pause()
  seek(ticks(time))
  save()
  return cleanup
}
