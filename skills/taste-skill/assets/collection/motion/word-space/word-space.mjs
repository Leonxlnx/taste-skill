// T036. Only the gap moves. Both words stay native, with their own
// kerning, line box and color. The picture changes crop, never aspect.
export function bindWordSpace(host,options={}){
  const [left,slot,right]=host.children
  const image=slot?.firstElementChild
  if(host.children.length!==3||!image||image.tagName!=='IMG'){
    throw new Error('Use two text runs with an image in a separate middle slot.')
  }
  const doc=host.ownerDocument,win=doc.defaultView
  const reduce=win.matchMedia('(prefers-reduced-motion: reduce)')
  const contrast=win.matchMedia('(forced-colors: active)')
  const unit=(x,min=0,max=1)=>Math.min(max,Math.max(min,x))
  const span=Number.isFinite(options.opening)?unit(options.opening,0,.8):.42
  const duration=Number.isFinite(options.duration)?unit(options.duration,0,5000):1270
  const delay=Number.isFinite(options.delay)?unit(options.delay,0,1200):95
  let animations=[],disposed=false,resize,visibility
  let manual=options.autoplay===false,done=false,seen=false,ready=false
  let progress=0,start=null,clock=0,elapsed=0,measured=false
  const quiet=()=>!duration||reduce.matches||contrast.matches
  const visible=()=>!doc.hidden&&host.isConnected
  function pose(value){
    const t=unit(value)*duration
    for(const animation of animations)animation.currentTime=t
  }
  function release(){
    for(const animation of animations)animation.cancel()
    animations=[]
  }
  function stop(){
    if(clock)win.cancelAnimationFrame(clock)
    clock=0
    start=null
  }
  function settle(){
    stop()
    release()
    progress=1
    done=true
    visibility?.disconnect()
    resize?.disconnect()
    unbind()
  }
  function measure(){
    if(disposed||done||!ready||quiet())return
    measured=false
    release()
    // All reads use the resting positions. Retain the overlap or air
    // chosen in CSS even with very unequal word lengths.
    const l=left.getBoundingClientRect(),r=right.getBoundingClientRect()
    const mid=image.getBoundingClientRect()
    const a=l.width,b=r.width,gap=mid.width
    const slotWidth=slot.getBoundingClientRect().width
    // A translated label may wrap. Leave its natural reading order intact.
    if(Math.min(a,b,gap,slotWidth)<1||l.top>=r.bottom||r.top>=l.bottom||
      mid.left+gap/2<=l.left||mid.right-gap/2>=r.right||
      left.getClientRects().length!==1||right.getClientRects().length!==1)return
    const extra=Math.min(a*.46,b*.46,((a+b+gap)*span-gap)*.5)
    if(extra<=0)return
    const timing={duration,fill:'both',easing:'linear'}
    function hold(node,from,to){
      const animation=node.animate([from,to],timing)
      animation.pause()
      animations.push(animation)
    }
    const word=(el,width,origin)=>hold(el,
      {scale:(1-extra/width)+' 1',transformOrigin:origin},
      {scale:'1 1',transformOrigin:origin})
    word(left,a,'left center')
    word(right,b,'right center')
    hold(image,{width:100*(gap+2*extra)/slotWidth+'%'},{width:100*gap/slotWidth+'%'})
    measured=true
    pose(progress)
  }
  function frame(now){
    clock=0
    if(disposed||done||manual||quiet()||!visible()||!seen||!measured){start=null;return}
    if(start!==null)elapsed+=unit(now-start,0,80)
    start=now
    const t=unit((elapsed-delay)/duration)
    progress=t*t*(3-2*t)
    if(t>=1){settle();return}
    pose(progress)
    clock=win.requestAnimationFrame(frame)
  }
  function cue(){
    if(disposed||done)return
    if(!visible()||!seen){stop();return}
    if(manual||quiet()||!ready||clock)return
    if(!measured)measure()
    if(measured)clock=win.requestAnimationFrame(frame)
  }
  function preference(){
    if(disposed||done)return
    if(quiet()){
      if(!manual)settle()
      else release()
    }else if(manual)measure()
  }
  function scrub(fraction){
    if(disposed||done)return
    manual=true
    stop()
    progress=unit(Number.isFinite(fraction)?fraction:1)
    if(!quiet())pose(progress)
  }
  function dispose(){
    if(disposed)return
    disposed=true
    settle()
  }
  function unbind(){
    image.removeEventListener('load',load)
    image.removeEventListener('error',settle)
    doc.removeEventListener('visibilitychange',cue)
    reduce.removeEventListener('change',preference)
    contrast.removeEventListener('change',preference)
    host.removeEventListener('focusin',settle)
    win.removeEventListener('resize',measure)
  }
  const controller=Object.assign(dispose,{scrub,resize:measure})
  async function load(){
    if(!image.naturalWidth||disposed||done)return
    if(doc.fonts?.status==='loading')await doc.fonts.ready
    if(disposed||done)return
    ready=true
    measure()
    cue()
  }
  if((!manual&&!win.IntersectionObserver)||!image.animate||!win.CSS?.supports('scale','1')||!duration||(!manual&&quiet())){
    done=true
    return controller
  }
  if(!manual){
    visibility=new win.IntersectionObserver(rows=>{
      const row=rows[rows.length-1]
      seen=row.isIntersecting&&row.intersectionRatio>=(seen ? .01 : .55)
      cue()
    },{threshold:[0,.01,.55]})
    visibility.observe(host)
  }
  if(win.ResizeObserver){
    resize=new win.ResizeObserver(()=>{measure();cue()})
    for(const el of [host,slot,left,right])resize.observe(el)
  }else win.addEventListener('resize',measure)
  // Focus is a request to use the link. Return it to its final state now.
  host.addEventListener('focusin',settle)
  reduce.addEventListener('change',preference)
  contrast.addEventListener('change',preference)
  doc.addEventListener('visibilitychange',cue)
  if(image.complete){
    if(image.naturalWidth)load()
    else settle()
  }else{
    image.addEventListener('load',load,{once:true})
    image.addEventListener('error',settle,{once:true})
  }
  return controller
}
