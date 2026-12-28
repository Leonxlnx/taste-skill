import { mount as headline } from '../photo-headline/index.mjs'
import { mount as passage } from '../photo-passage/index.mjs'
import { mount as question } from '../question-orbit/index.mjs'
import { mount as result } from '../spoke-count/index.mjs'
import { chapter, phase } from '../_core/chapter.mjs'
import { clamp } from '../_core/motion.mjs'

// A single native scroll area owns all four compositions. Each child also
// functions independently and implements seek(0…1).
export function mount(root, options = {}) {
  const {distance=5.1}=options
  return chapter(root,{...options,distance,step:.048},'photo-essay',({el,stage})=>{
    const panels=[headline,passage,question,result].map((fn,i)=>{
      const host=el('div','pe-panel',stage)
      const data=[options.headline,options.passage,options.question,options.result][i]
      const story=fn(host,{...data,controlled:true,playOnMount:false,start:0})
      return {host,story}
    })
    return {
      draw(p,still){
        const changes=[1,phase(p,.18,.38),phase(p,.43,.65),phase(p,.72,.90)]
        const local=[p/.168,(p-.16)/.49,(p-.44)/.28,(p-.8)/.19]
        for(let i=0;i<panels.length;i++){
          const {host,story}=panels[i]
          const shown=changes[i],next=changes[i+1]||0
          const amount=shown*(1-next)
          host.inert=amount<.5
          host.style.visibility=amount<.001?'hidden':'visible'
          if(amount<.001)continue
          if(still){host.style.opacity=amount>=.5?1:0;host.style.transform='none'}
          else{
            host.style.opacity=String(i===0?1:shown)
            host.style.transform='translate3d(0,'+((1-shown)*(i===3?100:23)-next*24)+'%,0)'
          }
          story.seek(clamp(local[i]))
        }
      },dispose(){panels.forEach(p=>p.story())}
    }
  })
}
