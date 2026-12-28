export const meta = {
  "id": "windward-mark",
  "title": "Windward mark",
  "kind": "component",
  "tags": [
    "regatta",
    "sailing",
    "paths",
    "scrub"
  ],
  "use": "Scrub an illustrated overhead replay of three yachts rounding a race mark.",
  "interaction": "Drag horizontally through the turn. Use arrow keys to step through the manoeuvre, or Space to replay.",
  "ratio": 1.6,
  "defaults": {
    "paper": "#0b565a",
    "ink": "#fcf7e7",
    "accent": "#f34b2b",
    "font": "\"Archivo\", sans-serif",
    "sails": [
      "72",
      "25",
      "80"
    ],
    "duration": 6000
  }
}

export function mount(root,p,api){
  api.css(`canvas{display:block;width:100%;height:100%;touch-action:pan-y;cursor:ew-resize}
    canvas:focus-visible{outline-offset:-6px}`)
  const plane=api.el('canvas',{role:'slider',tabindex:'0','aria-label':'Regatta replay','aria-valuemin':'0','aria-valuemax':'100'},root)
  const c=plane.getContext('2d')
  const water=api.el('canvas'),b=water.getContext('2d')
  const {sin,cos,hypot,PI}=Math,tau=2*PI
  let w=1,h=1,state=.5,size=1,lanes=[]
  const sails=Array.isArray(p.sails)&&p.sails.length?p.sails:['1','2','3']
  function texture(){
    let seed=441
    function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
    const shade=b.createLinearGradient(w,0,w*.1,h)
    shade.addColorStop(0,'#051b3788');shade.addColorStop(.64,'#3ac0a827');shade.addColorStop(1,'#80e3ae48')
    b.fillStyle=p.paper;b.fillRect(0,0,w,h);b.fillStyle=shade;b.fillRect(0,0,w,h)
    b.save();b.translate(w*.5,h*.5);b.rotate(-.43)
    const span=hypot(w,h)
    for(let i=0;i<5800;i++){
      const x=(rnd()-.5)*span,y=(rnd()-.5)*span,L=size*(.018+rnd()**3*.25)
      const glint=sin(.018*x+.043*y)+sin(.004*x-.012*y)+rnd()
      b.strokeStyle=glint>2.18?'#f3fff850':glint>.84?'#97e6dc2c':'#011d361f'
      b.beginPath();b.moveTo(x,y)
      b.quadraticCurveTo(x+.68*L,y+.063*L,x+L,y+.16*L*(rnd()-.5))
      b.lineWidth=.42+rnd()*size*.009;b.stroke()
    }
    b.restore()
  }
  function course(k){
    const knots=[
      [[-.19,1.02],[.13,.97],[.35,.20-k*.062],[.61,.21-k*.066]],
      [[.61,.21-k*.066],[.88+k*.026,.22-k*.061],[.88+k*.04,.75],[.69+k*.048,.84]],
      [[.69+k*.048,.84],[.58+k*.041,.89],[.41,.84+k*.062],[.26,1.30]]
    ]
    const points=[]
    let dist=0
    for(const seg of knots){
      for(let j=0;j<=160;j++){
        const t=j/160,u=1-t
        const part=i=>seg[0][i]*u**3+3*seg[1][i]*u*u*t+3*seg[2][i]*u*t*t+seg[3][i]*t**3
        const x=part(0)*w-k*.008*w,y=(.143+.785*part(1))*h
        const prev=points.at(-1)
        if(prev)dist+=hypot(x-prev.x,y-prev.y)
        points.push({x,y,dist})
      }
    }
    const route=[]
    for(let j=0,n=1;j<=600;j++){
      const at=dist*j/600
      while(n<points.length-1&&points[n].dist<at)n++
      const a=points[n-1],z=points[n],q=(at-a.dist)/(z.dist-a.dist||1)
      route.push({x:a.x+q*(z.x-a.x),y:a.y+q*(z.y-a.y),angle:Math.atan2(z.y-a.y,z.x-a.x)})
    }
    return route
  }
  function hull(i){
    const fill=[p.accent,p.ink,'#f8c83a'][i]
    const path=(d,color,line,lw=1)=>{
      const s=new Path2D(d)
      if(color){c.fillStyle=color;c.fill(s)}
      if(line){c.lineWidth=lw;c.strokeStyle=line;c.stroke(s)}
      return s
    }
    const shell='M95 0Q41 -34 -71 -17L-81 -10L-81 10L-71 17Q41 34 95 0Z'
    c.save();c.translate(-8,10);path(shell,'#031d3070');c.restore()
    path(shell,p.ink,'#08323d',1.8)
    path('M76 0Q21 -22 -65 -13L-70 13Q41 22 76 0Z','#ad8662','#e1b987')
    for(let j=-2;j<=2;j++)path(`M-68 ${j*5}L48 ${j*3}`,null,'#624a3d',.7)
    path('M-65 -9H-10V9H-65Z','#102e3c',p.ink,1.5)
    path('M-57 -5H-18V5H-57Z','#d4c3a9')
    path('M-62 -15L-36 11L66 -7M-73 0H90',null,'#132932',1)
    // Two radial-cut sails, edge binding and panel seams.
    const mainsail='M19 -4Q-14 -81 -96 -65Q-72 -34 -72 -17Q-24 -28 19 -4Z'
    const jib='M88 -1Q71 -47 -3 -46L12 -17Q61 -23 88 -1Z'
    for(const [shape,tip] of [[mainsail,'19 -4'],[jib,'88 -1']]){
      c.save();c.translate(-5,7);path(shape,'#07233855');c.restore()
      const s=path(shape,fill,p.ink,1.2)
      c.save();c.clip(s)
      const fold=c.createLinearGradient(-12,-66,10,-10)
      fold.addColorStop(0,'#041f392e');fold.addColorStop(.38,'#ffffff3b');fold.addColorStop(1,'#041f3949')
      c.fillStyle=fold;c.fillRect(-120,-90,240,100)
      for(let j=0;j<13;j++)path(`M${tip}L-104 ${-116+j*9}`,null,'#19334447',.8)
      for(let j=0;j<8;j++)path(`M${tip}L${-75+j*22} -97`,null,'#ffffff7a',.65)
      c.restore()
    }
    path('M-95 -65L19 -4L13 12M-95 -65L-80 8M88 -1L21 -5L-9 -45',null,'#f9f8df',1.3)
    path('M21 0L-73 -18',null,'#112533',1.6)
    c.save();c.translate(-48,-41);c.rotate(.19);c.fillStyle=i===0?p.ink:'#163543'
    c.font='800 20px '+p.font;c.textAlign='center'
    c.fillText(String(sails[i%sails.length]).slice(0,7),0,6,36);c.restore()
  }
  function paint(t){
    state=t;plane.setAttribute('aria-valuenow',Math.round(100*t))
    c.drawImage(water,0,0,w,h)
    const r=size*.075
    c.save();c.translate(w*.593,h*.54)
    for(let i=1;i<=5;i++){
      c.beginPath();c.arc(0,0,r*(1.12+.39*i),.2*i,1.34*PI+.08*i)
      c.strokeStyle='#c9faff7a';c.lineWidth=i<3?.94:.6;c.stroke()
    }
    c.fillStyle='#061d34a8';c.beginPath();c.ellipse(-r*.5,r*.45,1.5*r,r,-.43,0,tau);c.fill()
    c.fillStyle='#fea321';c.beginPath();c.arc(0,0,r,0,tau);c.fill()
    c.fillStyle='#fff4a8';c.beginPath();c.arc(.16*r,-.23*r,.71*r,0,tau);c.fill()
    c.fillStyle=p.accent;c.fillRect(-.12*r,-r,.25*r,1.95*r);c.restore()
    for(let k=2;k>=0;k--){
      const route=lanes[k],at=600*(.492+.307*t-k*.154)
      const interpolate=n=>{
        const i=Math.max(0,Math.floor(n)),u=Math.max(0,n-i),a=route[i],z=route[i+1]
        return {x:a.x+(z.x-a.x)*u,y:a.y+(z.y-a.y)*u,angle:a.angle}
      }
      const boat=interpolate(at)
      for(let band=-7;band<=7;band++){
        c.beginPath()
        for(let j=1;j<=Math.min(at,152);j+=2){
          const q=interpolate(at-j)
          const side=(.036+j*.0015)*size*band/7
          const ripple=size*.008*(sin(2.31*j+band+t*34)+cos(.78*j+band+t*57))
          const x=q.x-(side+ripple)*sin(q.angle),y=q.y+(side+ripple)*cos(q.angle)
          if(j===1||sin(j*3.1+band*14)>.81)c.moveTo(x,y)
          else c.lineTo(x,y)
        }
        c.strokeStyle=Math.abs(band)===7?'#fffef2c2':'#dfeddd65';c.lineWidth=size*.007;c.stroke()
      }
      c.save();c.translate(boat.x,boat.y);c.rotate(boat.angle);c.scale(size/190,size/190)
      hull(k);c.restore()
    }
  }
  function scrub(e){
    const rect=plane.getBoundingClientRect()
    paint(Math.min(1,Math.max(0,(e.clientX-rect.left)/rect.width)))
  }
  function play(){api.tween(p.duration,paint)}
  api.on(plane,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();plane.setPointerCapture(e.pointerId);scrub(e)
  })
  api.on(plane,'pointermove',e=>{if(plane.hasPointerCapture(e.pointerId))scrub(e)})
  api.on(plane,'keydown',e=>{
    if(e.key===' '){e.preventDefault();play();return}
    const d={Home:0,End:1,ArrowRight:state+.025,ArrowLeft:state-.025,ArrowUp:state+.025,ArrowDown:state-.025}
    if(Object.hasOwn(d,e.key)){e.preventDefault();api.stop();paint(Math.min(1,Math.max(0,d[e.key])))}
  })
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    const ratio=Math.min(2,1700/Math.max(w,h))
    water.width=plane.width=Math.ceil(w*ratio);water.height=plane.height=Math.ceil(h*ratio)
    for(const ctx of [c,b])ctx.setTransform(ratio,0,0,ratio,0,0)
    size=Math.min(.235*w,.32*h)
    texture();lanes=[course(0),course(1),course(2)]
    paint(state)
  })
  return {seek:paint,play}
}
