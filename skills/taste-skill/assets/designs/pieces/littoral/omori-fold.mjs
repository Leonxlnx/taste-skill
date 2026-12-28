export const meta = {
  "id": "omori-fold",
  "title": "Ōmori fold",
  "kind": "component",
  "tags": [
    "woodcut",
    "waterside",
    "archive",
    "folding-fan"
  ],
  "use": "Browse a small collection of waterside woodcuts on a pleated paper fan.",
  "interaction": "Sweep the fan inward and release to change the print. Click it or use left and right arrows to leaf through the collection.",
  "ratio": 1.75,
  "defaults": {
    "paper": "#791f26",
    "ink": "#1a1718",
    "accent": "#d6a652",
    "images": [
      "@woodcut/2",
      "@woodcut/4",
      "@woodcut/3",
      "@woodcut/9"
    ],
    "duration": 1420
  }
}

export function mount(root,p,api){
  api.css(`
    button{display:block;width:100%;height:100%;border:0;background:none;padding:0;
      cursor:grab;touch-action:pan-y;color:var(--accent);outline-offset:-6px}
    button:active{cursor:grabbing}svg{display:block;width:100%;height:100%;pointer-events:none}
  `)
  const button=api.el('button',{type:'button','aria-label':'Next woodcut'},root)
  const s=api.svg,svg=s('svg',{'aria-hidden':'true'},button),defs=s('defs',{},svg)
  const paper=s('path',{},s('clipPath',{id:'omori-sheet'},defs))
  const halo=s('path',{fill:'#190915',opacity:.31},svg)
  const sticks=s('g',{},svg),sheet=s('g',{'clip-path':'url(#omori-sheet)'},svg)
  s('rect',{width:'100%',height:'100%',fill:'#f7e9c5'},sheet)
  const print=s('image',{preserveAspectRatio:'xMidYMid slice'},sheet)
  const facets=s('g',{},sheet),edge=s('g',{},svg)
  const pin=s('g',{},svg)
  const {sin,cos,PI}=Math,n=34
  const set=Array.isArray(p.images)?p.images.filter(Boolean):[]
  const count=Math.max(1,set.length)
  const lin=(parent,stroke,width,opacity=1)=>s('path',{stroke,'stroke-width':width,opacity,fill:'none'},parent)
  const parts=Array.from({length:n},(_,i)=>{
    const gradient=s('linearGradient',{id:'omori-fold-'+i,gradientUnits:'userSpaceOnUse'},defs)
    const stops=i%2?[[0,'#2f2220',.41],[.19,'#372823',.21],[1,'#29170e',.02]]:[[0,'#ffffea',.19],[.71,'#fff8d8',.06],[1,'#402814',.19]]
    for(const [offset,color,opacity] of stops)s('stop',{offset,'stop-color':color,'stop-opacity':opacity},gradient)
    return {
      gradient,
      fold:s('path',{fill:`url(#omori-fold-${i})`},facets),
      ridge:lin(facets,i%2?p.ink:'#ffedbb',.86,i%2?.32:.61),
      spar:i%2?null:s('path',{fill:p.ink,stroke:p.accent,'stroke-width':.85},sticks),
      gold:i%2?null:lin(sticks,p.accent,1.35,.8),
      grain:i%2?null:lin(sticks,p.accent,.75,.49)
    }
  })
  const binding=lin(edge,p.accent,4.2)
  const seam=lin(edge,p.ink,1.4)
  const rails=[0,1].map(()=>[lin(edge,p.ink,14),lin(edge,p.accent,2)])
  for(const [r,fill] of [[22,p.ink],[14,p.accent],[10,p.ink],[6,p.accent],[2.5,'#fff0c7']])s('circle',{r,fill},pin)
  let width=1000,height=600,index=-1,phase=0,a=0,b=1
  function select(i){
    const show=(i%count+count)%count
    if(show===index)return
    const emit=index!==-1
    index=show
    if(set.length)print.setAttribute('href',set[index])
    button.setAttribute('aria-label',`Next woodcut. Print ${index+1} of ${count}`)
    if(emit)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function draw(from,to,t){
    a=from;b=to;phase=t
    select(t<.5?a:b)
    const folded=sin(PI*t)**3,spread=1.255*(1-.82*folded)
    const r=Math.min(width*.47/Math.sin(1.255),height*.82)
    const cx=width/2,cy=height/2+r*.447
    const tilt=.093*sin(2*PI*t)
    const ray=(j,radial=1,across=0)=>{
      const theta=(2*j/n-1)*spread+tilt
      return [(cx+r*radial*sin(theta)+across*cos(theta)).toFixed(2),(cy-r*radial*cos(theta)+across*sin(theta)).toFixed(2)]
    }
    const contour=[],inner=[]
    for(let i=0;i<=n;i++){
      contour.push(ray(i,i%2?.989:1))
      inner.push(ray(i,i%2?.397:.402))
    }
    const d='M'+contour.join('L')+'L'+inner.slice().reverse().join('L')+'Z'
    paper.setAttribute('d',d);halo.setAttribute('d',d)
    halo.setAttribute('transform',`translate(${r*.02} ${r*.035})`)
    binding.setAttribute('d','M'+contour.join('L'))
    seam.setAttribute('d','M'+inner.join('L'))
    const widthImage=r*(sin(spread)*2+.07)
    print.setAttribute('x',cx-widthImage/2+r*sin(tilt)*.6)
    print.setAttribute('y',cy-r*1.04)
    print.setAttribute('width',widthImage)
    print.setAttribute('height',r*1.03)
    for(let i=0;i<n;i++){
      const {gradient,fold,ridge,spar,gold,grain}=parts[i]
      const [x1,y1]=ray(i,.76),[x2,y2]=ray(i+1,.76)
      for(const [key,value] of Object.entries({x1,y1,x2,y2}))gradient.setAttribute(key,value)
      fold.setAttribute('d',`M${contour[i]}L${contour[i+1]}L${inner[i+1]}L${inner[i]}Z`)
      ridge.setAttribute('d',`M${contour[i]}L${inner[i]}`)
      if(spar){
        spar.setAttribute('d',`M${ray(i,-.046,-5)}L${ray(i,.128,-9)}L${ray(i,.49,-3)}L${ray(i,.49,3)}L${ray(i,.128,9)}L${ray(i,-.046,5)}Z`)
        gold.setAttribute('d',`M${ray(i,.112,-7)}L${ray(i,.112,7)}M${ray(i,.15,-7)}L${ray(i,.15,7)}`)
        grain.setAttribute('d',`M${ray(i,.145,-2)}L${ray(i,.409,-1)}`)
      }
    }
    rails.forEach(([rail,trim],side)=>{
      rail.setAttribute('d',`M${ray(n*side,-.06)}L${ray(n*side,1.008)}`)
      trim.setAttribute('d',`M${ray(n*side,-.05,3)}L${ray(n*side,1,3)}`)
    })
    pin.setAttribute('transform',`translate(${cx} ${cy})`)
  }
  api.resize((w,h)=>{
    const k=490/Math.max(1,Math.min(w,h))
    width=Math.max(1,w*k);height=Math.max(1,h*k)
    svg.setAttribute('viewBox',`0 0 ${width} ${height}`)
    draw(a,b,phase)
  })
  function advance(direction){
    const from=index,to=index+direction
    api.tween(p.duration,t=>draw(from,to,t))
  }
  let drag=null,skip=false
  api.on(button,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();button.setPointerCapture(e.pointerId)
    drag={x:e.clientX,i:index,f:0,d:1};skip=false
  })
  api.on(button,'pointermove',e=>{
    if(!drag||!button.hasPointerCapture(e.pointerId))return
    const delta=e.clientX-drag.x
    if(Math.abs(delta)<4&&!skip)return
    skip=true;drag.d=delta<0?1:-1;drag.f=Math.min(.49,Math.abs(delta)/Math.max(1,button.clientWidth)*1.64)
    draw(drag.i,drag.i+drag.d,drag.f)
  })
  function release(cancel){
    const rec=drag;drag=null
    if(!rec)return
    if(!skip){draw(rec.i,rec.i,0);return}
    const end=cancel||rec.f<.18?0:1
    api.tween(p.duration*Math.abs(end-rec.f),t=>draw(rec.i,rec.i+rec.d,rec.f+t*(end-rec.f)))
  }
  api.on(button,'pointerup',()=>release(false))
  api.on(button,'pointercancel',()=>release(true))
  api.on(button,'click',e=>{if(!skip||e.detail===0)advance(1);skip=false})
  api.on(button,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}
  })
  return {seek(t){draw(0,1,t)},play(){advance(1)}}
}
