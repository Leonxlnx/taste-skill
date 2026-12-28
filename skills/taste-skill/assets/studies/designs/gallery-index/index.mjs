import { mount as picker } from '../category-scale/index.mjs'
import { mount as scene0 } from '../cylinder-gallery/index.mjs'
import { mount as scene1 } from '../double-orbit/index.mjs'
import { mount as scene2 } from '../print-grid/index.mjs'
import { mount as scene3 } from '../film-drum/index.mjs'
import { mount as scene4 } from '../depth-field/index.mjs'
import { mount as scene5 } from '../inset-reveal/index.mjs'
import { mount as scene6 } from '../pointer-trail/index.mjs'

const scenes = [scene0, scene1, scene2, scene3, scene4, scene5, scene6]

export function mount(root, options = {}) {
  const page=root.ownerDocument
  const wrapper=page.createElement('section')
  wrapper.className='gallery-index'
  wrapper.style.backgroundColor=options.background||'#f5f5f7'
  const controls=page.createElement('div')
  const output=page.createElement('div')
  controls.className='gi-list'
  output.className='gi-work'
  wrapper.append(controls,output)
  root.append(wrapper)
  let current,previous,timer,selected=0
  const labels=options.labels||['Carousels','Rings','Grids','Rolls','Fields','Reveals','Trails']
  const reduced=page.defaultView.matchMedia('(prefers-reduced-motion: reduce)')
  const dispose = scene=>{scene?.destroy();scene?.el.remove()}
  function show(i){
    const mount=scenes[i]
    if(!mount)return
    clearTimeout(timer)
    dispose(previous)
    previous=current
    if(previous){
      previous.el.inert=true
      previous.el.classList.add('gi-out')
    }
    const el=page.createElement('div')
    el.className='gi-panel'
    output.append(el)
    const settings=options.settings?.[i]||{}
    const destroy=mount(el,{
      label:labels[i],background:options.background,autoplay:options.autoplay??true,
      items:options.items,...settings
    })
    current={el,destroy}
    selected=i
    timer=setTimeout(()=>{dispose(previous);previous=null},reduced.matches?0:450)
  }
  const start=Math.min(labels.length-1,Math.max(0,Math.floor(options.start??0)))
  const scale=picker(controls,{
    labels:labels.slice(0,scenes.length),label:options.label,color:options.color,
    background:options.background,font:options.font,start,
    onChange(i,text){show(i);options.onChange?.(i,text)}
  })
  show(start)
  function change(e){
    if(controls.contains(e.target) || e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaY)<20)return
    const next=selected+Math.sign(e.deltaY)
    if(next<0||next>=Math.min(scenes.length,labels.length))return
    e.preventDefault()
    if(!previous)scale.select(next)
  }
  wrapper.addEventListener('wheel',change,{passive:false})
  return ()=>{
    clearTimeout(timer)
    wrapper.removeEventListener('wheel',change)
    scale();dispose(current);dispose(previous);wrapper.remove()
  }
}
