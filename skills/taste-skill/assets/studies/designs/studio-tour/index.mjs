import {mount as mountReel} from '../spiral-reel/index.mjs'
import {mount as mountWall} from '../curved-wall/index.mjs'

export function mount(root, options = {}) {
  const page=root.ownerDocument,win=page.defaultView
  const stop=new AbortController()
  function el(type,className,parent,text){
    const tag=page.createElement(type)
    tag.className=className;parent.append(tag)
    if(text!=null)tag.textContent=text
    return tag
  }
  const listen=(where,key,fn,extra={})=>where.addEventListener(key,fn,{...extra,signal:stop.signal})
  const main=el('section','studio-tour',root)
  main.setAttribute('aria-label',options.label||'Projects')
  const moments=el('div','st-scene st-reel',main),wall=el('div','st-scene st-wall',main)
  const advance=el('button','st-down',moments,'↓')
  advance.type='button';advance.setAttribute('aria-label',options.nextLabel||'Show projects')
  const playback=el('button','st-play',moments)
  playback.type='button'
  function showState(playing){
    playback.setAttribute('aria-label',playing?options.pauseLabel||'Pause':options.playLabel||'Play')
    playback.dataset.playing=String(playing)
  }
  const reduced=win.matchMedia('(prefers-reduced-motion: reduce)')
  showState(options.reel?.autoplay&&!reduced.matches)
  const items=options.items||[]
  const reel=mountReel(moments,{...options.reel,items,onPlayback:showState})
  const grid=mountWall(wall,{...options.wall,items,onBack:()=>go(0,true)})
  let active=-1,until=0,timer=0
  const ms=Math.max(0,Math.min(1600,options.duration??660))
  main.style.setProperty('--tour-ms',ms+'ms')
  function go(to,focus=false){
    to=to?1:0
    if(to===active)return
    const skip=reduced.matches||active===-1
    const old=to?moments:wall,next=to?wall:moments
    old.inert=true;next.inert=false
    old.setAttribute('aria-hidden','true')
    next.setAttribute('aria-hidden','false')
    next.hidden=false
    next.style.visibility='visible'
    if(!skip)next.getBoundingClientRect()
    main.dataset.active=String(to)
    active=to
    win.clearTimeout(timer)
    until=win.performance.now()+(skip?0:ms+90)
    timer=win.setTimeout(()=>{old.style.visibility='hidden';old.hidden=true},skip?0:ms)
    if(focus)next.querySelector('[tabindex="0"]')?.focus({preventScroll:true})
    options.onChange?.(to)
  }
  listen(advance,'click',()=>go(1,true))
  listen(playback,'click',()=>reel.togglePlayback?.())
  listen(main,'wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaY)<14||win.performance.now()<until)return
    if(wall.querySelector('.cw-inspect:not([hidden])'))return
    const to=e.deltaY>0?1:0
    if(to!==active){e.preventDefault();go(to)}
  },{passive:false})
  listen(main,'keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented)return
    if(e.key==='PageDown'){e.preventDefault();go(1,true)}
    if(e.key==='PageUp'||e.key==='Escape'){
      if(wall.querySelector('.cw-inspect:not([hidden])'))return
      e.preventDefault();go(0,true)
    }
  })
  go(options.start??0)
  return ()=>{stop.abort();win.clearTimeout(timer);reel();grid();main.remove()}
}
