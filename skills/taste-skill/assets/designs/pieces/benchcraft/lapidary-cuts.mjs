export const meta = {
  "id": "lapidary-cuts",
  "title": "Lapidary cuts",
  "kind": "component",
  "tags": [
    "jewellery",
    "facets",
    "materials",
    "selection"
  ],
  "use": "Study three faceted cuts against an archival photograph of a diamond cutter at work.",
  "interaction": "Move over the stone to catch the light. Tap or use the arrow keys to select a cut.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#0e171c",
    "ink": "#f4f2e7",
    "accent": "#a4bac4",
    "font": "Instrument Serif, Georgia, serif",
    "images": [
      "@assembly/7",
      "@material/5",
      "@material/6",
      "@material/1"
    ],
    "cuts": [
      "Brilliant",
      "Cushion",
      "Pear"
    ],
    "duration": 3200
  }
}

export function mount(root,p,api){
  api.css(`
    .bench{display:block;position:absolute;inset:0;width:100%;height:100%;isolation:isolate;overflow:hidden;padding:0;border:0;background:var(--paper);cursor:pointer;touch-action:pan-y}
    .bench:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
    .bench>*{position:absolute;display:block;pointer-events:none}
    .studio{height:100%;width:61%;right:0;top:0;object-fit:cover;object-position:60% 41%;filter:contrast(1.18) brightness(.87);mask-image:linear-gradient(to right,transparent,#000 46%)}
    .jewel{width:min(46cqw,63cqh);aspect-ratio:1;left:28%;top:41%;translate:-50% -50%;overflow:visible;filter:drop-shadow(0 1.8cqh 1.8cqmin #0006)}
    .cut{font:400 min(12cqw,17cqh)/1 var(--font);text-align:center;left:2%;width:52%;top:72%;color:var(--ink);letter-spacing:-.043em;white-space:nowrap;transform-origin:50% 50%}
    @container(max-aspect-ratio:1.03/1){
      .studio{top:0;width:100%;height:64%;object-position:62% 36%;mask-image:linear-gradient(to bottom,#000 50%,transparent 100%)}
      .jewel{top:62%;left:44%;width:min(63cqw,43cqh)}
      .cut{left:4%;width:92%;font-size:min(19cqw,13cqh);top:81%}
    }
  `)
  const button=api.el('button',{class:'bench',type:'button'},root)
  const files=(p.images||[]).filter(Boolean)
  const name=i=>String(p.cuts?.[i]??meta.defaults.cuts[i])
  api.el('img',{class:'studio',alt:'',src:files[0],draggable:false},button)
  const gem=api.svg('svg',{class:'jewel',viewBox:'-125 -125 250 250','aria-hidden':true},button)
  const defs=api.svg('defs',{},gem)
  const source=api.svg('image',{id:'lapidary-source',x:-154,y:-154,width:308,height:308,preserveAspectRatio:'xMidYMid slice'},defs)
  const stone=api.svg('g',{},gem)
  const title=api.el('span',{class:'cut','aria-hidden':true},button)
  const inlay=api.svg('polygon',{fill:'var(--accent)',stroke:'var(--accent)','stroke-width':3},stone)
  const facets=[]
  function facet(indices,theta,gain){
    const id='lapidary-face-'+facets.length
    const clip=api.svg('polygon',{},api.svg('clipPath',{id},defs))
    const face=api.svg('g',{'clip-path':`url(#${id})`},stone)
    const flip=facets.length%2===0?-1:1
    api.svg('use',{href:'#lapidary-source',transform:`rotate(${theta*180/Math.PI}) scale(${flip} 1)`},face)
    const light=api.svg('rect',{x:-135,y:-135,width:270,height:270},face)
    facets.push({indices,clip,theta,gain,light})
  }
  const tau=Math.PI*2
  for(let n=0;n<16;n++){
    const j=(n+1)%16,theta=n*tau/16
    facet([n,j,16+n],theta,1)
    facet([j,16+n,16+j],theta+.31,.75)
    facet([16+n,16+j,32+j,32+n],theta-.63,.97)
  }
  facet(Array.from({length:16},(_,i)=>32+i),.32,.37)
  const table=api.svg('polygon',{fill:'none',stroke:'var(--ink)','stroke-opacity':.53,'stroke-width':.5},stone)
  const shapes=[0,1,2].map(k=>Array.from({length:48},(_,i)=>{
    const row=Math.floor(i/16),a=(i%16+(row===1?.5:0))*tau/16-Math.PI/2
    const r=[1,.751,.482][row]
    const x=Math.cos(a),y=Math.sin(a)
    if(k===1){
      const f=1/Math.pow(x**4+y**4,.25)
      return [88*f*x*r,98*f*y*r]
    }
    if(k===2)return [73*x*(1+.34*y)*r,114*y*r]
    return [101*r*x,101*r*y]
  }))
  let index=0,display=-1,phase=0,tilt=0,compress=1,playing=false
  function reflect(angle){
    for(const f of facets){
      const light=(.5*Math.cos(f.theta*3+angle)+.25*Math.cos(f.theta-angle*1.72))*f.gain
      f.light.setAttribute('fill',light<0?'#091016':'#fffef1')
      f.light.setAttribute('opacity',Math.abs(light))
    }
    stone.setAttribute('transform',`scale(${compress} 1) rotate(${tilt})`)
  }
  function fit(){
    if(api.signal.aborted)return
    title.style.transform=`scaleX(${Math.min(1,title.clientWidth/Math.max(1,title.scrollWidth))})`
  }
  function show(k){
    if(k===display)return
    display=k
    const points=shapes[k]
    inlay.setAttribute('points',points.slice(0,16).join(' '))
    table.setAttribute('points',points.slice(32).join(' '))
    for(const f of facets)f.clip.setAttribute('points',f.indices.map(i=>points[i]).join(' '))
    if(files.length)source.setAttribute('href',files.length>1?files[1+(k%(files.length-1))]:files[0])
    button.setAttribute('aria-label',`${name(k)} cut. Select next cut.`)
    title.textContent=name(k)
    fit()
  }
  function turn(a,b,t){
    const s=t*t*(3-2*t)
    const flip=Math.cos(Math.PI*s)
    show(flip<0?b:a)
    phase=s*Math.PI*4
    tilt=11*Math.sin(tau*s)
    compress=.04+.96*Math.abs(flip)
    title.style.opacity=String(Math.abs(flip))
    title.style.translate=`0 ${8*Math.sin(tau*s)}cqh`
    reflect(phase)
    playing=t>0&&t<1
  }
  function choose(step){
    const from=display,target=(from+step+3)%3
    api.tween(750,t=>turn(from,target,t))
    index=target
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(button,'click',()=>choose(1))
  api.on(button,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose(e.key==='ArrowRight'?1:-1)}
  })
  api.on(button,'pointermove',e=>{
    if(api.reduced||playing||e.pointerType==='touch')return
    const r=button.getBoundingClientRect()
    const u=(e.clientX-r.left)/Math.max(1,r.width)-.5
    const v=(e.clientY-r.top)/Math.max(1,r.height)-.5
    tilt=u*13
    reflect(phase+u*5-v*2)
  })
  api.on(button,'pointerleave',()=>{if(!playing){tilt=0;reflect(phase)}})
  function seek(t){
    if(t<.5)turn(0,1,Math.min(1,t*2.7))
    else turn(1,2,Math.min(1,(t-.5)*2.7))
  }
  show(0)
  reflect(0)
  api.resize(fit)
  root.ownerDocument.fonts?.load(`400 80px ${p.font}`,name(0)).then(fit,()=>{})
  return {seek,play(){api.tween(p.duration,seek)}}
}
