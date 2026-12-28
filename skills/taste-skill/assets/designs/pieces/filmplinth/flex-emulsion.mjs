export const meta={
  id:'flex-emulsion',title:'Flex emulsion',kind:'component',ratio:1.55,
  tags:['display','flexible glass','specular','photography'],
  use:'Preview one photograph on a flexible display as the studio lights travel over the glass.',
  interaction:'Pull up or down anywhere on the glass to change the bend. Release to let it spring back. Tap or press Enter to invert the curve. Arrows position the bend and set its depth.',
  defaults:{paper:'#a8a7b0',ink:'#101014',accent:'#caf4ff',images:['@cosmos/3'],duration:2450}
}
export function mount(root,p,api){
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pinch-zoom;outline-offset:-4px;cursor:grab}canvas:active{cursor:grabbing}')
  const view=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Flexible photograph. '+meta.interaction},root)
  const c=view.getContext('2d'),img=api.el('img',{alt:''})
  const clamp=(n,m=0,M=1)=>Math.max(m,Math.min(M,n))
  const mix=(a,b,t)=>a+(b-a)*t
  let W=1,H=1,sign=1,shape=[1,.72,0],drag
  function render(){
    const [curve,point,pull]=shape
    const S=Math.min(W,H),L=.94*W,B=H*.604,raised=H*.445
    const N=Math.max(86,Math.min(330,Math.ceil(L/4)))
    const R=S*.035,edge=Math.max(1.1,S*.004)
    const ribs=[]
    let X=0,Z=0
    // Integrate the tangent field, keeping the distance along the glass fixed.
    for(let i=0;i<=N;i++){
      const u=i/N,t=(u-point)/.205
      const angle=clamp(.19+.89*curve*Math.cos(5.62*u+.45)+1.55*pull*t*Math.exp(-t*t*.58),-1.22,1.22)
      if(i){X+=Math.cos(angle)*L/N;Z+=Math.sin(angle)*L/N}
      ribs.push({u,x:X,z:Z,angle})
    }
    const mid=ribs[N].x/2,mean=ribs.reduce((n,r)=>n+r.z,0)/(N+1)
    let top=Infinity,bottom=-Infinity
    for(const r of ribs){
      const offset=(r.z-mean)*Math.min(1,1.6*H/W)
      const scale=clamp(1+.56*offset/Math.max(W,H),.83,1.18)
      const d=Math.min(R,L*r.u,L*(1-r.u))
      const cut=R-Math.sqrt(Math.max(0,R*R-(R-d)**2))
      const yc=raised-.09*H*(r.u-.5)+.46*offset
      r.x+=W/2-mid
      r.a=yc-B*scale/2;r.b=yc+B*scale/2;r.cut=cut
      top=Math.min(top,r.a);bottom=Math.max(bottom,r.b)
    }
    const shift=.458*H-(top+bottom)/2
    const fit=Math.min(1,H*.846/(bottom-top))
    for(const r of ribs){
      r.a=.458*H+(r.a+shift-.458*H)*fit
      r.b=.458*H+(r.b+shift-.458*H)*fit
    }
    function outline(dx=0,dy=0){
      c.beginPath()
      for(const r of ribs)c.lineTo(r.x+dx,r.a+r.cut+dy)
      for(let j=N;j>=0;j--){const r=ribs[j];c.lineTo(r.x+dx,r.b-r.cut+dy)}
      c.closePath()
    }
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    let g=c.createLinearGradient(0,0,W*.5,H)
    g.addColorStop(0,'#ffffff8e');g.addColorStop(.63,'#18172009');g.addColorStop(1,'#140f1829')
    c.fillStyle=g;c.fillRect(0,0,W,H)
    c.save();c.translate(W*.49,H*.88);c.scale(1,.17*H/W)
    g=c.createRadialGradient(0,0,W*.02,0,0,W*.48)
    g.addColorStop(0,'#110e1c91');g.addColorStop(.67,'#110b1b38');g.addColorStop(1,'#0e051300')
    c.fillStyle=g;c.fillRect(-W*.5,-W*.5,W,W);c.restore()
    c.save()
    c.lineJoin='round'
    const metal=c.createLinearGradient(ribs[0].x,0,ribs[N].x,0)
    ;[p.ink,'#969699','#fefefc','#22232a','#717178','#ffffff',p.ink].forEach((col,i)=>metal.addColorStop(i/6,col))
    outline(-edge*.7,edge*2.85);c.fillStyle=p.ink;c.fill();c.strokeStyle=p.ink;c.lineWidth=edge;c.stroke()
    outline(-edge*.45,edge*1.6);c.fillStyle=metal;c.fill();c.strokeStyle=metal;c.stroke()
    outline();c.fillStyle=p.ink;c.fill();c.lineWidth=edge*1.9;c.strokeStyle=p.ink;c.stroke()
    c.clip()
    if(img.naturalWidth){
      const scale=Math.max(L/img.naturalWidth,B/img.naturalHeight)
      const sw=L/scale,sh=B/scale
      for(let i=0;i<N;i++){
        const a=ribs[i],b=ribs[i+1],dx=b.x-a.x
        const rise=(b.a-a.a+b.b-a.b)*.5/dx
        c.save();c.transform(1,rise,0,1,a.x,a.a)
        c.drawImage(img,(img.naturalWidth-sw)*.5+a.u*sw,(img.naturalHeight-sh)*.5,sw/N,sh,0,-1,dx+1.1,a.b-a.a+2)
        c.restore()
      }
    }
    // A broad softbox and a narrow strip light reflected about each local normal.
    const soft=c.createLinearGradient(ribs[0].x,0,ribs[N].x,0)
    const dark=c.createLinearGradient(ribs[0].x,0,ribs[N].x,0)
    for(const r of ribs){
      const a=r.angle+.19*(r.u-.5)
      const ray=(r.x-ribs[0].x)/(ribs[N].x-ribs[0].x)
      const spec=.34*Math.exp(-(((a-.67)/.17)**2))+.29*Math.exp(-(((a+.25)/.064)**2))+.1*Math.abs(a)**3
      soft.addColorStop(ray,'rgba(250,252,255,'+spec+')')
      dark.addColorStop(ray,'rgba(3,3,7,'+(.34*Math.max(0,-a)+.15*Math.sin(3*a)**2)+')')
    }
    c.fillStyle=dark;c.fillRect(0,0,W,H)
    c.fillStyle=soft;c.fillRect(0,0,W,H)
    g=c.createLinearGradient(W*.36,0,W*.5,H)
    g.addColorStop(0,'#ffffff8a');g.addColorStop(.34,'#ffffff16');g.addColorStop(.345,'#ffffff00')
    g.addColorStop(.92,'#0002');c.fillStyle=g;c.fillRect(0,0,W,H)
    outline();c.strokeStyle=p.ink;c.lineWidth=3.55*edge;c.stroke()
    c.globalAlpha=.88;c.strokeStyle=p.accent;c.lineWidth=edge*.93;c.stroke();c.restore()
  }
  function change(target,spring=false){
    const from=shape
    api.tween(Math.min(1050,p.duration*(spring?.45:.31)),t=>{
      const k=t===1?1:spring?1-Math.exp(-5.4*t)*Math.cos(10*t):t*t*(3-2*t)
      shape=target.map((x,i)=>mix(from[i],x,k));render()
    })
  }
  api.on(img,'load',render);if(p.images[0])img.src=p.images[0]
  api.resize((w,h)=>{
    const d=Math.min(2,1550/Math.max(w,h,1))
    W=view.width=Math.max(1,Math.round(w*d));H=view.height=Math.max(1,Math.round(h*d));render()
  })
  api.on(view,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:shape}
    view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4&&!drag.moved)return
    drag.moved=true
    const b=view.getBoundingClientRect()
    shape=[drag.start[0],clamp((e.clientX-b.left)/b.width,.08,.92),clamp(drag.start[2]+3.7*(drag.y-e.clientY)/b.height,-1.7,1.7)]
    render()
  })
  function release(e){
    if(e.pointerId!==drag?.id)return
    const flip=!drag.moved&&e.type==='pointerup'
    if(flip)sign=-sign
    change([sign,shape[1],0],!flip);drag=null
  }
  api.on(view,'pointerup',release);api.on(view,'lostpointercapture',release)
  api.on(view,'keydown',e=>{
    const [curve,x,z]=shape
    if(['Enter',' '].includes(e.key)){sign=-sign;change([sign,x,0])}
    else if(e.key==='Escape')change([sign,x,0],true)
    else if(e.key==='ArrowRight'||e.key==='ArrowLeft')change([curve,clamp(x+(e.key==='ArrowLeft'?-.13:.13)),z||.76])
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')change([curve,x,clamp(z+(e.key==='ArrowUp'?.45:-.45),-1.7,1.7)])
    else return
    e.preventDefault()
  })
  function seek(t){
    sign=t<.5?1:-1
    shape=[Math.cos(t*Math.PI),.2+.65*t,1.52*Math.sin(Math.PI*t)*Math.sin(2.6*Math.PI*t)]
    render()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
