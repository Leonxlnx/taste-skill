export const meta={
  id:'ginkgo-broadsheet',title:'Ginkgo broadsheet',kind:'component',ratio:1.72,
  tags:['botany','ginkgo','venation','woodcut'],
  use:'Frame an autumn programme with a spray of branching ginkgo leaves. Set copy on the left.',
  interaction:'Fan the leaves apart by dragging right or using the arrows.',
  defaults:{paper:'#092923',ink:'#f8d453',accent:'#8fac74',spread:.61,bundles:10,duration:6700}
}

export function mount(root,p,api) {
  api.css(`
    .biloba{width:100%;height:100%;display:block;cursor:ew-resize;touch-action:pan-y}
    .biloba:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'biloba',tabindex:0,role:'slider','aria-label':'Spread of the ginkgo leaves','aria-valuemin':0,'aria-valuemax':100},root)
  const c=canvas.getContext('2d',{alpha:false})
  const clip=x=>Math.min(1,Math.max(0,x))
  const num=Math.max(4,Math.min(18,Math.round(p.bundles)))
  const {sin,cos,abs,exp}=Math
  let W,H,S,spread=clip(+p.spread),time=0
  function branch(x,y,size,angle,bend,tone,seed,stemX,stemY) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
    const vx=(stemX-x)/size,vy=(stemY-y)/size,tx=vx*cos(angle)+vy*sin(angle),ty=vy*cos(angle)-vx*sin(angle)
    c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(.04,.31,tx*.65-.11,ty*.74,tx,ty)
    c.bezierCurveTo(tx*.65-.08,ty*.74,.051,.31,.012,-.01)
    c.fillStyle=tone;c.fill()
    const aperture=.995+.463*spread
    const radius=u=>{
      const a=abs(u)
      const sinus=.29*exp(-abs(u-.038*sin(seed))*27)
      const cracks=.105*exp(-abs(u+.425)*62)+.19*exp(-abs(u-.62)*87)
      const tip=.024*abs(sin(29*u+seed))**.45+.014*sin(58*u+seed)+.007*sin(137*u+4)
      return 1-.22*a*a+.036*sin(8*u+seed)-sinus-cracks+tip
    }
    const point=(u,t)=>{
      const r=t*radius(u)
      const a=u*aperture+.077*sin(4*u+seed)*t-.064*(1-t)*sin(6*u)
      const curl=.051*t*t*sin(12*u+seed+2*bend)
      return [r*sin(a)+bend*r*r*.18,-r*cos(a)+curl]
    }
    const outline=new Path2D()
    outline.moveTo(0,0)
    for(let i=0;i<=428;i++)outline.lineTo(...point(i/214-1,1))
    outline.closePath()
    c.save();c.clip(outline)
    const field=c.createRadialGradient(.052,0,.03,.052,0,1.08)
    field.addColorStop(0,p.paper);field.addColorStop(.21,p.accent)
    field.addColorStop(.73,tone);field.addColorStop(1,tone)
    c.fillStyle=field;c.fillRect(-1.5,-1.45,3,1.92)
    // Each shade spans a family of veins, softly modelling the folded lamina.
    for(let i=0;i<42;i++){
      const left=i/21-1,right=left+1/21
      c.beginPath();c.moveTo(0,0)
      for(let j=0;j<=10;j++){
        const [u,v]=point(left+(right-left)*j/10,1.14)
        c.lineTo(u,v)
      }
      c.closePath();c.fillStyle=p.paper
      c.globalAlpha=.026+.112*(.5+.5*sin(i*1.52+seed))+.065*sin(i*.486)**2
      c.fill()
    }
    // A dichotomous fork has two equal daughters, with no central midrib.
    const levels=[0,.188,.35,.55,.734,.889,1]
    c.lineCap='round'
    for(let d=0;d<levels.length-1;d++){
      const count=num*(1<<d)
      c.beginPath()
      for(let i=0;i<count;i++){
        const target=(i+.5)*2/count-1
        const base=(Math.floor(i/2)+.5)*4/count-1
        const a=levels[d],b=levels[d+1]
        const start=d?point(base,a):[0,0],finish=point(target,b)
        c.moveTo(...start)
        c.quadraticCurveTo(...point(target,.5*(a+b)),...finish)
      }
      c.strokeStyle=p.paper;c.globalAlpha=.62-.044*d
      c.lineWidth=.0043/(1+.38*d)
      c.stroke()
      c.save();c.translate(.0026,-.0013);c.strokeStyle=p.ink
      c.lineWidth=.0028/(1+.29*d);c.globalAlpha=.62;c.stroke();c.restore()
    }
    c.restore()
    c.strokeStyle=tone;c.globalAlpha=.9;c.lineWidth=.003
    c.stroke(outline)
    c.restore()
  }

  function breeze(){
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    const t=time*Math.PI*2,narrow=clip((1.45-W/H)*1.32)
    const sw=spread-.61,x=W*(.677-.128*narrow),y=H*(.777-.072*narrow),u=sin(t),v=cos(t)
    const z=S*(.636-.105*narrow)
    const stemX=x+.33*S,stemY=H+.135*S
    branch(x+.094*S+.027*S*u,y-.334*S,.75*z,.669+.43*sw+.117*u,.53*v,p.accent,2.1,stemX,stemY)
    branch(x+.29*S-.05*S*v,y+.007*S,.72*z,1.07-.14*v+.32*sw,-.43*u,p.accent,5.7,stemX,stemY)
    branch(x-.075*S+.04*S*u,y+.227*S,.6*z,-1.31-.23*sw+.107*u,.54*v,p.accent,3.8,stemX,stemY)
    branch(x+.061*S*u-.09*S*sw,y-.023*S*v,z,-.288-.37*sw+.17*u,.63*v,p.ink,.57,stemX,stemY)
  }
  function fan(q){
    spread=clip(q);canvas.setAttribute('aria-valuenow',Math.round(100*spread));breeze()
  }
  api.resize((w,h)=>{
    const d=Math.min(2,Math.sqrt(1610000/Math.max(1,w*h)),2120/Math.max(1,w,h))
    W=canvas.width=Math.max(1,Math.round(w*d));H=canvas.height=Math.max(1,Math.round(h*d));S=Math.min(W,H)
    fan(spread)
  })
  function sway(e){
    api.stop();const b=canvas.getBoundingClientRect()
    fan((e.clientX-b.left)/Math.max(1,b.width))
  }
  api.on(canvas,'pointerdown',e=>{if(e.button===0){canvas.setPointerCapture(e.pointerId);sway(e)}})
  api.on(canvas,'pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId))sway(e)})
  api.on(canvas,'keydown',e=>{
    const v={Home:0,End:1,ArrowRight:spread+.05,ArrowLeft:spread-.05,ArrowUp:spread+.05,ArrowDown:spread-.05}[e.key]
    if(typeof v==='number'){api.stop();e.preventDefault();fan(v)}
  })
  function seek(t){time=t;breeze()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
