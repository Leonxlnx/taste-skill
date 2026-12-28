export const meta = {
  id:'copper-equinox', title:'Copper equinox', kind:'transition',
  tags:['planet','projection','orbit'],
  use:'Travel across a globe between two locations, calendars or seasons.',
  interaction:'The page bows into a sphere, turns inside a fine inclined ring and flattens into the next page.',
  ratio:1.6,
  defaults:{paper:'#0c151d', ink:'#fcf1d2', accent:'#e39864', inclination:-17, duration:2080}
}

let serial=0
export function mount(root,p,api) {
  const {svg,el,from,to}=api
  const id='equinox-globe-'+(++serial)
  const tilt=Math.max(-48,Math.min(48,Number(p.inclination)||0))
  api.css(`
    .orbit,.globe,.arc,.meridian,.hemispheres,.atmosphere{position:absolute;inset:0}
    .orbit,.arc,.atmosphere{pointer-events:none;width:100%;height:100%}
    .orbit,.arc{fill:none;overflow:visible}
    .meridian{overflow:hidden}
    .atmosphere{background:radial-gradient(circle var(--r) at center,
       transparent 60%,var(--accent) 93%,var(--ink) 99%,var(--paper) 101%);
       mix-blend-mode:screen}
    .globe::after{content:'';position:absolute;inset:0;pointer-events:none;
       background:radial-gradient(circle calc(1.34 * var(--r)) at
       calc(50% - .42 * var(--r)) calc(50% - .19 * var(--r)),
       transparent 32%,var(--paper) 100%);opacity:var(--shade)}
  `)
  const circles=kind=>svg('svg',{class:kind,'aria-hidden':'true'},root)
  const back=circles('orbit')
  const defs=svg('defs',{},back)
  const f=svg('filter',{id,x:0,y:0,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'},defs)
  const map=svg('feImage',{result:'longitude',x:0,y:0,preserveAspectRatio:'none'},f)
  const bend=svg('feDisplacementMap',{in:'SourceGraphic',in2:'longitude',xChannelSelector:'R',yChannelSelector:'G'},f)
  const globe=el('div',{class:'globe'},root)
  const meridian=el('div',{class:'meridian'},globe)
  const strip=el('div',{class:'hemispheres'},meridian)
  strip.appendChild(from)
  strip.appendChild(to)
  const air=el('div',{class:'atmosphere','aria-hidden':'true'},globe)
  const face=circles('arc')
  const rings=[back,face].map(layer=>[p.accent,p.ink,p.accent,p.ink].map(stroke=>svg('path',{stroke},layer)))
  let w=1,h=1,r=1,last=0
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  const angle=x=>2*Math.asin(Math.min(1,Math.max(-1,x)))/Math.PI

  function project(){
    const c=el('canvas')
    const nx=c.width=Math.min(520,Math.ceil(126*w/r)),ny=c.height=Math.min(460,Math.ceil(126*h/r))
    const ctx=c.getContext('2d')
    const field=ctx.createImageData(nx,ny)
    // Inverse orthographic projection. Feather the map just outside the
    // horizon while the circular cut is still wider than the globe.
    for(let j=0,k=0;j<ny;j++){
      const v=((j+.5)/ny-.5)*h/r
      const latitude=Math.sqrt(Math.max(.003,1-v*v))
      for(let i=0;i<nx;i++,k+=4){
        const u=((i+.5)/nx-.5)*w/r
        const radial=u*u+v*v
        const weight=1-ease((radial-1)*3)
        field.data[k]=127.5+124*weight*(angle(u/latitude)-u)
        field.data[k+1]=127.5+124*weight*(angle(v)-v)
        field.data[k+3]=255
      }
    }
    ctx.putImageData(field,0,0)
    for(const node of [map,f]){
      node.setAttribute('width',w)
      node.setAttribute('height',h)
    }
    map.setAttribute('href',c.toDataURL())
    globe.style.setProperty('--r',r+'px')
  }

  function seek(t){
    last=t
    from.inert=t>=.5
    to.inert=t<.5
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    if(!t||t===1){
      globe.style.clipPath=globe.style.transform=meridian.style.filter='none'
      strip.style.transform=to.style.transform='none'
      globe.style.setProperty('--shade',0)
      globe.style.background=to.style.background='transparent'
      face.style.opacity=back.style.opacity=air.style.opacity='0'
      return
    }
    const tight=ease(t/.325)*ease((1-t)/.325)
    const glint=ease((t-.155)/.19)*ease((.845-t)/.19)
    const radius=r+(.51*Math.hypot(w,h)-r)*(1-tight)
    const axis=tilt*tight
    const part=r/w
    const q=t<.3?(.5-part)*ease(t/.3):t>.7?1-(.5-part)*ease((1-t)/.3):
      .5+part*(2*ease((t-.3)/.4)-1)
    globe.style.clipPath='circle('+radius+'px at center)'
    globe.style.transform='rotate('+axis+'deg) scale('+(1+.193*Math.sin(Math.PI*tight))+')'
    globe.style.background=to.style.background='var(--paper)'
    globe.style.setProperty('--shade',.91*tight)
    strip.style.transform='translateX('+(-100*q)+'%)'
    to.style.transform='translateX(calc(100% - .6px))'
    meridian.style.filter='url(#'+id+')'
    bend.setAttribute('scale',r*255/124*tight)
    air.style.opacity=String(.66*tight**4)
    back.style.opacity=face.style.opacity=String(glint)
    for(let side=0;side<2;side++) {
      const layer=side?face:back
      const y=.18+.035*Math.sin((t-.4)*6)
      const spread=.94+.085*Math.sin(Math.PI*t)
      layer.style.transform='rotate('+axis+'deg)'
      rings[side].forEach((arc,i)=>{
        const a=[1.43,1.52,1.556,1.72][i]*r*spread,b=y*a
        arc.setAttribute('d','M'+(w*.5-a)+' '+(h*.5)+'a'+a+' '+b+' 0 0 '+(side?0:1)+' '+(2*a)+' 0')
        arc.setAttribute('stroke-width',Math.max(.5,r*[.008,.044,.008,.003][i]))
        arc.setAttribute('opacity',[.72,.87,1,.68][i])
      })
    }
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1)
    r=.405*Math.min(w,h)
    project()
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
