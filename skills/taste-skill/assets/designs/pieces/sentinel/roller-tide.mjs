export const meta={
  id:'roller-tide',title:'Roller tide',kind:'component',ratio:1.55,
  tags:['peristalsis','pump','fluid mechanics','cutaway'],
  use:'Show how a moving pinch transports a pocket of liquid without the drive touching it.',
  interaction:'Turn the rotor in either direction, tap an inlet or outlet, or use Left and Right for small increments.',
  defaults:{paper:'#dbe9e9',ink:'#182d36',accent:'#ce3056',font:'Barlow Condensed, sans-serif',labels:['OUT','IN'],rollers:3,duration:4800}
}
export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab}canvas:active{cursor:grabbing}canvas:focus-visible{outline-offset:-4px}')
  const canvas=api.el('canvas',{role:'slider',tabindex:0,'aria-label':'Peristaltic pump rotor angle','aria-valuemin':0,'aria-valuemax':360},root)
  const c=canvas.getContext('2d')
  const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos,mod=(a,n)=>((a%n)+n)%n
  const n=Math.max(2,Math.min(4,Math.round(Number(p.rollers)||3)))
  const R=225,shaft=166,radius=95
  let scale=1,ox=0,oy=0,angle=.32,L=560,vertical=false
  function disk(x,y,r,fill,stroke,w=1){
    c.beginPath();c.arc(x,y,r,0,tau)
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  function line(pts,col,width=1,closed=false){
    c.beginPath()
    pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
    if(closed){c.closePath();c.fillStyle=col;c.fill()}
    else {c.strokeStyle=col;c.lineWidth=width;c.stroke()}
  }
  function tube(s,rollers){
    const phi=pi/2+Math.min(pi,Math.max(0,s/R))
    const x=R*cos(phi)+Math.max(-s,0,s-pi*R),y=R*sin(phi)
    const nx=cos(phi),ny=sin(phi)
    let inner=-51
    for(const [a,b] of rollers){
      const u=(a-x)*nx+(b-y)*ny,v=(a-x)*ny-(b-y)*nx
      if(Math.abs(v)>radius+3)continue
      const contact=u+Math.sqrt(Math.max(0,(radius+3)**2-v*v))
      const q=Math.max(0,22-Math.abs(inner-contact))
      inner=Math.max(inner,contact)+q*q/88
    }
    inner=Math.min(39,inner)
    return {at:d=>[x+nx*d,y+ny*d],inner,fluid:Math.min(38,inner+13)}
  }
  function paint(phi){
    angle=phi
    c.resetTransform();c.fillStyle=p.paper;c.fillRect(0,0,canvas.width,canvas.height)
    if(vertical)c.setTransform(0,scale,-scale,0,ox,oy)
    else c.setTransform(scale,0,0,scale,ox,oy)
    c.lineCap='round';c.lineJoin='round'
    const rollers=Array.from({length:n},(_,i)=>[shaft*cos(phi+i*tau/n),shaft*sin(phi+i*tau/n)])
    c.beginPath();c.moveTo(L,-281);c.lineTo(0,-281);c.arc(0,0,281,-pi/2,-3*pi/2,true);c.lineTo(L,281)
    c.lineCap='butt';c.lineWidth=14;c.strokeStyle=p.ink;c.stroke()
    for(let i=0;i<41;i++){
      const a=pi*.5+i*pi/40
      line([[290*cos(a),290*sin(a)],[(i%5?298:307)*cos(a),(i%5?298:307)*sin(a)]],p.ink,i%5?1:2.4)
    }
    const parts=[]
    for(let s=-L;s<=L+pi*R+3;s+=3)parts.push(tube(s,rollers))
    const strip=(a,b,color)=>{
      const left=parts.map(v=>v.at(a(v))),right=parts.map(v=>v.at(b(v)))
      line(left.concat(right.reverse()),color,1,true)
    }
    strip(()=>51,j=>j.inner,p.ink)
    strip(()=>48,j=>j.inner+3,'#f8ffff')
    strip(()=>38,j=>j.fluid,p.accent)
    c.globalAlpha=.38
    strip(()=>37,j=>Math.max(27,j.fluid),p.ink)
    c.globalAlpha=.5
    strip(j=>Math.min(38,j.fluid+10),j=>j.fluid,'#fff')
    c.globalAlpha=1
    for(let i=0;i<(2*L+pi*R)/105+1;i++){
      const s=-L+i*105+mod((phi-pi/2)*R,105)
      const q=tube(s,rollers),size=(38-q.fluid)/78
      if(size<.14||s>L+pi*R)continue
      const [x,y]=q.at((q.fluid+38)*.5)
      const theta=Math.PI+Math.min(pi,Math.max(0,s/R))
      c.save();c.translate(x,y);c.rotate(theta);c.scale(1,size)
      line([[-12,-11],[13,0],[-12,11],[-4,0]],'#fff9ef',1,true)
      c.restore()
    }
    const metal=c.createLinearGradient(-200,-230,160,230)
    metal.addColorStop(0,'#fcffff');metal.addColorStop(.4,'#a4b9bf');metal.addColorStop(.67,'#f3fcfa');metal.addColorStop(1,'#94a9b0')
    // The carrier sits behind the rollers, clear of the flexible lumen.
    c.lineCap='round'
    for(const pt of rollers){line([[0,0],pt],p.ink,103);line([[0,0],pt],metal,97)}
    disk(0,0,90,metal,p.ink,3)
    disk(0,0,69,p.paper,p.ink,2)
    disk(0,0,58,p.ink)
    c.save();c.rotate(phi)
    line(Array.from({length:6},(_,i)=>[41*cos(i*pi/3),41*sin(i*pi/3)]),metal,1,true)
    disk(0,0,19,p.ink)
    line([[-12,0],[12,0]],p.paper,4)
    c.restore()
    for(const [x,y] of rollers){
      disk(x,y,radius,p.ink,p.ink,3)
      disk(x,y,88,metal,'#fff',1.8)
      disk(x,y,74,p.paper,p.ink,2.4)
      disk(x,y,55,'#ffffff',p.ink,1.3)
      for(let j=0;j<10;j++){
        const a=j*tau/10-phi*shaft/radius
        disk(x+65*cos(a),y+65*sin(a),5,p.ink)
      }
      disk(x,y,34,p.ink)
      disk(x,y,28,metal,p.paper,1.5)
      c.save();c.translate(x,y);c.rotate(-phi*shaft/radius)
      line([[-18,0],[18,0]],p.ink,6)
      c.restore()
    }
    c.font='600 32px '+p.font;c.fillStyle=p.ink;c.textBaseline='middle'
    for(let i=0;i<2;i++){
      const sign=i===0?-1:1,yy=sign*124
      c.textAlign='right'
      c.fillText(String(p.labels?.[i]??meta.defaults.labels[i]),L-85,yy,130)
      const from=L-60,to=L-17
      line([[from,yy],[to,yy]],p.ink,3)
      const tip=sign===1?from:to
      line([[tip-sign*-13,yy-9],[tip,yy],[tip-sign*-13,yy+9]],p.ink,3)
    }
    canvas.setAttribute('aria-valuenow',Math.round(mod(angle,tau)*180/pi))
  }
  api.resize((w,h)=>{
    if(!w||!h)return
    const px=Math.min(2,1850/Math.max(w,h))
    canvas.width=Math.round(w*px);canvas.height=Math.round(h*px)
    vertical=h>w
    const length=vertical?canvas.height:canvas.width
    const breadth=vertical?canvas.width:canvas.height
    scale=Math.min(length/728,breadth/668)
    ox=vertical?breadth*.5:343*scale
    oy=vertical?343*scale:breadth*.5
    L=length/scale-338
    paint(angle)
  })
  let drag
  function coords(e){
    const b=canvas.getBoundingClientRect()
    const x=(e.clientX-b.left)*canvas.width/b.width-ox
    const y=(e.clientY-b.top)*canvas.height/b.height-oy
    return vertical?[y,-x]:[x,y]
  }
  function pulse(sign){
    const start=angle
    api.tween(p.duration/n,t=>paint(start+sign*tau*t*t*(3-2*t)/n))
  }
  api.on(canvas,'pointerdown',e=>{
    if(e.button!==0||drag)return
    api.stop();const [x,y]=coords(e)
    drag={id:e.pointerId,x,y,last:Math.atan2(y,x),moved:false}
    canvas.setPointerCapture(e.pointerId)
  })
  api.on(canvas,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const [x,y]=coords(e)
    if(Math.hypot(x-drag.x,y-drag.y)<6&&!drag.moved)return
    drag.moved=true
    const a=Math.atan2(y,x),d=a-drag.last
    if(Math.hypot(x,y)>24*scale)paint(angle+Math.atan2(sin(d),cos(d)))
    drag.last=a
  })
  api.on(canvas,'pointerup',e=>{if(e.pointerId===drag?.id&&!drag.moved)pulse(drag.y>0&&drag.x>245*scale?-1:1)})
  api.on(canvas,'lostpointercapture',()=>{drag=null})
  api.on(canvas,'keydown',e=>{
    const d={ArrowLeft:-.07,ArrowDown:-.07,ArrowRight:.07,ArrowUp:.07,Home:-angle,End:tau-angle,' ':0,Enter:0}[e.key]
    if(d==null)return
    e.preventDefault();api.stop()
    if(e.key===' '||e.key==='Enter')pulse(1)
    else paint(angle+d)
  })
  const seek=t=>paint(.32+tau*.87*t*t*(3-2*t))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
