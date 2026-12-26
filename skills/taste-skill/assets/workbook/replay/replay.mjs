const stamp = t => Math.floor(t/60) + ':' + (t%60).toFixed(2).padStart(5,'0')
const precise = n => Math.round(n*100)/100
const mounts = new WeakMap()

export function mount(root, options={}) {
  const {events, duration, frame, start=0} = options
  if (!(duration>0 && Number.isFinite(duration) && Number.isFinite(start)) || events?.[0]?.at!==0 ||
      events.some(({at},i) => !Number.isFinite(at) || at>=duration || (i && at<=events[i-1].at)))
    throw new RangeError('Provide increasing event times from zero to before the end.')
  mounts.get(root)?.()
  const get = name => root.querySelector('[data-'+name+']')
  const seek=get('seek'), list=get('events'), bars=get('bars'), play=get('play')
  const time=get('time'), share=get('share'), panel=get('panel'), copy=get('copy'), link=get('link')
  const controller = new AbortController()
  function on(el, type, fn) {
    el.addEventListener(type, fn, {signal:controller.signal})
  }
  function add(parent, tag, text='') {
    const el = document.createElement(tag)
    el.textContent = text
    parent.append(el)
    return el
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let at=0, active=-1, request=0, epoch, ticket=0
  const rows = events.map(({at,label,result},i) => {
    const row = add(add(list,'li'),'button')
    row.type='button'
    if (result) {
      row.dataset.result=result
      row.setAttribute('aria-label', label+', '+result+' at '+stamp(at))
    }
    add(row,'i').setAttribute('aria-hidden','true')
    add(row,'span',label)
    add(row,'time',stamp(at))
    on(row,'click',()=>jump(at))
    const segment=add(bars,'span')
    segment.dataset.result=result || ''
    segment.style.flexGrow=(events[i+1]?.at ?? duration)-at
    add(segment,'i')
    return row
  })
  seek.min=0
  seek.max=duration
  seek.step=.01
  function draw(value) {
    at=Math.min(duration,Math.max(0,value))
    let i=0
    while (events[i+1]?.at<=at) i++
    if (active!==i) {
      rows[active]?.removeAttribute('aria-current')
      rows[i].setAttribute('aria-current','step')
      active=i
      for (let j=0;j<rows.length;j++)
        bars.children[j].firstChild.style.transform='scaleX('+(j<i?1:0)+')'
    }
    const progress=(at-events[i].at)/((events[i+1]?.at??duration)-events[i].at)
    bars.children[i].firstChild.style.transform='scaleX('+progress+')'
    seek.value=at
    time.textContent=stamp(at)+' / '+stamp(duration)
    seek.setAttribute('aria-valuetext',stamp(at)+', '+events[i].label)
    frame?.(at,i,motion.matches)
  }
  function close() {
    if (panel.hidden && share.hasAttribute('aria-expanded')) return
    ticket++
    share.setAttribute('aria-expanded','false')
    panel.hidden=true
  }
  function pause() {
    cancelAnimationFrame(request)
    request=0
    play.setAttribute('aria-label','Play')
  }
  function jump(value) {
    close()
    pause()
    draw(value)
  }
  function tick() {
    const t=(performance.now()-epoch)/1000
    const next=Math.min(duration,Math.floor(t*100)/100)
    if (next!==at) draw(next)
    if (t>=duration) pause()
    else if (request) request=requestAnimationFrame(tick)
  }
  on(play,'click',()=>{
    close()
    if (request) return pause()
    if (at===duration) draw(0)
    play.setAttribute('aria-label','Pause')
    epoch=performance.now()-at*1000
    request=requestAnimationFrame(tick)
  })
  on(seek,'pointerdown',pause)
  on(seek,'input',()=>jump(seek.valueAsNumber))
  on(seek,'keydown',e=>{
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return
    e.preventDefault()
    const forward=e.key==='ArrowRight' || e.key==='ArrowUp'
    jump(precise(at+(forward?1:-1)*(e.shiftKey?1:.1)))
  })
  on(motion,'change',()=>draw(at))
  on(share,'click',()=>{
    if (!panel.hidden) return close()
    pause()
    const url=new URL(location.href)
    url.hash='t='+at.toFixed(2)
    link.value=url.href
    copy.textContent='Copy link'
    panel.hidden=false
    share.setAttribute('aria-expanded','true')
    link.focus()
    link.select()
  })
  on(link,'click',()=>link.select())
  on(copy,'click',async()=>{
    const id=++ticket
    try {
      await navigator.clipboard.writeText(link.value)
      if (id===ticket) copy.textContent='Copied'
    } catch {
      if (id!==ticket) return
      link.focus()
      link.select()
      copy.textContent='Copy manually'
    }
  })
  on(root,'keydown',e=>{
    if (e.key==='Escape' && !panel.hidden) {
      close()
      share.focus()
    }
  })
  on(root,'pointerdown',e=>{
    if (!panel.hidden && !panel.contains(e.target) && !share.contains(e.target)) close()
  })
  on(root,'focusout',e=>{
    if (e.relatedTarget && panel.contains(e.target) && !panel.contains(e.relatedTarget) && e.relatedTarget!==share) close()
  })
  function load() {
    const match=location.hash.match(/^#t=(\d+(?:\.\d+)?)$/)
    jump(precise(match?Number(match[1]):start))
  }
  on(window,'hashchange',load)
  const cleanup=()=>{
    if (controller.signal.aborted) return
    controller.abort()
    pause()
    close()
    list.replaceChildren()
    bars.replaceChildren()
    mounts.delete(root)
  }
  mounts.set(root,cleanup)
  load()
  return cleanup
}
