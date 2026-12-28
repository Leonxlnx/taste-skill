export const meta={
  id:'lynx-in-two-inks',title:'Lynx in two inks',kind:'component',ratio:1.26,
  tags:['wildlife','linocut','colour separation','portrait'],
  use:'Separate a wildlife portrait into two printable values. The blade marks follow local changes in the image. Proof either block alone or superimpose them.',
  interaction:'Toggle either ink below the print. Press the portrait or the photograph key to compare the original. Left and Right cycle the proofs.',
  defaults:{font:'Archivo, sans-serif',paper:'#f8f6df',ink:'#141d25',accent:'#ce5626',images:['@wild/1'],alt:'Lynx facing the camera',labels:['Red earth','Charcoal','Photograph'],darkCut:77,lightCut:158,grain:1.1,focalX:.49,focalY:.43,duration:2700}
}
export function mount(root,p,api){
  api.css(`
    .block{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) clamp(12cqh,10cqw,18cqh)}
    button{padding:0;background:transparent;border:0;cursor:pointer}
    .print{display:block;position:relative;overflow:hidden}
    .print:focus-visible{outline-offset:-6px;outline-color:var(--paper)}
    canvas,.print img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .proofs{display:flex;align-items:stretch;justify-content:center;gap:4cqw;padding:0 3cqw}
    .proof{display:flex;align-items:center;justify-content:center;gap:.55em;min-width:0;white-space:nowrap;font-size:min(3cqw,4.2cqh);font-weight:500;letter-spacing:-.03em}
    .proof:focus-visible{outline-offset:-1px}
    .proof span{overflow:hidden;text-overflow:ellipsis}
    .proof svg,.proof img{display:block;width:1.72em;height:1.72em;flex:none;object-fit:cover}
    .proof svg path{fill:none;stroke-width:1.35}
    .proof[aria-pressed=true] svg path{fill:currentColor}
    .proof[aria-pressed=true] span,.proof:hover span{text-decoration:underline;text-underline-offset:.2em}
    @container(aspect-ratio < 1/1){
      .proof{font-size:3.85cqw;flex-direction:column;max-width:31%;gap:.3em}
      .proof span{max-width:100%}
      .proofs{gap:7cqw}
    }
  `)
  const stage=api.el('div',{class:'block'},root)
  const picture=api.el('button',{class:'print',type:'button','aria-label':'Compare the print to the original photograph'},stage)
  const source=api.el('img',{src:p.images?.[0],alt:p.alt,draggable:false},picture)
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number(n)||0))
  const fx=clamp(p.focalX,0,1),fy=clamp(p.focalY,0,1)
  source.style.objectPosition=100*fx+'% '+100*fy+'%'
  const layer=[0,1,2].map(()=>api.el('canvas',{'aria-hidden':true},picture))
  const bar=api.el('div',{class:'proofs',role:'group','aria-label':'Printing blocks'},stage)
  const buttons=[0,1,2].map(i=>{
    const button=api.el('button',{class:'proof',type:'button'},bar)
    if(i===2)api.el('img',{src:p.images?.[0],alt:'',draggable:false},button)
    else{
      const svg=api.svg('svg',{viewBox:'0 0 34 34','aria-hidden':true},button)
      svg.style.color=i?'var(--ink)':'var(--accent)'
      api.svg('path',{d:i?'M4 5L21 3L30 5L31 21L29 31L3 30L3 15Z':'M4 3L26 4L31 7L30 22L28 30L4 31L3 19Z',stroke:'currentColor'},svg)
    }
    api.el('span',{},button,p.labels?.[i]||meta.defaults.labels[i])
    api.on(button,'click',()=>pick(i===2?mode===0?last:0:mode^(1<<i)))
    return button
  })
  let mode=3,last=3,mix=[1,1,1]
  function set(values,target){
    mode=target;mix=values
    if(mode)last=mode
    layer.forEach((v,i)=>v.style.opacity=values[i])
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===2?mode===0:!!(mode&(1<<i)))))
    picture.setAttribute('aria-pressed',String(!mode))
  }
  const channels=m=>[Number(!!m),m&1,(m&2)/2]
  function pick(target){
    const from=mix,into=channels(target)
    api.tween(p.duration*.17,t=>{
      const s=.5-.5*Math.cos(t*Math.PI)
      set(from.map((v,j)=>v+(into[j]-v)*s),target)
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index:target},bubbles:true,composed:true}))
  }
  api.on(picture,'click',()=>pick(mode?0:last))
  api.on(stage,'keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault();pick((mode+(e.key==='ArrowRight'?1:3))%4)
  })
  function cut(){
    const ow=source.naturalWidth,oh=source.naturalHeight
    const width=picture.clientWidth,height=picture.clientHeight
    if(!ow||!oh||!width||!height)return
    const density=Math.min(2,1360/Math.max(width,height))
    const w=Math.round(width*density),h=Math.round(height*density)
    const fit=Math.max(w/ow,h/oh)
    const sample=api.el('canvas',{width:w,height:h})
    const brush=sample.getContext('2d',{willReadFrequently:true})
    brush.drawImage(source,(w-ow*fit)*fx,(h-oh*fit)*fy,ow*fit,oh*fit)
    let rgba
    try{rgba=brush.getImageData(0,0,w,h).data}
    catch{
      // A third-party image can forbid readback. Keep the unaltered photograph usable.
      layer.forEach(v=>v.hidden=true)
      return
    }
    const [ground,under,key]=layer.map(v=>{
      v.width=w;v.height=h
      return v.getContext('2d')
    })
    ground.fillStyle=p.paper;ground.fillRect(0,0,w,h)
    const shade=new Uint8Array(w*h)
    for(let i=0;i<shade.length;i++)shade[i]=(rgba[4*i]*3+rgba[4*i+1]*6+rgba[4*i+2])/10
    const mid=clamp(p.lightCut,2,254),dark=clamp(p.darkCut,1,mid-1)
    const spacing=Math.max(1.7,Math.max(w,h)/315*clamp(p.grain,.66,3))
    const value=(x,y)=>shade[Math.max(0,Math.min(w-1,Math.round(x)))+w*Math.max(0,Math.min(h-1,Math.round(y)))]
    let seed=750
    const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
    // Cut tapered strokes along local isophotes. Keep open paper between the narrower strokes.
    function carve(context,threshold,colour){
      context.fillStyle=colour
      const d=spacing
      for(let j=-1;j*d<h+d;j++){
        context.beginPath()
        for(let i=-1;i*d<w+d;i++){
          const x=(i+.44*rand()+.48*(j%2))*d,y=(j+.46*rand())*d
          const v=value(x,y)
          if(v>threshold+21)continue
          const gx=value(x+d,y)-value(x-d,y),gy=value(x,y+d)-value(x,y-d)
          const axis=Math.atan2(gx,-gy)+.18*(rand()-.5)+(Math.abs(gx)+Math.abs(gy)<8?.71:0)
          const length=(1.03+rand()*.77)*d
          const half=d*clamp((threshold-v+22)/67,.085,1.18)
          const dx=Math.cos(axis),dy=Math.sin(axis)
          context.moveTo(x-dx*length,y-dy*length)
          context.quadraticCurveTo(x-dy*half*1.65,y+dx*half*1.65,x+dx*length,y+dy*length)
          context.quadraticCurveTo(x+dy*half*2.7,y-dx*half*2.7,x-dx*length,y-dy*length)
          context.closePath()
        }
        context.fill()
      }
    }
    carve(under,mid,p.accent)
    carve(key,dark,p.ink)
    set(mix,mode)
  }
  api.on(source,'load',cut)
  api.resize(cut)
  set(mix,mode)
  const order=[3,0,1,3,2]
  const seek=t=>{
    const f=t*(order.length-1)
    const j=Math.min(order.length-2,Math.floor(f)),s=.5-.5*Math.cos((f-j)*Math.PI)
    const b=channels(order[j+1])
    set(channels(order[j]).map((v,i)=>v+(b[i]-v)*s),order[Math.round(f)])
  }
  return{seek,play(){api.tween(p.duration,seek)}}
}
