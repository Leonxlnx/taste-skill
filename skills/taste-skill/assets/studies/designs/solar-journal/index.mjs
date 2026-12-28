import {mount as gallery} from '../interval-stories/index.mjs'
import {mount as closeUp} from '../feature-focus/index.mjs'
import {mount as waves} from '../wavefront-halo/index.mjs'
import {mount as cutaway} from '../cutaway-scroll/index.mjs'

export function mount(root, options){
  const d=root.ownerDocument,w=d.defaultView
  const host=d.createElement('article')
  host.className='solar-journal'
  host.setAttribute('aria-label',options.name)
  host.tabIndex=0
  root.appendChild(host)
  const sections=[],destroy=[]
  function part(mount,data,kind){
    const place=host.appendChild(d.createElement('div'))
    place.className='sj-'+kind
    sections.push(place)
    destroy.push(mount(place,data))
  }
  part(gallery,options.scenes,'scenes')
  part(closeUp,options.object,'object')
  part(waves,options.title,'title')
  part(cutaway,{...options.sequence,scrollHost:host},'sequence')
  let last=-1,frame=0,dead=false
  function update(){
    frame=0
    if(dead)return
    const base=host.getBoundingClientRect().top+host.clientHeight*.5
    let index=0
    for(let i=1;i<sections.length;i++)if(sections[i].getBoundingClientRect().top<=base)index=i
    if(index!==last){
      host.dataset.chapter=String(index)
      last=index
      options.onChange?.(index)
    }
  }
  const sync=()=>{if(!dead&&!frame)frame=w.requestAnimationFrame(update)}
  const ro=new w.ResizeObserver(sync)
  ro.observe(host)
  host.addEventListener('scroll',sync,{passive:true})
  update()
  return ()=>{
    dead=true
    host.removeEventListener('scroll',sync)
    w.cancelAnimationFrame(frame)
    ro.disconnect()
    destroy.reverse().forEach(fn=>fn())
    host.remove()
  }
}
