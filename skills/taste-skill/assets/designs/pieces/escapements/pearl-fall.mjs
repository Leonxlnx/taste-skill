export const meta={
  id:'pearl-fall',title:'Pearl fall',kind:'component',ratio:1.28,
  tags:['necklace','pearls','drape','pendant'],
  use:'Adjust the fall of a graduated double strand to compare its position around a Tahitian drop.',
  interaction:'Pull the dark pearl vertically to adjust the drape. Left and right change the pendant position. Double-click to centre it.',
  defaults:{paper:'#0d3433',ink:'#041719',accent:'#e9c891',duration:3500}
}

export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}canvas:active{cursor:grabbing}canvas:focus-visible{outline:2px solid #fff4e3;outline-offset:-5px}')
  const view=api.el('canvas',{role:'slider','aria-label':'Depth of the pearl necklace','aria-valuemin':0,'aria-valuemax':100,tabindex:0},root)
  const c=view.getContext('2d')
  let k,W,H,drag,depth=.6,side=-.04,dropX,dropY
  const pi=Math.PI,{sin,cos,hypot}=Math
  const clamp=(n,m=0,M=1)=>Math.min(M,Math.max(m,n))
  const gold=['#593810',p.accent,'#fffada','#6f4113','#fffad5',p.accent,'#885423']
  function color(g,values){
    values.forEach((v,i)=>g.addColorStop(i/(values.length-1),v));return g
  }
  function linear(x,y,X,Y,pal=gold){return color(c.createLinearGradient(x,y,X,Y),pal)}
  function oval(x,y,a,b,paint,tilt=0){
    c.fillStyle=paint;c.beginPath();c.ellipse(x,y,a,b,tilt,0,2*pi);c.fill()
  }
  function circle(x,y,r,paint){oval(x,y,r,r,paint)}
  function trail(node,path,palette,offset){
    node.save();node.clip(path)
    const ball=node.createRadialGradient(-20,-20,1,-1,7,67)
    color(ball,palette)
    node.fillStyle=ball;node.fill(path)
    const glaze=node.createLinearGradient(-63,17,58,-26)
    color(glaze,['#63999754','#bbead021','#fcf0d900','#e49dcb40','#d0f9f433'])
    node.fillStyle=glaze;node.fill(path)
    function cloud(x,y,r,col,yr,lean){
      node.save();node.translate(x,y);node.rotate(lean);node.scale(1,yr)
      node.fillStyle=color(node.createRadialGradient(0,0,0,0,0,r),[col,'#ffffff00'])
      node.fillRect(-r,-r,r*2,r*2);node.restore()
    }
    cloud(-15,-26,31,'#fffce7d6',.81,-.6)
    cloud(23,31,42,'#e1dbb8ac',.28,-.48)
    cloud(-31,5,21,'#8bd3dca8',.59,1.1)
    node.translate(offset,-2)
    node.fillStyle='#fffcf3ed';node.beginPath();node.ellipse(-20,-26,11,6,-.61,0,2*pi);node.fill()
    node.fillStyle='#fff9e9d8';node.beginPath();node.ellipse(-32,-12,2.4,4,.41,0,2*pi);node.fill()
    node.restore()
  }
  const nacre=api.el('canvas')
  nacre.width=nacre.height=132
  const b=nacre.getContext('2d');b.translate(66,66)
  const bead=new Path2D();bead.arc(0,0,60,0,2*pi)
  trail(b,bead,['#fffff8','#fbf3e5','#efe6d9','#ccbdb0','#84786f','#322e29'],0)
  b.strokeStyle='#fff3d18c';b.lineWidth=1.8;b.stroke(bead)
  const strandBeads=[]
  function pearl(x,y,r,shadowOnly=false){
    circle(x+3,y+6,r*1.03,'#000f1261')
    circle(x+5,y+9,r*.98,'#00060935')
    if(shadowOnly)strandBeads.push([x,y,r])
    else c.drawImage(nacre,x-r*1.1,y-r*1.1,r*2.2,r*2.2)
  }
  // Sample the hanging curves by arc length. Added length reveals
  // extra beads at the shoulders instead of stretching existing pearls.
  function string(dir,small){
    const x0=small?(W*.5+side*42):dropX,y0=small?dropY-116:dropY
    const stretch=small?128:217
    const A=small?0:.69
    const beadSize=small?8.2:17.2
    const point=u=>[x0+dir*stretch*u,y0-stretch*(Math.cosh(u)-1)-stretch*A*u]
    const path=new Path2D()
    const samples=[]
    let dist=0,prev=point(0)
    path.moveTo(...prev);samples.push([0,...prev])
    for(let i=1;i<=180;i++){
      const pt=point(i/60)
      dist+=hypot(pt[0]-prev[0],pt[1]-prev[1])
      samples.push([dist,...pt]);path.lineTo(...pt);prev=pt
      if(pt[1]<-60)break
    }
    c.strokeStyle=p.accent;c.lineWidth=small?1.9:3.1;c.stroke(path)
    let target=small?9.5:54,idx=1,count=0
    while(target<dist){
      while(idx<samples.length-1&&samples[idx][0]<target)idx++
      const A=samples[idx-1],B=samples[idx],s=(target-A[0])/(B[0]-A[0])
      const X=A[1]+(B[1]-A[1])*s,Y=A[2]+(B[2]-A[2])*s
      const r=beadSize*(.62+.38*Math.exp(-target/275))
      if(!small&&(count===1||count===5||count===10)){
        circle(X,Y,7.2,linear(X-6,Y-6,X+5,Y+6))
        target+=r+9
      }else{
        pearl(X,Y,r,true)
        target+=2*r+(small?1.65:2.6)
        if(!small&&(count===0||count===4||count===9))target-=r-7
      }
      count++
    }
  }
  function drop(){
    c.save();c.translate(dropX,dropY)
    c.rotate(side*.23)
    c.save();c.translate(0,100)
    const gem=new Path2D('M0 -72C-13 -70 -52 -20 -52 10A52 52 0 0 0 52 10C52 -20 13 -70 0 -72Z')
    c.save();c.translate(7,15);c.fillStyle='#00060b65';c.fill(gem);c.restore()
    trail(c,gem,['#e7e5df','#7c8792','#3b525a','#2e353c','#142028','#000509'],-3)
    c.strokeStyle='#d5feea4a';c.lineWidth=1.4;c.stroke(gem)
    c.restore()
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1)
      const leaf=new Path2D('M0 40Q16 17 10 5Q28 21 22 56Q15 45 0 40Z')
      c.fillStyle=linear(0,9,24,51);c.fill(leaf)
      c.strokeStyle='#412817';c.stroke(leaf)
      for(let j=0;j<4;j++)pearl(9+3*j,26+6*j,3.8)
      c.restore()
    }
    circle(3,6,38,'#030e13b0')
    circle(0,0,36,linear(-25,-25,26,26));circle(0,0,32,p.ink)
    for(let i=0;i<12;i++){
      c.save();c.rotate(i*pi/6)
      const petal=new Path2D('M0 -41Q18 -27 0 -8Q-18 -27 0 -41Z')
      c.fillStyle=linear(-9,-25,9,-25);c.fill(petal)
      c.strokeStyle='#482906';c.lineWidth=1;c.stroke(petal)
      oval(0,-26,5,9,p.ink);pearl(0,-27,4.7);c.restore()
    }
    circle(0,0,19,linear(-14,-14,16,16));pearl(0,0,15.2)
    c.restore()
  }
  function render(dx,dy){
    side=clamp(dx,-1,1);depth=clamp(dy)
    view.setAttribute('aria-valuenow',Math.round(depth*100))
    if(!W)return
    dropX=.5*W+side*75;dropY=H*.57+125*(depth-.6)
    c.setTransform(k,0,0,k,0,0)
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    c.fillStyle=linear(W*.02,H*.89,W,.15*H,['#05141915','#030c1171','#122f3200','#93c0a310','#00040666','#2551440e','#07131772'])
    c.fillRect(0,0,W,H)
    c.fillStyle=color(c.createRadialGradient(dropX,dropY,55,dropX,dropY,Math.max(W,H)*.65),['#95cec40e','#0f272807','#03111871']);c.fillRect(0,0,W,H)
    strandBeads.length=0;string(-1,true);string(1,true)
    circle((W*.5+side*42),dropY-116,5,linear((W*.5+side*42)-5,dropY-120,(W*.5+side*42)+4,dropY-111))
    string(-1,false);string(1,false)
    for(const [x,y,r] of strandBeads)c.drawImage(nacre,x-r*1.1,y-r*1.1,r*2.2,r*2.2)
    drop()
  }
  api.resize((w,h)=>{
    if(!w||!h)return
    const d=Math.min(2,1500/Math.max(w,h))
    view.width=Math.round(w*d);view.height=Math.round(h*d)
    k=Math.min(view.width/497,view.height/578)
    W=view.width/k;H=view.height/k;render(side,depth)
  })
  api.on(view,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();view.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,h:depth,s:side}
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const b=view.getBoundingClientRect()
    render(drag.s+(e.clientX-drag.x)*W/b.width/75,drag.h+(e.clientY-drag.y)*H/b.height/125)
  })
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'dblclick',()=>{const x=side;api.tween(.17*p.duration,u=>render(x*(1-u)**2,depth))})
  api.on(view,'keydown',e=>{
    const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowDown:[0,.08],ArrowUp:[0,-.08],Home:[-side,-depth],End:[-side,1-depth]}[e.key]
    if(d){api.stop();e.preventDefault();render(side+d[0],depth+d[1])}
  })
  function seek(t){const u=t*t*(3-2*t);render(.58*sin(2*pi*u),.6-.42*sin(2*pi*u))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
