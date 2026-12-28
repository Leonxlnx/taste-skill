export const meta = {
  "id": "thimble-trefoil",
  "title": "Thimble trefoil",
  "kind": "component",
  "tags": [
    "rope",
    "textile",
    "knot",
    "three-dimensional"
  ],
  "use": "Inspect the weave and tracer yarn of a braided cord sample bent into a trefoil.",
  "interaction": "Drag to spin or tilt the cord. Arrow keys rotate it, and Home restores the front view.",
  "ratio": 1.32,
  "defaults": {
    "paper": "#e83f29",
    "ink": "#152c44",
    "accent": "#f7e9be",
    "weight": 34,
    "duration": 3900
  }
}

export function mount(root,p,api){
  api.css(`
    canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y}
    canvas:active{cursor:grabbing}canvas:focus-visible{outline-offset:-6px}
  `)
  const canvas=api.el('canvas',{role:'slider',tabindex:'0','aria-label':'Turn braided trefoil','aria-valuemin':0,'aria-valuemax':360},root)
  const c=canvas.getContext('2d')
  const {PI,cos,sin,hypot}=Math,tau=PI*2
  const diameter=Math.min(.94,Math.max(.26,(Number(p.weight)||34)/50))
  // Map opposed groups of over-and-under fibres onto a cylindrical sleeve.
  const sleeve=api.el('canvas',{width:320,height:320}),b=sleeve.getContext('2d')
  const color=value=>{b.fillStyle=value;b.fillRect(0,0,1,1);return b.getImageData(0,0,1,1).data}
  const yarn=color(p.accent),tracer=color(p.ink)
  const tex=b.createImageData(320,320)
  const fract=x=>x-Math.floor(x)
  for(let y=0;y<320;y++){
    const u=(y+.5)/160-1,theta=Math.asin(u)/tau
    const light=Math.sqrt(1-u*u)
    for(let x=0;x<320;x++){
      const s=x/320
      const a=4*s+theta*10,d=4*s-theta*10
      const over=(Math.floor(a)+Math.floor(d))&1
      const phase=over?a:d
      const base=over&&((Math.floor(a)%4+4)%4===0)?tracer:yarn
      const groove=sin(fract(phase)*PI)
      const strand=sin((phase*7+.065*sin(theta*41+s*tau))*tau)
      const thread=cos((phase*24+.08*sin(theta*53+s*tau))*tau)
      const ramp=(.51+.54*light-.22*u)*(.61+.41*groove**.42+.055*strand+.045*thread)
      const spec=17*Math.max(0,1-7*Math.abs(u+.33))*(1+.6*thread)
      const i=4*(320*y+x)
      for(let k=0;k<3;k++)tex.data[i+k]=base[k]*ramp+spec
      tex.data[i+3]=255
    }
  }
  b.putImageData(tex,0,0)
  let w=1,h=1,yaw=-.10,pitch=.19
  const samples=960,curve=[]
  for(let i=0;i<samples;i++){
    const t=tau*i/samples
    curve.push([1.13*(sin(t)+2*sin(t*2)),cos(t)-2*cos(2*t)+.4,1.02*sin(3*t)])
  }
  const wrap=a=>(a%tau+tau)%tau
  function render(turn,tilt){
    yaw=turn;pitch=tilt
    canvas.setAttribute('aria-valuenow',Math.round(wrap(turn)*180/PI))
    const cy=cos(turn),sy=sin(turn),cx=cos(tilt),sx=sin(tilt)
    const points=curve.map(([x,y,z])=>{
      const v=z*cy-x*sy
      return [x*cy+z*sy,y*cx-v*sx,v*cx+y*sx]
    })
    let right=0,bottom=0
    for(const [x,y] of points){right=Math.max(right,Math.abs(x));bottom=Math.max(bottom,Math.abs(y))}
    const scale=Math.min(w*.443/(right+diameter/2),h*.438/(bottom+diameter/2))
    const cord=diameter*scale
    c.clearRect(0,0,w,h)
    c.save();c.translate(w/2,h/2)
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x*scale,y*scale)
    c.closePath()
    c.lineJoin='round'
    c.save()
    c.translate(cord*.16,cord*.22)
    c.strokeStyle='rgba(56,15,12,.17)';c.lineWidth=cord*1.04;c.stroke()
    c.translate(-cord*.08,-cord*.1)
    c.strokeStyle='rgba(56,15,12,.23)';c.lineWidth=cord*1.015;c.stroke()
    c.restore()
    c.lineWidth=cord*.98;c.strokeStyle=p.ink;c.stroke()
    const strips=points.map(([x,y,z],i)=>{
      const [x2,y2,z2]=points[(i+1)%samples]
      return {x:x*scale,y:y*scale,z:(z+z2)*.5,dx:(x2-x)*scale,dy:(y2-y)*scale,i}
    })
    strips.sort((a,b)=>a.z-b.z)
    // Each strip covers a short arc with slight overlap at the outside bend.
    for(const {x,y,z,dx,dy,i} of strips){
      const size=hypot(dx,dy)
      if(size<.0001)continue
      const l=dx/size,m=dy/size
      c.save()
      c.transform(l,m,-m,l,x,y)
      const step=320/48,width=size*1.55+1.1
      c.drawImage(sleeve,i%48*step,0,step,320,(size-width)/2,-cord*.5,width,cord)
      const shade=.18*(1-z/3)+.09*(1-l)
      c.fillStyle=`rgba(18,9,10,${shade})`
      c.fillRect(0,-cord*.5,size+.06,cord)
      c.restore()
    }
    c.restore()
  }
  function seek(t){render(-.1+tau*t,.19+.34*sin(tau*t))}
  function play(){api.tween(p.duration,seek)}
  let grab=null
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();canvas.setPointerCapture(e.pointerId)
    grab={x:e.clientX,y:e.clientY,a:yaw,b:pitch,id:e.pointerId}
  })
  api.on(canvas,'pointermove',e=>{
    if(!grab||e.pointerId!==grab.id)return
    render(grab.a+(e.clientX-grab.x)/w*tau,Math.max(-1.3,Math.min(1.3,grab.b-(e.clientY-grab.y)/h*PI)))
  })
  api.on(canvas,'lostpointercapture',()=>{grab=null})
  api.on(canvas,'keydown',e=>{
    const d=PI/12
    const actions={ArrowLeft:[yaw-d,pitch],ArrowRight:[yaw+d,pitch],ArrowUp:[yaw,pitch+d],ArrowDown:[yaw,pitch-d],Home:[-.1,.19],End:[tau,0]}
    if(!Object.hasOwn(actions,e.key))return
    api.stop();e.preventDefault();render(...actions[e.key])
  })
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    const k=Math.min(2,1770/Math.max(w,h))
    canvas.width=Math.ceil(w*k);canvas.height=Math.ceil(h*k)
    c.setTransform(k,0,0,k,0,0);render(yaw,pitch)
  })
  return {seek,play}
}
