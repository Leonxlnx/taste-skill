export const meta = {
  id:'streak-camera', title:'Streak camera', kind:'transition',
  tags:['slit scan','photo finish','pixel stretching'],
  use:'Cut between fast subjects with a moving strip of colour sampled directly from both live views.',
  interaction:'A vertical reading head runs across the image. Fine bands hold individual samples for different lengths of time, then snap back into focus.',
  ratio:1.82,
  defaults:{paper:'#0d0a11',ink:'#f7ffde',accent:'#fe4364',streak:25,duration:1140}
}

let serial=0
export function mount(root,p,api) {
  const {el,svg,from,to}=api
  const id='streak-camera-'+(++serial)
  const reach=Math.max(.08,Math.min(.38,(Number(p.streak)||25)/100))
  api.css(`
    .race,.after,.slit{position:absolute;inset:0}
    .race{overflow:hidden}
    .slit{pointer-events:none;right:auto;width:1px;
      background:linear-gradient(to bottom,var(--ink) 0 11%,var(--accent) 11% 19%,
      var(--paper) 19% 46%,var(--ink) 46% 52%,transparent 52% 85%,var(--accent) 85%)}
  `)
  const race=el('div',{class:'race'},root)
  race.appendChild(from)
  const after=el('div',{class:'after'},race)
  after.appendChild(to)
  const slit=el('div',{class:'slit','aria-hidden':'true'},race)
  const defs=svg('defs',{},svg('svg',{width:0,height:0,'aria-hidden':'true'},root))
  const f=svg('filter',{id,x:0,y:0,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'},defs)
  const head=svg('feImage',{result:'gate',y:0,preserveAspectRatio:'none'},f)
  const expose=svg('feDisplacementMap',{in:'SourceGraphic',in2:'gate',xChannelSelector:'R',yChannelSelector:'G'},f)
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  let w=1,h=1,last=0

  function program(){
    const atlas=el('canvas')
    const nx=atlas.width=320,ny=atlas.height=Math.max(124,Math.min(390,Math.round(h*.54)))
    const g=atlas.getContext('2d')
    const code=g.createImageData(nx,ny)
    let seed=9421
    const noise=()=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      return seed/4294967296
    }
    // Within each held interval the gradient cancels the screen-space
    // pixel advance. Both ends of the interval ease back to normal speed.
    for(let j=0,k=0;j<ny;j++){
      const y=(j+.5)/ny
      const wave=Math.sin(23*y)+.44*Math.sin(47*y+1)
      const hold=.48+.135*wave+.307*noise()
      const delay=.21+.71*noise()
      const side=noise()>.48?1:-1
      const sample=side*reach*(.012+.148*noise()**2)
      const headroom=noise()*.05
      for(let i=0;i<nx;i++,k+=4){
        const x=2*(i+.5)/nx-1
        const local=x/reach
        const extent=local<0?hold*(1-headroom):delay
        const taper=ease((extent-Math.abs(local))/.047)
        const offset=(sample-.994*x)*taper
        code.data[k]=127.5+127.5*offset/(1.18*reach)
        code.data[k+1]=127.5
        code.data[k+3]=255
      }
    }
    g.putImageData(code,0,0)
    head.setAttribute('href',atlas.toDataURL())
    head.setAttribute('width',w*2)
    head.setAttribute('height',h)
    f.setAttribute('width',w)
    f.setAttribute('height',h)
  }

  function seek(t){
    last=t
    from.inert=t>=.5
    to.inert=t<.5
    after.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?'0':'1'
    after.style.opacity=t===0?'0':'1'
    if(!t||t===1){
      race.style.filter=race.style.transform=after.style.clipPath='none'
      from.style.transform=to.style.transform='none'
      slit.style.opacity='0'
      after.style.background='transparent'
      return
    }
    const progress=.29*t+.71*ease(t)
    const power=ease(t/.245)*ease((1-t)/.255)
    const position=progress*w
    race.style.filter='url(#'+id+')'
    race.style.transform='scale('+(1+.018*power)+')'
    expose.setAttribute('scale',power*2.36*reach*w)
    head.setAttribute('x',position-w)
    slit.style.left=position+'px'
    slit.style.opacity=String(power*.58)
    after.style.clipPath='inset(0 '+(100-100*progress)+'% 0 0)'
    after.style.background='var(--paper)'
    from.style.transform='scaleX('+(1+.132*power)+') translateX('+5.4*power+'%)'
    to.style.transform='scaleX('+(1+.11*power)+') translateX('+(-4.4*power)+'%)'
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1)
    program()
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
