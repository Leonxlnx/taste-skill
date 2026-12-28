export const meta = {
  id:'petal-block', title:'Petal block', kind:'transition',
  tags:['ceramic','breeze block','screen','tessellation'],
  use:'Connect a facade to the courtyard or planting behind it.',
  interaction:'Light passes through the eyes of a ceramic screen. Each group of four opens from its centre until the last slender webs disappear.',
  ratio:1.55,
  defaults:{paper:'#1e2926',ink:'#684836',accent:'#eadac4',duration:1740}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .glaze,.clay,.cut,.patio{position:absolute;inset:0}
    .glaze,.clay,.cut{pointer-events:none}
    .glaze{background:linear-gradient(130deg,var(--accent),var(--paper))}
    .clay{background:linear-gradient(145deg,var(--accent) 10%,var(--ink))}
    .cut{background:var(--paper)}
    .patio{background:var(--paper)}
  `)
  const make=name=>api.el('div',{class:name,'aria-hidden':'true'},root)
  const veil=make('glaze'), clay=make('clay'), inset=make('cut')
  const patio=api.el('div',{class:'patio'},root)
  patio.appendChild(to)
  const phase=(t,a,b)=>{
    const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
    return x*x*(3-2*x)
  }

  let position=0, size=1, eyes=[]
  api.resize((w,h)=>{
    if(!w||!h)return
    const columns=w<410?2:3
    size=Math.max(w/columns,h/4)
    const count=Math.ceil(w/size), rows=Math.ceil(h/size)
    const x0=(w-count*size)/2, y0=(h-rows*size)/2
    eyes=[]
    for(let i=0;i<2*count;i++)for(let j=0;j<2*rows;j++){
      const x=x0+(i+.5)*size/2, y=y0+(j+.5)*size/2
      const angle=(i+j)%2===0?1:-1
      const delay=.063*i/(2*count)+.057*j/(2*rows)
      eyes.push({x,y,angle,delay})
    }
    seek(position)
  })

  function seek(t) {
    position=t
    const light=phase(t,.04,.285)*(1-phase(t,.63,.94))
    const turn=phase(t,.08,.879)
    const advance=phase(t,.23,1)
    // Each subpath has the same winding. Intersecting eyes become a single opening.
    const windows=eyes.map(({x,y,angle,delay})=>{
      const s=t-delay
      const radius=.248*size*(phase(s,.06,.478)+2.4*phase(s,.46,.806))
      return {x,y,angle,radius}
    })
    function punch(node,factor,shift) {
      if(t===1){node.style.clipPath='none';return}
      let path=''
      for(const eye of windows) {
        const {angle:d,radius:r}=eye
        const u=factor*r
        const v=u*.98
        const x=eye.x+shift*r*(1-turn)
        const y=eye.y+shift*r
        path+=`M${x-u} ${y-d*u} Q${x-d*v} ${y+v} ${x+u} ${y+d*u} Q${x+d*v} ${y-v} ${x-u} ${y-d*u}Z`
      }
      node.style.clipPath=path?`path('${path}')`:'inset(100%)'
    }
    punch(clay,1.108,0)
    punch(inset,1.052,.01)
    punch(patio,1,.04)
    veil.style.opacity=.32*light
    clay.style.opacity=light
    inset.style.opacity=.86*light
    from.style.transform=t===0?'none':`scale(${1+.067*turn})`
    to.style.transform=t===1?'none':`translate(${3.6*(1-advance)}%,${1.7*(1-advance)}%) scale(${1+.09*(1-advance)})`
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    from.inert=t>=.51
    to.inert=t<.51
    from.style.pointerEvents=from.inert?'none':'auto'
    patio.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?0:1
    to.style.opacity=t===0?0:1
  }

  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
