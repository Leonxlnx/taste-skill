export const meta = {
  "id": "bristle-study",
  "title": "Bristle study",
  "kind": "component",
  "tags": [
    "painting",
    "brushwork",
    "drawing",
    "type"
  ],
  "use": "Sweep a second image across a drawing in progress and its wordmark.",
  "interaction": "Draw a stroke across the photograph, or tap to pull a new brushstroke. Enter adds a stroke and Escape clears the drawing.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#2336c6",
    "ink": "#fffdf6",
    "accent": "#e9fa6b",
    "font": "Instrument Serif, Georgia, serif",
    "text": "Étude",
    "images": [
      "@assembly/1",
      "@art/2"
    ],
    "duration": 3600
  }
}

export function mount(root,p,api){
  api.css(`
    .brush{position:absolute;inset:0;cursor:crosshair;touch-action:pan-y;user-select:none;background:var(--paper);border:0;padding:0;width:100%;height:100%;display:block;isolation:isolate;text-align:left;overflow:hidden}
    .brush:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .brush>*{position:absolute;display:block;pointer-events:none}
    .room{top:0;left:0;height:100%;width:57%;object-fit:cover;object-position:68% 46%;transform:scaleX(-1);filter:grayscale(1) contrast(1.09)}
    .mark{white-space:nowrap;letter-spacing:-.05em;left:42%;top:52%;width:54%;font:400 min(32cqw,53cqh)/1 var(--font);translate:0 -50%;transform-origin:0 50%;color:var(--ink)}
    .wash,.fresh{width:100%;height:100%;inset:0}
    @container(max-aspect-ratio:1/1){
      .room{height:67%;width:100%;object-position:68% 38%}
      .mark{width:88%;left:5%;top:72%;font-size:min(51cqw,35cqh)}
    }
  `)
  const files=(p.images||[]).filter(Boolean)
  const stage=api.el('button',{class:'brush',type:'button','aria-label':'Paint across the studio. Enter adds a brushstroke. Escape clears.'},root)
  api.el('img',{class:'room',alt:'',src:files[0],draggable:false},stage)
  const ground=api.el('canvas',{class:'wash'},stage)
  const mark=api.el('span',{class:'mark','aria-hidden':true},stage,String(p.text))
  const top=api.el('canvas',{class:'fresh'},stage)
  const coating=ground.getContext('2d'),wet=top.getContext('2d')
  const pic=api.el('img',{hidden:'',alt:''},root)
  const pigment=api.el('canvas'),source=pigment.getContext('2d')
  let width=1,height=1,tall=false,automatic=0,painted=[],active,dragged=false
  const lines=[
    [[-.11,.96],[.07,.84],[.31,.72],[.56,.54],[.74,.34],[.8,.18],[.72,.1],[.51,.15],[.39,.26]],
    [[.05,.17],[.24,.08],[.48,.06],[.72,.16],[.82,.38],[.73,.63],[.5,.86],[.27,1.04]],
    [[.11,.94],[.25,.78],[.51,.61],[.81,.49],[.99,.31],[.92,.1],[.8,-.03]],
    [[-.08,.7],[.17,.54],[.42,.51],[.67,.66],[.82,.79],[.97,.78],[1.09,.62]]
  ]
  function curve(path){
    const points=[]
    for(let i=0;i<path.length-1;i++){
      const a=path[Math.max(0,i-1)],b=path[i],c=path[i+1],d=path[Math.min(path.length-1,i+2)]
      for(let j=0;j<9;j++){
        const t=j/9
        points.push([0,1].map(n=>b[n]+.5*t*(c[n]-a[n]+t*(2*a[n]-5*b[n]+4*c[n]-d[n]+t*(-a[n]+3*b[n]-3*c[n]+d[n])))))
      }
    }
    points.push(path[path.length-1])
    return points
  }
  const gestures=lines.map(curve)
  function brush(ctx,path,limit,weight,tilt){
    const count=Math.floor((path.length-1)*Math.min(1,limit))
    if(count<1)return
    const diameter=Math.min(width,height)*weight
    // A flat brush retains its angle as it turns. A few longer hairs lead and trail the paint.
    const left=[],right=[]
    for(let i=0;i<=count;i++){
      const [x,y]=path[i],u=i/Math.max(1,path.length-1)
      const pressure=.62+.34*Math.sin(Math.PI*u)+.054*Math.sin(u*19)
      const angle=tilt+.24*Math.cos(u*6)
      const dx=diameter*.5*Math.cos(angle)*pressure,dy=diameter*.5*Math.sin(angle)*pressure
      left.push([x*width-dx,y*height-dy])
      right.push([x*width+dx,y*height+dy])
    }
    ctx.fillStyle='#fff'
    ctx.strokeStyle='#fff'
    ctx.globalAlpha=1
    ctx.beginPath()
    for(const [x,y] of left)ctx.lineTo(x,y)
    for(let i=count;i>=0;i--)ctx.lineTo(...right[i])
    ctx.closePath()
    ctx.fill()
    for(let i=0;i<30;i++){
      const ratio=i%2?1.01+.0025*i:-.01-.0027*i
      const x0=left[0][0]+(right[0][0]-left[0][0])*ratio
      const y0=left[0][1]+(right[0][1]-left[0][1])*ratio
      ctx.beginPath()
      ctx.moveTo(x0,y0)
      for(let j=1;j<=count;j++){
        const [x,y]=left[j],r=right[j],wobble=.003*Math.sin(i+j*.51)
        ctx.lineTo(x+(r[0]-x)*(ratio+wobble),y+(r[1]-y)*(ratio+wobble))
      }
      ctx.lineWidth=Math.max(.6,diameter*(.003+.0012*(i%5)))
      ctx.globalAlpha=.35+(i%6)*.1
      ctx.stroke()
    }
    ctx.globalAlpha=1
  }
  function ink(ctx){
    ctx.globalCompositeOperation='source-in'
    ctx.drawImage(pigment,0,0)
    ctx.globalCompositeOperation='source-over'
  }
  function redraw(){
    wet.clearRect(0,0,width,height)
    painted.forEach((g,i)=>brush(wet,g,1,.19,.82+i*.41))
    if(automatic>0){
      const k=Math.floor(Math.min(2.999,automatic))
      for(let i=0;i<=k;i++)brush(wet,gestures[1+i],Math.min(1,automatic-i),.184,.92+i*.22)
    }
    ink(wet)
  }
  function prepare(){
    if(api.signal.aborted)return
    source.fillStyle=p.accent
    source.fillRect(0,0,width,height)
    if(pic.naturalWidth){
      const d=Math.max(width/pic.naturalWidth,height/pic.naturalHeight)
      source.drawImage(pic,(width-d*pic.naturalWidth)*.5,(height-d*pic.naturalHeight)*.5,d*pic.naturalWidth,d*pic.naturalHeight)
    }
    coating.clearRect(0,0,width,height)
    brush(coating,gestures[0],1,tall?.34:.32,.98)
    ink(coating)
    coating.strokeStyle=p.accent
    coating.lineWidth=Math.min(width,height)*.008
    coating.beginPath()
    coating.moveTo(.04*width,.94*height)
    coating.bezierCurveTo(.65*width,.54*height,1.15*width,-.27*height,.43*width,.16*height)
    coating.stroke()
    redraw()
  }
  function fit(){
    if(api.signal.aborted)return
    mark.style.transform=`scaleX(${Math.min(1,mark.clientWidth/Math.max(1,mark.scrollWidth))})`
  }
  api.resize((w,h)=>{
    const d=Math.min(2,1510/Math.max(1,w,h))
    width=Math.max(1,Math.round(w*d));height=Math.max(1,Math.round(h*d))
    tall=w<=h
    for(const item of [ground,pigment,top]){item.width=width;item.height=height}
    fit()
    prepare()
  })
  root.ownerDocument.fonts?.load(`400 80px ${p.font}`,String(p.text)).then(fit,()=>{})
  api.on(pic,'load',prepare)
  if(files.length)pic.src=files[1%files.length]
  function point(e){
    const b=stage.getBoundingClientRect()
    return [(e.clientX-b.left)/Math.max(1,b.width),(e.clientY-b.top)/Math.max(1,b.height)]
  }
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    active={id:e.pointerId,points:[point(e)]}
    dragged=false
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(active?.id!==e.pointerId)return
    const a=active.points.at(-1),b=point(e)
    if(Math.hypot(a[0]-b[0],a[1]-b[1])<.009)return
    if(!dragged){
      if(painted.length>=5)painted.shift()
      painted.push(active.points)
      dragged=true
    }
    if(active.points.length<170)active.points.push(b)
    else active.points[169]=b
    redraw()
  })
  api.on(stage,'lostpointercapture',()=>{active=null})
  api.on(stage,'click',e=>{
    if(!dragged||e.detail===0){
      if(automatic>=3){painted=[];automatic=0}
      const start=Math.floor(automatic)
      api.tween(790,t=>{automatic=start+t*t*(3-2*t);redraw()})
    }
    dragged=false
  })
  api.on(stage,'keydown',e=>{
    if(e.key==='Escape'){api.stop();painted=[];automatic=0;redraw()}
  })
  function seek(t){
    painted=[]
    const k=t*3,u=k%1
    automatic=Math.floor(k)+u*u*(3-2*u)
    redraw()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
