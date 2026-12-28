export function mount(root, options = {}) {
  const d=root.ownerDocument, w=d.defaultView
  const items=options.items||[]
  const reduce=w.matchMedia('(prefers-reduced-motion: reduce)')
  const el=(parent,tag,cls,value)=>{
    const node=d.createElement(tag);node.className=cls
    if(value!=null)node.textContent=value
    parent.append(node);return node
  }
  const main=el(root,'section','stacked-chapters')
  for(const key of ['background','font','bodyFont']){
    if(options[key])main.style.setProperty('--sch-'+key,options[key])
  }
  const pane=el(main,'div','sch-scroll')
  pane.tabIndex=0
  pane.setAttribute('role','region')
  pane.setAttribute('aria-label',options.label||'Chapters')
  let rows=[],raf=0,all=[],tail,active=-1
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
  const inset=clamp(options.inset??.06,0,.2)
  const scale=clamp(options.scaleBack??.075,0,.35)
  const step=Math.min(clamp(options.step??.07,0,.2),.23/Math.max(1,items.length-1))
  items.forEach((item,index)=>{
    const marker=el(pane,'div','sch-marker')
    const card=el(pane,'article','sch-cover')
    card.style.backgroundColor=item.paper;card.style.color=item.ink
    const cover=el(card,'img','sch-print')
    cover.src=item.src;cover.alt=item.alt
    const body=el(card,'div','sch-copy')
    el(body,'h2','sch-title',item.title)
    const description=el(body,'p','sch-summary',item.summary)
    const button=el(body,'button','sch-link',options.action)
    button.type='button';button.setAttribute('aria-expanded','false')
    button.onclick=()=>{
      if(options.onSelect){options.onSelect(item,index);return}
      const open=button.getAttribute('aria-expanded')!=='true'
      button.setAttribute('aria-expanded',String(open))
      button.textContent=open?options.close:options.action
      description.textContent=open?item.note:item.summary
      size()
      if(open)pane.scrollTo({top:rows[index].top,behavior:reduce.matches?'instant':'smooth'})
    }
    all.push({marker,card,body,button})
  })
  tail=el(pane,'div','sch-end')
  function draw(){
    raf=0
    const y=pane.scrollTop
    let selected=0
    rows.forEach((row,i)=>{
      const next=rows[i+1]
      const over=next?clamp((y-next.top+row.height)/row.height,0,1):0
      if(y>=row.top-1)selected=i
      row.card.style.transform=reduce.matches?'none':'scale('+(1-scale*over)+')'
      row.card.inert=over>.73
    })
    if(active!==selected){active=selected;options.onChange?.(active)}
  }
  function tick(){if(!raf)raf=w.requestAnimationFrame(draw)}
  function size(){
    const h=pane.clientHeight
    if(!h)return
    all.forEach(({card},i)=>{
      card.style.top=h*(inset+i*step)+'px'
      card.style.minHeight=(1-2*inset-step*(all.length-1))*h+'px'
    })
    pane.style.paddingTop=h*inset+'px'
    rows=all.map(({marker,card},i)=>{
      const height=card.offsetHeight
      const sticky=Math.min(h*(inset+i*step),h-height)
      card.style.top=sticky+'px'
      return {top:marker.offsetTop-sticky,height,card}
    })
    const last=rows.at(-1)
    if(last)tail.style.height=Math.max(h*inset,last.top+h-tail.offsetTop)+'px'
    draw()
  }
  const ro=new w.ResizeObserver(size);ro.observe(pane)
  all.forEach(x=>ro.observe(x.body))
  pane.onscroll=tick
  pane.onkeydown=e=>{
    if(e.target!==pane||!['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key))return
    e.preventDefault();e.stopPropagation()
    const to=e.key==='Home'?0:e.key==='End'?rows.length-1:clamp(active+(e.key.endsWith('Up')?-1:1),0,rows.length-1)
    if(rows[to])pane.scrollTo({top:rows[to].top,behavior:reduce.matches?'instant':'smooth'})
  }
  pane.onfocusin=e=>{
    const i=all.findIndex(row=>row.button===e.target)
    if(i>active&&rows[i])pane.scrollTop=rows[i].top
  }
  reduce.addEventListener('change',tick)
  size()
  return ()=>{ro.disconnect();reduce.removeEventListener('change',tick);w.cancelAnimationFrame(raf);main.remove()}
}
