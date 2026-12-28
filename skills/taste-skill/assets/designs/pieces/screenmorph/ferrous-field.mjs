export const meta = {
  id:'ferrous-field', title:'Ferrous field', kind:'transition',
  tags:['ferrofluid','liquid metal','magnetism'],
  use:'Open an editorial portrait or a jewellery detail through a film of magnetic ink.',
  interaction:'A magnetic pole pulls the first image inward. A crown of mirrored spikes rises, twists, then recedes around the second image.',
  ratio:1.48,
  defaults:{paper:'#0d0a15',ink:'#fffdf0',accent:'#afb9de',poles:19,duration:1850}
}

let serial=0
export function mount(root,p,api) {
  const {el,svg,from,to}=api
  const id='ferrous-field-'+(++serial)
  const count=Math.max(9,Math.min(31,Math.round(Number(p.poles)||19)))
  api.css(`
    .pool,.metal{position:absolute;inset:0}
    .metal{width:100%;height:100%;pointer-events:none;stroke-linejoin:round}
  `)
  const pool=el('div',{class:'pool'},root)
  pool.appendChild(from)
  const metal=svg('svg',{class:'metal','aria-hidden':'true'},root)
  const defs=svg('defs',{},metal)
  const filter=svg('filter',{id,x:0,y:0,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'},defs)
  const map=svg('feImage',{result:'flux',x:0,y:0,preserveAspectRatio:'none'},filter)
  const attraction=svg('feDisplacementMap',{in:'SourceGraphic',in2:'flux',xChannelSelector:'R',yChannelSelector:'G'},filter)
  const chrome=svg('linearGradient',{id:id+'-chrome',x1:'0%',x2:'90%',y1:'0%',y2:'100%'},defs)
  const stops=[[0,p.paper],[.14,p.accent],[.23,p.ink],[.257,p.paper],
    [.36,p.accent],[.437,p.ink],[.45,p.paper],[.63,p.paper],[.67,p.ink],[.735,p.accent],[.94,p.paper],[1,p.ink]]
  for(const [offset,color] of stops)svg('stop',{offset,'stop-color':color},chrome)
  const band=svg('path',{fill:'url(#'+id+'-chrome)','fill-rule':'evenodd',stroke:p.paper},metal)
  const lip=svg('path',{fill:p.paper,'fill-rule':'evenodd'},metal)
  const fillet=svg('path',{fill:p.ink,'fill-opacity':'.86'},metal)
  const silver=svg('path',{fill:'none',stroke:p.accent},metal)
  const rim=svg('path',{fill:'none',stroke:p.ink},metal)
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  let w=1,h=1,last=0,unit=1

  function polarise(){
    const c=el('canvas')
    const nx=c.width=Math.max(112,Math.round(330*w/Math.max(w,h)))
    const ny=c.height=Math.max(112,Math.round(330*h/Math.max(w,h)))
    const g=c.getContext('2d')
    const pixels=g.createImageData(nx,ny)
    for(let i=0,k=0;i<ny;i++)for(let j=0;j<nx;j++,k+=4){
      const x=((j+.5)/nx-.5)*w/unit
      const y=((i+.5)/ny-.5)*h/unit
      const r=Math.hypot(x,y)
      const theta=Math.atan2(y,x)
      const radial=ease(r/.19)*Math.exp(-2.8*r*r)
      const ridge=.71+.24*Math.cos(count*theta)+.05*Math.cos(count*2*theta)
      const mag=127*radial*ridge
      pixels.data[k]=127.5-mag*Math.cos(theta+.155)
      pixels.data[k+1]=127.5-mag*Math.sin(theta+.155)
      pixels.data[k+3]=255
    }
    g.putImageData(pixels,0,0)
    for(const n of [filter,map]){
      n.setAttribute('width',w)
      n.setAttribute('height',h)
    }
    map.setAttribute('href',c.toDataURL())
  }

  function seek(t){
    last=t
    from.inert=t>=.58
    to.inert=t<.58
    pool.style.pointerEvents=from.inert?'none':'auto'
    pool.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    if(!t||t===1){
      from.style.filter=pool.style.clipPath=to.style.transform='none'
      metal.style.opacity='0'
      pool.style.background='transparent'
      return
    }
    const charge=ease(t/.398)*ease((1-t)/.327)
    const release=ease((t-.495)/.448)
    const rise=ease((t-.058)/.558)
    const radius=.321*unit*rise+.56*Math.hypot(w,h)*release
    const scale=charge*Math.min(.159*unit,radius*.64)
    const width=Math.min(radius*.325,.051*unit*charge)
    const phase=.58*ease(t)-.44*Math.sin(Math.PI*t)
    const step=Math.PI*2/count
    const point=(i,r)=>{
      const theta=step*i+phase
      return (w*.5+r*Math.cos(theta)).toFixed(2)+' '+(h*.5+r*Math.sin(theta)).toFixed(2)
    }
    let sparks='',outer='',inside='',inner=''
    for(let i=0;i<count;i++){
      const load=.724+.185*Math.sin(i*12*Math.PI/count+14*t)+.091*Math.sin(i*6*Math.PI/count-7*t)
      const tip=scale*load
      // Cubic shoulders meet a short rounded apex. The inner meniscus
      // follows the cones more slowly than their polished outside edge.
      const lobe=(base,height)=>{
        const high=base+height
        return (i?'':'M'+point(-.5,base))+
          'C'+point(i-.13,base)+' '+point(i-.115,high)+' '+point(i,high)+
          'C'+point(i+.115,high)+' '+point(i+.165,base)+' '+point(i+.5,base)
      }
      outer+=lobe(radius+width,tip)
      inside+=lobe(radius+.34*width,tip*.71)
      inner+=lobe(radius,tip*.6)
      const side=Math.sin(step*i+phase-.8)<0?1:-1
      sparks+='M'+point(i+.026*side,radius+width+tip*.94)+
        'Q'+point(i+.154*side,radius+width+tip*.58)+' '+point(i+.25*side,radius+width+tip*.145)+
        'Q'+point(i+.124*side,radius+width+tip*.36)+' '+point(i+.026*side,radius+width+tip*.94)+'Z'
    }
    outer+='Z';inside+='Z';inner+='Z'
    const frame='M-1 -1H'+(w+1)+'V'+(h+1)+'H-1Z'
    pool.style.clipPath='path(evenodd, "'+frame+inner+'")'
    pool.style.background='var(--paper)'
    from.style.filter='url(#'+id+')'
    attraction.setAttribute('scale',.391*unit*charge)
    to.style.transform='scale('+(1+.255*(1-release))+')'
    chrome.setAttribute('gradientTransform','rotate('+(123*t)+' .5 .5)')
    band.setAttribute('d',outer+inside)
    lip.setAttribute('d',inside+inner)
    silver.setAttribute('d',inside)
    rim.setAttribute('d',inner)
    fillet.setAttribute('d',sparks)
    const line=Math.max(.56,unit*.0018)
    band.setAttribute('stroke-width',line*2.7)
    silver.setAttribute('stroke-width',line*1.12)
    rim.setAttribute('stroke-width',line*.83)
    metal.style.opacity=String(ease((t-.06)/.145)*ease((.935-t)/.205))
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1)
    unit=Math.min(w,h)
    polarise()
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
