export const meta={
  id:'cloister-reach',title:'Cloister reach',kind:'component',ratio:1.55,
  tags:['architecture','sunlight','projection','shadow'],
  use:'Project sunlight through arched windows onto a tiled floor. Read the ground distance from a window to its projected crown for a chosen solar elevation and direction.',
  interaction:'Pull the light away from the wall or sweep sideways. Up and Down adjust the sun’s elevation. Left and Right turn it across the windows.',
  defaults:{paper:'#ae4a35',ink:'#371b28',accent:'#ffd688',floor:'#cf6642',font:'Bodoni Moda, Georgia, serif',windowHeight:2.8,elevation:37,azimuth:23,duration:5650}
}
export function mount(root,p,api) {
  api.css('.cloister{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:move;outline-offset:-4px}.cloister:focus-visible{outline-color:var(--accent)}')
  const board=api.el('canvas',{class:'cloister',role:'slider',tabindex:0,'aria-label':'Solar elevation. Left and right change azimuth.','aria-valuemin':25,'aria-valuemax':78},root)
  const c=board.getContext('2d'),floor=api.el('canvas'),f=floor.getContext('2d')
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n)),rad=Math.PI/180
  const height=clamp(+p.windowHeight||2.8,.4,12)
  let elev=clamp(+p.elevation||37,25,78),angle=clamp(+p.azimuth||0,-48,48),grab=null
  let w=1,h=1,s=1,m=1,wall=1,r=1,centres=[]
  function tiles(){
    f.fillStyle=p.floor;f.strokeStyle=p.ink
    const unit=Math.max(.107*s,w/38,h/31)
    f.lineWidth=.0022*s
    f.save();f.translate(w*.44,h*.47);f.rotate(-Math.PI/4)
    for(let i=-25;i<26;i++){
      for(let j=-25;j<26;j++){
        const x=i*unit,y=j*unit
        if(Math.hypot(x,y)>.8*Math.hypot(w,h)+unit)continue
        f.globalAlpha=Math.abs(i+j)%2?.38:.05
        f.fillRect(x,y,unit,unit)
        f.globalAlpha=.3;f.strokeRect(x,y,unit,unit)
        f.beginPath();f.moveTo(x+unit*.91,y+unit*.5);f.lineTo(x+unit,y+unit*.41)
        f.lineTo(x+unit*1.09,y+unit*.5);f.lineTo(x+unit,y+unit*.59);f.closePath()
        f.fillStyle=p.ink;f.fill();f.fillStyle=p.floor
      }
    }
    f.restore()
    f.fillStyle=p.ink;f.fillRect(0,0,w,wall)
  }
  function windowAt(x,vx,vy) {
    c.save()
    c.translate(x,wall);c.transform(1,0,vx,vy,0,0)
    // The local y coordinate runs from the sill to the top of the arch.
    const a=height*m,b=a-r,bar=r*.089
    c.fillStyle=p.accent;c.beginPath();c.arc(0,b,r,0,Math.PI);c.fill()
    c.fillRect(-r,0,r*2,b)
    c.globalCompositeOperation='destination-out'
    c.fillRect(-r,b-bar*.54,r*2,bar)
    c.fillRect(-r,b*.485,r*2,bar*.72)
    c.strokeStyle=p.ink;c.lineWidth=.66*bar
    for(let i=1;i<6;i++){
      c.beginPath();c.moveTo(0,b);c.lineTo(r*Math.cos(i*Math.PI/6),b+r*Math.sin(i*Math.PI/6));c.stroke()
    }
    c.beginPath();c.arc(0,b,r*.29,0,Math.PI);c.stroke()
    c.fillRect(-bar*.45,0,bar*.9,b)
    c.restore()
  }
  function cat(x,y,z){
    c.save();c.translate(x,y);c.scale(z,z);c.rotate(-.27)
    c.fillStyle=p.ink;c.strokeStyle=p.ink;c.lineCap='round'
    c.lineWidth=.134;c.beginPath();c.moveTo(.23,.04)
    c.bezierCurveTo(.97,.22,.52,.71,-.07,.53);c.bezierCurveTo(-.65,.32,-1,.27,-1.21,.62);c.stroke()
    c.beginPath();c.moveTo(-.21,-.78);c.lineTo(-.308,-1.14);c.lineTo(-.075,-1.019);c.lineTo(.079,-1.031);c.lineTo(.285,-1.19);c.lineTo(.254,-.793)
    c.bezierCurveTo(.203,-.586,.523,-.524,.502,-.17)
    c.bezierCurveTo(.491,.298,-.413,.31,-.456,-.09);c.bezierCurveTo(-.511,-.38,-.144,-.536,-.21,-.78);c.fill()
    c.strokeStyle=p.accent;c.lineWidth=.018;c.beginPath();c.moveTo(-.21,-.708);c.quadraticCurveTo(.01,-.571,.21,-.727);c.stroke()
    c.restore()
  }
  function draw(){
    const reach=height/Math.tan(elev*rad),vx=reach*Math.sin(angle*rad)/height,vy=reach*Math.cos(angle*rad)/height
    c.clearRect(0,0,w,h)
    for(const x of centres)windowAt(x,vx,vy)
    c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=.22;c.drawImage(floor,0,0,w,h);c.restore()
    c.save();c.globalCompositeOperation='destination-over';c.drawImage(floor,0,0,w,h);c.restore()
    for(const x of centres){
      c.fillStyle=p.accent;c.fillRect(x-r,wall-.012*s,2*r,.012*s)
      c.fillStyle=p.ink;c.fillRect(x-.04*r,wall-.012*s,.08*r,.012*s)
    }
    cat(.216*w,h*.771,s*.127)
    const size=Math.min(.123*h,.14*w),area=Math.min(.333*w,.566*h)
    const right=w*.938,base=h*.902
    c.save();c.translate(right,base);c.fillStyle=p.ink;c.textBaseline='alphabetic';c.textAlign='right'
    c.font='600 '+size+'px '+p.font
    c.fillText(reach.toFixed(2)+' m',0,0,area)
    c.font='500 '+size*.407+'px '+p.font
    c.fillText(Math.round(elev)+'°',-area-size*.32,0,.137*w)
    c.strokeStyle=p.ink;c.lineWidth=s*.0028
    c.beginPath();c.moveTo(-area-size*.215,size*.028);c.lineTo(-area-size*.081,-size*.54);c.stroke()
    c.restore()
    board.setAttribute('aria-valuenow',elev.toFixed(1))
    board.setAttribute('aria-valuetext',Math.round(elev)+' degrees elevation, '+Math.round(angle)+' degrees azimuth, '+reach.toFixed(2)+' metres of light')
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w,h)
    const d=Math.min(2,1550/Math.max(w,h))
    for(const canvas of [board,floor]){
      canvas.width=Math.max(1,Math.round(w*d));canvas.height=Math.max(1,Math.round(h*d))
      canvas.getContext('2d').setTransform(d,0,0,d,0,0)
    }
    m=Math.min(.54*w,.398*h)/height
    wall=.063*h
    const n=w>h*1.05?3:2
    r=Math.min(w*.317/n,height*m*.436)
    centres=Array.from({length:n},(_,i)=>w*.411+(i-(n-1)/2)*r*2.52)
    tiles();draw()
  })
  function update(a,b){angle=clamp(a,-48,48);elev=clamp(b,25,78);draw()}
  api.on(board,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();board.setPointerCapture(e.pointerId)
    const reach=m*height/Math.tan(elev*rad)
    grab={x:e.clientX-reach*Math.sin(angle*rad),y:e.clientY-reach*Math.cos(angle*rad),id:e.pointerId}
  })
  api.on(board,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const x=e.clientX-grab.x,y=Math.max(.02*s,e.clientY-grab.y)
    update(Math.atan2(x,y)/rad,Math.atan2(height*m,Math.hypot(x,y))/rad)
  })
  api.on(board,'lostpointercapture',()=>{grab=null})
  api.on(board,'keydown',e=>{
    const jump={ArrowLeft:[angle-2,elev],ArrowRight:[angle+2,elev],ArrowUp:[angle,elev+1],ArrowDown:[angle,elev-1],Home:[angle,25],End:[angle,78]}[e.key]
    if(!jump)return
    e.preventDefault();api.stop();update(...jump)
  })
  function seek(t){update(-29+65*(.5-.5*Math.cos(t*Math.PI)),31+28*Math.sin(t*Math.PI))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
