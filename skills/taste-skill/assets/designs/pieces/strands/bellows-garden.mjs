export const meta={
  id:'bellows-garden',title:'Bellows garden',kind:'component',ratio:1.75,
  tags:['cursor','pointer','trail','hover','macro','photography','accordion','paper'],
  use:'Travel along a folded botanical photograph. A finger can pull the paper mountains up or press them flat.',
  interaction:'Brush across the folds to bend them. Tap or press Space to flatten the sheet and again to refold. Arrows guide the crease. Enter changes the photograph.',
  defaults:{paper:'#211d20',ink:'#120a09',accent:'#ffd7aa',images:['@garden/0','@garden/7','@garden/3'],folds:18,duration:3900}
}

export function mount(root,p,api){
  api.css(`
    .bellows{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab}
    .bellows:active{cursor:grabbing}.bellows:focus-visible{outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'bellows',role:'group',tabindex:'0','aria-label':meta.interaction},root)
  const c=canvas.getContext('2d')
  const {min,max,round,exp,cos,sin,hypot,PI}=Math,tau=2*PI
  let w,h,u,t=0,image,index=0,start,flat=0,fixed=false,frame,live=false,phase=0
  let x=.48,y=.54
  const n=2*round(max(7,min(33,+p.folds||18)))
  const wave=new Float32Array(n+1),speed=new Float32Array(n+1)
  function load(){
    if(!p.images.length)return
    image=api.el('img',{alt:''})
    api.on(image,'load',draw)
    image.src=p.images[index]
  }
  function draw(){
    const dh=min(h*.655,w*1.03),dw=min(w*.846,h*1.87)
    const ww=dw*(1+.088*flat),dhPhoto=dh*(1+.29*flat)
    const scale=max(dw/(image?.naturalWidth||1),dh/(image?.naturalHeight||1))
    const sw=dw/scale,sh=dh/scale
    const rolled=1-flat
    let extent=0
    const spine=Array.from(wave,(v,i)=>{
      const s=i/n,q=cos(i*PI)
      const bell=exp(-19*(s-x)**2)
      const width=.99+rolled*(.29*sin(7*s+phase)-.41*q*cos(4*s-.77+phase*.28)-.25*bell)
      extent+=i?max(.22,width):0
      const centre=h*.5+rolled*(v*dh+.116*h*sin(6.7*s+phase-.6))
      const half=dhPhoto*.5*(1+rolled*(q*.04+.093*cos(s*5+phase)-.17*bell))
      return {x:extent,top:centre-half,bottom:centre+half}
    })
    for(const a of spine)a.x=(w-ww)*.5+a.x/extent*ww
    c.clearRect(0,0,w,h)
    c.save();c.beginPath()
    for(const a of spine)c.lineTo(a.x,a.top)
    for(let i=n;i>=0;i--)c.lineTo(spine[i].x,spine[i].bottom)
    c.closePath();c.shadowColor='#080509e0';c.shadowBlur=u*.052;c.shadowOffsetY=u*.055
    c.fillStyle=p.ink;c.fill();c.restore()
    for(let i=0;i<n;i++){
      const a=spine[i],b=spine[i+1],width=b.x-a.x,height=(a.bottom-a.top+b.bottom-b.top)/2
      c.save();c.beginPath()
      c.moveTo(a.x-.36,a.top)
      c.lineTo(b.x+.36,b.top);c.lineTo(b.x+.36,b.bottom);c.lineTo(a.x-.36,a.bottom);c.closePath()
      c.clip()
      // The top and bottom diverge slightly. Split each face into two affine strips
      // along its height so the picture hugs the mountain and valley folds.
      if(image?.naturalWidth){
        const dx=(image.naturalWidth-sw)*.5+sw*i/n,dy=(image.naturalHeight-sh)*.5
        for(let j=0;j<2;j++){
          c.save()
          const k=(j+.5)/2
          const slope=((b.top-a.top)*(1-k)+(b.bottom-a.bottom)*k)/width
          const base=(a.top+b.top-height+slope*(-width))/2+height*.5
          c.translate(a.x,base);c.transform(1,slope,0,1,0,0)
          const guard=1.5+Math.abs(a.bottom-a.top-height)*.6
          const pad=guard/height*sh
          c.drawImage(image,dx,dy+j*sh/2-pad,sw/n,sh/2+2*pad,-.5,j*height/2-guard,width+1,height/2+2*guard)
          c.restore()
        }
      }
      const light=c.createLinearGradient(a.x,0,b.x,0)
      const k=max(0,min(1,.55+.25*cos(i/n*5+phase)))
      if(i%2){
        light.addColorStop(0,'#0000001f');light.addColorStop(.85,p.ink);light.addColorStop(1,'#000000ef')
        c.globalAlpha=rolled*(.52+.28*k)
      }else{
        light.addColorStop(0,'#00000090');light.addColorStop(.74,'#ffffff00');light.addColorStop(1,p.accent)
        c.globalAlpha=rolled*(.21+.19*k)
      }
      c.fillStyle=light;c.fillRect(a.x-1,0,width+2,h)
      if(i%2===0){
        c.beginPath();c.moveTo(b.x,b.top);c.lineTo(b.x,b.bottom)
        c.globalAlpha=rolled*.72;c.strokeStyle=p.accent;c.lineWidth=max(.5,u*.0013);c.stroke()
      }
      c.restore()
    }
  }
  function stop(){frame?.();frame=null}
  function seek(q){
    stop();t=q;live=false;fixed=false;flat=0;phase=q*tau+.48
    x=.52+.31*sin(q*tau);y=.49-.25*sin(q*tau*2)
    for(let i=0;i<=n;i++){wave[i]=.092*sin(i/n*7+phase*.58)*cos(phase);speed[i]=0}
    draw()
  }
  function pull(X,Y){
    if(fixed)return
    api.stop();live=true;flat=0
    x=min(1,max(0,X));y=min(1,max(0,Y));phase=.48+(x-.5)*2.8
    for(let i=0;i<=n;i++){
      const pull=exp(-88*(i/n-x)**2)
      speed[i]+=(y-.5)*.084*pull
      wave[i]+=(.54*(y-.5)-wave[i])*.57*pull
    }
    if(api.reduced){draw();return}
    if(frame)return
    frame=api.frame((_,dt)=>{
      const delta=min(dt,24)/16.67
      let energy=0
      for(let i=0;i<=n;i++){
        const d=wave[max(0,i-1)]+wave[min(n,i+1)]-2*wave[i]
        const target=exp(-76*(i/n-x)**2)*(y-.5)*.48
        speed[i]=(speed[i]+delta*(d*.14+(target-wave[i])*.047))*.794**delta
        energy+=Math.abs(speed[i])
      }
      for(let i=0;i<=n;i++)wave[i]=max(-.28,min(.28,wave[i]+speed[i]*delta))
      draw()
      if(energy<.001)stop()
    })
  }
  function fold(){
    stop();live=true;fixed=!fixed
    const a=flat, b=fixed?1:0
    api.tween(670,v=>{flat=a+(b-a)*v*v*(3-2*v);draw()})
  }
  function touch(e){
    const r=canvas.getBoundingClientRect()
    pull((e.clientX-r.left)/(r.width||1),(e.clientY-r.top)/(r.height||1))
  }
  api.on(canvas,'pointermove',touch)
  api.on(canvas,'pointerdown',e=>{start=e;touch(e)})
  api.on(canvas,'pointerup',e=>{
    if(start&&hypot(start.clientX-e.clientX,start.clientY-e.clientY)<7)fold()
    start=null
  })
  api.on(canvas,'pointercancel',()=>{start=null})
  api.on(canvas,'keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(d){fixed=false;pull(x+d[0]*.083,y+d[1]*.1)}
    else if(e.key===' ')fold()
    else if(e.key==='Enter'&&p.images.length){
      index=(index+1)%p.images.length;load()
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }else return
    e.preventDefault()
  })
  api.resize((W,H)=>{
    w=max(1,W);h=max(1,H);u=min(w,h);const k=min(2,1550/max(w,h))
    canvas.width=max(1,round(w*k));canvas.height=max(1,round(h*k))
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
    live?draw():seek(t)
  })
  load()
  return {seek,play(){api.tween(p.duration,seek)}}
}
