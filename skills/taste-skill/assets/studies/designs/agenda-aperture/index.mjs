import { chapter, phase } from '../_core/chapter.mjs'

export function mount(root, options = {}){
  const {colors=[],tabs=[]}=options
  return chapter(root,options,'agenda-aperture',({stage,photo,el,listen})=>{
    if(options.photo) photo(options.photo,stage,'study-photo aa-backdrop')
    const layers=colors.map(color=>{
      const layer=el('div','aa-ring',stage)
      layer.style.backgroundColor=color
      return layer
    })
    const body=el('section','aa-content',stage)
    body.style.setProperty('--tab',options.accent||'#69f52d')
    body.style.setProperty('--chosen',options.selection||options.accent||'#69f52d')
    const circle=el('div','aa-body',body)
    const buttons=el('div','aa-tabs',circle)
    const heading=el('h2','',circle)
    const accent=el('div','aa-em',circle)
    const description=el('p','',circle)
    const list=tabs.map((item,i)=>{
      const button=el('button','aa-tab',buttons,item.tab)
      button.type='button';listen(button,'click',()=>select(i))
      return button
    })
    function select(i){
      if(!tabs[i])return
      const t=tabs[i]
      heading.textContent=t.heading
      accent.textContent=t.accent
      description.textContent=t.details||''
      list.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    }
    select(options.active??0)
    let size=0,mobile=false
    return {
      resize(w,h){size=Math.hypot(w*.5,h);mobile=w<h*.84},
      draw(p,still){
        const flat=mobile||still
        const lag=.375/Math.max(layers.length,1)
        for(let i=0;i<layers.length;i++){
          layers[i].hidden=flat
          if(!flat){
            const r=size*phase(p,i*lag,.685+i*lag)
            layers[i].style.clipPath='circle('+r+'px at 50% 100%)'
          }
        }
        const t=phase(p,mobile?.39:.48,1)
        const edge=100*(1-t)
        body.style.clipPath=flat?'none':'circle('+(size*t)+'px at 50% 100%)'
        body.style.opacity=still?String(t):'1'
        body.style.transform=mobile&&!still?'translateY('+edge+'%)':'none'
        circle.style.transform='translateY('+(still||mobile?0:edge*1.35)+'%)'
        circle.inert=t<.30
      }
    }
  })
}
