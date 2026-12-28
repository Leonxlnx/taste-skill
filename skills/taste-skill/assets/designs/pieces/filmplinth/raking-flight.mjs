export const meta={
  id:'raking-flight',title:'Raking flight',kind:'component',ratio:1.55,
  tags:['projection mapping','architecture','stairs','photography'],
  use:'Test a large photographic projection across the treads and risers of a curved exhibition stair.',
  interaction:'Pull sideways to change the rake of the stair, or vertically to vary its height. Tap or press Enter to flatten the surface for a direct view of the photograph. The arrows adjust the two axes.',
  defaults:{paper:'#d93c28',ink:'#20121d',accent:'#fff9ef',images:['@city/5'],duration:2650}
}
export function mount(root,p,api){
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pinch-zoom;outline-offset:-4px;cursor:move}')
  const view=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Projected photograph on an exhibition stair. '+meta.interaction},root)
  const c=view.getContext('2d'),image=api.el('img',{alt:''})
  const clamp=(n,m,M)=>Math.min(M,Math.max(m,n))
  const steps=7
  let W=1,H=1,state=[-.84,.66,1],drag
  function draw(){
    const [skew,rise,fold]=state
    const width=W*(.901-fold*(.105+.078*Math.abs(skew)))
    const run=W*.212*skew*fold
    const stairH=H*(.855-fold*(.206-.118*rise))
    const zportion=.57+.28*(rise-.5)*fold
    const n=Math.max(42,Math.min(78,Math.ceil(width/11)))
    function project(u,v,z){
      const x=W*.5+width*(u-.5)*(1+.112*(v-.5)*fold)+run*(v-.5)
      const curve=.101*Math.sin(Math.PI*u)*(.81+.4*v)+.126*(.5-u)*skew
      const y=H*(.495+fold*(curve-.057))+stairH*((1-zportion)*v+zportion*z-.5)
      return [x,y]
    }
    const sw=image.naturalWidth||1,sh=image.naturalHeight||1
    const scale=Math.max(width/sw,stairH/sh)
    const sWidth=width/scale,sHeight=stairH/scale
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    let g=c.createLinearGradient(W*.8,0,W*.2,H)
    g.addColorStop(0,'#ffffff11');g.addColorStop(1,'#180b181d')
    c.fillStyle=g;c.fillRect(0,0,W,H)
    // Tread depth and height are independent world coordinates.
    function side(u){
      c.beginPath();c.moveTo(...project(u,0,1))
      for(let j=0;j<steps;j++){
        c.lineTo(...project(u,j/steps,j/steps));c.lineTo(...project(u,(j+1)/steps,j/steps))
      }
      c.lineTo(...project(u,1,1));c.closePath()
    }
    c.save();c.globalAlpha=.46*fold
    c.beginPath();c.moveTo(...project(0,0,1));c.lineTo(...project(1,0,1))
    for(let i=n;i>=0;i--)c.lineTo(...project(i/n,1,1))
    c.closePath()
    c.shadowColor='#220413f0';c.shadowBlur=.04*H;c.shadowOffsetX=run*.19;c.shadowOffsetY=.029*H
    c.fillStyle=p.ink;c.fill();c.restore()
    for(const u of [0,1]){
      side(u);c.fillStyle=p.ink;c.fill()
      g=c.createLinearGradient(0,.15*H,0,.99*H)
      g.addColorStop(0,'#ffffff20');g.addColorStop(1,'#040012cc')
      c.fillStyle=g;c.fill()
    }
    function plane(v,z,endV,endZ,vertical){
      const t0=.43*v+.57*z,t1=.43*endV+.57*endZ
      c.beginPath()
      for(let i=0;i<=n;i++)c.lineTo(...project(i/n,v,z))
      for(let i=n;i>=0;i--)c.lineTo(...project(i/n,endV,endZ))
      c.closePath()
      c.save();c.clip()
      c.fillStyle=p.accent;c.fill()
      if(image.naturalWidth){
        // A short strip of the projection inherits both tangent vectors of its surface.
        for(let i=0;i<n;i++){
          const [x,y]=project(i/n,v,z)
          const [a,b]=project((i+1)/n,v,z)
          const [d,e]=project(i/n,endV,endZ)
          const dw=(sw-sWidth)*.5+i*sWidth/n,dh=(sh-sHeight)*.5+t0*sHeight
          c.save()
          c.transform(a-x,b-y,d-x,e-y,x,y)
          c.drawImage(image,dw,dh,sWidth/n,(t1-t0)*sHeight,0,-.015,1.14,1.035)
          c.restore()
        }
      }
      c.globalAlpha=fold
      if(vertical){
        g=c.createLinearGradient(0,0,W,0)
        g.addColorStop(0,'#0e061699');g.addColorStop(.52,'#12091653');g.addColorStop(1,'#20111485')
      }else{
        g=c.createLinearGradient(.07*W,0,.98*W,0)
        g.addColorStop(0,'#fff8ed11');g.addColorStop(.53,'#fff9f03e');g.addColorStop(1,'#fffcee20')
      }
      c.fillStyle=g;c.fill()
      c.restore()
      c.save();c.globalAlpha=.6*fold;c.strokeStyle=vertical?p.ink:p.accent
      c.lineWidth=Math.max(.56,H*.00125)
      c.beginPath()
      for(let i=0;i<=n;i++)c.lineTo(...project(i/n,endV,endZ))
      c.stroke();c.restore()
    }
    if(fold<.001&&image.naturalWidth){
      c.drawImage(image,(sw-sWidth)*.5,(sh-sHeight)*.5,sWidth,sHeight,W*.5-width/2,H*.495-stairH/2,width,stairH)
    }else{
      for(let i=0;i<steps;i++){
        const a=i/steps,b=(i+1)/steps
        plane(a,a,b,a,false);plane(b,a,b,b,true)
      }
    }
  }
  function place(x,y,k){
    state=[clamp(x,-1,1),clamp(y,0,1),clamp(k,0,1)];draw()
  }
  function move(x,y,k){
    const from=state
    api.tween(.39*p.duration,t=>{
      const s=t*t*t*(10+t*(-15+6*t))
      place(from[0]+(x-from[0])*s,from[1]+(y-from[1])*s,from[2]+(k-from[2])*s)
    })
  }
  function flatten(){move(state[0],state[1],state[2]>.5?0:1)}
  api.on(image,'load',draw);if(p.images[0])image.src=p.images[0]
  api.resize((w,h)=>{
    const d=Math.min(1.7,1536/Math.max(1,w,h))
    W=view.width=Math.max(1,Math.round(w*d));H=view.height=Math.max(1,Math.round(h*d));draw()
  })
  api.on(view,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:state}
    view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.hypot(dx,dy)<4&&!drag.moved)return
    drag.moved=true
    const [x,y,k]=drag.start
    place(x+dx/view.clientWidth*2.7,y-dy/view.clientHeight*1.67,k+Math.hypot(dx,dy)*3.1/Math.min(view.clientWidth,view.clientHeight))
  })
  api.on(view,'pointerup',e=>{if(e.pointerId===drag?.id){if(!drag.moved)flatten();drag=null}})
  api.on(view,'lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
  api.on(view,'keydown',e=>{
    if(e.key==='Enter'||e.key===' ')flatten()
    else if(/^Arrow/.test(e.key)){
      api.stop();place(state[0]+.13*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),state[1]+.14*((e.key==='ArrowUp')-(e.key==='ArrowDown')),1)
    }else return
    e.preventDefault()
  })
  function seek(t){const s=t*t*(3-2*t);place(-.84+1.71*s,.66-.59*Math.sin(Math.PI*s)**2,1-.34*Math.sin(Math.PI*s)**4)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
