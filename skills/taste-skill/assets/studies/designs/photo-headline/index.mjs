import { chapter, phase, itemAt } from '../_core/chapter.mjs'

// Seven pictures share a frame with the heading. The smaller photographs
// lead the larger ones on the way out, as in the observed opening.
const crops=[
  [88.5,11.4,4.4,5.4], [74.9,16.9,8.5,10.2], [13.1,52.1,13.3,16.4],
  [36.8,27.8,32.8,36], [24.5,59.6,19.7,20.3], [66.4,52.4,16.2,21.5], [7.4,79.4,8.5,10.5]
]
const flights=[[8,-30],[11,-36],[-11,-57],[2,-79],[-8,-88],[9,-81],[-4,-105]]

export function mount(root, options = {}) {
  const {items=[],lines=[]}=options
  return chapter(root,options,'photo-headline',({el,layer,stage,paper})=>{
    const frame=el('div','study-frame',stage)
    const title=el('h2','ph-title',frame)
    title.setAttribute('aria-label',lines.join(' '))
    const words=lines.map((s,i)=>{
      const row=el('span','ph-line',title)
      const word=el('span','ph-word',row,s)
      if(i===options.italicLine)word.style.fontStyle='italic'
      return word
    })
    const pictures=items.length?crops.map((box,i)=>layer(frame,itemAt(items,i),box,i===3?'ph-hero':'ph-print')):[]
    paper(options.paper)
    return {
      resize(w,h){
        const W=frame.clientWidth,H=frame.clientHeight
        for(const [i,word] of words.entries()){
          const desired=H*.93/words.length
          word.style.fontSize=desired*1.135+'px'
          word.style.transform='none'
          const max=Math.min(.91,Math.max(.285,[...lines[i]].length*.085))
          const sx=Math.min(1.25,W*max/Math.max(1,word.offsetWidth))
          word.style.transform='scaleX('+sx+')'
        }
      },
      draw(p,still){
        const amount=phase(p,0,.91)
        pictures.forEach((img,i)=>{
          const u=phase(p,(i%3)*.035,.76+(i%4)*.068)
          const [x,y]=flights[i]
          img.style.transform=still?'none':'translate3d('+x*u+'cqw,'+y*u+'cqh,0) scale('+(1-.32*u)+')'
          img.style.opacity=still?1-amount:1-phase(u,.66,1)
        })
        title.style.transform=still?'none':'translateY('+-5*amount+'%)'
      }
    }
  })
}
