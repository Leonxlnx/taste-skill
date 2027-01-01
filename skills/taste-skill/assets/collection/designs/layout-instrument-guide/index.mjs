import { mount as routes } from '../pixel-routes/index.mjs'

export function mount(root, options) {
  const d=root.ownerDocument
  const add=(parent,tag,text)=>{
    const el=d.createElement(tag)
    if(text!=null)el.textContent=text
    parent.append(el)
    return el
  }
  const act=(parent,text,fn)=>{
    const el=add(parent,'button',text)
    el.type='button'
    el.onclick=fn
    return el
  }
  const frame=add(root,'section')
  frame.className='nl-field'
  frame.style.fontFamily=options.font+', sans-serif'
  for(const name of ['ink','paper','rule','active'])frame.style.setProperty('--nl-'+name,options[name])
  if(!options.instruments.length)return ()=>frame.remove()
  const wrap=add(frame,'div')
  const nav=add(wrap,'nav')
  nav.setAttribute('aria-label',options.navLabel)
  add(nav,'strong',options.brand)
  const rail=add(nav,'div')
  let index=0, cleanup
  const buttons=options.instruments.map((item,k)=>act(rail,item.tab,()=>choose(k)))
  const next=act(nav,options.nextLabel,()=>choose((index+1)%buttons.length))
  add(next,'span',' →').setAttribute('aria-hidden','true')
  next.hidden=buttons.length<2
  const title=add(wrap,'h2')
  title.setAttribute('aria-live','polite')
  const body=add(wrap,'div')
  body.className='nl-grid'
  const copy=add(body,'div')
  const description=add(copy,'p')
  const enter=act(copy,options.exploreLabel,()=>{
    const first=art.querySelector('button')
    first?.focus()
    if(first?.getAttribute('aria-pressed')!=='true')first?.click()
  })
  add(enter,'span',' ↘').setAttribute('aria-hidden','true')
  const art=add(body,'div')
  art.className='nl-art'
  const readout=add(body,'div')
  readout.setAttribute('role','status')
  readout.className='nl-info'
  const category=add(readout,'small')
  const name=add(readout,'h3')
  const hint=add(readout,'p')
  function note(node,side) {
    category.textContent=node?(side==='inputs'?options.inputLabel:options.outputLabel):''
    name.textContent=node?.title || ''
    hint.textContent=node?.detail || options.hint
  }
  function choose(i,announce=true) {
    index=i
    const item=options.instruments[i]
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
    if(rail.scrollWidth>rail.clientWidth)rail.scrollLeft=buttons[i].offsetLeft-(rail.clientWidth-buttons[i].offsetWidth)/2
    title.textContent=item.title
    description.textContent=item.description
    note(null,null)
    enter.hidden=!item.inputs.length&&!item.outputs.length
    cleanup?.()
    cleanup=routes(art,{...options.diagram,image:item.image,label:item.label,alt:item.alt,
      inputs:item.inputs,outputs:item.outputs,interactive:true,
      onSelect:(node,side)=>{
        note(node,side)
        options.onSignal?.(node,side)
      }
    })
    if(announce)options.onInstrument?.(item,i)
  }
  choose(Math.max(0,Math.min(buttons.length-1,Math.trunc(options.start)||0)),false)
  return ()=>{cleanup?.();frame.remove()}
}
