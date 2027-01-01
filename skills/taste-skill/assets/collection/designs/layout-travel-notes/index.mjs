import { mount as symbols } from '../inline-symbols/index.mjs'

export function mount(root, options) {
  const d=root.ownerDocument
  function add(host,tag,text) {
    const n=d.createElement(tag)
    if(text!=null)n.textContent=text
    host.append(n)
    return n
  }
  function button(host,label,text,fn){
    const b=add(host,'button',text)
    b.type='button'
    b.setAttribute('aria-label',label)
    b.onclick=fn
    return b
  }
  const cap=(n,lo,hi)=>Math.min(hi,Math.max(lo,n))
  const frame=add(root,'section')
  frame.className='jr-facing'
  frame.setAttribute('aria-label',options.label)
  frame.style.fontFamily=options.font+', sans-serif'
  for(const key of ['paper','ink','line','accent'])frame.style.setProperty('--jr-'+key,options[key])
  frame.style.setProperty('--jr-width',cap(options.photoWidth,25,55)+'%')
  frame.style.setProperty('--jr-scale',cap(options.measure,.65,1.4))
  const wrap=add(frame,'div')
  const head=add(wrap,'header')
  const icons=add(head,'div')
  const clean=symbols(icons,{...options.icons,background:options.paper})
  add(head,'h2',options.headline)
  let index=0, stop=()=>{}
  const count=options.entries.length
  if(count){
    const spread=add(wrap,'div')
    spread.className='jr-spread'
    const page=add(spread,'div')
    const bar=add(page,'nav')
    bar.setAttribute('aria-label',options.label)
    bar.hidden=count===1
    const tabs=add(bar,'div')
    const marks=options.entries.map((entry,i)=>button(tabs,entry.title,'',()=>show(i)))
    const arrows=add(bar,'div')
    button(arrows,options.previous,'←',()=>show(index-1))
    button(arrows,options.next,'→',()=>show(index+1))
    const story=add(page,'article')
    story.setAttribute('aria-live','polite')
    story.setAttribute('aria-atomic','true')
    const paragraph=add(story,'p')
    const heading=add(story,'h3')
    const figure=add(spread,'figure')
    const photo=add(figure,'img')
    photo.decoding='async'
    function show(n,notify=true){
      index=((n%count)+count)%count
      const item=options.entries[index]
      marks.forEach((b,k)=>b.setAttribute('aria-current',String(k===index)))
      const mark=marks[index]
      if(tabs.scrollWidth>tabs.clientWidth)tabs.scrollLeft=mark.offsetLeft-.5*(tabs.clientWidth-mark.clientWidth)
      paragraph.textContent=item.text
      heading.textContent=item.title
      photo.alt=item.alt
      photo.style.objectPosition=cap(item.focusX,0,100)+'% '+cap(item.focusY,0,100)+'%'
      if(item.image)photo.src=item.image
      else photo.removeAttribute('src')
      if(notify)options.onChange?.(item,index)
    }
    function key(e) {
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
      e.preventDefault()
      show(e.key==='Home'?0:e.key==='End'?count-1:index+(e.key==='ArrowRight'?1:-1))
      if(tabs.contains(e.target))marks[index].focus({preventScroll:true})
    }
    bar.addEventListener('keydown',key)
    stop=()=>bar.removeEventListener('keydown',key)
    show(Math.trunc(options.start)||0,false)
  }
  return ()=>{stop();clean();frame.remove()}
}
