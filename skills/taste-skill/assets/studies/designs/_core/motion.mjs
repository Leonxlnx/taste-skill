// Common input and lifecycle for an independently mounted image surface.
// Each surface supplies its own projection, travel unit and end behavior.
export const mod = (n, length) => ((n % length) + length) % length
export const clamp = (x, a=0, b=1) => Math.min(b, Math.max(a, x))
export const mix = (a,b,t) => a+(b-a)*t
export const smooth = t => t*t*(3-2*t)
export const tau = Math.PI*2

export function motion(root, options, slug, init) {
  const page = root.ownerDocument, win = page.defaultView
  const stop = new AbortController()
  const listen = (element, type, fn, extra={}) =>
    element.addEventListener(type, fn, { ...extra, signal:stop.signal })
  const media = win.matchMedia('(prefers-reduced-motion: reduce)')
  const el = (kind, parent, name='') => {
    const node = page.createElement(kind)
    if (name) node.className = name
    parent.append(node)
    return node
  }
  const node=el('div',root,slug)
  const items = (options.items ?? []).filter(i=>i && typeof i.src==='string' && i.src)
  if(!items.length) { node.remove(); return ()=>{} }
  Object.assign(node.style, {
    position:'relative', width:'100%', height:'100%', overflow:'hidden', isolation:'isolate',
    userSelect:'none', backgroundColor:options.background || '#f5f5f7', outlineOffset:'-4px',
    WebkitTapHighlightColor:'transparent'
  })
  node.tabIndex=0
  node.setAttribute('role','region')
  node.setAttribute('aria-roledescription','carousel')
  const description = el('span',node)
  Object.assign(description.style,{position:'absolute',width:'1px',height:'1px',overflow:'hidden',clipPath:'inset(50%)'})
  description.setAttribute('aria-live','off')
  description.textContent=items.map(i=>i.alt).filter(Boolean).join('. ')
  const pic = (i,parent=node) => {
    const item=items[mod(i,items.length)], img=el('img',parent)
    img.alt=''; img.draggable=false; img.decoding='async'
    img.src=item.src
    return img
  }
  let raf=0, alive=true, visible=true, last=0, drag=null, resume=0, done=false
  const s={
    w:0, h:0, t:0, dt:0, x:0, y:0, target:0, row:0, speed:0, focusX:0, focusY:0,
    down:false, hover:false, reduced:media.matches, paused:!options.autoplay, at:0
  }
  const redraw=()=>{
    if(alive && visible && !page.hidden && !raf)raf=win.requestAnimationFrame(frame)
  }
  const model=init({node,el,pic,items,options,listen,state:s,redraw,win})
  const axis=model.axis||'x'
  node.style.touchAction=axis==='x'?'pan-y pinch-zoom':axis==='y'?'pan-x pinch-zoom':'pinch-zoom'
  node.style.cursor=model.cursor||'grab'
  const label=()=>node.setAttribute('aria-label',(options.label || 'Image collection')+
    '. Arrow keys to move. '+(model.hint || 'Space to '+(s.paused||s.reduced?'play':'pause')+'.'))
  label()
  function frame(now){
    raf=0
    if(!alive || !visible || page.hidden || !s.w || !s.h)return
    const dt=s.dt=last?Math.min(.055,(now-last)/1000):0
    last=now
    const play=!s.paused && !s.reduced && !s.down && !s.hover && now>=resume
    if(play){
      s.t+=dt
      model.advance?.(s,dt)
    }
    const lag=s.reduced?1:1-Math.exp(-dt*(s.down?39:11))
    const previous=s.x
    s.x=mix(s.x,s.target,lag)
    s.y=mix(s.y,s.row,lag)
    if(Math.abs(s.x-s.target)<.00015)s.x=s.target
    if(Math.abs(s.y-s.row)<.00015)s.y=s.row
    s.speed=dt?(s.x-previous)/dt:0
    const animate=model.draw(s)
    if(animate || (play&&model.advance) || s.x!==s.target || s.y!==s.row ||
      (!s.paused&&!s.reduced&&!s.down&&now<resume))redraw()
  }
  function resize(){
    s.w=node.clientWidth;s.h=node.clientHeight
    model.resize?.(s);redraw()
  }
  const resizeObserver=new win.ResizeObserver(resize)
  resizeObserver.observe(node)
  const viewObserver=new win.IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;last=0
    if(visible)redraw()
  })
  viewObserver.observe(node)
  const interrupt=()=>{resume=win.performance.now()+2100;redraw()}
  function toggle(){
    if(s.reduced){s.reduced=false;s.paused=false}
    else s.paused=!s.paused
    resume=0;last=0;label();redraw();options.onPlayback?.(!s.paused&&!s.reduced)
  }
  function pointer(e){
    const r=node.getBoundingClientRect()
    s.focusX=clamp((e.clientX-r.left)/r.width)*2-1
    s.focusY=clamp((e.clientY-r.top)/r.height)*2-1
  }
  listen(node,'pointerdown',e=>{
    if(model.blocked?.() || !e.isPrimary || e.button!==0 || e.target.closest('a,button,input,textarea,select'))return
    s.down=true;pointer(e);node.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.timeStamp,dx:0,dy:0,vx:0,vy:0}
    node.style.cursor=model.cursor||'grabbing'
    model.start?.(s,e);redraw()
  })
  listen(node,'pointermove',e=>{
    if(!e.isPrimary)return
    pointer(e)
    if(drag && drag.id===e.pointerId){
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y,ms=Math.max(9,e.timeStamp-drag.last)
      drag.dx+=Math.abs(dx);drag.dy+=Math.abs(dy)
      drag.x=e.clientX;drag.y=e.clientY;drag.last=e.timeStamp
      drag.vx=mix(drag.vx,dx/ms,.55);drag.vy=mix(drag.vy,dy/ms,.55)
      model.move?.(s,dx,dy,e)
    }else model.point?.(s,e)
    redraw()
  })
  function up(e){
    if(!drag||drag.id!==e.pointerId)return
    const d=drag;drag=null;s.down=false;node.style.cursor=model.cursor||'grab'
    if(node.hasPointerCapture(e.pointerId))node.releasePointerCapture(e.pointerId)
    if(e.timeStamp-d.last>85 || s.reduced || e.type!=='pointerup')d.vx=d.vy=0
    if(d.dx+d.dy<5 && e.type==='pointerup'){
      if(model.tap){model.tap(s,e);interrupt()}
      else toggle()
    }else {model.release?.(s,d.vx,d.vy);interrupt()}
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(node,name,up)
  listen(node,'pointerleave',()=>{s.focusX=s.focusY=0;model.leave?.(s);redraw()})
  listen(node,'keydown',e=>{
    if(e.target!==node||e.ctrlKey||e.altKey||e.metaKey)return
    let d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key]
    if(e.key==='Home'){s.target=0;s.row=0;s.t=0;model.reset?.(s)}
    else if(d)model.step?.(s,d,e.key)
    else if(e.key===' '||e.key==='Enter'){toggle();e.preventDefault();return}
    else return
    e.preventDefault();interrupt()
  })
  listen(media,'change',()=>{s.reduced=media.matches;label();redraw();options.onPlayback?.(!s.paused&&!s.reduced)})
  listen(page,'visibilitychange',()=>{last=0;redraw()})
  resize()
  const remove=()=>{
    if(done)return
    done=true;alive=false;stop.abort();resizeObserver.disconnect();viewObserver.disconnect()
    win.cancelAnimationFrame(raf);model.dispose?.();node.remove()
  }
  remove.togglePlayback=toggle
  return remove
}
