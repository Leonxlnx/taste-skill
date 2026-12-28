export const meta = {
  id:'latent-silver', title:'Latent silver', kind:'transition',
  tags:['reticulation','photo chemistry','film'],
  use:'Let a portrait or a record sleeve emerge in a network of metallic islands.',
  interaction:'Silver salts collect along an irregular front. Narrow paper channels between the grains close last.',
  ratio:1.55,
  defaults:{paper:'#fff4d5',ink:'#0b1518',accent:'#638b95',duration:1690}
}

// Edges of a cell run top, right, bottom, left. Splitting saddle points
// into separate pairs keeps even very small islands closed under reverse seek.
const crossings=[[],[0,3],[0,1],[1,3],[1,2],[0,3,1,2],[0,2],[2,3],
                 [2,3],[0,2],[0,1,2,3],[1,2],[1,3],[0,1],[0,3],[]]
function sensitise(w,h) {
  const scale=Math.min(108/Math.max(w,h),70/Math.min(w,h))
  const nx=Math.max(15,Math.round(w*scale))+4
  const ny=Math.max(15,Math.round(h*scale))+4
  const grain=new Float64Array(nx*ny).fill(2)
  let lo=2,hi=-2
  const hash=(x,y)=>{
    const a=Math.sin(128.314*x+364.72*y+73.01)*19824.101
    return a-Math.floor(a)
  }
  function noise(x,y) {
    const i=Math.floor(x),j=Math.floor(y)
    let u=x-i,v=y-j
    u*=u*(3-2*u); v*=v*(3-2*v)
    return (1-v)*((1-u)*hash(i,j)+u*hash(i+1,j))+v*((1-u)*hash(i,j+1)+u*hash(i+1,j+1))
  }
  for(let y=1;y<ny-1;y++) for(let x=1;x<nx-1;x++) {
    const u=x/nx,v=y/ny
    const light=Math.hypot(u-.37,v-.51)*.65+.21*u
    const value=light+.36*noise(x/13,y/13)+.18*noise(x/5,y/5)+.095*noise(x/2,y/2)+.052*hash(x,y)
    grain[y*nx+x]=value
    lo=Math.min(lo,value)
    hi=Math.max(hi,value)
  }
  const dx=w/(nx-5),dy=h/(ny-5)
  return function contour(at) {
    const cut=lo+(hi-lo)*at
    const neighbours=new Map()
    const pair=(a,b)=>{
      if(neighbours.has(a)) neighbours.get(a).push(b)
      else neighbours.set(a,[b])
    }
    for(let i=0;i<grain.length-nx;i++) {
      if((i+1)%nx===0) continue
      const mask=(grain[i]<cut?1:0)+(grain[i+1]<cut?2:0)+(grain[i+nx+1]<cut?4:0)+(grain[i+nx]<cut?8:0)
      if(!mask||mask===15) continue
      const edge=[2*i,2*i+3,2*i+2*nx,2*i+1]
      const path=crossings[mask]
      for(let j=0;j<path.length;j+=2){
        const a=edge[path[j]],b=edge[path[j+1]]
        pair(a,b); pair(b,a)
      }
    }
    let d=''
    for(const start of neighbours.keys()){
      let index=start, command='M'
      do {
        const i=index>>1, vertical=index&1
        const f=(cut-grain[i])/(grain[i+(vertical?nx:1)]-grain[i])
        const x=(i%nx-2+(vertical?0:f))*dx
        const y=(Math.floor(i/nx)-2+(vertical?f:0))*dy
        d+=command+x.toFixed(2)+' '+y.toFixed(2)
        command='L'
        const [a,b]=neighbours.get(index)
        neighbours.delete(index)
        index=neighbours.has(a)?a:b
      } while(neighbours.has(index))
      d+='Z'
    }
    return d
  }
}

export function mount(root,p,api) {
  const {from,to}=api
  const edge=api.svg('svg',{'aria-hidden':'true',width:'100%',height:'100%'},root)
  edge.style.cssText='position:absolute;inset:0;pointer-events:none;fill:none;stroke-linejoin:round'
  const line=(color,opacity)=>api.svg('path',{stroke:color,opacity},edge)
  const backing=line(p.ink,.72),silver=line(p.accent,.88),etch=line(p.paper,.97)
  let last=0,contour
  function seek(t) {
    last=t
    from.inert=t>.5
    to.inert=t<=.5
    to.style.pointerEvents=to.inert?'none':'auto'
    to.style.backgroundColor=t===0||t===1?'transparent':'var(--paper)'
    from.style.opacity=t===1?'0':'1'
    if(t===0||t===1){
      to.style.opacity=String(t)
      edge.style.opacity='0'
      to.style.clipPath=from.style.filter=to.style.filter='none'
      return
    }
    const a=t*t*(3-2*t)
    const develop=Math.sin(Math.PI*t)
    const d=contour(a*1.04)
    const finish=a>.965
    to.style.opacity=d||finish?'1':'0'
    to.style.clipPath=d?'path(evenodd, "'+d+'")':'none'
    from.style.filter='grayscale('+develop+') brightness('+(1-.24*develop)+')'
    to.style.filter='saturate('+(1-.8*develop)+') contrast('+(1+.55*develop)+')'
    edge.style.opacity=String(Math.min(1,develop*2))
    for (const layer of [backing,silver,etch]) layer.setAttribute('d',d)
  }
  api.resize((w,h)=>{
    w=Math.max(w,1); h=Math.max(h,1)
    contour=sensitise(w,h)
    const unit=Math.max(.72,Math.min(w,h)*.0032)
    backing.setAttribute('stroke-width',7*unit)
    silver.setAttribute('stroke-width',4.2*unit)
    etch.setAttribute('stroke-width',1.25*unit)
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
