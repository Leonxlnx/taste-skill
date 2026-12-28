export const meta = {
  id:'canopy-occlusion', title:'Canopy occlusion', kind:'transition',
  tags:['leaf','foreground','botanical'],
  use:'Move through a broad foreground leaf between two garden or landscape shots.',
  interaction:'Scrub to pass the near leaf across the lens.',
  ratio:1.72, defaults:{paper:'#375c37',ink:'#081d15',accent:'#bec779',duration:1240}
}

export function mount(root,p,api){
  const {from,to}=api
  api.css(`
    .canopy{position:absolute;inset:-1.8%;width:103.6%;height:103.6%;overflow:hidden;
      pointer-events:none;z-index:2;filter:blur(var(--softness,.38cqmin))}
  `)
  const svg=api.svg('svg',{class:'canopy','aria-hidden':'true',
    viewBox:'0 0 1000 1000',preserveAspectRatio:'none'},root)
  const defs=api.svg('defs',{},svg)
  function paint(id,x1,y1,x2,y2,stops){
    const blend=api.svg('linearGradient',{id,x1,y1,x2,y2},defs)
    for(const [offset,color] of stops){
      api.svg('stop',{offset,'stop-color':color},blend)
    }
    return `url(#${id})`
  }
  const tone=(a,b,m)=>`color-mix(in srgb,var(--${a}) ${m}%,var(--${b}))`
  const light=paint('canopy-lit',0,1,.76,0,[
    [0,'var(--ink)'],[.46,'var(--paper)'],[.85,tone('accent','paper',53)],[1,'var(--paper)']])
  const dark=paint('canopy-night',0,.19,.95,.64,[
    [0,tone('paper','accent',72)],[.31,'var(--paper)'],[.77,tone('ink','paper',59)],[1,'var(--ink)']])
  const leaf=api.svg('g',{},svg)
  const sin=Math.sin
  // A common parametric edge joins the two blade halves, midrib and lateral veins.
  function at(t,side=0){
    const s=sin(t*Math.PI)
    const mid=1000+76*s-68*t
    const breadth=918*Math.pow(Math.max(0,s),.85)
    const lobe=1+.026*sin(21*t+side*2)+.012*sin(47*t+side)+side*.054
    return [(mid+side*breadth*lobe).toFixed(2),(30+1940*t).toFixed(2)]
  }
  const spine=Array.from({length:89},(_,i)=>at(i/88))
  for(const side of [-1,1]){
    const rim=Array.from({length:89},(_,i)=>at(1-i/88,side))
    const d='M'+spine.concat(rim).join('L')+'Z'
    api.svg('path',{d,fill:side<0?light:dark,stroke:'var(--paper)','stroke-width':3},leaf)
    for(let i=1;i<76;i++){
      const t=i/76
      const rise=.122*sin(Math.PI*t)
      const edge=at(t-rise,side)
      const a=at(t)
      const c=at(t-rise*.31,side*.4)
      const e=at(t-rise*.81,side*.62)
      const vein=`M${a} C${c} ${e} ${edge}`
      const main=i%6===0
      api.svg('path',{d:vein,fill:'none',stroke:main?'var(--ink)':'var(--accent)',
        'stroke-width':main?13:6,opacity:main ? .21 : .082+.03*sin(i*7)},leaf)
      if(main)api.svg('path',{d:vein,fill:'none',stroke:'var(--accent)',
        transform:'translate(0 -8)','stroke-width':8,opacity:.32},leaf)
    }
  }
  const rib='M'+spine.join('L')
  api.svg('path',{d:rib,stroke:'var(--ink)',fill:'none','stroke-width':41,opacity:'.34'},leaf)
  api.svg('path',{d:rib,stroke:'var(--accent)',fill:'none','stroke-width':19,opacity:'.84',transform:'translate(-6 0)'},leaf)
  function seek(t){
    from.inert=t>=.5
    to.inert=t<.5
    from.style.visibility=t<.5?'visible':'hidden'
    to.style.visibility=t>=.5?'visible':'hidden'
    svg.style.display=t<=0||t>=1?'none':'block'
    const u=2*t-1
    // Only the closest pass needs to cover the full frame. Follow the
    // smaller silhouette at either end so the rim remains in view longer.
    const near=.5+.5*Math.cos(Math.PI*Math.min(1,Math.abs(u)/.32))
    const scale=.57+.72*near
    const x=500+u*(1170+490*(1-Math.abs(u)))
    const y=500+u*219+Math.sin(u*2.7)*69
    const angle=26+13*u
    svg.style.setProperty('--softness',(.10+.28*near)+'cqmin')
    leaf.setAttribute('transform',`translate(${x} ${y}) scale(${scale}) rotate(${angle}) translate(-1000 -1000)`)
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
