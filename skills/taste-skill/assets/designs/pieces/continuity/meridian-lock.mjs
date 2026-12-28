export const meta = {
  id:'meridian-lock',title:'Meridian lock',kind:'transition',
  tags:['atlas','registration','rotation','anchor'],
  use:'Match a landmark in two maps or aerial views using its fractional position in each image.',
  interaction:'A compass arm sweeps around the matched point while the two views rotate into a common bearing.',
  ratio:1.56, defaults:{
    paper:'#fff8eb',ink:'#102644',accent:'#f54134',duration:1740,
    fromPoint:[.415,.57],toPoint:[.57,.45]
  }
}

export function mount(root,p,api) {
  const {from,to}=api
  const guide=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},root)
  guide.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2'
  const start=api.svg('path',{stroke:'var(--paper)',fill:'none'},guide)
  const needle=api.svg('g',{},guide)
  const ray=api.svg('path',{stroke:'var(--paper)',fill:'none'},needle)
  const hub=api.svg('g',{},needle)
  api.svg('path',{d:'M-24 0L0 -3 39 0 0 3Z',fill:'var(--paper)'},hub)
  api.svg('path',{d:'M0 -3L39 0 0 3Z',fill:'var(--accent)'},hub)
  api.svg('path',{d:'M-24 0L0 0 0 3Z',fill:'var(--ink)'},hub)
  api.svg('circle',{r:2.4,fill:'var(--ink)'},hub)
  api.svg('circle',{r:.81,fill:'var(--paper)'},hub)
  from.style.transformOrigin=to.style.transformOrigin='0 0'
  const read=v=>Number.isFinite(+v)?Math.max(.06,Math.min(.94,+v)):.5
  const ax=read(p.fromPoint?.[0]),ay=read(p.fromPoint?.[1])
  const bx=read(p.toPoint?.[0]),by=read(p.toPoint?.[1])
  let W=1,H=1,now=0
  function seek(t) {
    now=t
    from.inert=t>=.5
    to.inert=t<.5
    const active=t>0&&t<1
    guide.style.display=active?'block':'none'
    for(const n of [from,to]) {
      n.style.opacity=!active&&n.inert?'0':'1'
      n.style.visibility=!active&&n.inert?'hidden':'visible'
      if(!active) n.style.transform=n.style.clipPath='none'
    }
    if(!active) return
    const u=t*t*(3-2*t), bell=Math.sin(Math.PI*u)
    const X=W*(ax+(bx-ax)*u),Y=H*(ay+(by-ay)*u)
    const zero=-Math.PI*.395
    const sweep=zero+Math.PI*2*u
    const extent=2*(W+H)
    function register(node,x,y,angle,begin,end) {
      // Project each frame corner back into the sheet. Use the smallest uniform
      // magnification that covers all four while holding the selected point still.
      const co=Math.cos(angle),si=Math.sin(angle)
      let k=1
      for(const dx of [-X,W-X]) for(const dy of [-Y,H-Y]) {
        const a=co*dx+si*dy,b=-si*dx+co*dy
        k=Math.max(k,a<0?-a/x:a/(W-x),b<0?-b/y:b/(H-y))
      }
      k+=.073*bell
      node.style.transform=`translate(${X}px,${Y}px) rotate(${angle}rad) scale(${k}) translate(${-x}px,${-y}px)`
      const route=[`${x}px ${y}px`]
      for(let j=0;j<=8;j++) {
        const alpha=begin-angle+(end-begin)*j/8
        route.push(`${x+extent*Math.cos(alpha)}px ${y+extent*Math.sin(alpha)}px`)
      }
      node.style.clipPath='polygon('+route.join(',')+')'
    }
    register(from,ax*W,ay*H,.109*u,sweep,zero+2*Math.PI)
    register(to,bx*W,by*H,-.092*(1-u),zero,sweep)
    const m=Math.min(W,H)
    const emerge=Math.min(1,bell*3.16)
    guide.style.opacity=String(Math.min(1,bell*11))
    start.setAttribute('d',`M${X} ${Y}l${extent*Math.cos(zero)} ${extent*Math.sin(zero)}`)
    start.setAttribute('stroke-width',Math.max(1,m*.0026))
    needle.setAttribute('transform',`translate(${X} ${Y}) rotate(${sweep*180/Math.PI})`)
    ray.setAttribute('d','M0 0 H'+extent)
    ray.setAttribute('stroke-width',Math.max(1.4,m*.004))
    hub.setAttribute('transform','scale('+(m*emerge*.0105)+')')
  }
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1)
    guide.setAttribute('viewBox',`0 0 ${W} ${H}`)
    seek(now)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
