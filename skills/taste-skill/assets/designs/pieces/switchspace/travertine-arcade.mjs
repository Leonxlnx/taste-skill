export const meta = {
  id:'travertine-arcade', title:'Travertine arcade', kind:'transition',
  tags:['arch','masonry','dolly'],
  use:'Enter a courtyard from the elevation of a house or a museum.',
  interaction:'Track along the wall until the arch clears its deep reveal, then move through it.',
  ratio:1.55,
  defaults:{paper:'#bf5738',ink:'#431d27',accent:'#ffdea2',depth:26,duration:1850}
}

export function mount(root,p,api) {
  const {from,to,svg} = api
  const depth = Math.max(.11,Math.min(.33,(Number(p.depth)||26)/100))
  const masonry = svg('svg',{'aria-hidden':true,width:'100%',height:'100%'},root)
  Object.assign(masonry.style,{position:'absolute',inset:'0',pointerEvents:'none',overflow:'hidden'})
  from.style.zIndex = '1'
  const defs = svg('defs',{},masonry)
  function light(name,stops,diagonal) {
    const g = svg('linearGradient',{id:name,x1:diagonal?'20%':'0%',x2:diagonal?'67%':'100%',y2:diagonal?'100%':'0%'},defs)
    for (const [offset,color] of stops) svg('stop',{offset,'stop-color':`var(--${color})`},g)
    return `url(#${name})`
  }
  const ceiling = light('arcade-return',[[0,'ink'],[.46,'paper'],[.92,'accent']],false)
  const plaster = light('arcade-plaster',[[0,'paper'],[.6,'paper'],[.602,'accent'],[1,'accent']],true)
  const layers = [
    [1,0,'var(--ink)'], [.92,.004,'var(--accent)'], [.89,.005,ceiling],
    [.16,.005,'var(--ink)'], [.12,.012,'var(--paper)'], [.055,.013,'var(--accent)'],
    [0,.027,plaster]
  ].map(([z,bevel,fill])=>({z,bevel,node:svg('path',{fill,'fill-rule':'evenodd'},masonry)}))
  let w=1,h=1,time=0
  function ease(t) {
    const x = Math.min(1,Math.max(0,t))
    return x*x*(3-2*x)
  }
  function seek(t) {
    time=t
    from.inert=t>=.5
    to.inert=t<.5
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    masonry.style.visibility=t===0||t===1?'hidden':'visible'
    if (t===0||t===1) {
      from.style.transform=to.style.transform='none'
      return
    }
    const half=.335, axis=.94, x=axis*ease(t/.83)
    // The front and rear jambs have different parallax until the eye reaches the axis.
    const z=(.74+.45*depth)*ease((t-.18)/.82)
    const magnification=1/(1-z)
    const lift=.034*Math.sin(t*Math.PI)**2
    from.style.transform=`translate(${-100*x*magnification}%,${100*lift*magnification}%) scale(${magnification})`
    const far=(axis-x)/(1-z+depth+.72)
    to.style.transform=`translate(${100*far}%,${100*lift*.56}%) scale(${1+.17*(1-ease(t))})`
    const rise=Math.min(.46,half*w/h)
    for (const {z:distance,bevel,node} of layers) {
      const k=1/(1-z+distance*depth)
      const cx=(.5+(axis-x)*k)*w
      const spring=(.5+(-.46+rise+lift)*k)*h
      const rx=(half+bevel)*w*k
      const ry=(rise+bevel*Math.min(w/h,1.3))*h*k
      const base=(.5+(.57+lift+bevel)*k)*h
      const L=cx-rx,R=cx+rx
      // An even-odd contour makes a genuine opening onto the second slot.
      const left=Math.min(-2,L-1),right=Math.max(w+2,R+1)
      const top=Math.min(-2,spring-ry-1),bottom=Math.max(h+2,base+1)
      node.setAttribute('d',`M${left},${top}H${right}V${bottom}H${left}Z M${L},${base}V${spring}A${rx},${ry} 0 0 1 ${R},${spring}V${base}Z`)
    }
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);seek(time)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
