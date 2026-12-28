import { chapter } from '../_core/chapter.mjs'
import { clamp } from '../_core/motion.mjs'

export function mount(root, options = {}) {
  const {before,after,colors=[]}=options
  return chapter(root,options,'corner-curtain',({photo,el,stage})=>{
    if(before)photo(before,stage,'study-photo cc-image')
    const layers=colors.map(color=>{
      const pane=el('div','cc-layer',stage)
      pane.style.backgroundColor=color
      return pane
    })
    if(after)layers.push(photo(after,stage,'study-photo cc-image cc-next'))
    return {
      draw(p,still){
        const spacing=clamp(options.delay??.108,.015,.83/layers.length)
        for(let i=0;i<layers.length;i++){
          const pane=layers[i]
          if(still){pane.style.opacity=i===layers.length-1?p:0;pane.style.clipPath='none';continue}
          pane.style.opacity='1'
          // All four sides of the incoming image stay locked to the
          // photograph. Only the upper and right edges of its mask travel.
          const t=clamp((p-i*spacing)/(1-spacing*(layers.length-1)))
          const inside=1-Math.pow(1-t,2.02)
          const inset=100*(1-inside)
          pane.style.clipPath='inset('+inset+'% '+inset+'% 0 0)'
        }
      }
    }
  })
}
