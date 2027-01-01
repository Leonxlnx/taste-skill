import { mount as mountPrism } from '../prism-assemblies/index.mjs'

export function mount(root, options) {
  const d = root.ownerDocument
  const add = (parent, tag, content) => {
    const n = d.createElement(tag)
    if (content != null) n.textContent = content
    parent.append(n)
    return n
  }
  const section = add(root, 'section')
  section.className = 'mx-material'
  section.style.backgroundColor = options.background
  section.style.color = options.ink
  section.style.fontFamily = options.font + ', sans-serif'
  const token = (k,v) => section.style.setProperty('--mx-'+k,v)
  token('button',options.ink)
  token('subtle', options.secondary)
  token('line', options.line)
  token('paper', options.surface)
  token('gap', Math.max(0, Math.min(42, options.gap)) + 'px')
  token('radius', Math.max(0, Math.min(36, options.rounding)) + 'px')
  const wrap = add(section,'div')
  const head = add(wrap,'header')
  const copy = add(head,'div')
  add(copy,'h2',options.heading)
  add(copy,'p',options.lead)
  const button = add(head,'button')
  button.type = 'button'
  const grid = add(wrap,'div')
  const items = options.studies.map(study => {
    const card = add(grid,'article')
    const label = add(card,'div')
    add(label,'h3',study.title)
    add(label,'p',study.copy)
    const scene = add(card,'figure')
    scene.setAttribute('aria-hidden','true')
    return {scene,shape:study.shape}
  })
  grid.style.setProperty('--mx-cols', items.length === 4 ? '2' : String(Math.max(1,Math.min(3, items.length))))
  let warm = !!options.warm, cleanup = []
  function light() {
    button.textContent = warm ? options.coolLabel : options.warmLabel
    for (const release of cleanup.splice(0)) release()
    const finish = warm ? options.amber : options.daylight
    for(const entry of items) {
      cleanup.push(mountPrism(entry.scene, {...finish,...entry.shape,background:options.surface}))
    }
  }
  button.onclick = () => {
    warm = !warm
    light()
    options.onChange?.(warm)
  }
  light()
  return () => {
    button.onclick = null
    for(const release of cleanup.splice(0)) release()
    section.remove()
  }
}
