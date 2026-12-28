export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const listeners = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, {signal:listeners.signal})
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  function make(tag, name, parent, text) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  function picture(parent, path, alt = '') {
    const img = make('img', 'photo', parent)
    img.alt = alt
    img.draggable = false
    if (typeof path === 'string' && path.trim()) {
      try {
        const url = new win.URL(path, doc.baseURI)
        if ((url.origin === win.location.origin && ['http:', 'https:', 'file:', 'blob:'].includes(url.protocol)) ||
            /^data:image\/(?:png|webp|jpeg|gif|avif);base64,/i.test(path)) img.src = url.href
      } catch { /* Leave the fallback color in place for invalid paths. */ }
    }
    return img
  }
  const stage = make('div', 'negative-lift', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 2.08))) * 100 + '%'
  const scene = make('div', 'scene', track)
  stage.style.setProperty('--ink', options.ink || '#071c22')
  stage.style.setProperty('--paper', options.paper || '#f4f1de')
  stage.style.setProperty('--accent', options.accent || '#f2ad78')
  const studio=make('div','fill studio',scene)
  const intro=make('div','intro',studio)
  make('h2','heading',intro,options.heading)
  const advance=make('button','advance',intro,options.intro || '↑')
  const table=make('div','table',studio)
  picture(table,options.surface)
  const after=make('div','after',scene)
  make('h3','title',after,options.title)
  make('p','copy',after,options.description)
  const examine=make('button','examine',after)
  const back=make('button','back',scene,options.back || '←')
  const glass=make('button','glass',scene)
  const print=make('span','fill print',glass)
  const subject=picture(print,options.subject,options.alt || options.title)
  let settled=false,inspecting=false
  function select(value){
    inspecting=value
    glass.setAttribute('aria-pressed',String(value))
    examine.setAttribute('aria-pressed',String(value))
    examine.textContent=value?(options.close || '−'):(options.examine || '+')
    glass.setAttribute('aria-label',settled?examine.textContent:options.intro || options.title)
  }
  function travel(to){
    select(false)
    reader.scrollTo({top:to*reader.scrollHeight,behavior:reduce.matches?'auto':'smooth'})
  }
  listen(advance,'click',()=>travel(1))
  listen(back,'click',()=>travel(0))
  listen(glass,'click',()=>settled?select(!inspecting):travel(1))
  listen(examine,'click',()=>select(!inspecting))
  listen(reader,'keydown',event=>{
    if(event.key!=='Escape')return
    if(inspecting)select(false)
    else travel(0)
  })
  function draw(scroll){
    const mobile=scene.clientWidth<=scene.clientHeight*.92
    const p=reduce.matches?Number(scroll>.48):scroll
    const angle=ease((p-.11)/.34)
    const detach=ease((p-.28)/.2)
    const take=ease((p-.397)/.174)
    const place=ease((p-.601)/.389)
    const flash=ease((p-.456)/.094)*(1-ease((p-.617)/.26))
    const color=ease((p-.53)/.131)
    const type=ease((p-.696)/.26)
    const leave=ease((p-.057)/.199)
    studio.style.visibility=p>.585?'hidden':'visible'
    intro.style.transform='translateY('+(-36*leave)+'cqh)'
    intro.style.opacity=String(1-leave)
    intro.inert=leave>.56
    table.style.width=((mobile?112:76)+(mobile?45:61)*angle)+'cqw'
    table.style.height=((mobile?61:84)+16*angle)+'cqh'
    table.style.top=(75-17*angle)+'%'
    table.style.transform='translate(-50%,-50%) rotateX('+(65-40*angle)+'deg)'
    const sw=scene.clientWidth||1,sh=scene.clientHeight||1
    const start=Math.min(sw*(mobile?.364:.202),sh*.327)
    const finish=Math.min(sw*(mobile?.655:.304),sh*(mobile?.385:.562))
    const full=Math.max(sw,sh)*1.41
    const side=(start*(1+.38*detach)*(1-take)+full*take)*(1-place)+finish*place
    const x=(mobile?38:34)+(mobile?12:16)*detach+(mobile?0:22.3)*place
    const y=72-14*angle-25*Math.sin(detach*Math.PI)-8*take+(mobile?-14:0)*place
    const pitch=(65-40*angle)*(1-take)+(mobile?43:53)*place
    const turn=-5-12*Math.sin(detach*Math.PI)+5*take-45*place
    glass.style.width=glass.style.height=side+'px'
    glass.style.top=y+'%'
    glass.style.left=x+'%'
    glass.style.transform='translate(-50%,-50%) rotateX('+pitch+'deg) rotateZ('+turn+'deg)'
    glass.style.setProperty('--face','rotateZ('+(-turn)+'deg) rotateX('+(-pitch)+'deg) scale(1.09)')
    subject.style.filter='grayscale(1) invert('+(1-color)+')'
    subject.style.opacity=String(1-flash)
    print.style.boxShadow='0 '+(3+17*(1-flash))+'px '+(8+30*(1-flash))+'px rgba(0,0,0,'+(.34*(1-flash))+')'
    print.style.backgroundColor=p>.528?'var(--paper)':'#b5ced0'
    after.style.transform='translateY('+((1-type)*8)+'cqh)'
    after.style.opacity=back.style.opacity=String(type)
    after.inert=back.inert=type<.72
    const next=place>.85
    if(next!==settled||!glass.hasAttribute('aria-pressed')){
      settled=next
      select(false)
    }
  }
  let frame = 0
  function redraw() {
    frame = 0
    const p = clamp(reader.scrollTop / Math.max(1,reader.scrollHeight - reader.clientHeight))
    draw(p)
  }
  function queue() {
    if (!frame) frame = win.requestAnimationFrame(redraw)
  }
  listen(reader, 'scroll', queue)
  listen(reduce, 'change', queue)
  const resize = new win.ResizeObserver(queue)
  resize.observe(stage)
  draw(0)
  return () => {
    resize.disconnect()
    listeners.abort()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
