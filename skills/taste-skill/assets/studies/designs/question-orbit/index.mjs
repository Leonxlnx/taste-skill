import { chapter, phase, itemAt } from '../_core/chapter.mjs'
const ring=[
  [14,65.6,7.6,7.1],[12.9,38.6,4.2,3.8],[16.9,21.4,9.1,8.2],
  [30.5,13.3,3.3,2.1],[37.3,5.9,10,9.2],[48.1,5.8,7.5,7],
  [68.4,13.2,4.2,6.1],[71,19.8,9.2,8.2],[81.3,38,3.3,2.7],
  [78,56.5,10,9.4],[76.6,65.7,7.6,6.9],[63.2,83.8,2.9,4.7],
  [48.6,85.1,6.7,9.5],[41.6,88.6,6.7,5.9],[27.2,82.6,10,9.2]
]
const chips=[1,3,8,11]
export function mount(root, options = {}){
  return chapter(root,options,'question-orbit',({el,layer,stage,paper})=>{
    const frame=el('div','qo-orbit',stage)
    const {items=[],colors=[],before='',emphasis='',after=''}=options
    let j=0
    const pictures=ring.map((r,i)=>{
      const k=chips.indexOf(i)
      const t=layer(frame,k<0?itemAt(items,j++):itemAt(colors,k),r)
      return {t,x:r[0]+r[2]/2-50,y:r[1]+r[3]/2-50}
    })
    const caption=el('div','qo-copy',stage)
    if(options.chapter)el('div','qo-chapter',caption,options.chapter)
    const heading=el('h2','qo-question',caption)
    el('span','',heading,before)
    el('em','',heading,emphasis)
    el('span','',heading,after)
    const size=options.size??1
    caption.style.setProperty('--size',size)
    paper(options.paper)
    return {
      draw(p,still){
        for(const [i,{t,x,y}] of pictures.entries()){
          const wave=phase(p,.55*i/pictures.length,.40+.55*i/pictures.length)
          const absent=1-wave
          t.style.transform=still?'none':
            'translate('+(absent*(x*.4+y*.11))+'cqw,'+(absent*(y*.25-x*.16))+'cqh) scale('+(.34+.66*wave)+')'
          t.style.opacity=still?1:wave
        }
      }
    }
  })
}
