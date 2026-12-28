import { chapter, phase } from '../_core/chapter.mjs'
import { clamp, tau } from '../_core/motion.mjs'

export function mount(root, options = {}){
  return chapter(root,options,'spoke-count',({el,photo,stage,listen,win})=>{
    const total=clamp(Math.round(options.total??10),2,48)
    const value=clamp(Math.round(options.value??7),0,total)
    const label=options.format?.replaceAll('{value}',String(value)).replaceAll('{total}',String(total))||value+' in '+total
    if(options.photo) photo(options.photo,stage,'study-photo sc-photo')
    const shade=el('div','sc-shade',stage)
    shade.style.backgroundColor=options.shade||'rgba(2,20,14,.36)'
    const chart=el('div','sc-chart',stage)
    chart.style.setProperty('--accent',options.accent||'#f1ee27')
    stage.style.setProperty('--accent',options.accent||'#f1ee27')
    const circle=el('div','sc-circle',chart)
    circle.setAttribute('aria-hidden','true')
    const spokes=Array.from({length:total},(_,i)=>{
      const line=el('i','sc-spoke',circle)
      line.style.transform='rotate('+i*tau/total+'rad)'
      const fill=el('i','sc-fill',line)
      const dot=el('i','sc-mark',line)
      dot.style.width=Math.max(2,Math.min(5.5,120/total))+'%'
      return {line,fill,dot}
    })
    const marker=el('button','sc-label',chart,label)
    marker.type='button';marker.setAttribute('aria-label','Replay chart, '+label)
    const copy=el('div','sc-copy',stage)
    el('h2','sc-heading',copy,(options.title||'{ratio}').replaceAll('{ratio}',label))
    el('p','sc-note',copy,options.caption)
    if(options.source && /^https:\/\//.test(options.source.href)){
      const a=el('a','sc-source',copy,options.source.text)
      a.href=options.source.href;a.target='_blank';a.rel='noopener noreferrer'
    }
    const reduced=win.matchMedia('(prefers-reduced-motion: reduce)')
    let raf=0,start=null,replay=1
    function paint(t){
      for(const [i,{fill,dot}] of spokes.entries()){
        const amount=i<value?phase(t*value,i*.9,i*.9+1):0
        fill.style.transform='scaleY('+amount+')'
        dot.style.backgroundColor=amount>.84?'currentColor':'transparent'
      }
    }
    function run(t){
      if(start===null)start=t
      replay=clamp((t-start)/Math.max(100,options.duration||1150))
      if(reduced.matches)replay=1
      paint(replay)
      if(replay<1)raf=win.requestAnimationFrame(run)
      else start=null
    }
    function restart(){
      if(reduced.matches){paint(1);return}
      win.cancelAnimationFrame(raf);start=null
      raf=win.requestAnimationFrame(run)
    }
    listen(marker,'click',restart)
    if(!options.controlled && options.playOnMount!==false)restart()
    return {
      draw(p,still){
        if(start!==null){win.cancelAnimationFrame(raf);start=null}
        paint(still?1:phase(p,.08,.91))
      },
      dispose(){win.cancelAnimationFrame(raf)}
    }
  })
}
