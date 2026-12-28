import { chapter } from '../_core/chapter.mjs'
import { clamp } from '../_core/motion.mjs'

export function mount(root, options = {}) {
  const {steps=[]}=options
  return chapter(root,options,'chapter-guide',({stage,el,photo,listen,goTo})=>{
    const frame=el('div','cg-frame',stage)
    const visual=el('figure','cg-visual',frame)
    const text=el('div','cg-steps',frame)
    const list=el('div','cg-list',text)
    const ruler=el('div','cg-ruler',text)
    ruler.setAttribute('aria-hidden','true')
    const ticks=Array.from({length:48},()=>el('i','',ruler))
    const last=Math.max(1,steps.length-1)
    const rows=steps.map((step,i)=>{
      const img=photo(step,visual,'cg-picture')
      const row=el('div','cg-entry',list)
      const title=el('button','cg-select',row)
      title.type='button'
      el('small','',title,String(i+1).padStart(2,'0'))
      el('strong','',title,step.title)
      el('span','',title,step.description)
      const choices=step.colors?.length?el('div','cg-colors',row):null
      const value={row,title,img,choices,current:step.frame}
      if(choices){
        step.colors.forEach(color=>{
          const b=el('button','',choices)
          b.type='button';b.style.backgroundColor=color
          b.setAttribute('aria-label',(step.colorLabel||'Background')+' '+color)
          b.setAttribute('aria-pressed',String(color===step.frame))
          listen(b,'click',()=>{
            value.current=color;visual.style.backgroundColor=color
            for(const elem of choices.children)elem.setAttribute('aria-pressed',String(elem===b))
          })
        })
      }
      listen(title,'click',()=>goTo(i/last))
      listen(title,'focus',()=>{if(title.matches(':focus-visible'))goTo(i/last,false)})
      listen(title,'keydown',e=>{
        const dir={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key]
        if(!dir)return
        e.preventDefault()
        const to=clamp(i+dir,0,steps.length-1)
        rows[to].title.focus({preventScroll:true});goTo(to/last,false)
      })
      return value
    })
    let view=0
    return {
      resize(){view=text.clientHeight},
      draw(p,still){
        const index=Math.min(Math.round(p*last),rows.length-1)
        if(index<0)return
        const current=rows[index]
        visual.style.backgroundColor=current.current||'#1d1d1f'
        const item=still?index:p*last
        const a=rows[Math.floor(item)]||current,b=rows[Math.ceil(item)]||current
        const center=r=>r.row.offsetTop+r.title.offsetHeight/2
        const offset=center(a)+(center(b)-center(a))*(item%1)
        const top=clamp(view*.46-offset,Math.min(0,view-list.offsetHeight),0)
        list.style.transform='translate3d(0,'+top+'px,0)'
        for(let i=0;i<rows.length;i++){
          const {row,title,img,choices}=rows[i],on=i===index
          title.setAttribute('aria-current',String(on))
          img.setAttribute('aria-hidden',String(!on))
          img.style.opacity=on?'1':'0'
          img.style.transform=still?'none':'translate3d('+(i-item)*10+'%,0,0) scale('+(1-.085*clamp(Math.abs(i-item)))+')'
          row.style.opacity=on?1:.52
          if(choices){choices.inert=!on;choices.style.visibility=on?'visible':'hidden'}
        }
        for(let i=0;i<ticks.length;i++){
          const d=Math.abs(view*i/(ticks.length-1)-top-offset)/view
          const t=clamp(1.37-5.8*d)
          ticks[i].style.opacity=.12+.48*t
          ticks[i].style.transform='scaleX('+(.52+t*.48)+')'
        }
      }
    }
  })
}
