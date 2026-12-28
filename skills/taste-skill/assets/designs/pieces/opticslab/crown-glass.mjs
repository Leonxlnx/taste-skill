export const meta = {
  id:'crown-glass', title:'Crown glass', kind:'component',
  tags:['refraction','photography','loupe','landscape'],
  use:'Explore an inverted, sharply focused view inside a polished sphere.',
  interaction:'Move the sphere with the pointer or arrow keys. Tap or press Enter to change focus.',
  ratio:1.55,
  defaults:{images:['@alpine/0'], paper:'#263336', ink:'#071215', accent:'#e5f7ff',
    diameter:0.74, refractiveIndex:1.52, duration:4900}
}

export function mount(root,p,api) {
  api.css(`
    .orb{position:absolute;inset:0;outline:none;cursor:grab;touch-action:pan-y;
      user-select:none;background:var(--paper);overflow:hidden}
    .orb:active{cursor:grabbing}
    .orb img,.orb canvas{position:absolute;pointer-events:none}
    .orb img{inset:-5%;width:110%;height:110%;object-fit:cover;filter:blur(1.05cqmin) brightness(.83) saturate(.82)}
    .orb canvas{border-radius:50%;box-shadow:0 2.2cqmin 3.2cqmin -1cqmin color-mix(in srgb,var(--ink) 70%,transparent)}
    .orb:focus-visible canvas{outline:2px solid var(--accent);outline-offset:4px}
  `)
  const stage=api.el('div',{class:'orb',tabindex:0,role:'group',
    'aria-label':'Refracting glass sphere. Arrows move it. Enter switches magnification.'},root)
  const photo=api.el('img',{alt:'',draggable:false},stage)
  const ball=api.el('canvas',{'aria-hidden':true},stage)
  const surface=ball.getContext('2d')
  const src=api.el('canvas'), sample=src.getContext('2d',{willReadFrequently:true})
  const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n))
  const n=clamp(Number(p.refractiveIndex)||1.52,1.28,1.92)
  let W=0,H=0,d=0,S=0,x=.48,y=.51,z=0,ready=false,flip=false
  let field,windowPixels,sourcePixels,rows
  const rim=api.el('canvas'), coat=rim.getContext('2d')

  function optics() {
    // At incidence i and refraction r a ray through the ball turns by 2(i-r).
    // Equisolid projection keeps the peripheral rays inside a finite field.
    field=new Float32Array(S*S*2)
    windowPixels=surface.createImageData(S,S)
    rows=new Int32Array(S*2)
    const unit=2/S
    for(let j=0;j<S;j++){
      const v=(j+.5)*unit-1, span=Math.sqrt(1-v*v)
      rows[2*j]=Math.floor((1-span)*S/2)
      rows[2*j+1]=Math.ceil((1+span)*S/2)
      for(let i=rows[2*j];i<rows[2*j+1];i++){
        const u=(i+.5)*unit-1, r=Math.min(1,Math.hypot(u,v))
        const b=r>0?Math.sin(Math.asin(r)-Math.asin(r/n))/r:1-1/n
        const k=2*(j*S+i)
        field[k]=-u*b
        field[k+1]=-v*b
      }
    }
    rim.width=rim.height=S
    coat.scale(S,S)
    const fresnel=coat.createRadialGradient(.5,.5,.12,.5,.5,.5)
    for(const [a,c] of [[0,'#00000000'],[.69,'#00000000'],[.86,'#001a2919'],
      [.933,'#04152066'],[.973,'#011520ae'],[.985,'#6c9ba189'],[.996,'#ffffffcd'],[1,'#0b161a']])
      fresnel.addColorStop(a,c)
    coat.fillStyle=fresnel
    coat.fillRect(0,0,1,1)
    // An off-axis window reflection and the caustic at the far edge.
    coat.globalCompositeOperation='screen'
    const glint=coat.createRadialGradient(.278,.106,0,.278,.106,.42)
    glint.addColorStop(0,'rgba(250,255,255,.62)')
    glint.addColorStop(.42,'rgba(230,250,255,.17)')
    glint.addColorStop(1,'rgba(215,250,255,0)')
    coat.fillStyle=glint
    coat.fillRect(0,0,1,1)
    coat.fillStyle=p.accent
    coat.globalAlpha=.72
    coat.beginPath()
    coat.moveTo(.122,.227)
    coat.bezierCurveTo(.214,.073,.433,.008,.54,.035)
    coat.bezierCurveTo(.364,.046,.262,.111,.122,.227)
    coat.fill()
    coat.globalAlpha=.54
    coat.lineWidth=.006
    coat.lineCap='round'
    coat.strokeStyle=p.accent
    coat.beginPath()
    coat.arc(.5,.5,.484,.15*Math.PI,.48*Math.PI)
    coat.stroke()
    coat.globalAlpha=.5
    coat.beginPath()
    coat.ellipse(.162,.207,.045,.009,-.77,0,Math.PI*2)
    coat.fill()
  }

  function prepare(){
    if(!W||!H||!ready)return
    const scale=Math.min(2,1800/Math.max(W,H),1250/Math.sqrt(W*H))
    src.width=Math.max(2,Math.round(W*scale))
    src.height=Math.max(2,Math.round(H*scale))
    const f=Math.max(src.width/photo.naturalWidth,src.height/photo.naturalHeight)
    const sw=photo.naturalWidth*f,sh=photo.naturalHeight*f
    sample.drawImage(photo,(src.width-sw)/2,(src.height-sh)/2,sw,sh)
    try{sourcePixels=sample.getImageData(0,0,src.width,src.height).data}
    catch{sourcePixels=null}
  }
  function draw(){
    if(!S)return
    const cx=d/2+(W-d)*x, cy=d/2+(H-d)*y
    ball.style.transform='translate3d('+(cx-d/2)+'px,'+(cy-d/2)+'px,0)'
    if(!ready){surface.fillStyle=p.paper;surface.fillRect(0,0,S,S)}
    else {
      const w=src.width,h=src.height
      const ax=(.5+(cx/W-.5)*.8)*w,ay=(.5+(cy/H-.5)*.8)*h
      const size=Math.min(w,h)*(1.43-.56*z)
      if(sourcePixels){
        const buf=windowPixels.data, pix=sourcePixels
        for(let j=0;j<S;j++){
          for(let i=rows[2*j];i<rows[2*j+1];i++){
            const l=j*S+i, dx=field[l*2]*size,dy=field[l*2+1]*size
            // Reflect the outer field at the edge of a cropped photograph.
            let u=Math.abs(ax+dx),v=Math.abs(ay+dy)
            if(u>w-1)u=Math.abs(2*w-2-u)
            if(v>h-1)v=Math.abs(2*h-2-v)
            const column=Math.min(w-1,u|0),row=Math.min(h-1,v|0)*w
            const m=4*(column+row)
            const offset=Math.round(dx*.005)
            buf[4*l]=pix[4*(row+clamp(column-offset,0,w-1))]
            buf[4*l+1]=pix[m+1]
            buf[4*l+2]=pix[4*(row+clamp(column+offset,0,w-1))+2]
            buf[4*l+3]=255
          }
        }
        surface.putImageData(windowPixels,0,0)
      } else {
        // Cross-origin imagery still gets an inverted, magnified view.
        const side=Math.min(w,h)*(.93-.36*z)
        surface.save()
        surface.setTransform(-S/side,0,0,-S/side,S/2,S/2)
        surface.drawImage(src,-clamp(ax,side/2,w-side/2),-clamp(ay,side/2,h-side/2))
        surface.restore()
      }
    }
    surface.drawImage(rim,0,0)
  }
  api.resize((w,h)=>{
    W=w;H=h
    if(!(w>0&&h>0))return
    d=Math.min(W,H)*clamp(+p.diameter||.74,.22,.96)
    ball.style.width=ball.style.height=d+'px'
    const next=Math.max(8,Math.min(680,Math.round(d*Math.min(2,globalThis.devicePixelRatio||1))))
    if(next!==S){ball.width=ball.height=S=next;optics()}
    prepare()
    draw()
  })
  api.on(photo,'load',()=>{ready=true;prepare();draw()})
  if(p.images?.[0])photo.src=p.images[0]
  let start,dragged=false,focusing=false
  function move(e){
    if(e.pointerType!=='mouse'&&!start)return
    const r=stage.getBoundingClientRect()
    if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)dragged=true
    if(!focusing)api.stop()
    x=clamp((e.clientX-r.left-d/2)/(W-d))
    y=clamp((e.clientY-r.top-d/2)/(H-d))
    draw()
  }
  function zoom(){
    const a=z,b=flip?0:1
    flip=!flip;focusing=true
    api.tween(330,t=>{z=a+(b-a)*t*t*(3-2*t);focusing=t<1;draw()})
  }
  api.on(stage,'pointermove',move)
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    stage.setPointerCapture(e.pointerId)
    start=[e.clientX,e.clientY];dragged=false;move(e)
  })
  api.on(stage,'pointerup',()=>{if(start&&!dragged)zoom();start=null})
  api.on(stage,'pointercancel',()=>{start=null})
  api.on(stage,'keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();zoom();return}
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key]
    if(!dir)return
    e.preventDefault();if(!focusing)api.stop()
    x=clamp(x+dir[0]*.1);y=clamp(y+dir[1]*.1);draw()
  })
  function seek(t){
    focusing=false
    const a=Math.PI*2*t
    x=.48+.427*Math.sin(a)
    y=.51+.36*Math.sin(2*a)
    z=.5-.5*Math.cos(a)
    flip=z>.5
    draw()
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
