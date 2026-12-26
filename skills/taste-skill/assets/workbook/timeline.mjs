// Independent of the framework. Give each track its own untransformed wrapper.
// The application owns the data, DOM, semantic state and keyboard behavior.
const curves = {
  line:'linear', snap:'cubic-bezier(.16,1,.3,1)', out:'cubic-bezier(.2,.72,.24,1)',
  in:'cubic-bezier(.6,0,.8,.24)', both:'cubic-bezier(.65,0,.35,1)'
}
const caps = { x:600, y:600, r:720, k:40, s:4, sx:4, sy:4, t:100, l:100, b:100, q:100, a:1, d:1 }
const limited = { hover:420, toggle:700, act:760, enter:2600, swap:2600, scrub:2600 }

function check(ok, label) {
  if (!ok) throw new RangeError('Invalid motion '+label)
}
function frame(input) {
  const values = {}
  if (input === '-') return values
  for (const token of input.split(' ')) {
    const [,key,n,pct] = token.match(/^([a-z]+)(-?(?:\d+(?:\.\d+)?|\.\d+))(%?)$/) || []
    check(Object.hasOwn(caps,key) && !Object.hasOwn(values,key),token)
    const xy = key==='x'||key==='y'
    check(!pct||xy,token)
    const bound = pct ? 300 : caps[key]
    check(+n<=bound && +n>=(xy||['r','k','d'].includes(key)?-bound:0),token)
    values[key] = xy ? n+(pct||'px') : +n
  }
  check(!('s' in values && ('sx' in values || 'sy' in values)),input)
  check((values.t||0)+(values.b||0)<=100 && (values.l||0)+(values.q||0)<=100,input)
  return values
}
function frames(paths, origin) {
  const list = paths.map(frame)
  const uses = chars=>list.some(v=>chars.some(k=>k in v))
  const move = uses(['x','y','s','sx','sy','r','k'])
  const crop = uses(['t','l','b','q'])
  const stroke = uses(['d']), opacity = uses(['a'])
  if (origin!=null) check(/^(?:100|\d{1,2})% (?:100|\d{1,2})%$/.test(origin),origin)
  return list.map(v=>{
    const f = {}
    if (move) {
      f.transform = 'translate('+(v.x??'0px')+','+(v.y??'0px')+') rotate('+(v.r??0)+'deg) skewX('+(v.k??0)+'deg) scale('+(v.s??v.sx??1)+','+(v.s??v.sy??1)+')'
      if (origin) f.transformOrigin = origin
    }
    if (crop) f.clipPath = 'inset('+[v.t,v.q,v.b,v.l].map(n=>(n??0)+'%').join(' ')+')'
    if (opacity) f.opacity = v.a??1
    if (stroke) f.strokeDashoffset = String(v.d??0)
    return f
  })
}

// No selector strings, JS expressions or arbitrary CSS from the recipe.
export function compileMotion(recipe) {
  const { actors, event, cues, origin={} } = recipe
  const names = Object.keys(actors)
  check(names.length>=2 && names.length<=5 && names.length===cues.length,'actors')
  check(names.every(k=>/^[a-z][a-z0-9]{0,11}$/.test(k)) && Object.keys(origin).every(k=>names.includes(k)),'name')
  check(Object.hasOwn(limited,event),'event')
  const seen = new Set()
  let total = 0
  const tracks = cues.map(([key,delay,duration,ease,...states])=>{
    check(names.includes(key)&&!seen.has(key),key)
    seen.add(key)
    check(Number.isInteger(delay)&&delay>=0&&delay<=1800 && Number.isInteger(duration)&&duration>=70&&duration<=2400,'time')
    check(Object.hasOwn(curves,ease) && states.length>=2 && states.length<=6,key)
    const frameset = frames(states,origin[key])
    check(new Set(frameset.map(f=>JSON.stringify(f))).size>1,'stationary '+key)
    total = Math.max(total,delay+duration)
    return { key, frames:frameset, delay, duration, easing:curves[ease] }
  })
  check(total<=limited[event] && tracks.some(t=>t.delay===0),'duration')
  return {event,total,tracks}
}

const clamp = t=>Number.isFinite(t) ? Math.min(1,Math.max(0,t)) : 0

// One shared time domain across all delays. Reversing never jumps to a new start.
// The 'change' methods are visual only and never await a network or input event.
export function timeline(recipe, elements, options={}) {
  const {event,total,tracks} = compileMotion(recipe)
  const media = options.media ?? globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  const nodes = tracks.map(({key})=>elements[key])
  const motion = []
  const cleanups = []
  let active = true
  const once = ['act','enter','swap'].includes(event)
  let target = options.initial==null ? Number(once) : clamp(options.initial)
  function stop() {
    for (const a of motion) a.cancel()
    motion.length = 0
  }
  function ensure() {
    if (!active || motion.length || !nodes.every(el=>typeof el?.animate==='function')) return
    try {
      tracks.forEach(({frames,delay,duration,easing},i)=>{
        const a = nodes[i].animate(frames,{ delay,duration,easing,fill:'both',endDelay:total-delay-duration })
        motion.push(a)
        a.pause()
      })
    } catch { stop() }
  }
  function seek(t) {
    if (!active) return
    target = clamp(t)
    ensure()
    const time = media?.matches ? (target<.5?0:total) : target*total
    for (const a of motion) { a.pause(); a.currentTime = time }
  }
  function play(activeState=true) {
    if (!active) return
    const to = activeState?1:0
    if (media?.matches) return seek(to)
    if (once && to) seek(0)
    else ensure()
    target = to
    for (const a of motion) {
      const current = a.currentTime??0
      if (current===to*total) { a.pause(); a.currentTime=current; continue }
      a.playbackRate = to?1:-1
      a.currentTime=current
      a.play()
    }
  }
  function listen(el,name,fn) {
    if (!el?.addEventListener) return
    el.addEventListener(name,fn)
    cleanups.push(()=>el.removeEventListener(name,fn))
  }
  function hover(trigger) {
    let focus=false, inside=false
    const update=()=>play(focus||inside)
    listen(trigger,'pointerenter',e=>{ if(e.pointerType!=='touch'){inside=true;update()} })
    for(const ev of ['pointerleave','pointercancel'])listen(trigger,ev,()=>{inside=false;update()})
    listen(trigger,'focusin',()=>{focus=true;update()})
    listen(trigger,'focusout',e=>{if(!trigger.contains(e.relatedTarget)){focus=false;update()}})
  }
  listen(media,'change',()=>seek(target))
  seek(target)
  if (event==='hover' && options.trigger) hover(options.trigger)
  return {
    play,seek,
    get ready(){return motion.length===tracks.length},
    destroy(){ active=false; stop(); for (const off of cleanups.splice(0)) off() }
  }
}
