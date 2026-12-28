export const meta = {
  id:'venturi-throat', title:'Venturi throat', kind:'transition',
  tags:['compression','velocity','streamlines'],
  use:'Accelerate a sports edit through a narrow channel and let the next shot breathe.',
  interaction:'Two walls squeeze the moving strip into a narrow throat. The splice races through and the walls spring apart.',
  ratio:1.75,
  defaults:{paper:'#0b0921', ink:'#fcfadd', accent:'#dfeb59', aperture:18, duration:1420}
}

let serial=0
export function mount(root,p,api) {
  const {el,svg,from,to}=api
  const id='venturi-'+(++serial)
  const neck=Math.max(.096,Math.min(.6,(Number(p.aperture)||18)*.01))
  const slope=1/neck-1
  const falloff=u=>slope*Math.exp(-46*u*u)
  api.css(`
    .duct,.film,.flow,.streamlines{position:absolute;inset:0}
    .film{overflow:hidden}
    .streamlines{width:100%;height:100%;fill:none;stroke-linejoin:round;pointer-events:none}
  `)
  const duct=el('div',{class:'duct'},root)
  const film=el('div',{class:'film'},duct)
  const flow=el('div',{class:'flow'},film)
  flow.appendChild(from)
  flow.appendChild(to)
  const svgLayer=svg('svg',{class:'streamlines','aria-hidden':'true'},root)
  const defs=svg('defs',{},svgLayer)
  const f=svg('filter',{id,x:0,y:0,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'},defs)
  const map=svg('feImage',{result:'pressure',y:0,preserveAspectRatio:'none'},f)
  const pull=svg('feDisplacementMap',{in:'SourceGraphic',in2:'pressure',xChannelSelector:'R',yChannelSelector:'G'},f)
  const rails=Array.from({length:7},(_,i)=>svg('path',{
    stroke:i===0||i===4?p.accent:p.ink,
    'stroke-opacity':i===0?1:1-.083*i
  },svgLayer))
  let w=1,h=1,last=0
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

  function windTunnel(){
    const atlas=el('canvas')
    const nx=atlas.width=230,ny=atlas.height=208
    const ctx=atlas.getContext('2d')
    const field=ctx.createImageData(nx,ny)
    for(let i=0;i<nx;i++){
      const force=falloff(((i+.5)/nx-.5)*1.32)
      for(let j=0;j<ny;j++){
        const d=((j+.5)/ny-.5)*force
        const k=4*(i+nx*j)
        field.data[k]=127.5
        field.data[k+1]=127.5+255*d
        field.data[k+3]=255
      }
    }
    ctx.putImageData(field,0,0)
    f.setAttribute('width',w)
    f.setAttribute('height',h)
    map.setAttribute('width',1.32*w)
    map.setAttribute('height',h)
    map.setAttribute('href',atlas.toDataURL())
  }

  function seek(t){
    last=t
    from.inert=t>=.5
    to.inert=t<.5
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    if(!t||t===1){
      duct.style.clipPath=film.style.filter=flow.style.transform=to.style.transform='none'
      film.style.background=to.style.background='transparent'
      svgLayer.style.opacity='0'
      return
    }
    const charge=ease(t/.395)*ease((1-t)/.413)
    const head=ease((t-.186)/.628)
    const x0=.5+.118*Math.sin((.5-t)*4.8)
    const unit=Math.max(.6,Math.min(w,h)*.003)
    // The map's signed green channel saturates at ±0.5. The boundary
    // follows the inverse of that same piecewise compression curve.
    const edge=[]
    for(let i=0;i<=100;i++){
      const k=falloff(.01*i-x0)
      const extent=Math.max(1-charge,1/(1+charge*k))
      edge.push(.5*h*(1-extent))
    }
    const points=(side,amount)=>{
      let path=''
      for(let n=0;n<edge.length;n++){
        const i=side===1?n:100-n
        const x=i*w*.01,y=edge[i]*amount
        path+=(n?'L':'M')+x.toFixed(2)+' '+(side===1?y:h-y).toFixed(2)
      }
      return path
    }
    const top=points(1,1),bottom=points(-1,1)
    duct.style.clipPath='path("'+top+'L'+bottom.slice(1)+'Z")'
    map.setAttribute('x',(x0-.66)*w)
    pull.setAttribute('scale',charge*h)
    film.style.filter='url(#'+id+')'
    film.style.background=to.style.background='var(--paper)'
    flow.style.transform='translateX('+(-100*head)+'%)'
    to.style.transform='translateX(calc(100% - 1px))'
    rails.forEach((path,i)=>{
      const shift=i===0?0:.013+i*i*.0235
      path.setAttribute('d',i===0?top+bottom:points(1,1-shift)+points(-1,1-shift))
      path.setAttribute('stroke-width',unit*(i===0?3.3:i===4?1.4:.58))
    })
    svgLayer.style.opacity=String(ease(t/.17)*ease((1-t)/.19))
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1)
    windTunnel()
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
