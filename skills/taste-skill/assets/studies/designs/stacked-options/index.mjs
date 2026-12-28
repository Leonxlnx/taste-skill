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
  const stage = make('div', 'stacked-options', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 1.55))) * 100 + '%'
  const scene = make('div', 'scene', track)
  const choices = Array.isArray(options.choices) ? options.choices.slice(0,3) : []
  const questions = Array.isArray(options.questions) ? options.questions : []
  stage.style.setProperty('--ink', options.ink || '#182d19')
  stage.style.setProperty('--paper', options.paper || '#f4f4e7')
  const label=make('div','label',scene,options.label)
  make('h2','heading',scene,options.heading)
  const cloud=make('canvas','cloud',scene)
  cloud.setAttribute('aria-hidden','true')
  const faq=make('div','faq',scene)
  let active=0, open=-1
  const questionsList=questions.map((item,i)=>{
    const row=make('div','row',faq)
    const button=make('button','question',row,item.question)
    const answer=make('div','answer',row)
    if(item.image)picture(answer,item.image)
    make('p','body',answer,item.answer)
    listen(button,'click',()=>{ open=i===open?-1:i;queue() })
    return {answer,button}
  })
  const cards=choices.map((choice,i)=>{
    const card=make('section','card',scene)
    card.style.backgroundColor=choice.tone || '#cfdbbd'
    card.style.color=choice.ink || 'var(--ink)'
    const button=make('button','choice',card,choice.title)
    const detail=make('div','detail',card)
    picture(detail,choice.image,choice.title)
    make('p','body',detail,choice.description)
    listen(button,'click',()=>{
      active=i
      if(reader.scrollTop<.78*(reader.scrollHeight-reader.clientHeight)) {
        reader.scrollTo({top:reader.scrollHeight,behavior:reduce.matches?'auto':'smooth'})
      }
      queue()
    })
    return {card,button,detail}
  })
  const context=cloud.getContext('2d')
  cloud.width=440;cloud.height=440
  context.font='bold 410px Arial, sans-serif'
  context.fillText('?',95,361)
  const mask=context.getImageData(0,0,440,440).data
  let seed=280
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const dots=[]
  for(let y=0;y<440;y+=5)for(let x=0;x<440;x+=5){
    if(mask[(y*440+x)*4+3]>100)dots.push([x,y,random(),random(),random()])
  }
  function scatter(t) {
    cloud.hidden=t<.05 || t>.83
    if(cloud.hidden)return
    const birth=ease((t-.05)/.32), burst=ease((t-.62)/.21)
    context.clearRect(0,0,440,440)
    context.fillStyle=options.ink || '#182d19'
    context.globalAlpha=(1-burst)*birth
    for(const [x,y,a,b,c] of dots){
      const offset=(1-birth)*(1+c)*.7+burst
      const u=x+offset*((a-.5)*410+220*(1-birth))
      const v=y+offset*((b-.5)*390-140*burst)
      const size=2+c*3
      context.fillRect(u+a,v+b,size,size)
    }
  }
  function draw(scroll) {
    const p=reduce.matches ? (scroll<.5 ? 0 : 1) : scroll
    const mobile=stage.clientWidth < stage.clientHeight*.92
    const gather=ease((p-.025)/.42)
    const stack=ease((p-.27)/.42)
    const reveal=ease((p-.66)/.26)
    const space=mobile ? 92 : 96, gap=.6
    const width=(space-(cards.length-1)*gap)/Math.max(1,cards.length)
    const block=mobile ? 45 : 61
    const top=mobile ? 52 : 35
    const bar=mobile ? 6.05 : 8.3
    label.textContent=p>.52 ? options.faq || options.label : options.label
    stage.dataset.stacked=String(stack>.83)
    for(const [i,{card,button,detail}] of cards.entries()) {
      const first=(100-space)/2+i*(width+gap)
      const finalX=mobile ? 4 : 51
      const finalWidth=mobile ? 92 : 47
      const naturalTop=mobile ? 29 : 35
      const naturalHeight=mobile ? 67 : 61
      const selected=i===active
      const finalHeight=selected ? block-bar*(cards.length-1) : bar
      const offset=i*bar+(i>active?block-bar*cards.length:0)
      const place=mobile?stack:gather
      card.style.left=(first+(finalX-first)*place)+'%'
      card.style.width=(width+(finalWidth-width)*place)+'%'
      card.style.top=(naturalTop+(top+offset-naturalTop)*stack)+'%'
      card.style.height=(naturalHeight+(finalHeight-naturalHeight)*stack-.42)+'%'
      card.style.zIndex=String(stack<.98?cards.length-i:1)
      button.setAttribute('aria-expanded',String(!stack || selected))
      detail.hidden=stack>.98 && !selected
      detail.style.opacity=String(selected ? 1 : 1-stack)
    }
    scatter(p)
    faq.inert=reveal<.65
    faq.hidden=!reveal
    faq.style.opacity=String(reveal)
    faq.style.transform='translateY('+((1-reveal)*20)+'%)'
    for(const [i,item] of questionsList.entries()) {
      item.button.setAttribute('aria-expanded',String(i===open))
      item.answer.hidden=i!==open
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
