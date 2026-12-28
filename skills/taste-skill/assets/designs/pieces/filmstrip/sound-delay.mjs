export const meta={
  id:'sound-delay',title:'Sound delay',kind:'component',ratio:1.75,
  tags:['seascape','reflection','depth','portfolio'],
  use:'Browse seascapes as a line of photographic screens emerging from a still inlet.',
  interaction:'Pull a reflection sideways or press an arrow key. Tap the left or right side to step through the inlet.',
  defaults:{paper:'#0c1518',ink:'#d9e7e8',accent:'#638b90',images:['@coast/1','@coast/0','@coast/9','@coast/7','@coast/4','@coast/5'],duration:1760}
}

export function mount(root,p,api){
  api.css(`
    .sound{display:block;width:100%;height:100%;touch-action:pan-y pinch-zoom;user-select:none;cursor:grab;
      background:linear-gradient(to bottom,var(--paper),color-mix(in srgb,var(--accent) 25%,var(--paper)) 68%,var(--paper))}
    .sound:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}
    .sound:active{cursor:grabbing}
  `)
  const sources=p.images.filter(Boolean),n=sources.length
  const screen=api.el('canvas',{class:'sound',tabindex:0,role:'slider','aria-label':'Reflected seascapes',
    'aria-valuemin':1,'aria-valuemax':Math.max(n,1),'aria-valuenow':1},root)
  const ctx=screen.getContext('2d')
  const plane=api.el('canvas'),flat=plane.getContext('2d')
  let width=1,height=1,current=0,ripple=0,selection=0,grip=null
  const wrap=i=>(i%n+n)%n
  const photos=sources.map(src=>{
    const img=api.el('img',{alt:''})
    api.on(img,'load',()=>render(current,ripple))
    img.src=src
    return img
  })
  // Each panel yaws about a vertical edge. Sample in depth rather than stretching a trapezoid.
  function panel(img,cx,bottom,w,h,tilt,light,alpha){
    if(!img.naturalWidth||w<=0||h<=0||alpha<=0)return
    const a=img.naturalWidth,b=img.naturalHeight
    const sw=Math.min(a,b*w/h),sh=Math.min(b,a*h/w)
    const strips=Math.max(2,Math.ceil(w/4))
    flat.globalAlpha=alpha
    const u0=1-tilt*.5,u1=1+tilt*.5
    for(let i=0;i<strips;i++){
      const s=i/strips,e=(i+1)/strips
      const x0=s*u1/(u0+s*tilt),x1=e*u1/(u0+e*tilt)
      const dx=cx+w*(x0-.5),dy=h/(u0+(s+e)*.5*tilt)
      flat.drawImage(img,(a-sw)/2+s*sw,(b-sh)/2,sw/strips,sh,dx,bottom-dy,(x1-x0)*w+.62,dy+.5)
    }
    flat.globalAlpha=1
    flat.beginPath()
    flat.moveTo(cx-w/2,bottom);flat.lineTo(cx-w/2,bottom-h/u0)
    flat.lineTo(cx+w/2,bottom-h/u1);flat.lineTo(cx+w/2,bottom);flat.closePath()
    flat.fillStyle=`rgba(4,13,16,${(1-light)*alpha})`
    flat.fill()
  }
  function render(value,chop=0){
    current=value;ripple=chop
    if(!n)return
    const W=width,H=height
    const line=Math.round(H*.708)
    flat.clearRect(0,0,W,H);ctx.clearRect(0,0,W,H)
    const w=Math.min(W*.556,H*.888),h=Math.min(H*.59,W*.77)
    const odd=Math.floor(value),travel=value-odd
    // Screens farther from the viewer peel apart as the foremost one sinks.
    const scenery=[]
    for(let k=-2;k<=3;k++){
      const d=k-travel,r=Math.abs(d)
      if(r>=2.25||(n===1&&k!==0))continue
      const mount=Math.max(0,1-r)
      const focus=mount*mount*(3-2*mount)
      const x=W*.5+Math.sign(d)*W*(.402*Math.min(r,1)+.229*Math.max(r-1,0))
      const vf=.53+.47*focus-.08*Math.max(0,r-1)
      const span=w*(.445+.555*focus)
      const y=line+h*.085*Math.sin(Math.PI*mount)
      scenery.push({r,img:photos[wrap(odd+k)],x,y,span,h:h*vf,tilt:-Math.sign(d)*.37*(1-focus),light:.72+.28*focus})
    }
    scenery.sort((a,b)=>b.r-a.r)
    for(const s of scenery)panel(s.img,s.x,s.y,s.span,s.h,s.tilt,s.light,Math.min(1,2.25-s.r))
    ctx.drawImage(plane,0,0,W,line,0,0,W,line)
    // Anamorphic, broken vertical reflection. Work in output pixels to keep the horizon locked.
    const depth=H-line
    for(let y=0;y<depth;y+=2){
      const f=y/depth
      const wave=Math.sin(y*.371-6*value)+.48*Math.sin(y*1.53+31*value)+Math.sin(y*.093-8*value)
      const sampleY=Math.max(0,line-3-y*1.22+wave*f*4)
      const deltaX=(wave+.36*Math.sin(33*y))*W*(.00045+.0038*f+.013*chop*f)
      ctx.globalAlpha=(.57-.51*f)*(.95+.04*Math.sin(y*1.74))
      ctx.drawImage(plane,0,sampleY,W,2,deltaX,line+y,W,2)
    }
    ctx.globalAlpha=1
  }
  api.resize((w,h)=>{
    const scale=Math.min(1.6,1600/Math.max(1,w),1300/Math.max(1,h))
    width=screen.width=plane.width=Math.max(3,Math.round(w*scale))
    height=screen.height=plane.height=Math.max(6,Math.round(h*scale))
    render(current,ripple)
  })
  function choose(q){
    const index=wrap(q)
    if(index===selection)return
    selection=index
    screen.setAttribute('aria-valuenow',index+1)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function cross(a,b,t){
    const x=t*t*(3-2*t)
    render(a+(b-a)*x,Math.sin(t*Math.PI)**2)
    if(t===1)choose(b)
  }
  function go(to,ms){
    if(n<2)return
    const from=current
    api.tween(ms,t=>cross(from,to,t))
  }
  api.on(screen,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||n<2)return
    api.stop()
    const {left,width}=screen.getBoundingClientRect()
    grip={id:e.pointerId,x:e.clientX,from:current,side:e.clientX-left<width*.44?-1:1,span:Math.max(1,width*.46)}
    screen.setPointerCapture(grip.id)
  })
  api.on(screen,'pointermove',e=>{
    if(grip?.id!==e.pointerId||api.reduced)return
    const t=(grip.x-e.clientX)/grip.span
    render(grip.from+t,Math.min(1,Math.abs(3*t)))
  })
  function release(e){
    if(grip?.id!==e.pointerId)return
    const g=grip;grip=null
    const dx=g.x-e.clientX
    const dest=e.type!=='pointerup'?Math.round(current):Math.abs(dx)<5?Math.round(g.from)+g.side:
      Math.round(g.from+dx/g.span+.17*Math.sign(dx))
    go(dest,p.duration*(Math.abs(dx)<5?.72:.39))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(screen,name,release)
  api.on(screen,'keydown',e=>{
    const next={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,' ':1,Enter:1,
      Home:-wrap(Math.round(current)),End:n-1-wrap(Math.round(current))}[e.key]
    if(typeof next!=='number'||n<2)return
    grip=null;e.preventDefault()
    go(Math.round(current)+next,p.duration*.67)
  })
  return {seek(t){grip=null;if(n>1){cross(0,1,t);if(t===0)choose(0)}},
    play(){grip=null;go(Math.round(current)+1,p.duration)}}
}
