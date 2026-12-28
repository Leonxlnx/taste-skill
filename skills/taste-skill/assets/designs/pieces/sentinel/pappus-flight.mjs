export const meta={
  id:'pappus-flight',title:'Pappus in flight',kind:'component',ratio:1.6,
  tags:['botany','dandelion','wind','seed dispersal'],
  use:'Isolate the ribbed fruit, beak and filament parachute as a dandelion lets go of its seeds.',
  interaction:'Brush across the seed head, tap to release the next group, or use the arrow keys to rewind and blow.',
  defaults:{paper:'#39172b',ink:'#ffedcf',accent:'#dbed7a',density:98,duration:5400}
}

export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y}canvas:focus-visible{outline-offset:-5px}')
  const canvas=api.el('canvas',{role:'slider',tabindex:0,'aria-label':'Dandelion seed dispersal','aria-valuemin':0,'aria-valuemax':100},root)
  const base=api.el('canvas'), fixed=base.getContext('2d'), view=canvas.getContext('2d')
  const count=Math.max(42,Math.min(144,Math.round(Number(p.density)||98)))
  const clamp=x=>Math.min(1,Math.max(0,x)),tau=2*Math.PI
  const hash=n=>{const x=Math.sin(38.32*n+65.24)*46397;return x-Math.floor(x)}
  let W=1,H=1,X=0,Y=0,R=1,scale=1,tall=false,phase=.445
  function outline(c,points,color,w=1){
    c.beginPath();c.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=6)c.bezierCurveTo(...points.slice(i,i+6))
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  function fruit(c,id,ang,x,y,z,open=0,tilt=1){
    c.save();c.translate(x,y);c.rotate(ang);c.scale(z,z)
    const length=178+hash(id*5)*17
    c.scale(1,tilt)
    const bend=(hash(id+68)-.5)*17+open*12
    outline(c,[0,0,bend*.35,-50,bend*1.6,-112,bend,-length],p.ink,1.52)
    c.save();c.translate(bend,-length);c.rotate(.33*(hash(id+23)-.5)-open*.09)
    c.lineCap='round'
    const wisps=open>.01?53:29
    for(let j=0;j<wisps;j++){
      const a=hash(id*231+j*16)
      const u=(j/(wisps-1)-.5)*2
      const spread=68+open*8
      const ex=spread*u*(.88+.20*a),ey=(-49+40*u*u+hash(id*33+j)*14)*(open*.31+1)
      c.globalAlpha*=.45+.53*a
      outline(c,[0,0,u*10,-6,ex*.65,ey+8+12*u*u,ex,ey],p.ink,.65+a*.59)
      c.globalAlpha/=.45+.53*a
    }
    c.beginPath();c.ellipse(0,0,3.8,1.8,0,0,tau);c.fillStyle=p.ink;c.fill()
    c.restore()
    c.beginPath();c.moveTo(0,-47);c.bezierCurveTo(8,-38,8,-11,0,0);c.bezierCurveTo(-9,-12,-6,-37,0,-47)
    c.fillStyle=p.accent;c.fill();c.strokeStyle=p.paper;c.lineWidth=.9;c.stroke()
    outline(c,[0,-44,-1,-31,5,-12,0,-3],p.paper,.9)
    for(let j=0;j<7;j++){
      const sign=j%2?1:-1,y=-29-2.95*j
      outline(c,[0,y,sign*4,y-2,sign*5,y-3,sign*6,y-6],p.paper,.87)
    }
    c.restore()
  }
  const departures=[.42,.77,1.09,1.52,.59,1.81,1.29]
  function specimen(){
    const c=fixed
    c.setTransform(scale,0,0,scale,0,0)
    c.fillStyle=p.paper;c.fillRect(0,0,W+4,H+4)
    c.translate(X,Y);c.scale(R/255,R/255)
    c.beginPath();c.moveTo(-17,41);c.bezierCurveTo(11,202,-97,262,-67,1030)
    c.lineTo(-22,1030);c.bezierCurveTo(-63,352,40,208,14,41)
    c.fillStyle=p.accent;c.fill()
    for(let i=0;i<8;i++){
      const x=-15+3.47*i
      outline(c,[x,44,x+23,194,-97+4.4*i,322,-65+4*i,800],p.paper,i%2?1.5:.7)
    }
    for(let i=0;i<9;i++){
      c.save();c.rotate((i-4)*.277)
      c.beginPath();c.moveTo(-3,19);c.quadraticCurveTo(-12,68,6,104+hash(i)*46);c.quadraticCurveTo(10,82,2,18)
      c.fillStyle=i%2?p.accent:p.ink;c.fill()
      outline(c,[0,34,2,75,-2,72,5,111],p.paper,1.6)
      c.restore()
    }
    c.beginPath();c.arc(0,0,51,0,tau);c.fillStyle=p.ink;c.fill()
    for(let i=0;i<163;i++){
      const a=i*2.39996,r=48*Math.sqrt(i/163)
      c.beginPath();c.ellipse(r*Math.cos(a),r*Math.sin(a),1.9,3.6,a,0,tau)
      c.fillStyle=p.paper;c.fill()
    }
    for(let j=0;j<count;j++){
      const a=(j*2.399963)%tau, rad=36+18*hash(j*4)
      if((tall?(a>5.9||a<1.18):a>.33&&a<1.90)&&j<count*.51)continue
      const tilt=j<count*.55?.91+.14*hash(j+29):.33+.65*hash(j-48)
      c.globalAlpha=.54+.44*hash(j*3+37)
      fruit(c,j,a+.1*(hash(j*5)-.5),rad*Math.sin(a),-rad*Math.cos(a),.82+.13*hash(j),0,tilt)
    }
    c.globalAlpha=1
  }
  function draw(t){
    phase=clamp(t)
    view.setTransform(1,0,0,1,0,0)
    view.drawImage(base,0,0)
    view.setTransform(scale,0,0,scale,0,0)
    const perch=tall?.22:.18
    for(let j=departures.length-1;j>=0;j--){
      const a=departures[j]-(tall?.72:0),q=clamp((phase-j*.085)/.49)
      const u=q*(2-q)
      const x0=X+R*.18*Math.sin(a),y0=Y-R*.18*Math.cos(a)
      const x1=tall?W*[.56,.25,.68,.38,.77,.24,.53][j]:X+(W-X)*[.73,.46,.88,.61,.91,.38,.69][j]
      const y1=H*(tall?[.46,.27,.39,.45,.21,.56,.58][j]:[.73,.41,.42,.88,.77,.80,.36][j])
      const z=R/255*(.93+u*(j===0?(tall?.58:.82):-.38+.28*hash(j)))
      const x=x0+(x1-x0)*u+Math.sin(q*7+j)*Math.sin(q*Math.PI)*R*.15
      const y=y0+(y1-y0)*u-Math.sin(q*Math.PI)*R*(tall?.31:.44)
      const spin=a*(1-u)+u*(perch+.43*Math.sin(q*5+j*3))
      fruit(view,501+j,spin,x,y,Math.min(z,Math.max(R*.6/255,y/252)),q)
    }
    canvas.setAttribute('aria-valuenow',Math.round(100*phase))
  }
  api.resize((w,h)=>{
    if(!w||!h)return
    scale=Math.min(2,1730/Math.max(w,h))
    W=w;H=h;R=Math.min(h*.365,w*.282);tall=w/h<1.08
    if(tall)R=Math.min(h*.276,w*.392)
    X=tall?w*.49:Math.max(w*.305,R*1.05);Y=tall?h*.709:h*.486
    canvas.width=base.width=Math.ceil(w*scale);canvas.height=base.height=Math.ceil(h*scale)
    specimen();draw(phase)
  })
  let drag
  function release(){
    const from=phase,to=from>.989?0:Math.min(1,from+.34)
    api.tween(p.duration*(to? .4:.21),t=>draw(from+(to-from)*(.5-.5*Math.cos(t*Math.PI))))
  }
  api.on(canvas,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop();drag={x:e.clientX,id:e.pointerId,v:phase,moved:false}
    canvas.setPointerCapture(e.pointerId)
  })
  api.on(canvas,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const d=e.clientX-drag.x
    if(Math.abs(d)<4&&!drag.moved)return
    drag.moved=true
    draw(d/(W*.55)+drag.v)
  })
  api.on(canvas,'pointerup',e=>{if(e.pointerId===drag?.id&&!drag.moved)release()})
  api.on(canvas,'lostpointercapture',()=>{drag=null})
  api.on(canvas,'keydown',e=>{
    if([' ','Enter'].includes(e.key)){e.preventDefault();release();return}
    const q={ArrowLeft:phase-.1,ArrowRight:phase+.1,ArrowDown:phase-.1,ArrowUp:phase+.1,Home:0,End:1}[e.key]
    if(q!=null){e.preventDefault();api.stop();draw(q)}
  })
  const seek=t=>draw(.5-.5*Math.cos(t*Math.PI))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
