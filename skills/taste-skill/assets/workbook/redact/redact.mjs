const active = new WeakMap()

export function mount(root, options = {}) {
  active.get(root)?.()
  const original = [...root.childNodes]
  const article = root.querySelector("article").cloneNode(true)
  const blocks = [...article.querySelectorAll("[data-copy]")]
  const doc = root.ownerDocument
  const win = doc.defaultView
  const media = win.matchMedia("(prefers-reduced-motion: reduce)")
  const words = [], fields = []
  const make = (tag, cls, text = "") => {
    const el = doc.createElement(tag)
    el.className = "redact-" + cls
    el.textContent = text
    if (tag === "button") el.type = "button"
    return el
  }

  // Bind trailing punctuation to its word even when the line breaks.
  for (const block of blocks) {
    if (!block.querySelector("mark")) continue
    const children = [...block.childNodes]
    block.replaceChildren()
    const word = text => {
      const span = make("span", "word", text)
      words.push(span)
      block.append(span)
      return span
    }
    for (const child of children) {
      if (child.nodeType === 3) {
        const parts = child.data.split(/(\s+)/)
        if (block.lastElementChild) block.lastElementChild.append(parts.shift())
        for (const part of parts) {
          if (part && /\S/.test(part)) word(part)
          else if (part) block.append(part)
        }
        continue
      }
      if (!child.matches("mark[data-public]")) {
        throw new TypeError("Use direct mark[data-public] children and text in marked lines")
      }
      const raw = child.textContent
      const slot = word("")
      const button = make("button", "term", raw)
      const bar = make("span", "ink")
      const field = { button, bar, raw, slot, clean: child.dataset.public,
        selected: !child.hasAttribute("data-keep") }
      button.setAttribute("aria-label", "Redact " + raw)
      button.append(bar)
      slot.append(button)
      fields.push(field)
      button.onclick = () => {
        field.selected = !field.selected
        controls()
      }
    }
  }
  if (!fields.length) throw new TypeError("Add at least one mark[data-public]")

  const rail = make("div", "rail")
  const toggle = make("button", "toggle")
  const all = make("button", "all")
  const download = make("a", "save", "Download .txt")
  download.download = "field-notes.txt"
  const status = make("span", "status")
  status.setAttribute("role", "status")
  rail.append(toggle, all, download, status)
  root.replaceChildren(article, rail)

  let preview = false, clean = false, ticket = 0, url = ""
  const running = new Set()
  const scraps = []
  const selected = () => fields.filter(f => f.selected)
  function controls() {
    const count = selected().length
    fields.forEach(f => {
      f.button.setAttribute("aria-pressed", String(f.selected))
      f.button.disabled = preview
    })
    all.hidden = preview
    all.textContent = count ? "Clear marks" : "Mark all"
    toggle.textContent = preview ? "Edit details" : count ?
      "Redact " + count + (count === 1 ? " detail" : " details") : "Redact details"
    toggle.disabled = !count
    toggle.classList.toggle("redact-solid", !preview)
    download.hidden = !preview
  }
  function stop() {
    ++ticket
    for (const a of running) a.cancel()
    running.clear()
    scraps.splice(0).forEach(el => el.remove())
  }
  function move(el, frames, duration, delay = 0) {
    const a = el.animate(frames, {
      duration, delay, easing: "cubic-bezier(.22,.72,.23,1)", fill: "both"
    })
    running.add(a)
    return a.finished.catch(() => {})
  }
  function replace(showClean) {
    if (clean === showClean) return
    for (const f of fields) {
      const text = f.selected ? f.clean : f.raw
      f.slot.firstChild.replaceWith(showClean ? doc.createTextNode(text) : f.button)
    }
    clean = showClean
  }
  function settle() {
    stop()
    replace(preview)
    article.removeAttribute("aria-busy")
    if (!preview || url) return
    // Serialize only the public text blocks, never markup or the source article.
    const text = blocks.map(el => el.textContent.trim()).join("\n\n") + "\n"
    url = win.URL.createObjectURL(new win.Blob([text], {type: "text/plain;charset=utf-8"}))
    download.href = url
    download.removeAttribute("aria-disabled")
    status.textContent = "Text preview ready. Download available."
  }
  function revoke() {
    download.removeAttribute("href")
    download.setAttribute("aria-disabled", "true")
    status.textContent = ""
    if (url) win.URL.revokeObjectURL(url)
    url = ""
  }

  // Measure in article coordinates. Wrapped words settle locally instead
  // of flying across a line. Each departing strip is empty.
  function closeGaps(marked) {
    const rect = el => el.getBoundingClientRect()
    const box = rect(article)
    const old = words.map(rect)
    const masks = marked.map(f => rect(f.bar))
    const changed = new Set(marked.map(f => f.slot))
    replace(true)
    const after = rect(article)
    const current = words.map(rect)
    const pending = []
    if (after.height !== box.height) {
      pending.push(move(article, {height:[box.height + "px", after.height + "px"]}, 380))
    }
    masks.forEach((b, i) => {
      const strip = make("span", "strip")
      Object.assign(strip.style, {left: b.left - box.left + "px", top: b.top - box.top + "px",
        width: b.width + "px", height: b.height + "px"})
      article.append(strip)
      scraps.push(strip)
      pending.push(move(strip, [
        {transform:"none", opacity:1},
        {transform:"translate(4%, -28%) rotate(-3deg) scaleY(.75)", opacity:1, offset:.48},
        {transform:"translate(18%, -95%) rotate(-5deg) scale(.8, 0)", opacity:0}
      ], 330, Math.min(i * 35, 130)))
    })
    words.forEach((el, i) => {
      const dx = old[i].left - current[i].left + after.left - box.left
      const dy = old[i].top - current[i].top + after.top - box.top
      const reveal = changed.has(el) || Math.abs(dx) > after.width * .42
      if (reveal) {
        pending.push(move(el, {opacity:[0,1],transform:["translateY(.36em)", "none"]}, 300, 120))
      } else if (Math.abs(dx) + Math.abs(dy) > .5) {
        pending.push(move(el, {transform:["translate(" + dx + "px," + dy + "px)", "none"]}, 380))
      }
    })
    return Promise.all(pending)
  }

  async function switchView() {
    const marked = selected()
    const starts = marked.map(({bar}) => {
      if (clean) return 1
      const scale = bar.getBoundingClientRect().width / (bar.offsetWidth || 1)
      return Math.max(0, Math.min(1, scale))
    })
    stop()
    const id = ticket
    preview = !preview
    revoke()
    controls()
    if (media.matches || !article.animate || options.motion === false) {
      settle()
      return
    }
    article.setAttribute("aria-busy", "true")
    if (!preview) replace(false)
    const step = Math.min(115, 460 / marked.length)
    await Promise.all(marked.map(({bar}, i) => {
      const from = starts[i], to = Number(preview)
      if (from === to) return
      const delay = preview ? i * step : (marked.length - 1 - i) * step * .4
      return move(bar, {transform:["scaleX(" + from + ")", "scaleX(" + to + ")"]},
        (preview ? 335 : 220) * Math.abs(from - to), delay)
    }))
    if (id !== ticket) return
    if (preview) await closeGaps(marked)
    if (id === ticket) settle()
  }
  toggle.onclick = switchView
  all.onclick = () => {
    const on = !selected().length
    fields.forEach(f => f.selected = on)
    controls()
  }
  controls()
  const finish = () => {
    if (running.size) settle()
  }
  media.addEventListener("change", finish)
  doc.fonts?.addEventListener("loadingdone", finish)
  win.addEventListener("resize", finish)
  let width = article.offsetWidth
  const observer = win.ResizeObserver && new win.ResizeObserver(() => {
    if (width !== article.offsetWidth) finish()
    width = article.offsetWidth
  })
  observer?.observe(article)
  function cleanup() {
    if (active.get(root) !== cleanup) return
    active.delete(root)
    stop()
    observer?.disconnect()
    media.removeEventListener("change", finish)
    doc.fonts?.removeEventListener("loadingdone", finish)
    win.removeEventListener("resize", finish)
    revoke()
    root.replaceChildren(...original)
  }
  active.set(root, cleanup)
  return cleanup
}
