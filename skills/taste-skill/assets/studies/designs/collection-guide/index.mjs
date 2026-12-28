import {mount as search} from '../collection-search/index.mjs'
import {mount as rail} from '../collection-rail/index.mjs'
import {mount as wall} from '../work-actions/index.mjs'

// A single list supplies the floating search, section slider and full wall.
// A photograph can be opened from any of the three without changing its ID.
export function mount(root, options = {}){
  const d=root.ownerDocument
  const el=(p,tag,name,text)=>{
    const node=d.createElement(tag)
    node.className='cod-'+name
    if(tag==='button') node.type='button'
    if(text!=null) node.textContent=text
    p.append(node)
    return node
  }
  const main=el(root,'div','page')
  main.className='collection-guide'
  const fields=['ink','paper','accent','headFont','font','onPhoto']
  const shared=Object.fromEntries(fields.map(k=>[k,options[k]]))
  const items=options.items||[]
  function renderCollection(view,inspect){
    const panels=el(view,'div','panels')
    for(const n of options.featured||[]){
      const item=items[n]
      if(!item)continue
      const tile=el(panels,'button','feature')
      const img=el(tile,'img','detail')
      img.src=item.src;img.alt=item.alt
      el(tile,'span','description',item.title)
      tile.onclick=()=>inspect(item,n,tile)
    }
    const slider=el(view,'div','section')
    const chapters=[...new Set(items.map(item=>item.section))].map(title=>({
      title,items:items.filter(i=>i.section===title)
    }))
    const releaseRail=rail(slider,{
      ...options.rail,font:options.headFont,captionFont:options.font,ink:options.ink,
      paper:options.paper,text:options.onPhoto,chapters,
      onSelect:item=>inspect(item,items.indexOf(item),d.activeElement)
    })
    const archive=el(view,'div','wall')
    const releaseWall=wall(archive,{
      ...options.archive,...shared,typeColor:options.onPhoto,
      items:items.map(item=>({...item,group:item.subject})),
      onCompare:options.onCompare,onSave:options.onSave
    })
    let last=-1
    function position(){
      const y=view.scrollTop+view.clientHeight*.49
      const now=y>=archive.offsetTop?3:y>=slider.offsetTop?2:y>=panels.offsetTop?1:0
      if(last===now)return
      last=now
      main.dataset.chapter=String(now)
      options.onChange?.(now)
    }
    const size=new d.defaultView.ResizeObserver(position)
    size.observe(view)
    view.addEventListener('scroll',position,{passive:true})
    position()
    return ()=>{
      size.disconnect()
      view.removeEventListener('scroll',position)
      releaseRail()
      releaseWall()
    }
  }
  const clear=search(main,{...options.search,...shared,title:options.title,cover:options.cover,items,renderCollection})
  return ()=>{clear();main.remove()}
}
