export const meta={
  id:'three-wire-plait',title:'Three-wire plait',kind:'component',ratio:1.16,
  tags:['goldsmithing','braid','cable','mixed metals'],
  use:'Trace how three half-round wires cross in an alternating plait. Follow each metal from loose stock into the finished weave.',
  interaction:'Pull down to form more of the braid. Drag back up to separate the wires. Use the up and down arrows for smaller adjustments.',
  defaults:{paper:'#9a1526',ink:'#3b0d17',accent:'#eabb60',duration:3100}
}

export function mount(root,p,api){
  api.css('canvas{width:100%;height:100%;display:block;cursor:ns-resize;touch-action:none}canvas:focus-visible{outline:2px solid #fff;outline-offset:-4px}')
  const view=api.el('canvas',{role:'slider','aria-label':'Length of woven section',tabindex:0,'aria-valuemin':0,'aria-valuemax':100},root)
  const c=view.getContext('2d')
  const {sin,cos,hypot,exp,PI}=Math
  const metals=[
    ['#422509','#ffdb83','#69350d','#fff8c4',p.accent,'#d1842f','#914e11','#fff5a9','#f2bf57','#56280a'],
    ['#252a31','#c5c6cf','#363038','#ffffff','#dce1e0','#8c8890','#51565c','#eef8ff','#b4b1b2','#28242c'],
    ['#682119','#ffd2b2','#7b2719','#fff1d2','#f1b18d','#b75542','#78261c','#ffdbbb','#e99968','#652513']
  ]
  let W,H,k,progress=.54,drag
  function at(i,s){
    const t=s-H*(.34+.56*progress)
    const w=2*PI/368,phase=i*2*PI/3
    let x,y=s,z
    // Equal x at a crossing gives opposite heights through the second
    // harmonic. The free ends start at the derivative of the last turn.
    if(t<0){
      const theta=phase+t*w
      x=86*sin(theta);z=39*sin(theta*2)
    }else{
      const tangent=27*(1-exp(-t/27))
      const pull=1-exp(-Math.pow(t/99,2))
      x=86*(sin(phase)+cos(phase)*w*tangent)+[33,142,-108][i]*pull
      z=39*sin(phase*2)*exp(-t/75)
      x+=[26,43,-26][i]*sin(t*.009)*pull
    }
    const bend=(s/H-.5)*156+23*sin(s*.008-.83)
    return {x:x+W/2+bend,y,z}
  }
  function cap(i,s){
    const a=at(i,s),b=at(i,s+1)
    const dx=b.x-a.x,dy=b.y-a.y,q=hypot(dx,dy)
    const nx=dy/q,ny=-dx/q,r=31+.042*a.z
    return {...a,nx,ny,r,tx:-ny,ty:nx}
  }
  function region(a,b,u,v){
    const path=new Path2D()
    function add(p,f,d,initial=false){
      const x=p.x+p.nx*p.r*f+d*p.tx,y=p.y+p.ny*p.r*f+d*p.ty
      if(initial)path.moveTo(x,y)
      else path.lineTo(x,y)
    }
    add(a,u,-.72,true);add(a,v,-.72);add(b,v,.72);add(b,u,.72)
    path.closePath()
    return path
  }
  function drawSegment({i,a,b,z}){
    const m=metals[i],f=Math.max(0,Math.min(1,.48+a.ny*.24+.1*sin(a.y*.011)))
    const g=c.createLinearGradient(a.x-a.nx*a.r,a.y-a.ny*a.r,a.x+a.nx*a.r,a.y+a.ny*a.r)
    const nodes=[0,.034,.072,.089+f*.23,.26+f*.32,.4+f*.33,.56+f*.25,.725+f*.16,.925,1]
    nodes.forEach((v,n)=>g.addColorStop(v,m[n]))
    const shape=region(a,b,-1,1)
    c.fillStyle=g;c.fill(shape)
    // Keep the deep occlusion local to the underside of each crossover.
    if(z<4){
      c.globalAlpha=.52*Math.min(1,(4-z)/43)**2
      c.fillStyle=p.ink;c.fill(shape);c.globalAlpha=1
    }
    const bright=.24+.69*Math.pow(Math.max(0,cos(a.y*.038+1.25*i)),7)
    c.globalAlpha=bright
    c.fillStyle='#fffeed'
    c.fill(region(a,b,-.76+f*.41,-.719+f*.41))
    c.fill(region(a,b,.836,.862))
    c.fill(region(a,b,-.944,-.917))
    c.globalAlpha=1
    c.fillStyle='#28060472';c.fill(region(a,b,.75,.781));c.fill(region(a,b,-.87,-.843))
  }
  function draw(t){
    progress=Math.max(0,Math.min(1,t))
    view.setAttribute('aria-valuenow',Math.round(progress*100))
    if(!W)return
    c.setTransform(k,0,0,k,0,0)
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    const tint=c.createLinearGradient(0,H*.25,W,H*.7)
    tint.addColorStop(0,'#0000001f');tint.addColorStop(.47,'#ffffff0d');tint.addColorStop(1,'#00000038')
    c.fillStyle=tint;c.fillRect(0,0,W,H)
    const sections=[]
    for(let i=0;i<3;i++){
      const path=new Path2D()
      let a=cap(i,-74)
      path.moveTo(a.x,a.y)
      for(let y=-70;y<H+76;y+=4){
        const b=cap(i,y)
        sections.push({i,a,b,z:(a.z+b.z)/2})
        path.lineTo(b.x,b.y);a=b
      }
      c.save();c.translate(16,18);c.strokeStyle=p.ink
      c.lineWidth=79;c.globalAlpha=.16;c.stroke(path)
      c.lineWidth=61;c.globalAlpha=.43;c.stroke(path)
      c.restore()
    }
    sections.sort((a,b)=>a.z-b.z).forEach(drawSegment)
  }
  api.resize((w,h)=>{
    if(!w||!h)return
    const d=Math.min(2,1380/Math.max(w,h))
    view.width=Math.round(w*d);view.height=Math.round(h*d)
    k=Math.max(view.height/1140,Math.min(view.width/565,view.height/570))
    W=view.width/k;H=view.height/k;draw(progress)
  })
  api.on(view,'pointerdown',e=>{
    if(drag||e.button)return
    api.stop();view.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,start:progress,y:e.clientY,h:view.getBoundingClientRect().height}
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id===e.pointerId)draw(drag.start+(e.clientY-drag.y)/(.64*drag.h))
  })
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'keydown',e=>{
    const dst={ArrowUp:progress-.06,ArrowDown:progress+.06,ArrowLeft:progress-.06,ArrowRight:progress+.06,Home:0,End:1}[e.key]
    if(Number.isFinite(dst)){e.preventDefault();api.stop();draw(dst)}
  })
  function seek(t){draw(.54+.36*sin(t*PI*2-PI/2)*sin(PI*t)+.19*(1-cos(PI*t)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
