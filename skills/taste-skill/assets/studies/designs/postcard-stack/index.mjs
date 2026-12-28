import { chapter,phase } from '../_core/chapter.mjs'
import { clamp } from '../_core/motion.mjs'

export function mount(root, options = {}) {
  const {items=[]}=options
  return chapter(root,options,'postcard-stack',({stage,photo,el,paper})=>{
    const surface=el('div','ps-surface',stage)
    const pieces=items.map((item,i)=>{
      const card=el('div','ps-piece',surface)
      const print=photo(item,card)
      if(item.fit)print.style.objectFit=item.fit
      if(item.mount)card.style.backgroundColor=item.mount
      return {card,item,i}
    })
    if(options.grain!==0)paper(options.grain)
    let mobile=false
    return {
      resize(w,h){
        mobile=w<h*.89
        for(const p of pieces){
          const {card,item}=p
          const [x,y,width,height,angle=0]=(mobile&&item.narrow)||item.wide
          p.angle=angle
          Object.assign(card.style,{left:x+'%',top:y+'%',width:width+'%',height:height+'%'})
        }
      },
      draw(t,still){
        surface.style.transform=mobile?'translateY('+(-45*t)+'%)':'none'
        const total=Math.max(1,pieces.length-1)
        for(const {card,item,i,angle} of pieces){
          const turn=item.at??(i-1)/total*.735
          const a=mobile?phase(t,turn*.58-.10,turn*.58+.065):phase(t,turn,turn+.21)
          const swing=1-a
          const tilt=still||mobile?0:64*swing
          const z=still?0:swing*23
          const r=angle+(still?0:swing*(i%2===0?9:-9))
          card.style.opacity=String(clamp(a*(still?1:4)))
          card.style.transform='perspective(130cqw) translate3d('+z+'%,'+z+'%,0) rotateZ('+r+'deg) rotateY('+tilt+'deg)'
        }
      }
    }
  })
}
