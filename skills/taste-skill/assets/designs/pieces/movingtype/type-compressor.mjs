export const meta = {
  id:'type-compressor', title:'Type compressor', kind:'transition',
  tags:['wordmark','elastic','condensed','sports'],
  use:'Cut between lookbook spreads with a flexible wordmark.',
  interaction:'A word buckles between the two layouts. Each letter takes the pressure in turn.',
  ratio:1.75, defaults:{paper:'#d1fc36',ink:'#171928',accent:'#6638df',font:'Archivo, Arial Black, sans-serif',text:'FLEX',duration:1380}
}

export function mount(root,p,api) {
  const {from,to}=api
  const letters=Array.from(String(p.text||'FLEX').toUpperCase().trim()||'FLEX').slice(0,14)
  api.css('.press{position:absolute;top:0;left:0;transform-origin:0 0;overflow:hidden;pointer-events:none;z-index:2}.press text{font:900 121px var(--font);letter-spacing:-.03em}')
  const frame=api.svg('svg',{class:'press','aria-hidden':true},root)
  const sorts=letters.map((letter,i)=>{
    const holder=api.svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none'},frame)
    api.svg('text',{x:0,y:92,textLength:98,lengthAdjust:'spacingAndGlyphs',fill:i===letters.length-1?'var(--accent)':'var(--ink)'},holder,letter)
    return holder
  })
  let last=0,vertical=false,length=1,breadth=1
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function seek(t) {
    last=t
    // Separate arrival and departure speeds keep a sliver of both scenes in the lockup.
    const delay=.23+.09*Math.min(1.5,.45*sorts.length*breadth/length)
    const lead=smooth(t/(1-delay)), trail=smooth((t-delay)/(1-delay))
    const gap=lead-trail
    const front=(1-lead)*length
    const factors=sorts.map((_,i)=>{
      const d=(i+.5)/sorts.length-(1.26*t-.13)
      return .94+.82*Math.exp(-d*d*13)
    })
    const total=factors.reduce((a,b)=>a+b,0)
    const strain=Math.sin(Math.PI*t)
    const offset=Math.min(.09*gap*length,.03*breadth)
    let pos=front+offset
    for(const [i,sort] of sorts.entries()) {
      const advance=(gap*length-2*offset)*factors[i]/total
      const spring=Math.sin(t*7-i*.78)
      const height=breadth*(.803+.118*spring*strain)
      sort.setAttribute('x',pos)
      sort.setAttribute('width',advance)
      sort.setAttribute('y',(breadth-height)/2+(spring*strain*.031-.012)*breadth)
      sort.setAttribute('height',height)
      pos+=advance
    }
    const a=lead*100,b=(1-trail)*100
    from.style.clipPath=t===0?'none':vertical?'inset('+a+'% 0 0 0)':'inset(0 '+a+'% 0 0)'
    to.style.clipPath=t===1?'none':vertical?'inset(0 0 '+b+'% 0)':'inset(0 0 0 '+b+'%)'
    from.style.visibility=lead===1?'hidden':'visible'
    to.style.visibility=trail===0?'hidden':'visible'
    from.inert=t>=.5
    to.inert=t<.5
    frame.style.display=gap>0?'block':'none'
  }
  api.resize((w,h)=>{
    vertical=h>w
    length=Math.max(1,w,h)
    breadth=Math.max(1,Math.min(w,h))
    frame.setAttribute('width',length)
    frame.setAttribute('height',breadth)
    frame.style.transform=vertical?'translateY('+length+'px) rotate(-90deg)':'none'
    seek(last)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
