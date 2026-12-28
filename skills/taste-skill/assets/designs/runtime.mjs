// Browser runtime for the Taste library. No package or global stylesheet required.
const clamp = t => Math.max(0, Math.min(1, Number(t) || 0))
const scope = new WeakMap()

/** Attach an imported design to a dedicated element. Its parent controls dimensions. */
export function attach(host, entry, props = {}, options = {}) {
  if (!host?.attachShadow || typeof entry?.mount !== 'function') throw new TypeError('Expected an HTML host and a design module')
  const {meta} = entry
  const instances = options.parts ?? {}
  const doc = host.ownerDocument
  const win = doc.defaultView
  const shadow = host.shadowRoot || host.attachShadow({mode:'open'})
  scope.get(host)?.destroy()
  const previous = shadow.firstElementChild
  if (shadow.childNodes.length === 1 && previous?.matches('slot[data-taste-fallback]')) previous.remove()
  if (shadow.childNodes.length) throw new Error('Use an empty shadow host for ' + meta.id)
  // A shadow root cannot be detached. Return the original light DOM to the
  // reader on unmount or a failed mount. Preserve form state and listeners.
  function showFallback() {
    if (!host.childNodes.length || shadow.childNodes.length) return
    const slot = doc.createElement('slot')
    slot.setAttribute('data-taste-fallback','')
    if (meta.kind === 'transition' && host.querySelector(':scope > [slot="from"]')) slot.name = 'from'
    shadow.append(slot)
  }
  let settings = {...props}, life
  const handle = {
    get root() { return life?.root },
    get props() { return life?.p },
    get reduced() { return life?.reduced ?? true },
    play() { life?.run() },
    stop() { life?.stop() },
    seek(t) { life?.seek(clamp(t)) },
    update(next) {
      if (!life) return
      settings = {...settings,...next}
      rebuild()
    },
    destroy() {
      if (scope.get(host) !== handle) return
      scope.delete(host)
      const old = life
      life = null
      try { old?.dispose() } finally { showFallback() }
    }
  }
  function rebuild() {
    try { mount() } catch (error) {
      showFallback()
      throw error
    }
  }
  function mount() {
    life?.dispose()
    life = null
    const input = {...structuredClone(meta.defaults),...settings}
    const p = {...input}
    if (Array.isArray(p.images)) {
      p.images = p.images.map((raw,i) => {
        if (typeof raw !== 'string') throw new TypeError('Expected images[' + i + '] as URL in ' + meta.id)
        return options.resolveImage ? options.resolveImage(raw, i, meta) : raw
      })
    }
    const controller = new win.AbortController()
    const {signal} = controller
    const media = win.matchMedia('(prefers-reduced-motion: reduce)')
    const reduced = options.reduced == null ? media.matches : !!options.reduced
    const cleanups = []
    const frames = new Set()
    const children = new Set()
    let widget, raf = 0, last = 0, visible = true, elapsed = 0, cancelTween
    function request() {
      if (!raf && !signal.aborted && visible && !doc.hidden && frames.size) raf = win.requestAnimationFrame(tick)
    }
    function tick(now) {
      raf = 0
      if (signal.aborted || !visible || doc.hidden) return
      const dt = last ? Math.max(0, Math.min(90, now-last)) : 1000/60
      last = now
      elapsed += dt
      for (const f of [...frames]) if (frames.has(f)) f(elapsed, dt)
      request()
    }
    function refresh() {
      if (!visible || doc.hidden || !frames.size) {
        if (raf) win.cancelAnimationFrame(raf)
        last = raf = 0
      } else request()
    }
    function frame(fn) {
      if (signal.aborted) return () => {}
      frames.add(fn)
      refresh()
      return () => { frames.delete(fn); refresh() }
    }
    function stop() {
      cancelTween?.()
      cancelTween = null
    }
    function tween(ms,fn) {
      stop()
      if (signal.aborted) return () => {}
      if (reduced || !(ms>0) || !Number.isFinite(ms)) { fn(1);return () => {} }
      const start = elapsed
      const cancel = frame(now => {
        const t = clamp((now-start)/ms)
        if (t >= 1) { cancel(); cancelTween = null }
        fn(t)
      })
      cancelTween = cancel
      fn(0)
      return cancel
    }
    function on(node,type,callback,opts) {
      const flags = typeof opts === 'boolean' ? {capture:opts} : opts
      node.addEventListener(type,callback,{...flags,signal})
      return () => node.removeEventListener(type,callback,flags)
    }
    const element = ns => (tag,attrs,parent,copy) => {
      const node = ns ? doc.createElementNS(ns,tag) : doc.createElement(tag)
      for (const [k,v] of Object.entries(attrs ?? {})) if (v!=null) node.setAttribute(k,String(v))
      if (!ns && tag === 'img') options.inspectImage?.(node)
      if (copy!=null) node.textContent = String(copy)
      if (parent) parent.appendChild(node)
      return node
    }
    const el = element(null)
    const svg = element('http://www.w3.org/2000/svg')
    function css(source) {
      const style = el('style', options.nonce ? {nonce:options.nonce} : {}, shadow, source)
      return style
    }
    css(`
      :host{display:block;min-inline-size:0}
      *, *::before, *::after{box-sizing:border-box}
      input,button,select,textarea{font:inherit;color:inherit}
      :focus-visible{outline:2px solid currentColor;outline-offset:3px}
      [data-taste-stage]{position:relative;isolation:isolate;width:100%;height:100%;overflow:hidden;container-type:size;background:var(--paper);color:var(--ink);font-family:var(--font);line-height:1.2;letter-spacing:normal;text-align:start;text-transform:none;font-weight:400;font-style:normal}
      [data-taste-plane]{position:absolute;inset:0;background-color:var(--paper)}
      [data-taste-plane]>slot::slotted(*){display:block;width:100%;height:100%}
    `)
    const root = el('div',{'data-taste-stage':meta.id},shadow)
    for (const [prop,fallback] of [['paper','transparent'],['ink','#101010'],['accent','#235cd5'],['font','system-ui,sans-serif']]) {
      root.style.setProperty('--'+prop, p[prop] || fallback)
    }
    function resize(fn) {
      let w = root.clientWidth, h = root.clientHeight
      fn(w,h)
      const ro = new win.ResizeObserver(() => {
        if (signal.aborted || (root.clientWidth === w && root.clientHeight === h)) return
        w = root.clientWidth
        h = root.clientHeight
        fn(w,h)
      })
      ro.observe(root)
      const done = () => ro.disconnect()
      cleanups.push(done)
      return done
    }
    function embed(id,container,local = {}) {
      const child = instances instanceof Map ? instances.get(id) : Object.hasOwn(instances,id) ? instances[id] : null
      if (!child) throw new Error('Missing part ' + id + ' requested by ' + meta.id)
      if (child.meta.kind === 'layout') throw new Error('A layout can embed parts only')
      const sub = attach(container,child,{...local,...options.overrides?.[id]},options)
      options.inspectPart?.(id,local);children.add(sub)
      return sub
    }
    function transition(id,container,fromNode,toNode,local) {
      for (const [name,node] of [['from',fromNode],['to',toNode]]) {
        const previous = node.getAttribute('slot')
        node.slot = name
        container.appendChild(node)
        cleanups.push(() => {
          if (previous == null) node.removeAttribute('slot')
          else node.setAttribute('slot',previous)
        })
      }
      return embed(id,container,local)
    }
    const api = {css,on,el,svg,frame,resize,tween,stop,reduced,signal,part:embed,transition}
    if (meta.kind === 'transition') {
      for (const name of ['from','to']) {
        const layer = el('div',{'data-taste-plane':name},root)
        el('slot',{name},layer)
        api[name] = layer
      }
      api.to.inert = true
    }
    function dispose() {
      controller.abort()
      frames.clear()
      refresh()
      try {
        widget?.destroy?.()
      } finally {
        for (const sub of children) sub.destroy()
        for (const fn of cleanups) fn()
        shadow.replaceChildren()
      }
    }
    on(doc,'visibilitychange',refresh)
    if (options.reduced == null) on(media,'change',() => {
      if (!signal.aborted) rebuild()
    })
    if (win.IntersectionObserver) {
      const io = new win.IntersectionObserver(([s]) => {
        visible = s.isIntersecting
        refresh()
      })
      io.observe(root)
      cleanups.push(() => io.disconnect())
    }
    try {
      widget = entry.mount(root,p,api)
      if (typeof widget?.seek !== 'function' || typeof widget?.play !== 'function') throw new Error('Design must implement play and seek in '+meta.id)
      if (reduced) css('*,*::before,*::after{animation-duration:.00001ms!important;animation-iteration-count:1!important;transition-duration:.00001ms!important;scroll-behavior:auto!important}')
    } catch (e) {
      dispose()
      throw e
    }
    function halt() {
      stop()
      for (const sub of children) sub.stop()
    }
    life = {root,p,reduced,dispose,stop:halt,
      seek(t) { halt();widget.seek(t) },
      run() { halt(); if (reduced) widget.seek(1); else widget.play() }
    }
  }
  rebuild()
  scope.set(host,handle)
  return handle
}
