export const meta = {
  id:'deckle-break', title:'Deckle break', kind:'transition',
  tags:['tear','paper','collage'],
  use:'Rip open a poster through the middle to expose a second print.',
  interaction:'Scrub to tear from the left edge and prise the paper apart.',
  ratio:1.67, defaults:{paper:'#faf7ef',ink:'#211918',accent:'#c9bfb1',duration:1280}
}

export function mount(root,p,api){
  const {from,to}=api
  api.css(`
    .fibres,.cut-shadow{position:absolute;inset:0;pointer-events:none}
    .fibres{z-index:2;background:repeating-linear-gradient(86deg,var(--paper) 0 1px,
      color-mix(in srgb,var(--accent) 23%,var(--paper)) 1.4px 2.8px)}
    .cut-shadow{z-index:4;filter:blur(.89cqmin)}
    .cut-shadow i{position:absolute;inset:0;transform:translateY(.29cqmin);
      background:color-mix(in srgb,var(--ink) 53%,transparent)}
  `)
  from.style.zIndex='0'
  to.style.zIndex='3'
  const shadow=api.el('div',{class:'cut-shadow','aria-hidden':'true'},root)
  const cast=api.el('i',{},shadow)
  const paper=api.el('div',{class:'fibres','aria-hidden':'true'},root)
  const cap=u=>Math.max(0,Math.min(1,u))
  function ease(u){u=cap(u);return u*u*(3-2*u)}
  // The fibres keep the same positions and thickness on each pass through time.
  const edge=Array.from({length:157},(_,i)=>{
    const x=i/156
    const rough=Math.sin(i*84.781+9)*Math.cos(i*172.1)+Math.sin(i*1.93)*.4
    const y=49+3.1*Math.sin(x*5+.5)+1.4*Math.cos(x*16)+.56*Math.sin(x*43)+.78*rough
    return {x,y,rough,fray:.61+.6*Math.sin(i*4.92)**4+.26*Math.cos(i*.88)}
  })
  function seek(t){
    from.inert=t>=.5
    to.inert=t<.5
    t=cap(t)
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    paper.hidden=shadow.hidden=t===0||t===1
    if(t===0||t===1){
      to.style.clipPath='none'
      return
    }
    const tip=1.09*ease(t/.58)
    const upper=[],lower=[],outerTop=[],outerBase=[]
    const point=(x,y)=>(100*x).toFixed(3)+'% '+y.toFixed(3)+'%'
    for(const {x,y,rough,fray} of edge){
      if(x>tip){
        const end=point(tip,y)
        upper.push(end)
        outerTop.push(end)
        break
      }
      const advance=cap((tip-x)*12)
      const tension=Math.sqrt(advance)*(.8+6*Math.max(0,tip-x))
      const lift=ease((t-.31-.14*x)/.53)
      const fall=ease((t-.37-.13*x)/.5)
      const top=y-tension-56*lift*(1+.05*Math.sin(5*x))
      const base=y+tension*.83+58*fall*(1-.05*Math.cos(8*x))+.31*rough*advance
      const lip=fray*Math.sqrt(advance)
      upper.push(point(x,top))
      lower.push(point(x,base))
      outerTop.push(point(x,top-lip))
      outerBase.push(point(x,base+lip*(1.16+.2*rough)))
    }
    const opening=upper.concat(lower.reverse()).join(',')
    to.style.clipPath=shadow.style.clipPath='polygon('+opening+')'
    paper.style.clipPath='polygon('+outerTop.concat(outerBase.reverse()).join(',')+')'
    // Blur the negative space and keep only the shadow that falls inside the tear.
    cast.style.clipPath='polygon(evenodd,-10% -30%,110% -30%,110% 130%,-10% 130%,-10% -30%,'+opening+','+upper[0]+')'
    shadow.style.opacity=String(Math.min(1,t*20,(1-t)*12))
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
