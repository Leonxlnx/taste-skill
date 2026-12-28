import { clamp, smooth } from './motion.mjs'

export function chapter(root, options, slug, build){
  const doc=root.ownerDocument,win=doc.defaultView
  const stop=new AbortController()
  const listen=(target,type,fn,opts={})=>target.addEventListener(type,fn,{...opts,signal:stop.signal})
  function el(tag,css,parent,text){
    const t=doc.createElement(tag)
    if(css)t.className=css
    if(text!=null)t.textContent=text
    parent.append(t)
    return t
  }
  const main=el('section',slug+' study-chapter',root)
  main.style.setProperty('--background',options.background || '#fcf9f4')
  main.style.setProperty('--ink',options.ink || '#161415')
  main.style.setProperty('--face',options.font || '"Instrument Serif",Georgia,serif')
  main.setAttribute('aria-label',options.label||'Story')
  const reduced=win.matchMedia('(prefers-reduced-motion: reduce)')
  const driven=!!options.controlled
  const height=Math.max(.35,options.distance??1)
  let current=options.start??0,off=false,raf=0
  const stage=el('div','study-stage',main)
  const space=el('div','study-run',main)
  space.style.height=driven?'0':height*100+'%'
  if(!driven)main.tabIndex=0
  else main.style.overflow='hidden'
  function photo(item,parent=stage,css='study-photo'){
    const img=el('img',css,parent)
    img.alt=item.alt||'';img.draggable=false;img.decoding='async'
    img.src=item.src
    if(item.position)img.style.objectPosition=item.position
    return img
  }
  // Coordinates were measured relative to a 1.65:1 composition. The artwork
  // stays centered within taller displays instead of stretching each crop.
  function layer(parent,item,rect,cls=''){
    const [x,y,w,h]=rect
    const node=item?.src?photo(item,parent,'study-photo '+cls):el('span','study-chip '+cls,parent)
    if(!item?.src){node.style.backgroundColor=item;node.setAttribute('aria-hidden','true')}
    Object.assign(node.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
    return node
  }
  function paper(alpha=.039){
    const canvas=doc.createElement('canvas'),s=144
    canvas.width=canvas.height=s
    const ctx=canvas.getContext('2d')
    const data=ctx.createImageData(s,s)
    let seed=3814
    for(let i=0;i<data.data.length;i+=4){
      seed=Math.imul(seed,1664525)+1013904223|0
      data.data[i+3]=seed>>>24
    }
    ctx.putImageData(data,0,0)
    const coat=el('i','study-stock',stage)
    coat.setAttribute('aria-hidden','true')
    coat.style.opacity=alpha
    coat.style.backgroundImage='url("'+canvas.toDataURL()+'")'
  }
  let max=0
  const model=build({el,photo,layer,paper,listen,stage,main,doc,win,options,seek,goTo:scrollTo,refresh:request})
  function draw(){
    raf=0
    if(off)return
    model.draw(clamp(current),reduced.matches)
  }
  function request(){if(!off&&!raf)raf=win.requestAnimationFrame(draw)}
  function seek(t){if(!Number.isFinite(t))return;current=clamp(t);request()}
  function scrollTo(t,animate=true){
    if(driven)return
    main.scrollTo({top:Math.round(t*max),behavior:animate&&!reduced.matches?'smooth':'instant'})
    if(!animate||reduced.matches)seek(t)
  }
  function measure(){
    if(off)return
    const w=stage.clientWidth,h=stage.clientHeight
    if(!w||!h)return
    model.resize?.(w,h)
    max=Math.max(0,main.scrollHeight-main.clientHeight)
    scrollTo(current,false)
    draw()
  }
  if(!driven){
    listen(main,'scroll',()=>{if(max)seek(main.scrollTop/max)},{passive:true})
    listen(main,'keydown',e=>{
      if(e.target!==main||e.ctrlKey||e.altKey||e.metaKey)return
      const amount=options.step??.135
      const moves={Home:0,End:1,ArrowUp:current-amount,ArrowLeft:current-amount,ArrowDown:current+amount,ArrowRight:current+amount,
        PageDown:current+.5,PageUp:current-.5,' ':current>.97?0:1}
      if(Object.hasOwn(moves,e.key)){e.preventDefault();scrollTo(clamp(moves[e.key]))}
    })
  }
  const watcher=new win.ResizeObserver(measure);watcher.observe(stage)
  listen(reduced,'change',request)
  measure()
  doc.fonts.ready.then(measure)
  const unmount=()=>{off=true;stop.abort();watcher.disconnect();win.cancelAnimationFrame(raf);model.dispose?.();main.remove()}
  unmount.seek=t=>{if(driven)seek(t);else scrollTo(t,false)}
  return unmount
}

export const phase=(n,start,end)=>smooth(clamp((n-start)/(end-start)))
export const itemAt=(items,i)=>items?.[i%items.length]
