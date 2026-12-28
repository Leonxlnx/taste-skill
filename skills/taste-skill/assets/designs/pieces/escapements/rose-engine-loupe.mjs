export const meta={
  id:'rose-engine-loupe',title:'Rose engine loupe',kind:'component',ratio:1.6,
  tags:['guilloché','monogram','magnification','engraving'],
  use:'Inspect the engine-turned enamel and engraved initials on a silver locket with a movable optical loupe.',
  interaction:'Move the lens with a pointer, touch or the arrow keys. Click or press Space to change the magnification.',
  defaults:{paper:'#181a1d',ink:'#041932',accent:'#3c89ba',font:'"Bodoni Moda", Georgia, serif',text:'AV',duration:4650}
}

export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;cursor:crosshair;touch-action:none}canvas:focus-visible{outline:2px solid #fff;outline-offset:-4px}')
  const view=api.el('canvas',{role:'button','aria-label':'Change loupe magnification. Use the arrow keys to inspect the engraving.',tabindex:0},root)
  const scene=api.el('canvas'),footage=api.el('canvas')
  const c=view.getContext('2d'),g=scene.getContext('2d')
  const {sin,cos,PI}=Math,T=2*PI
  let k,W,H,D,x=.635,y=.43,z=2.15,drag,armed=false
  const silver=['#1b2129','#76838e','#f3faf5','#aeb6ba','#454b55','#edf0eb','#596371','#242834','#a8b4bc','#f9ffff','#43505d','#1b2129']
  function colors(gradient,a){
    a.forEach((v,i)=>gradient.addColorStop(i/(a.length-1),v));return gradient
  }
  function circle(ctx,r,fill,edge,width=1){
    ctx.beginPath();ctx.arc(0,0,r,0,T)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()}
  }
  function engraved(path,w=.8){
    g.save();g.translate(.48,.82);g.strokeStyle='#e2f5ff98';g.lineWidth=w;g.stroke(path);g.restore()
    g.strokeStyle='#001733e0';g.lineWidth=w*1.35;g.stroke(path)
  }
  function rosette(){
    const base=colors(g.createConicGradient(-.52,0,0),silver)
    const inner=colors(g.createConicGradient(.22,0,0),[p.ink,p.accent,p.ink,'#1d577d',p.ink,p.accent,'#09213a',p.ink])
    circle(g,383,base,'#090a0d',5)
    circle(g,373,null,'#ffffff90',2)
    circle(g,363,null,'#111921',5)
    circle(g,351,null,'#0d1620',12)
    for(let i=0;i<200;i++){
      g.save();g.rotate(i*T/200);g.translate(0,-351)
      circle(g,5.25,colors(g.createLinearGradient(-3,-4,4,3),['#f5fff7','#b2babc','#263240']),'#061322',.9)
      g.restore()
    }
    circle(g,338,inner,'#171c23',4)
    circle(g,333,null,base,2.4)
    g.save();g.clip()
    // Offset successive passes of a lobed rose. The opposing phase of
    // adjacent bands makes the cutting lines cross into a woven ground.
    for(let j=0;j<68;j++){
      const path=new Path2D()
      for(let m=0;m<=720;m++){
        const a=m*T/720
        const r=94+j*3.79+(13+7*cos(j*.093))*sin(a*25+j*.36)+4*sin(a*50-j*.36)
        if(m===0)path.moveTo(r*cos(a),r*sin(a))
        else path.lineTo(r*cos(a),r*sin(a))
      }
      path.closePath();engraved(path,.64)
    }
    const petals=new Path2D()
    for(let i=0;i<50;i++){
      const a=i*T/50
      const pt=(r,s)=>[r*cos(a+s),r*sin(a+s)]
      petals.moveTo(...pt(101,0))
      petals.bezierCurveTo(...pt(190,-.15),...pt(248,-.04),...pt(326,.113))
      petals.bezierCurveTo(...pt(265,.035),...pt(163,.035),...pt(101,0))
    }
    engraved(petals,1.3)
    const veil=colors(g.createLinearGradient(-221,-251,189,265),['#edfaff28','#b0d7fa14','#00173665','#06243b0d','#031e3792'])
    circle(g,332,veil)
    g.restore()
    for(const r of [112,119,311,320,327])circle(g,r,null,base,r===119?4:1.8)
    circle(g,104,base,'#02121b',3)
    const cartouche=colors(g.createLinearGradient(-97,-58,101,47),['#69737f','#e3edf2','#bac6cc','#d0dbe1','#738497'])
    circle(g,96,cartouche,'#25272c',1)
    for(let r=3;r<92;r+=1.55)circle(g,r,null,r%2<1?'#edf6ff68':'#11192346',.48)
    circle(g,88,null,'#334352',1);circle(g,86,null,'#f8f6e5',1)
    g.font='500 79px '+p.font;g.textAlign='center';g.textBaseline='middle'
    const text=Array.from(String(p.text??'')).slice(0,4).join('')
    g.fillStyle='#feffff';g.fillText(text,1.6,6,141)
    g.fillStyle=p.ink;g.fillText(text,0,4.35,141)
    g.strokeStyle='#122031';g.lineWidth=.55;g.strokeText(text,0,4.35,141)
    for(let side of [-1,1]){
      g.save();g.translate(0,side*59)
      const fern=new Path2D('M0 0Q-10 -7 -28 -3Q-14 -1 0 2Q14 -1 28 -3Q10 -7 0 0Z')
      g.fillStyle=p.ink;g.fill(fern);circle(g,3,p.ink)
      g.restore()
    }
  }
  function engrave(){
    D=scene.width/W
    g.setTransform(D,0,0,D,0,0);g.fillStyle=p.paper;g.fillRect(0,0,W,H)
    g.translate(W*.406,H*.526);g.rotate(-.16)
    rosette()
    const f=footage.getContext('2d')
    f.imageSmoothingQuality='high';f.drawImage(scene,0,0,footage.width,footage.height)
  }
  function draw(){
    if(!W)return
    c.resetTransform();c.drawImage(footage,0,0)
    const X=x*W,Y=y*H,r=137
    c.setTransform(k,0,0,k,X*k,Y*k)
    c.save();c.translate(10,24);circle(c,r+9,'#04080f44');circle(c,r+4,'#05081373');c.restore()
    c.save();circle(c,r,null);c.clip()
    c.fillStyle=p.paper;c.fillRect(-r,-r,r*2,r*2)
    c.imageSmoothingQuality='high'
    c.drawImage(scene,-X*z,-Y*z,W*z,H*z)
    c.restore()
    const barrel=colors(c.createConicGradient(1.11,0,0),['#090b0f','#303337','#22282c','#555b63','#15191e','#06070a','#697077','#232527','#111518','#090b0f'])
    const chrome=colors(c.createConicGradient(-.4,0,0),silver)
    circle(c,r+3,null,'#070a0d',37)
    circle(c,r+5,null,barrel,30)
    for(let i=0;i<195;i++){
      c.save();c.rotate(i*T/195);c.fillStyle='#000810b0';c.fillRect(0,-157,1.4,13)
      c.fillStyle='#f8fbff48';c.fillRect(1.45,-157,.67,12);c.restore()
    }
    circle(c,r+18,null,'#080c10',2)
    circle(c,r+6,null,chrome,2)
    circle(c,r-4,null,'#080b11',14)
    circle(c,r-3,null,barrel,10)
    circle(c,r-11,null,chrome,1.8)
    const glass=colors(c.createRadialGradient(0,0,76,0,0,126),['#9cdcfe00','#9cdbfc00','#3c5b7907','#07142057','#101527a9'])
    circle(c,r-12,glass,'#020a149e',1.8)
    c.save();c.clip()
    const light=colors(c.createLinearGradient(-80,-85,8,7),['#fbffff54','#edffff14','#e6fbff00'])
    c.beginPath();c.moveTo(-137,-125);c.lineTo(92,-125);c.quadraticCurveTo(-35,-91,-123,91);c.closePath()
    c.fillStyle=light;c.fill()
    c.beginPath();c.arc(0,0,120,3.54,4.27);c.strokeStyle='#ffffff58';c.lineWidth=2;c.stroke()
    c.restore()
  }
  api.resize((w,h)=>{
    if(!w||!h)return
    const d=Math.min(2,1370/Math.max(w,h))
    footage.width=view.width=Math.round(w*d);footage.height=view.height=Math.round(h*d)
    k=Math.min(view.width/527,view.height/552);W=view.width/k;H=view.height/k
    const q=Math.min(2.5,2110/Math.max(w,h))
    scene.width=Math.round(w*q);scene.height=Math.round(h*q)
    engrave();draw()
  })
  function aim(X,Y){
    x=Math.min(.91,Math.max(.09,X));y=Math.min(.89,Math.max(.11,Y));draw()
  }
  function zoom(){
    armed=!armed;view.setAttribute('aria-pressed',String(armed))
    const start=z,dest=armed?3.5:2.15
    api.tween(.091*p.duration,u=>{z=start+(dest-start)*u*(2-u);draw()})
  }
  function move(e){
    const b=view.getBoundingClientRect()
    aim((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)
  }
  api.on(view,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY}
    view.setPointerCapture(e.pointerId);move(e)
  })
  api.on(view,'pointermove',e=>{
    if(e.pointerType==='mouse'&&!drag){api.stop();move(e)}
    else if(drag?.id===e.pointerId){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.moved=true
      move(e)
    }
  })
  api.on(view,'pointerup',e=>{if(drag?.id===e.pointerId&&!drag.moved)zoom()})
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'keydown',e=>{
    const d={ArrowLeft:[-.04,0],ArrowRight:[.04,0],ArrowUp:[0,-.04],ArrowDown:[0,.04]}[e.key]
    if(d){api.stop();e.preventDefault();aim(x+d[0],y+d[1])}
    if(e.key===' '||e.key==='Enter'){e.preventDefault();zoom()}
  })
  function seek(t){
    const a=PI*2*t*t*(3-2*t)
    z=2.15+sin(a*.5)*.8
    aim(.51+.158*cos(a-.46),.49+.167*sin(a*2-.42))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
