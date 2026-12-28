import { chapter, itemAt } from '../_core/chapter.mjs'
const boxes=[
  [-1,-14,23,37],[10.5,24.7,7.6,7.2],[32.2,24.7,18.9,16.7],
  [40.9,19.7,7.5,7.2],[87.2,24,10.5,10.6],[67.8,38.2,7.4,7.1],
  [25.5,34.4,2,2],[59,20.5,3.8,3.6],[58.2,38,1.9,1.8]
]
const phone=[
  [-13,41,38,29],[12,70,15,12],[46,63,33,25],
  [62,55,14,12],[87,18,24,20],[82,86,18,14],
  [34,74,3.5,3],[47,50,5,4],[32,19,3.5,3]
]
export function mount(root, options = {}){
  return chapter(root,options,'photo-passage',({el,layer,stage,paper})=>{
    const {items=[],colors=[]}=options
    const base=el('div','pp-base',stage)
    const pieces=boxes.map((r,i)=>{
      const asset=i<6?itemAt(items,i):itemAt(colors,i-6)
      const t=layer(base,asset,r)
      if(asset?.src&&i===3)t.style.mixBlendMode='multiply'
      return t
    })
    paper(options.paper)
    let narrow=false
    return {
      resize(w,h){
        narrow=w<.86*h
        pieces.forEach((item,i)=>{
          const [x,y,width,height]=(narrow?phone:boxes)[i]
          Object.assign(item.style,{left:x+'%',top:y+'%',width:width+'%',height:height+'%'})
        })
      },
      draw(p,still){
        pieces.forEach((item,i)=>{
          const delta=(p-.48)*(options.depth??1)
          const weight=[.9,.45,.61,.8,.44,.53,.2,.34,.15][i]
          const x=delta*((i%3)-1)*13
          const amount=still?0:delta*weight
          item.style.transform='translate3d('+(still?0:x)+'cqw,'+(-amount*83)+'cqh,0) scale('+(1+amount*.55)+')'
        })
      }
    }
  })
}
