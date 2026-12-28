export const meta = {
  id:'tessera-tilt', title:'Tessera tilt', kind:'transition',
  tags:['triangles','tessellation','inlay'],
  use:'Cut from the facets of a building or a stone sample to a detail of its surface.',
  interaction:'Triangular inlays rotate their contents by a third of a turn and tuck under one another in a diagonal cascade.',
  ratio:1.55,
  defaults:{paper:'#0d202f', ink:'#fcfffc', accent:'#91bada', courses:7, duration:1770}
}

let serial=0
export function mount(root,p,api) {
  const {el,svg,from,to}=api
  const id='tessera-tilt-'+(++serial)
  const density=Math.min(11,Math.max(3,Number(p.courses)||7))
  api.css(`
    .inlay,.cutlight{position:absolute;inset:0}
    .cutlight{pointer-events:none;width:100%;height:100%;stroke-linejoin:round}
  `)
  const inlay=el('div',{class:'inlay'},root)
  inlay.appendChild(from)
  const light=svg('svg',{class:'cutlight','aria-hidden':'true'},root)
  const defs=svg('defs',{},light)
  const filter=svg('filter',{id,x:0,y:0,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'},defs)
  const map=svg('feImage',{result:'tile',x:0,y:0,preserveAspectRatio:'none'},filter)
  const tile=svg('feDisplacementMap',{in:'SourceGraphic',in2:'tile',xChannelSelector:'R',yChannelSelector:'G'},filter)
  const facets=[p.paper,p.accent,p.ink].map(fill=>svg('path',{fill},light))
  const glint=svg('path',{stroke:p.ink,fill:'none'},light)
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  let w=1,h=1,s=1,d=1,ox=0,oy=0,last=0,triangles=[]

  function lattice(){
    triangles=[]
    s=Math.max(w,h)/density
    d=Math.sqrt(.75)*s
    ox=w*.5-s*.37
    oy=h*.5-d*.42
    const rows=Math.ceil((h*.5)/d)+2
    const cols=Math.ceil(w/s+rows*.5)+2
    for(let j=-rows;j<rows;j++)for(let i=-cols;i<cols;i++){
      const x=ox+(i+j*.5)*s,y=oy+j*d
      if(y+d<0||y>h||x+1.5*s<0||x>w)continue
      const a=[x,y],b=[x+s,y],c=[x+s*.5,y+d],e=[x+s*1.5,y+d]
      for(const [k,vertices] of [[0,[a,b,c]],[1,[e,c,b]]]){
        const pivot=((i-j+k)%3+3)%3
        const base=vertices[pivot]
        const u=(x+s*(.5+.5*k))/w,v=(y+d*(1+k)/3)/h
        const phase=.72*u+.28*(1-v)
        const delay=.095+.48*Math.max(0,Math.min(1,phase))+.055*k
        triangles.push({base,a:vertices[(pivot+1)%3],b:vertices[(pivot+2)%3],pivot,delay})
      }
    }
    glint.setAttribute('stroke-width',Math.max(.5,s*.008))
  }

  // Barycentric permutation maps every point to the neighbouring vertex's
  // position in the very same triangle. Opposite facets turn opposite ways.
  function engrave(){
    const atlas=el('canvas')
    const nx=atlas.width=Math.max(80,Math.round(448*w/Math.max(w,h)))
    const ny=atlas.height=Math.max(80,Math.round(448*h/Math.max(w,h)))
    const ctx=atlas.getContext('2d')
    const bytes=ctx.createImageData(nx,ny)
    for(let j=0,k=0;j<ny;j++){
      const y=(j+.5)*h/ny,v0=(y-oy)/d,v=v0-Math.floor(v0)
      for(let i=0;i<nx;i++,k+=4){
        const x=(i+.5)*w/nx,u0=(x-ox)/s-.5*v0,u=u0-Math.floor(u0)
        const upper=u+v<=1
        const du=upper?1-2*u-v:v-u
        const dv=upper?u-v:2-u-2*v
        const dx=(du+dv*.5)*s,dy=d*dv
        const taper=Math.min(1,Math.min(x,w-x,y,h-y)/s)**1.35
        bytes.data[k]=127.5+127.5*taper*dx/s
        bytes.data[k+1]=127.5+127.5*taper*dy/s
        bytes.data[k+3]=255
      }
    }
    ctx.putImageData(bytes,0,0)
    for(const n of [filter,map]){
      n.setAttribute('width',w)
      n.setAttribute('height',h)
    }
    map.setAttribute('href',atlas.toDataURL())
  }

  function seek(t){
    last=t
    from.inert=t>=.5
    to.inert=t<.5
    inlay.style.pointerEvents=from.inert?'none':'auto'
    inlay.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    if(!t||t===1){
      from.style.filter=from.style.transform=to.style.transform=inlay.style.clipPath='none'
      inlay.style.background='transparent'
      light.style.opacity='0'
      return
    }
    const turn=ease(t/.48)
    const finish=ease((1-t)/.55)
    inlay.style.background='var(--paper)'
    from.style.filter='url(#'+id+')'
    tile.setAttribute('scale',s*2*turn)
    from.style.transform='scale('+(1+.125*turn)+')'
    to.style.transform='scale('+(1+.16*finish)+')'
    const tints=['','','']
    let mask='',edges=''
    const point=(x,y)=>x.toFixed(2)+' '+y.toFixed(2)
    for(const {base,a,b,pivot,delay} of triangles){
      const size=1-ease((t-delay)/.337)
      if(!size)continue
      const px=base[0],py=base[1]
      const ax=(a[0]-px)*size,ay=(a[1]-py)*size
      const bx=(b[0]-px)*size,by=(b[1]-py)*size
      const overlap=1+2.9/s
      const x=px+(ax+bx)*(1-overlap)/3,y=py+(ay+by)*(1-overlap)/3
      const start='M'+point(x,y)
      const ab='L'+point(x+ax*overlap,y+ay*overlap)+'L'+point(x+bx*overlap,y+by*overlap)
      const tri=start+ab+'Z'
      mask+=tri
      tints[pivot]+=tri
      if(size<1) edges+=start+ab
    }
    inlay.style.clipPath=mask?'path("'+mask+'")':'inset(50%)'
    light.style.opacity=String(ease(t/.255))
    facets.forEach((face,i)=>{
      face.setAttribute('d',tints[i])
      face.setAttribute('opacity',[.27,.23,.145][i])
    })
    glint.setAttribute('d',edges)
    glint.setAttribute('opacity',.76)
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1)
    lattice()
    engrave()
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
