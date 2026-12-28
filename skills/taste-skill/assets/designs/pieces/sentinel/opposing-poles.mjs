export const meta={
  id:'opposing-poles',title:'Opposing poles',kind:'component',ratio:1.55,
  tags:['magnetism','dipoles','iron filings','field lines'],
  use:'Trace the field around two bar magnets and locate the null between like poles.',
  interaction:'Drag the red ends around each other. Tap a magnet to flip it. Tab to a bar, move it with arrows or flip it with Enter.',
  defaults:{paper:'#0c3231',ink:'#eeeeda',accent:'#fa5136',font:'Archivo, sans-serif',labels:['N','S'],duration:4000}
}
export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;pointer-events:none}.dipole{position:absolute;background:transparent;border:0;cursor:grab;touch-action:none;padding:0;outline-color:var(--ink)}.dipole:active{cursor:grabbing}')
  const canvas=api.el('canvas',{'aria-hidden':'true'},root)
  const c=canvas.getContext('2d')
  const buttons=['First magnet','Second magnet'].map(name=>api.el('button',{class:'dipole',type:'button','aria-label':name+'. Arrow keys to move. Enter to turn end for end.'},root))
  const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos
  const mags=[{x:.274,y:.48,a:-.22},{x:.726,y:.54,a:.24}]
  let W=1,H=1,unit=1,step=1,px=1,portrait=false
  const poles=[0,1,2,3].map(()=>({x:0,y:0,s:1}))
  function locate(){
    mags.forEach(({x,y,a},i)=>{
      for(let j=0;j<2;j++){
        const pole=poles[2*i+j],sign=1-2*j
        pole.x=x*W+sign*unit*.44*cos(a)
        pole.y=y*H+sign*unit*.44*sin(a)
        pole.s=sign
      }
      const b=buttons[i]
      b.style.left=(x*100)+'%';b.style.top=(y*100)+'%'
      b.style.width=unit+'px';b.style.height=unit*.32+'px'
      b.style.transform='translate(-50%,-50%) rotate('+a+'rad)'
    })
  }
  let fx=0,fy=0,power=0
  function field(x,y){
    let u=0,v=0
    for(const z of poles){
      const dx=x-z.x,dy=y-z.y
      const r2=dx*dx+dy*dy+.0001*unit*unit
      const weight=z.s/(r2*Math.sqrt(r2))
      u+=dx*weight;v+=dy*weight
    }
    const mag=Math.sqrt(u*u+v*v)+1e-16
    fx=u/mag;fy=v/mag;power=mag*unit*unit
  }
  function filings(){
    const gap=step
    c.strokeStyle=p.ink;c.lineCap='round'
    c.lineWidth=Math.max(.56,step*.109)
    c.globalAlpha=.52
    c.beginPath()
    for(let j=0;j<=H/gap+1;j++){
      for(let i=0;i<=W/gap+1;i++){
        const x=(i+.5*(j%2))*gap,y=j*gap
        field(x,y)
        const r=gap*(.11+.28*power/(power+1.6))
        c.moveTo(x-r*fx,y-r*fy);c.lineTo(x+r*fx,y+r*fy)
      }
    }
    c.stroke();c.globalAlpha=1
  }
  function flux(){
    const ds=unit*.022
    c.lineWidth=step*.151
    for(const src of [poles[0],poles[2]]){
      for(let i=0;i<19;i++){
        const a=tau*(i+.22)/19
        let x=src.x+ds*2*cos(a),y=src.y+ds*2*sin(a),marker
        c.beginPath();c.moveTo(x,y)
        for(let j=0;j<277;j++){
          field(x,y)
          if(power<.032)break
          const dx=fx,dy=fy
          field(x+dx*ds*.5,y+dy*ds*.5)
          x+=fx*ds;y+=fy*ds
          if(j===21)marker={x,y,angle:Math.atan2(fy,fx)}
          c.lineTo(x,y)
          if(x<-step||x>W+step||y<-step||y>H+step)break
          const end1=(x-poles[1].x)**2+(y-poles[1].y)**2
          const end2=(x-poles[3].x)**2+(y-poles[3].y)**2
          if(Math.min(end1,end2)<9*ds*ds)break
        }
        c.strokeStyle=p.ink;c.globalAlpha=.82;c.stroke()
        if(marker&&i%2===0){
          c.save();c.translate(marker.x,marker.y);c.rotate(marker.angle)
          c.beginPath();c.moveTo(step*.65,0);c.lineTo(-step*.53,step*.38);c.lineTo(-step*.53,-step*.38)
          c.fillStyle=p.ink;c.fill();c.restore()
        }
      }
    }
    c.globalAlpha=1
  }
  function bar({x,y,a}){
    c.save();c.translate(W*x,H*y);c.rotate(a)
    c.scale(unit/300,unit/300)
    c.fillStyle=p.paper;c.fillRect(-155,-48,310,96)
    c.fillStyle=p.ink;c.fillRect(-150,-43,150,86)
    c.fillStyle=p.accent;c.fillRect(0,-43,150,86)
    c.fillStyle='#061318';c.globalAlpha=.4;c.fillRect(-150,34,300,9)
    c.fillStyle='#fff';c.fillRect(-150,-43,300,5)
    c.globalAlpha=.7;c.fillRect(-149,-39,3,72)
    c.globalAlpha=.55;c.fillStyle=p.paper;c.fillRect(-1,-41,2,81)
    c.globalAlpha=1
    c.font='700 51px '+p.font;c.textAlign='center';c.textBaseline='middle'
    for(let i=0;i<2;i++){
      c.save();c.translate(i?-112:112,-2)
      if(cos(a)<0)c.rotate(pi)
      c.fillStyle=i?p.paper:p.ink
      c.fillText(String(p.labels?.[i]??meta.defaults.labels[i]),0,0,66);c.restore()
    }
    c.restore()
  }
  function paint(){
    if(W<2||H<2)return
    c.setTransform(px,0,0,px,0,0)
    c.fillStyle=p.paper;c.fillRect(0,0,W+1,H+1)
    locate();filings();flux();mags.forEach(bar)
  }
  function layout(t){
    const u=t*t*(3-2*t)
    const v=Math.sin(pi*t)
    const pts=[[.25+.045*v,.51-.114*v,-.22+.29*u],[.75-.045*v,.5+.125*v,.22+u*(pi-.29)]]
    pts.forEach(([x,y,a],i)=>Object.assign(mags[i],portrait?{x:1-y,y:x,a:a+pi/2}:{x,y,a}))
    paint()
  }
  let ready=false
  api.resize((w,h)=>{
    if(!w||!h)return
    W=w;H=h;px=Math.min(2,1750/Math.max(W,H))
    unit=Math.min(Math.max(w,h)*.304,Math.min(w,h)*.51)
    step=Math.max(unit*.042,Math.sqrt(W*H/5200))
    canvas.width=Math.ceil(px*W);canvas.height=Math.ceil(px*H)
    const was=portrait;portrait=h>w
    if(!ready){layout(.15);ready=true}
    else if(was!==portrait){
      for(const m of mags){
        const {x,y}=m
        m.x=portrait?1-y:y;m.y=portrait?x:1-x;m.a+=portrait?pi/2:-pi/2
      }
      paint()
    }else paint()
  })
  let drag=null
  function move(i,x,y){
    const m=mags[i],other=mags[1-i]
    const clamp=(v,b)=>Math.max(b,Math.min(1-b,v))
    m.x=clamp(x,.34*unit/W);m.y=clamp(y,.34*unit/H)
    // Keep the two pole pieces apart, including when a key is held.
    const dx=(m.x-other.x)*W,dy=(m.y-other.y)*H
    const dist=Math.hypot(dx,dy)
    const dot=a=>Math.abs(dx*cos(a)+dy*sin(a))/Math.max(.001,dist)
    const sep=unit*(.37+.34*(dot(m.a)+dot(other.a)))
    if(dist<sep){
      const theta=dist?Math.atan2(dy,dx):i?0:pi
      m.x=clamp(other.x+sep*cos(theta)/W,.34*unit/W)
      m.y=clamp(other.y+sep*sin(theta)/H,.34*unit/H)
    }
    paint()
  }
  function flip(i){
    const m=mags[i],a=m.a
    api.tween(.26*p.duration,t=>{m.a=a+pi*t*t*(3-2*t);paint()})
  }
  buttons.forEach((b,i)=>{
    const m=mags[i]
    api.on(b,'pointerdown',e=>{
      if(drag||e.button!==0)return
      api.stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY,mx:m.x,my:m.y,moved:false}
      b.setPointerCapture(e.pointerId)
    })
    api.on(b,'pointermove',e=>{
      if(e.pointerId!==drag?.id)return
      const x=e.clientX-drag.x,y=e.clientY-drag.y
      if(Math.hypot(x,y)<4&&!drag.moved)return
      drag.moved=true
      move(i,drag.mx+x/W,drag.my+y/H)
    })
    api.on(b,'pointerup',e=>{if(e.pointerId===drag?.id&&!drag.moved)flip(i)})
    api.on(b,'lostpointercapture',()=>{drag=null})
    api.on(b,'click',e=>{if(e.detail===0)flip(i)})
    api.on(b,'keydown',e=>{
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key]
      if(delta){e.preventDefault();api.stop();move(i,m.x+.035*delta[0],m.y+.035*delta[1])}
    })
  })
  return {seek:layout,play:()=>api.tween(p.duration,layout)}
}
