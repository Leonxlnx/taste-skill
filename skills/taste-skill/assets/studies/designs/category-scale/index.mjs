import { clamp } from '../_core/motion.mjs'

// A roving listbox. The owner chooses which content the selection controls.
export function mount(root, options = {}) {
  const page=root.ownerDocument,win=page.defaultView,list=options.labels||[]
  if(!list.length)return ()=>{}
  const signal=new AbortController()
  const listen=(el,key,fn,more)=>el.addEventListener(key,fn,{...more,signal:signal.signal})
  function el(tag,css,parent,text){
    const t=page.createElement(tag);t.className=css;parent.append(t)
    if(text!=null)t.textContent=text
    return t
  }
  const main=el('div','category-scale',root)
  main.style.color=options.color||'#1d1d1f'
  main.style.setProperty('--cs-ink',options.color||'#1d1d1f')
  main.style.backgroundColor=options.background||'#f5f5f7'
  main.style.fontFamily=options.font||'"Inter Tight", Arial, sans-serif'
  main.style.setProperty('--shift-ms',clamp(options.transition??490,0,1800)+'ms')
  main.setAttribute('role','listbox')
  main.setAttribute('aria-label',options.label||'Categories')
  const track=el('div','cs-track',main),scale=el('div','cs-scale',main)
  const arrow=el('div','cs-arrow',track,'→')
  arrow.setAttribute('aria-hidden','true')
  scale.setAttribute('aria-hidden','true')
  let index=clamp(Math.round(options.start||0),0,list.length-1)
  let d=0,padding=0,compact=false,wheel=0,last=0,origin,swiped=false,dead=false
  const lines=list.map((text,i)=>{
    const tab=el('button','cs-choice',track)
    tab.setAttribute('role','option')
    tab.setAttribute('aria-label',text)
    tab.type='button'
    const word=el('span','cs-word',tab)
    word.setAttribute('aria-hidden','true')
    for(const [j,glyph] of [...text].entries()){
      const wrap=el('span','cs-glyph',word)
      wrap.style.setProperty('--delay',j*15+'ms')
      el('span','cs-face',wrap,glyph)
      el('span','cs-face cs-back',wrap,glyph)
    }
    listen(tab,'click',e=>{if(!swiped||e.detail===0)select(i,true);swiped=false})
    return tab
  })
  const ticks=Array.from({length:Math.max(31,list.length*9)},()=>el('i','',scale))
  function position(){
    const center=main.clientHeight*.5
    const top=compact?center-d*(index+.5):padding
    track.style.transform='translateY('+top+'px)'
    arrow.style.transform='translateY('+d*index+'px)'
    const active=top+(index+.5)*d
    const pitch=d/9
    for(let i=0;i<ticks.length;i++){
      const y=main.clientHeight*.5+(i-(ticks.length-1)/2)*pitch
      const f=clamp(1.33-Math.abs(y-active)/(d*.98))
      const weight=f*f*(3-2*f)
      const tick=ticks[i]
      tick.style.transform='translateY('+y+'px) scaleX('+(.5+.5*weight)+')'
      tick.style.opacity=.11+weight*.53
    }
    for(const [i,row] of lines.entries()){
      const distance=Math.abs(i-index)
      row.style.opacity=distance?Math.max(.09,.70-.10*distance):1
      row.tabIndex=distance?-1:0
      row.setAttribute('aria-selected',String(!distance))
    }
  }
  function select(n,focus=false,emit=true){
    n=clamp(n,0,list.length-1)
    const changed=index!==n
    index=n
    position()
    if(focus)lines[index].focus({preventScroll:true})
    if(changed&&emit){
      const detail={index,label:list[index]}
      main.dispatchEvent(new CustomEvent('selectionchange',{bubbles:true,detail}))
      options.onChange?.(index,list[index])
    }
  }
  const ctx=page.createElement('canvas').getContext('2d')
  function measure(){
    if(dead)return
    const w=main.clientWidth,h=main.clientHeight
    if(!w||!h)return
    const computed=win.getComputedStyle(main)
    ctx.font='500 100px '+computed.fontFamily
    const longest=Math.max(1,...list.map(t=>ctx.measureText(t).width/100))
    const fit=w/(longest+1.44)
    compact=(options.compact===true||(options.compact!==false&&w<660&&h/w<1.04))||list.length>10
    d=Math.min(fit,compact?h/4.95:h/(list.length+.10))
    padding=(h-d*list.length)*.5
    main.classList.toggle('is-centered',compact)
    main.style.setProperty('--row',d+'px')
    main.style.fontSize=d+'px'
    position()
  }
  listen(main,'keydown',e=>{
    const keys={ArrowDown:index+1,ArrowRight:index+1,ArrowUp:index-1,ArrowLeft:index-1,Home:0,End:list.length-1}
    if(Object.hasOwn(keys,e.key)){e.preventDefault();select(keys[e.key],true)}
  })
  listen(main,'wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
    const way=Math.sign(e.deltaY)
    if((index===0&&way<0)||(index===list.length-1&&way>0))return
    e.preventDefault()
    if(e.timeStamp-last<280)return
    wheel+=e.deltaY*(e.deltaMode===1?20:1)
    if(Math.abs(wheel)>=28){select(index+Math.sign(wheel));wheel=0;last=e.timeStamp}
  },{passive:false})
  listen(main,'pointerdown',e=>{swiped=false;origin={y:e.clientY,i:index}})
  listen(main,'pointermove',e=>{
    if(!origin||!e.buttons||!d)return
    const delta=origin.y-e.clientY
    if(Math.abs(delta)>10){
      swiped=true
      if(!main.hasPointerCapture(e.pointerId))main.setPointerCapture(e.pointerId)
      select(origin.i+Math.round(delta/(d*.78)))
    }
  })
  for(const name of ['pointercancel','pointerup','lostpointercapture'])listen(main,name,()=>{origin=null})
  const observer=new win.ResizeObserver(measure);observer.observe(main)
  measure()
  page.fonts.ready.then(measure)
  const dispose=()=>{dead=true;observer.disconnect();signal.abort();main.remove()}
  dispose.select=n=>select(Math.round(n),false)
  return dispose
}
