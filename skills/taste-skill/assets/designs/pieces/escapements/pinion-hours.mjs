export const meta = {
  id:'pinion-hours',title:'Pinion hours',kind:'component',ratio:1.55,
  tags:['watchmaking','skeleton','gear train','time'],
  use:'Demonstrate the reduction between the hour and minute hands over an exposed setting train.',
  interaction:'Turn the hands by dragging around the dial. Tap the chapter ring to set the minute. Arrow keys move one minute, Page keys move an hour.',
  defaults:{paper:'#14191f',ink:'#f7f3e7',accent:'#dca95e',font:'"Barlow Condensed", sans-serif',hour:10,minute:9,duration:4100}
}

export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}canvas:active{cursor:grabbing}canvas:focus-visible{outline-offset:-4px}')
  const view=api.el('canvas',{role:'slider',tabindex:0,'aria-label':'Set dial time','aria-valuemin':0,'aria-valuemax':719},root)
  const back=api.el('canvas'),face=api.el('canvas'),ctx=view.getContext('2d')
  let c=ctx,scale=1,W=0,H=0
  const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos
  const start=(Number(p.hour)||0)*60+(Number(p.minute)||0)
  let time=start,reportedTime
  function grad(g,colors){
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  const steel=['#151a22','#a7b3bd','#f5fbff','#414d5c','#212731','#bbc5cf','#5b636a','#ffffff','#49545f','#111419']
  const gold=['#68401a','#edc37e','#fff5cd',p.accent,'#925619','#eabe71','#fff1c8','#a06727']
  const linear=(x,y,r,palette)=>grad(c.createLinearGradient(x-r,y-r*.56,x+r,y+r*.56),palette)
  function round(x,y,r,fill,edge,w=1){
    c.beginPath();c.arc(x,y,r,0,tau)
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
  }
  function line(x,y,X,Y,color,w){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  function screw(x,y,a,s=1,jewel=false){
    c.save();c.translate(x,y);c.scale(s,s)
    round(0,2,20,'#030508b0')
    round(0,0,19,linear(0,0,18,steel),'#050608',1.8)
    if(jewel){
      round(0,0,15,linear(0,0,15,gold),'#512602')
      round(0,0,11,grad(c.createRadialGradient(-4,-5,0,0,0,11),['#fff2e9','#ff6f99','#8d0037','#460226','#d81348']),'#671528')
      round(0,0,4,'#1d1017','#e48684',1.6)
      round(-5,-6,1.8,'#fff7ef')
    }else{
      round(0,0,14.4,linear(0,0,19,['#161921','#5e6876','#cbd4da','#67717c']),'#1a2127')
      c.rotate(a)
      line(-11,1.5,11,1.5,'#e4edf8',3)
      line(-11,-.5,11,-.5,'#0e1114',3.3)
    }
    c.restore()
  }
  // The pitch diameter is four drawing units per tooth. All four driven
  // wheels meet the centre wheel at their pitch radii. Phase each gap there.
  const teeth=42
  function wheel(n,spokes,a=null){
    const R=n*2,r=R-4.7,step=tau/n
    const x=a==null?0:(R+2*teeth)*cos(a),y=a==null?0:(R+2*teeth)*sin(a)
    const phase=a==null?0:a+pi+(a*teeth-pi)/n
    const path=new Path2D()
    for(let i=0;i<n;i++){
      for(const [t,h] of [[-.5,r],[-.32,r],[-.23,R+.6],[-.13,R+3.6],[.13,R+3.6],[.23,R+.6],[.32,r]]){
        const A=(i+t)*step
        if(!i&&t===-.5)path.moveTo(h*cos(A),h*sin(A))
        else path.lineTo(h*cos(A),h*sin(A))
      }
    }
    path.closePath()
    for(let i=0;i<spokes;i++){
      const a=i*tau/spokes,b=(i+1)*tau/spokes,o=R-17,h=R*.31
      path.moveTo(o*cos(a+.066),o*sin(a+.066))
      path.arc(0,0,o,a+.066,b-.066)
      path.lineTo(h*cos(b-.2),h*sin(b-.2))
      path.arc(0,0,h,b-.2,a+.2,true)
      path.closePath()
    }
    return {path,n,x,y,R,phase}
  }
  const train=[wheel(65,7,3.54),wheel(54,6,.59),wheel(41,5,-.94),wheel(44,5,2.01),wheel(teeth,5)]
  function mesh({path,n,x,y,R,phase}){
    c.save();c.translate(x,y)
    const metal=linear(0,0,R,gold),lip=linear(0,0,-R,['#73451c','#fff0b1','#b58040','#fff7db','#5e3714'])
    const angle=phase+(n===teeth?1:-teeth/n)*tau*time/60
    const shape=new Path2D()
    shape.addPath(path,{a:cos(angle),b:sin(angle),c:-sin(angle),d:cos(angle),e:0,f:0})
    c.translate(0,5)
    c.fillStyle='#100c07';c.fill(shape,'evenodd')
    c.translate(0,-2.4);c.fillStyle='#764316';c.fill(shape,'evenodd')
    c.translate(0,-2.6)
    c.fillStyle=metal;c.fill(shape,'evenodd')
    c.strokeStyle=lip;c.lineWidth=1.5;c.stroke(shape)
    round(0,0,R-10.2,null,'#5f361270',.8)
    round(0,0,R-9.2,null,'#fffde698',.85)
    round(0,0,R*.234,lip,'#4e2f1e')
    c.restore()
  }
  function plate(){
    c.fillStyle=p.paper;c.fillRect(-W,-H,2*W,2*H)
    const spun=grad(c.createConicGradient(.66,0,0),[...steel,...steel,steel[0]])
    round(0,0,449,spun,'#070a0d',5)
    for(let i=0;i<158;i++)round(0,0,292+i,null,i%3?'#16192138':'#edf1f854',.4)
    round(0,0,378,null,'#191a24',4)
    round(0,0,370,null,'#ffffff95',2)
    round(0,0,335,spun,'#060608',5)
    round(0,0,320,'#10151d','#e9eef0',1.5)
    round(0,0,273,linear(0,0,273,['#111418','#464b4f','#151921','#292c32','#0e1013']),'#030304',6)
    c.save();c.clip()
    for(let i=-6;i<=6;i++){
      for(let j=-7;j<=7;j++){
        const X=i*52+26*(j&1),Y=j*38
        round(X,Y,30,grad(c.createConicGradient((j-i)*.28,X,Y),['#171b20','#393e44','#12161d','#44484f','#171b20']),'#111318',.5)
        for(let r=5;r<30;r+=4)round(X,Y,r,null,'#c7d2de25',.55)
      }
    }
    for(const z of train)round(z.x,z.y,z.R+8,'#080b10a1','#111215',2.5)
    c.restore()
  }
  function bridge(d){
    const path=new Path2D(d)
    c.save()
    c.translate(2,7);c.strokeStyle='#040407ac';c.lineWidth=7;c.stroke(path);c.fillStyle='#030506ae';c.fill(path)
    c.translate(-2,-7)
    c.strokeStyle=linear(0,0,280,steel);c.lineWidth=8;c.stroke(path)
    c.fillStyle=linear(-20,0,240,['#1f252d','#9ba3a9','#656f78','#323943','#596067','#8c929c','#242832']);c.fill(path)
    c.clip(path)
    for(let i=-365;i<365;i++)line(-335,i+70,335,i-70,i%4?'#edf7ff20':'#141b2a46',.45)
    c.restore()
  }
  function upper(){
    c.save();c.beginPath();c.arc(0,0,265,0,tau);c.clip()
    for(const {x,y,R} of train.slice(0,4)){
      c.save();c.translate(x,y);c.rotate(Math.atan2(y,x))
      const l=315-Math.hypot(x,y)
      bridge('M-25 0Q-25 -22 5 -25Q'+(l*.79)+' -29 '+l+' -95V95Q'+(l*.76)+' 29 5 25Q-25 22 -25 0Z')
      c.restore()
      screw(x,y,0,1.05,true)
      const a=Math.atan2(y,x)+.16
      screw(242*cos(a),242*sin(a),R,.56)
    }
    c.restore()
    const spun=grad(c.createConicGradient(2.4,0,0),[...steel,...steel,steel[0]])
    round(0,0,289,null,'#080c11',58)
    round(0,0,262,null,spun,6)
    round(0,0,318,null,spun,4)
    round(0,0,308,null,'#e6e9e9a1',.8)
    for(let i=0;i<300;i++){
      c.save();c.rotate(i*tau/300)
      const hour=i%25===0,min=i%5===0
      line(0,-307,0,hour?-291:min?-296:-302,hour?p.accent:min?p.ink:'#7c838c',hour?4:min?1.8:.65)
      if(hour){
        c.font='600 25px '+p.font;c.textAlign='center';c.textBaseline='middle'
        c.fillStyle=p.ink;c.fillText(String(i/25||12),0,-277)
        screw(0,-350,i*.45,.67)
      }
      c.restore()
    }
  }
  function hand(t,length,b){
    c.save();c.rotate(t*tau)
    const tip=-length,path=new Path2D()
    path.moveTo(-b*.45,39);path.lineTo(-b*.82,0);path.lineTo(-b,tip*.71)
    path.lineTo(0,tip);path.lineTo(b,tip*.71);path.lineTo(b*.82,0);path.lineTo(b*.45,39);path.closePath()
    c.save();c.translate(4,6);c.fillStyle='#0009';c.fill(path);c.restore()
    c.fillStyle=linear(0,0,b*3,['#f7fafb','#44494d','#ffffff']);c.fill(path)
    c.strokeStyle='#141b21';c.lineWidth=2;c.stroke(path)
    c.fillStyle='#112536';c.beginPath()
    c.moveTo(-b*.7,-8);c.lineTo(-b*.74,tip*.7);c.lineTo(0,tip+8);c.lineTo(b*.74,tip*.7);c.lineTo(b*.7,-8);c.fill()
    line(0,-33,0,tip*.78,p.ink,b*.74)
    c.restore()
  }
  function origin(){
    c.setTransform(scale,0,0,scale,view.width*.49,view.height*.5)
  }
  function draw(){
    if(!W)return
    c=ctx;c.resetTransform();c.drawImage(back,0,0);origin()
    c.save();c.beginPath();c.arc(0,0,264,0,tau);c.clip()
    train.forEach(mesh);c.restore()
    c.resetTransform();c.drawImage(face,0,0);origin()
    hand(time/720,174,16);hand(time/60,303,10)
    round(0,0,23,linear(0,0,22,steel),'#0c1116',2)
    round(0,0,15,linear(0,0,15,gold),'#78541d')
    round(0,0,8,'#0e2337','#fff8dc',1.6)
    round(-3,-3,2,'#b3cde3')
    const m=((Math.round(time)%720)+720)%720
    view.setAttribute('aria-valuenow',m)
    view.setAttribute('aria-valuetext',(Math.floor(m/60)||12)+':'+String(m%60).padStart(2,'0'))
    // Linked dials need the unrounded hand position, including partial turns.
    if(p.reportTime===true&&reportedTime!==time){
      reportedTime=time
      root.dispatchEvent(new CustomEvent('timechange',{detail:{minutes:((time%720)+720)%720},bubbles:true,composed:true}))
    }
  }
  api.resize((w,h)=>{
    if(!w||!h)return
    const q=Math.min(2,1480/Math.max(w,h))
    for(const node of [back,face,view]){node.width=Math.round(w*q);node.height=Math.round(h*q)}
    scale=Math.min(view.width/614,view.height/611)
    W=view.width/scale;H=view.height/scale
    c=back.getContext('2d');origin();plate()
    c=face.getContext('2d');origin();upper()
    draw()
  })
  let drag
  function point(e){
    const b=view.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*W-.49*W,y=(e.clientY-b.top)/b.height*H-.5*H
    return [Math.atan2(x,-y),Math.hypot(x,y)]
  }
  const wrapped=a=>Math.atan2(sin(a),cos(a))
  api.on(view,'pointerdown',e=>{
    if(e.button!==0||drag)return
    api.stop()
    const [a,r]=point(e)
    view.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,a}
    if(r>235){time+=wrapped(a-time*tau/60)*60/tau;draw()}
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const [a,r]=point(e)
    if(r>16){time+=wrapped(a-drag.a)*60/tau;drag.a=a;draw()}
  })
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,PageUp:60,PageDown:-60}[e.key]
    if(d){api.stop();e.preventDefault();time=Math.round(time)+d;draw()}
  })
  function seek(t){time=start+74*(t*t*(3-2*t));draw()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
