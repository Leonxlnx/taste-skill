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
  const stage = make('div', 'color-surge', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 1580) || 0)
  function tick(now) {
    frame = 0
    const step = reduce.matches || !duration ? 1 : Math.max(0, now - last) / duration
    last = now
    progress = target > progress ? Math.min(target, progress + step) : Math.max(target, progress - step)
    draw(progress)
    if (progress !== target) frame = win.requestAnimationFrame(tick)
  }
  function go(to) {
    target = to
    if (frame) win.cancelAnimationFrame(frame)
    last = win.performance.now()
    tick(last)
  }
  stage.style.setProperty('--ink', options.ink || '#fff8dd')
  stage.style.setProperty('--paper', options.paper || '#1e120c')
  const items=Array.isArray(options.scenes)?options.scenes:[]
  const source=make('div','staging',stage)
  source.hidden=true
  const scene=make('div','fill film',stage)
  const canvas=make('canvas','fill layers',scene)
  const ink=make('canvas','fill veil',scene)
  const mask=doc.createElement('canvas')
  const board=doc.createElement('canvas')
  const ctx=canvas.getContext('2d',{alpha:false})
  const veil=ink.getContext('2d')
  const cut=mask.getContext('2d')
  const overlay=board.getContext('2d')
  function tone(value,fallback){
    const hex=typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value)?value:fallback
    return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
  }
  const warm=tone(options.warm,'#fa9b31')
  const pale=tone(options.pale,'#b5df8e')
  const deep=tone(options.deep,'#d94c28')
  const images=items.map(entry=>{
    const still=picture(source,entry.image,entry.alt || entry.title)
    listen(still,'load',()=>draw(progress))
    return still
  })
  let field=null,alpha=null
  function screenSize(){
    const a=stage.clientWidth,b=stage.clientHeight
    const scale=Math.min(1.75,win.devicePixelRatio || 1,1760/Math.max(a,b,1))
    const w=Math.max(1,Math.round(a*scale)),h=Math.max(1,Math.round(b*scale))
    if(canvas.width!==w||canvas.height!==h||!field){
      board.width=canvas.width=w
      board.height=canvas.height=h
      const factor=264/Math.max(w,h)
      mask.width=ink.width=Math.max(1,Math.round(w*factor))
      mask.height=ink.height=Math.max(1,Math.round(h*factor))
      field=veil.createImageData(ink.width,ink.height)
      alpha=cut.createImageData(ink.width,ink.height)
    }
  }
  function paint(c,im,zoom){
    const w=canvas.width,h=canvas.height
    c.fillStyle='#161310'
    c.fillRect(0,0,w,h)
    if(!im?.naturalWidth)return
    const factor=Math.max(w/im.naturalWidth,h/im.naturalHeight)*zoom
    const pw=im.naturalWidth*factor,ph=im.naturalHeight*factor
    c.drawImage(im,(w-pw)*.5,(h-ph)*.5,pw,ph)
  }
  // Two travelling light bands shape the boundary of the next photograph.
  // Only the light and mask are sampled coarsely. Both pictures stay sharp.
  function expose(p,start,end,amount){
    screenSize()
    const w=ink.width,h=ink.height
    const light=field.data,visibility=alpha.data
    const phase=Math.PI*2*p
    const arc=Math.sin(phase),turn=Math.cos(phase)
    const crossing=Math.sin(Math.PI*p)
    let k=0
    for(let i=0;i<w;i++){
      const x=(i+.5)/w
      const bend=.117*Math.sin(6.6*x-phase*1.25)+.042*Math.sin(12*x+phase)
      const crest=.18+.4*crossing+.26*arc+bend
      const returnLine=.865-.35*crossing+.1*Math.cos(5.2*x-phase)-.85*bend
      const fold=.48+.185*Math.sin(4.6*x+phase)
      const width=.18+.088*Math.cos(7*x+phase)
      for(let j=0;j<h;j++){
        const y=(j+.5)/h
        const inflection=.09*Math.sin(4.2*y+phase+2*x)
        const north=(y-crest+inflection)/width
        const south=(y-returnLine-.5*inflection)/(.23-.06*turn)
        const over=ease(1.16-Math.abs(north))
        const under=ease(1.13-Math.abs(south))
        const side=ease((x-fold-.09*south+.18*arc)*3+.5)
        const violet=ease(.87-Math.abs(south-.26))*(1-side)
        const pressure=.59+.41*crossing
        const intensity=clamp(.24+pressure*(over+.86*under))
        const heat=over*(1-side)+under*side*.56
        const cool=over*side+under*(1-side)*.74
        const smooth=amount*intensity
        k=(i+j*w)*4
        for(let l=0;l<3;l++)light[k+l]=(warm[l]*heat+pale[l]*cool+deep[l]*violet)*pressure
        light[k+3]=255*smooth
        const edge=p*2-.5+.5*crossing*(bend+inflection)+.105*north*crossing
        visibility[k+3]=255*ease((edge-y+.12)/.24)
      }
    }
    veil.putImageData(field,0,0)
    paint(ctx,images[start],1+.09*crossing)
    if(p<=0)return
    cut.putImageData(alpha,0,0)
    overlay.globalCompositeOperation='source-over'
    paint(overlay,images[end],1+.14*(1-p))
    overlay.globalCompositeOperation='destination-in'
    overlay.drawImage(mask,0,0,canvas.width,canvas.height)
    ctx.drawImage(board,0,0)
  }
  const hero=make('div','fill hero',stage)
  make('p','eyebrow',hero,options.series)
  const title=make('h2','heading',hero)
  for(const name of String(options.heading || '').split(/\s+/))make('span','part',title,name)
  if(options.intro)make('p','intro',hero,options.intro)
  const enter=make('button','launch',hero,options.open || 'Enter')
  enter.disabled=!items.length
  const room=make('div','fill room',stage)
  const reader=make('div','fill reader',room)
  reader.tabIndex=0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label',options.heading || 'Photographs')
  const track=make('div','track',reader)
  const count=items.length
  track.style.height=Math.max(1,count)*100+'%'
  const lens=make('div','lens',track)
  const prints=items.map((entry,i)=>{
    const section=make('div','item',lens)
    const photo=picture(section,entry.image,entry.alt || entry.title)
    const label=make('div','label',section)
    make('h3','name',label,entry.title)
    make('p','caption',label,entry.caption)
    return {section,photo,label}
  })
  const toolbar=make('div','tools',room)
  const close=make('button','close',toolbar,options.back || 'Back')
  const controls=make('div','controls',toolbar)
  const prev=make('button','prev',controls,'←')
  prev.setAttribute('aria-label',options.previous || 'Previous')
  const counter=make('span','counter',controls)
  counter.setAttribute('aria-live','polite')
  const next=make('button','next',controls,'→')
  next.setAttribute('aria-label',options.next || 'Next')
  let selected=0,inside=false
  function move(delta){
    const slot=(selected+count+delta)%Math.max(1,count)
    reader.scrollTo({top:slot*(reader.scrollHeight-reader.clientHeight)/Math.max(1,count-1),behavior:reduce.matches?'auto':'smooth'})
  }
  listen(enter,'click',()=>go(1))
  listen(close,'click',()=>go(0))
  listen(next,'click',()=>move(1))
  listen(prev,'click',()=>move(-1))
  listen(reader,'scroll',()=>draw(progress))
  listen(stage,'keydown',event=>{
    if(event.key==='Escape')go(0)
    if(target && (event.key==='ArrowRight'||event.key==='ArrowLeft')){
      event.preventDefault()
      move(event.key==='ArrowRight'?1:-1)
    }
  })
  listen(reduce,'change',()=>draw(progress))
  function draw(p){
    const mobile=stage.clientWidth<=stage.clientHeight*.92
    const reveal=ease((p-.27)/.73)
    const away=ease(p/.41)
    hero.style.opacity=String(1-away)
    hero.style.transform='scale('+(1+.31*away)+')'
    const transfer=inside!==(p>.54)&&stage.contains(doc.activeElement)
    inside=p>.54
    hero.inert=inside
    hero.hidden=p>.99
    room.style.opacity=String(reveal)
    room.inert=!inside
    room.hidden=p<.003
    if(transfer)(inside?reader:enter).focus({preventScroll:true})
    toolbar.style.transform='translateY('+((1-reveal)*155)+'%)'
    const raw=reader.scrollTop/Math.max(1,reader.scrollHeight-reader.clientHeight)*Math.max(0,count-1)
    const slot=reduce.matches?Math.round(raw):raw
    selected=Math.round(slot)
    if(!count)return
    if(p<1)expose(p,0,selected,.94)
    else {
      const first=Math.floor(slot)
      expose(slot-first,first,Math.min(first+1,count-1),.94)
    }
    const value=(selected+1)+' / '+count
    if(counter.textContent!==value)counter.textContent=value
    controls.hidden=count<2
    for(let i=0;i<prints.length;i++){
      const {section,photo,label}=prints[i]
      const d=i-slot
      const far=Math.max(0,d),near=Math.max(0,-d)
      const direction=i%2===0?1:-1
      section.hidden=reduce.matches?i!==selected:(d>1.82||d<-.79)
      if(section.hidden)continue
      section.style.zIndex=String(count-i)
      section.setAttribute('aria-hidden',String(i!==selected))
      const weight=(1-ease((far-.295)/1.52))*(1-ease((near-.301)/.488))
      const f=1/(1+far*2.7+(1-reveal)*4)
      const z=f*(1+near*2.71)
      const x=mobile?50+direction*11*near:50+direction*(21+2*far)*z
      const y=mobile?48-z*16+near*15:47+6*direction*far+22*near
      const tx=mobile?50-direction*near*17:50-direction*(19+8*near)*z
      const ty=mobile?56+z*6+near*8:50-12*direction*far+24*near
      photo.style.left=x+'%'
      photo.style.top=y+'%'
      photo.style.transform='translate(-50%,-50%) scale('+z+')'
      photo.style.opacity=String(weight*(1-.46*far))
      label.style.left=tx+'%'
      label.style.top=ty+'%'
      label.style.transform='translate(-50%,-50%) scale('+z+')'
      label.style.opacity=String(weight*(1-ease((far-.16)/1.05)))
    }
  }
  const resize = new win.ResizeObserver(() => draw(progress))
  resize.observe(stage)
  draw(progress)
  return () => {
    listeners.abort()
    resize.disconnect()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
