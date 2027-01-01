import { mount as mountArchive } from '../print-cylinder/index.mjs'
import { mount as mountFruit } from '../print-wheels/index.mjs'
import { mount as mountSpaces } from '../poster-plane/index.mjs'
import { mount as mountWeaving } from '../photo-helix/index.mjs'
import { mount as mountParks } from '../print-spread/index.mjs'
import { mount as mountSea } from '../gallery-cove/index.mjs'

const collection = {Archive:mountArchive, Fruit:mountFruit, Spaces:mountSpaces, Weaving:mountWeaving, Parks:mountParks, Sea:mountSea}
export function mount(root, options) {
  const d=root.ownerDocument, w=d.defaultView
  const add=(parent,tag,cls)=>{
    const node=d.createElement(tag)
    node.className=cls
    parent.append(node)
    return node
  }
  const cap=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
  const stage=add(root,'section','folio-index')
  const rows=options.scenes.filter(s=>Object.hasOwn(collection,s.binding)&&options[s.binding])
  if(!rows.length)return ()=>stage.remove()
  const wrap=add(stage,'div','folio-frame')
  const menu=add(wrap,'nav','folio-nav')
  menu.setAttribute('aria-label',options.label)
  menu.style.fontFamily=options.font+', sans-serif'
  menu.style.fontWeight=String(cap(options.weight,100,900))
  menu.style.letterSpacing=cap(options.tracking,-.075,.18)+'em'
  const view=add(wrap,'div','folio-view')
  view.setAttribute('role','region')
  const ticks=cap(Math.round(options.steps),0,16)
  let current=-1,release,active=true
  const buttons=rows.map((entry,i)=>{
    const button=add(menu,'button','folio-pick')
    button.type='button'
    if(ticks){
      const strip=add(button,'span','folio-meter')
      strip.setAttribute('aria-hidden','true')
      for(let t=0;t<ticks;t++)add(strip,'i','')
    }
    const arrow=add(button,'span','folio-pointer')
    arrow.textContent='→'
    arrow.setAttribute('aria-hidden','true')
    add(button,'span','folio-name').textContent=entry.label
    button.onclick=()=>set(i)
    return button
  })
  const measure=d.createElement('canvas').getContext('2d')
  function fit(){
    if(!active||!menu.clientWidth)return
    const style=w.getComputedStyle(menu)
    measure.font=style.fontWeight+' 100px '+style.fontFamily
    const em=Math.max(...rows.map(s=>measure.measureText(s.label).width/100+Math.max(0,options.tracking)*s.label.length))
    const colWidth=menu.clientWidth/Math.max(2.5,em+1.23)
    const colHeight=(stage.clientWidth<=725?Math.max(280,stage.clientHeight*.44):Math.max(380,stage.clientHeight*.81))/Math.max(4,rows.length)
    menu.style.fontSize=Math.max(22,Math.min(colWidth,colHeight,stage.clientWidth*(stage.clientWidth<=725 ? .133 : .085)*cap(options.scale,.5,1.3)))+'px'
  }
  function set(i,notify=true){
    if(i===current)return
    current=i
    const row=rows[i]
    wrap.style.color=row.ink
    wrap.style.backgroundColor=row.paper
    buttons.forEach((b,k)=>{
      const distance=Math.abs(k-i)
      b.style.setProperty('--folio-tone',distance?Math.max(.57,.72-.057*distance):1)
      b.setAttribute('aria-pressed',String(k===i))
    })
    release?.()
    const media={...options[row.binding]}
    if(row.binding==='Parks')media.background=row.paper
    else if(row.binding==='Sea')media.ground=row.paper
    else media.paper=row.paper
    view.setAttribute('aria-label',row.label)
    release=collection[row.binding](view,media)
    if(notify)options.onSelect?.(row,i)
  }
  function step(e){
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
    e.preventDefault()
    const start=buttons.indexOf(e.target)
    const i=e.key==='Home'?0:e.key==='End'?rows.length-1:(Math.max(0,start)+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length
    set(i);buttons[i].focus()
  }
  menu.onkeydown=step
  const observer=new w.ResizeObserver(fit)
  observer.observe(stage)
  fit()
  d.fonts?.ready.then(fit)
  set(cap(Math.trunc(options.start)||0,0,rows.length-1),false)
  return ()=>{active=false;observer.disconnect();release?.();menu.onkeydown=null;stage.remove()}
}
