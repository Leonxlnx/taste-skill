export const meta = {
  id:'knotted-skein', title:'Knotted skein', kind:'transition',
  tags:['trefoil','cord','embroidery'],
  use:'Thread a second print through a botanical or textile study.',
  interaction:'A loop of the new print weaves over and under itself. Its three lobes swell until the loop fills the frame.',
  ratio:1.41,
  defaults:{paper:'#210f23', ink:'#fffac8', accent:'#df5c87', cord:7, duration:2030}
}

let serial=0
export function mount(root,p,api) {
  const {el,svg,from,to}=api
  const filterId='knot-pull-'+(++serial)
  api.css(`
    .cord,.tack,.overpass{position:absolute;inset:0}
    .tack,.overpass{pointer-events:none;width:100%;height:100%;
      fill:none;stroke-linecap:round;stroke-linejoin:round}
  `)
  const art=cls=>svg('svg',{class:cls,'aria-hidden':'true'},root)
  const backing=art('tack')
  const strokes=[p.paper,p.accent,p.ink,p.paper].map(stroke=>svg('path',{stroke},backing))
  const cord=el('div',{class:'cord'},root)
  cord.appendChild(to)
  const face=art('overpass')
  const passes=[p.paper,p.accent,p.ink].map(stroke=>svg('path',{stroke},face))
  const defs=svg('defs',{},backing)
  const filter=svg('filter',{id:filterId,x:0,y:0,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'},defs)
  const grain=svg('feImage',{result:'pull',x:0,y:0,preserveAspectRatio:'none'},filter)
  const draw=svg('feDisplacementMap',{in:'SourceGraphic',in2:'pull',xChannelSelector:'R',yChannelSelector:'G'},filter)
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  const gauge=Math.max(.035,Math.min(.11,(Number(p.cord)||7)*.01))
  const point=(x,y)=>x.toFixed(2)+' '+y.toFixed(2)
  const count=96
  let w=1,h=1,last=0,unit=1,route=[]

  function stitch(t){
    const theta=2*Math.PI*t
    const a=theta*2
    const x=(Math.sin(theta)+2*Math.sin(a))/2.74
    const y=(Math.cos(theta)-2*Math.cos(a)+.47)/2.54
    return [w*(.5+.343*x),h*(.5+.349*y)]
  }

  function gather(){
    route=Array.from({length:count+1},(_,i)=>stitch(i/count))
    const c=el('canvas')
    const nx=c.width=148,ny=c.height=124
    const ctx=c.getContext('2d')
    const field=ctx.createImageData(nx,ny)
    const reach=unit*.18
    // Nearest fibres bend towards the route. No photograph is sampled.
    for(let i=0,k=0;i<ny;i++)for(let j=0;j<nx;j++,k+=4){
      const x=w*(j+.5)/nx,y=h*(i+.5)/ny
      let min=reach*reach,dx=0,dy=0
      for(let m=0;m<count;m++){
        const mx=route[m][0]-x,my=route[m][1]-y
        const d=mx*mx+my*my
        if(d<min){min=d;dx=mx;dy=my}
      }
      const weight=(1-min/(reach*reach))*265/reach
      field.data[k]=127.5+weight*dx
      field.data[k+1]=127.5+weight*dy
      field.data[k+3]=255
    }
    ctx.putImageData(field,0,0)
    for(const node of [filter,grain]){
      node.setAttribute('width',w)
      node.setAttribute('height',h)
    }
    grain.setAttribute('href',c.toDataURL())
  }

  // Union of round-ended segments keeps a solid clip through a crossing,
  // even when the draw radius exceeds the local radius of curvature.
  function segment(a,b,r){
    const dx=b[0]-a[0],dy=b[1]-a[1]
    const len=Math.hypot(dx,dy)
    if(len<.002)return ''
    const x=-r*dy/len,y=r*dx/len
    const R=r.toFixed(2)
    const arc='A'+R+' '+R+' 0 0 0 '
    const start=point(a[0]+x,a[1]+y)
    return 'M'+start+'L'+point(b[0]+x,b[1]+y)+arc+point(b[0]-x,b[1]-y)+
      'L'+point(a[0]-x,a[1]-y)+arc+start+'Z'
  }

  function seek(t){
    last=t
    from.inert=t>=.57
    to.inert=t<.57
    cord.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?'0':'1'
    cord.style.opacity=t===0?'0':'1'
    if(!t||t===1){
      from.style.filter=cord.style.clipPath=to.style.transform='none'
      cord.style.background='transparent'
      face.style.opacity=backing.style.opacity='0'
      return
    }
    const progress=ease(t/.606)
    const bloom=ease((t-.547)/.432)
    const radius=unit*gauge*ease(t/.227)+Math.hypot(w,h)*.476*bloom**1.65
    const force=ease(t/.35)*ease((1-t)/.344)
    const z=Math.max(.55,.0027*unit)
    const L=count*progress
    let mask='',track='M'+point(...route[0])
    for(let i=0;i<L;i++){
      const end=i+1>L?stitch(progress):route[i+1]
      track+='L'+point(...end)
      mask+=segment(route[i],end,radius)
    }
    from.style.filter='url(#'+filterId+')'
    draw.setAttribute('scale',force*.133*unit)
    cord.style.clipPath=mask?'path("'+mask+'")':'inset(50%)'
    cord.style.background='var(--paper)'
    to.style.transform='rotate('+(6.5*(1-bloom))+'deg) scale('+(1+.264*(1-bloom))+')'
    backing.style.opacity=String(ease(t/.105)*ease((1-t)/.196))
    strokes.forEach((s,i)=>{
      s.setAttribute('d',track)
      s.setAttribute('stroke-width',2*radius+z*[17,13,6.6,4][i])
    })
    let cross=''
    for(const centre of [15.5,135.5,255.5]){
      for(const side of [-1,1]){
        for(let angle=centre-15;angle<=centre+15&&angle<=360*progress;angle+=1.5){
          const u=angle/360
          const a=stitch(u-.001),b=stitch(u+.001),c=stitch(u)
          const dx=b[0]-a[0],dy=b[1]-a[1]
          const scale=side*(radius+3*z)/Math.hypot(dx,dy)
          cross+=(angle===centre-15?'M':'L')+point(c[0]-dy*scale,c[1]+dx*scale)
        }
      }
    }
    face.style.opacity=String(ease((progress-.58)/.19)*ease((.715-t)/.102))
    passes.forEach((s,i)=>{
      s.setAttribute('d',cross)
      s.setAttribute('stroke-width',z*[8,5.5,1.3][i])
    })
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1)
    unit=Math.min(w,h)
    gather()
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
