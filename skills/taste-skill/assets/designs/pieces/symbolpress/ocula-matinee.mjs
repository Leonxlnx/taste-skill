export const meta = {
  id:'ocula-matinee',title:'Ocula matinée',kind:'component',
  tags:['cinema','screenings','iris','prints','marquee'],
  use:'Browse screenings or a moving-image programme through a cinema’s winged lens.',
  interaction:'Move horizontally to pan the print. Click for the next screening, or use either arrow.',
  ratio:1.75,
  defaults:{paper:'#160f19',ink:'#f7e9bc',accent:'#ea4c3a',font:'"Unbounded","Arial Black",sans-serif',
    text:'OCULA',titles:['Rain Below the Mountain','Drum Bridge','Fireworks at Ryōgoku'],
    times:['16:00','18:15','20:45'],images:['@woodcut/0','@woodcut/5','@woodcut/9'],duration:1510}
}
export function mount(root,p,api){
  api.css(`
    .scope{position:absolute;inset:0;display:block;width:100%;height:100%;background:none;border:0;padding:0;cursor:e-resize;touch-action:manipulation}
    .scope:focus-visible{outline-offset:-6px}
    svg{width:100%;height:100%;display:block}
  `)
  const control=api.el('button',{class:'scope',type:'button'},root)
  const svg=api.svg('svg',{'aria-hidden':'true',fill:'currentColor'},control)
  const defs=api.svg('defs',{},svg)
  const aperture=api.svg('path',{},api.svg('clipPath',{id:'ocula-eye'},defs))
  const frame=api.svg('g',{},svg)
  const flanks=[-1,1].map(side=>{
    const g=api.svg('g',{transform:`scale(${side} 1)`},frame)
    return Array.from({length:6},(_,i)=>api.svg('path',{fill:i===5?'currentColor':'var(--accent)'},g))
  })
  const opening=api.svg('g',{'clip-path':'url(#ocula-eye)'},frame)
  api.svg('rect',{x:-480,y:-258,width:960,height:516,fill:'var(--accent)'},opening)
  const photo=api.svg('image',{x:-464,y:-245,width:928,height:490,preserveAspectRatio:'xMidYMid slice'},opening)
  const lens=api.svg('path',{fill:'var(--paper)','fill-rule':'evenodd'},frame)
  const pupil=api.svg('path',{fill:'currentColor'},frame)
  const star=api.svg('path',{fill:'var(--paper)',d:'M0 -63C4 -18 13 -4 54 0C13 4 4 18 0 63C-4 18 -13 4 -54 0C-13 -4 -4 -18 0 -63Z'},frame)
  const brand=api.svg('text',{'font-weight':'800','text-anchor':'middle','letter-spacing':'.09em'},svg,p.text)
  const bill=api.svg('g',{'text-anchor':'middle','font-family':'"Newsreader",Georgia,serif'},svg)
  const title=api.svg('text',{'letter-spacing':'-.04em'},bill)
  const time=api.svg('text',{'font-family':'"IBM Plex Mono",monospace','font-weight':'500','letter-spacing':'.04em',fill:'var(--accent)'},bill)
  const count=Math.max(1,p.images.length,p.titles?.length||0)
  let current=-1,from=0,sign=1,pan=0,phase=0,portrait=false
  function select(index){
    if(index===current)return
    current=index
    if(p.images.length)photo.setAttribute('href',p.images[index%p.images.length])
    time.textContent=String(p.times?.[index]||'')
    title.textContent=String(p.titles?.[index]||'')
    control.setAttribute('aria-label',[p.text,title.textContent,time.textContent,'Next screening'].join('. '))
  }
  // Opposed sectors of an anamorphic iris. The farther vanes shut last.
  function draw(t){
    phase=t
    const a=2*Math.PI*t, q=Math.sin(Math.PI*t)
    const close=q**4, radius=portrait?398:379
    const height=portrait?230:196
    const y=height*(1-.998*close)
    select((from+(t<.5?0:sign)+count)%count)
    for(const flank of flanks)flank.forEach((v,i)=>{
      const r=radius+22+i*41
      const rx=r*(1-.125*close)
      const lift=Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.022*i)/.89)))**4
      const ry=(height+17-i*7)*(1-.61*lift)
      const inset=(i===5?9:25)+7*lift
      const tip=rx+inset*1.35
      v.setAttribute('d',`M${rx*.236} ${-ry} Q${rx*.866} ${-ry*.806} ${rx} 0 Q${rx*.866} ${ry*.806} ${rx*.236} ${ry} Q${rx*.88+inset} ${ry*.75} ${tip} 0 Q${rx*.88+inset} ${-ry*.75} ${rx*.236} ${-ry}Z`)
    })
    aperture.setAttribute('d',`M${-radius} 0 C${-radius*.5} ${-y*1.335} ${radius*.5} ${-y*1.335} ${radius} 0 C${radius*.5} ${y*1.335} ${-radius*.5} ${y*1.335} ${-radius} 0Z`)
    photo.setAttribute('transform',`translate(${-36*pan+22*Math.sin(a)*sign} 0) scale(${1+close*.24})`)
    const x=pan*88+74*Math.sin(a)*sign
    const open=1-.46*close
    const shape=`translate(${x} 0) scale(1 ${open})`
    lens.setAttribute('transform',shape)
    pupil.setAttribute('transform',shape)
    star.setAttribute('transform',shape+` rotate(${180*t*sign})`)
    lens.setAttribute('d','M-99 0A99 99 0 1 1 99 0A99 99 0 1 1 -99 0M-91 0A91 91 0 1 1 91 0A91 91 0 1 1 -91 0')
    pupil.setAttribute('d','M-78 0A78 78 0 1 1 78 0A78 78 0 1 1 -78 0')
    brand.setAttribute('font-size',Math.min(portrait?110:74,765/Math.max(1,String(p.text).length*.96)))
    brand.setAttribute('transform',`translate(0 ${(portrait?-337:-257)+10*close}) scale(${1+.11*close} 1)`)
    const y0=portrait?365:294
    bill.setAttribute('transform',`translate(0 ${y0-34*Math.sin(a)})`)
    bill.setAttribute('opacity',1-close**8)
    title.setAttribute('font-size',Math.min(portrait?71:57,895/Math.max(1,title.textContent.length*.53)))
    time.setAttribute('font-size',Math.min(portrait?45:33,840/Math.max(1,time.textContent.length*.64)))
    time.setAttribute('y',portrait?86:57)
  }
  function change(dir,emit){
    from=current;sign=dir
    api.tween(p.duration,draw)
    if(emit)root.dispatchEvent(new CustomEvent('select',{detail:{index:(from+dir+count)%count},bubbles:true,composed:true}))
  }
  function seek(t){from=0;sign=1;pan=0;draw(t)}
  api.resize((w,h)=>{
    portrait=w<1.12*h
    svg.setAttribute('viewBox',portrait?'-546 -551 1092 1102':'-681 -391 1362 796')
    draw(phase)
  })
  api.on(control,'pointermove',e=>{
    if(api.reduced||e.pointerType==='touch')return
    const b=control.getBoundingClientRect()
    pan=2*(e.clientX-b.left)/Math.max(b.width,1)-1
    draw(phase)
  })
  api.on(control,'pointerleave',()=>{pan=0;draw(phase)})
  api.on(control,'click',()=>change(1,true))
  api.on(control,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();change(e.key==='ArrowRight'?1:-1,true)
    }
  })
  return {seek,play:()=>change(1,false)}
}
