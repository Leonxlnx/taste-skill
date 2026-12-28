export const meta = {
  id:'silk-whorl', title:'Silk whorl', kind:'transition',
  tags:['marbling','counterrotation','displacement'],
  use:'Carry two runway looks through the opposing curls of a marbled silk print.',
  interaction:'A fine selvedge travels down the fabric. Two eddies wind it in opposite directions, then let go.',
  ratio:1.55,
  defaults:{paper:'#211426', ink:'#fffbe4', accent:'#e31c45', twist:205, duration:1680}
}

let serial=0
export function mount(root,p,api) {
  const {from,to,svg,el}=api
  const id='silk-whorl-'+(++serial)
  api.css(`
    .silk,.crossing,.threads{position:absolute;inset:0}
    .threads{width:100%;height:100%;pointer-events:none;fill:none}
  `)
  const silk=el('div',{class:'silk'},root)
  silk.appendChild(from)
  const crossing=el('div',{class:'crossing'},silk)
  crossing.appendChild(to)
  const threads=svg('svg',{class:'threads','aria-hidden':'true'},silk)
  const lines=[p.paper,p.accent,p.ink,p.ink].map(stroke=>svg('path',{stroke},threads))
  const defs=svg('defs',{},svg('svg',{width:0,height:0,'aria-hidden':'true'},root))
  const filter=svg('filter',{id,x:0,y:0,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'},defs)
  const lookup=svg('feImage',{x:0,y:0,preserveAspectRatio:'none',result:'flow'},filter)
  const curl=svg('feDisplacementMap',{in:'SourceGraphic',in2:'flow',xChannelSelector:'R',yChannelSelector:'G'},filter)
  const turns=Math.max(0,Math.min(300,Number(p.twist)||0))*Math.PI/180
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  let w=1,h=1,last=0,strength=0

  // Store the inverse rotation of two ellipses once. The entire composition,
  // including the threads, passes through the same map during the handoff.
  function weave() {
    const cloth=el('canvas')
    const nx=cloth.width=Math.round(Math.min(384,Math.max(112,300*w/h)))
    const ny=cloth.height=Math.round(Math.min(360,Math.max(112,320*h/w)))
    const ctx=cloth.getContext('2d')
    const pixels=ctx.createImageData(nx,ny)
    const rx=Math.min(.243*w,.49*h),ry=Math.min(.465*h,.37*w)
    const offsets=new Float32Array(nx*ny*2)
    let reach=.01
    for(let j=0,k=0;j<ny;j++) for(let i=0;i<nx;i++,k+=2){
      const left=i<nx/2
      const x=((i+.5)/nx-(left ? .265 : .735))*w/rx
      const y=((j+.5)/ny-(left ? .47 : .53))*h/ry
      const r2=x*x+y*y
      if(r2>=1) continue
      const angle=(left?1:-1)*turns*(1-r2)**2
      const c=Math.cos(angle)-1,s=Math.sin(angle)
      const dx=rx*(x*c-y*s),dy=ry*(y*c+x*s)
      offsets[k]=dx
      offsets[k+1]=dy
      reach=Math.max(reach,Math.abs(dx),Math.abs(dy))
    }
    strength=reach*2
    for(let k=0;k<offsets.length;k+=2){
      pixels.data[2*k]=127.5+127.5*offsets[k]/reach
      pixels.data[2*k+1]=127.5+127.5*offsets[k+1]/reach
      pixels.data[2*k+3]=255
    }
    ctx.putImageData(pixels,0,0)
    for(const node of [filter,lookup]){
      node.setAttribute('width',w)
      node.setAttribute('height',h)
    }
    lookup.setAttribute('href',cloth.toDataURL())
  }

  function seek(t) {
    last=t
    from.inert=t>=.5
    to.inert=t<.5
    crossing.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?'0':'1'
    crossing.style.opacity=t===0?'0':'1'
    if(!t||t===1){
      silk.style.filter=silk.style.transform=crossing.style.clipPath='none'
      from.style.transform=to.style.transform='none'
      threads.style.visibility='hidden'
      crossing.style.background='transparent'
      return
    }
    const turn=ease(t/.48)*ease((1-t)/.52)
    const q=.26*t+.74*ease(t)
    const edge=h*q
    const unit=Math.max(.65,Math.min(w,h)*.003)
    silk.style.filter=turns?'url(#'+id+')':'none'
    silk.style.transform='scale('+(1+.045*turn)+')'
    curl.setAttribute('scale',strength*turn)
    from.style.transform='translateY('+6*turn+'%) scale('+(1+.135*turn)+')'
    to.style.transform='translateY('+(-4*turn)+'%) scale('+(1+.11*turn)+')'
    const track=y=>'M-2 '+y+'C'+w*.25+' '+(y-.12*h*turn)+' '+w*.75+' '+(y+.12*h*turn)+' '+(w+2)+' '+y
    crossing.style.clipPath='path("'+track(edge)+'V-2H-2Z")'
    crossing.style.background='var(--paper)'
    threads.style.visibility='visible'
    threads.style.opacity=String(ease(t/.13)*ease((1-t)/.13))
    lines.forEach((line,i)=>{
      line.setAttribute('d',track(edge+[-1.3,0,2.1,-7.7][i]*unit*turn))
      line.setAttribute('stroke-width',unit*[8.5,5,1.35,.9][i])
    })
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1)
    if(turns) weave()
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
