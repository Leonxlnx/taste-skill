export const meta={
  id:'keel-recline',title:'Keel recliner',kind:'component',ratio:1.55,
  tags:['seating','leather','linkage','furniture'],
  use:'Inspect a mechanically coupled recliner from the side as the seat rocks and the foot sling comes up.',
  interaction:'Pull the headrest left to lie back. Tap the chair to switch positions or use the arrow keys.',
  defaults:{paper:'#e5d6cf',ink:'#21191b',accent:'#982827',recline:48,duration:1850}
}
export function mount(root,p,api) {
  api.css('canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y pinch-zoom}canvas:active{cursor:grabbing}canvas:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}')
  const view=api.el('canvas',{role:'slider','aria-label':'Recliner angle','aria-valuemin':0,'aria-valuemax':100,tabindex:0},root)
  const c=view.getContext('2d'),clamp=x=>Math.min(1,Math.max(0,x)),pi=Math.PI
  function stops(g,a) {
    a.forEach((v,i)=>Array.isArray(v)? g.addColorStop(v[0],v[1]):g.addColorStop(i/(a.length-1),v))
    return g
  }
  const fade=(a,b,d,e,...colors)=>stops(c.createLinearGradient(a,b,d,e),colors)
  const glow=(x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors)
  function oval(x,y,rx,ry,fill) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fillStyle=fill; c.fill()
  }
  function wash(x,y,rx,ry,...colors) {
    c.save(); c.translate(x,y); c.scale(rx,ry); oval(0,0,1,1,glow(0,0,1,...colors)); c.restore()
  }
  function line(a,b,d,e,width,color) {
    c.beginPath(); c.moveTo(a,b); c.lineTo(d,e); c.lineWidth=width; c.strokeStyle=color; c.stroke()
  }
  function poly(points,color,edge,width=.6) {
    c.beginPath(); points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.closePath()
    if(color){ c.fillStyle=color; c.fill() }
    if(edge){ c.strokeStyle=edge; c.lineWidth=width; c.stroke() }
  }
  function rect(x,y,w,h,fill) { c.fillStyle=fill; c.fillRect(x,y,w,h) }
  const colors=new Map()
  function rgb(key) {
    if(!colors.has(key)){
      const sample=api.el('canvas',{width:1,height:1}).getContext('2d',{willReadFrequently:true})
      sample.fillStyle=key; sample.fillRect(0,0,1,1)
      colors.set(key,[...sample.getImageData(0,0,1,1).data].slice(0,3))
    }
    return colors.get(key)
  }
  function tint(from,to,t,opacity=1){
    const a=rgb(from),b=rgb(to)
    return 'rgba('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+','+opacity+')'
  }
  function tooth(size,amount,seed=29) {
    const tile=api.el('canvas',{width:size,height:size}), g=tile.getContext('2d'), pixels=g.createImageData(size,size)
    for(let i=0;i<pixels.data.length;i+=4) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=seed&0x80000000?255:0
      pixels.data[i+3]=(seed>>>18 & 255)*amount
    }
    g.putImageData(pixels,0,0)
    return c.createPattern(tile,'repeat')
  }
  const leather=p.accent, black=p.ink, patina=t=>tint(leather,black,t), gleam=t=>tint(leather,'#ffdea6',t)
  const grain=tooth(199,.041)
  const chrome=['#171820','#89827d','#f3f5f2','#fff9ec','#7e8183','#24272b','#696862','#a29f93']
  const add=([x,y],dx,dy)=>[x+dx,y+dy]
  const along=([x,y],theta,d)=>add([x,y],Math.cos(theta)*d,Math.sin(theta)*d)
  const far=pt=>add(pt,75,-38)
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  function bolt([x,y],r=8){
    oval(x,y,r+1,r+1,black);oval(x,y,r,r,fade(x-r,y-r,x+r,y+r,...chrome))
    oval(x,y,r*.54,r*.54,fade(x,y-r*.6,x,y+r*.6,'#312c29','#ddd5c9'))
    line(x-2.8,y+1,x+2.8,y-1,1.3,black)
  }
  function tube([x,y],[u,v],d,colors=chrome) {
    c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
    const len=Math.hypot(u-x,v-y)
    c.beginPath();c.roundRect(-d*.5,-d*.5,len+d,d,d*.48)
    c.fillStyle=fade(0,-d*.5,0,d*.5,...colors);c.fill();c.restore()
  }
  function cushion(a,b,n,thickness) {
    const theta=Math.atan2(b[1]-a[1],b[0]-a[0]),length=Math.hypot(b[1]-a[1],b[0]-a[0])
    c.save();c.translate(...a);c.rotate(theta)
    const u=75*Math.cos(theta)-38*Math.sin(theta),v=-75*Math.sin(theta)-38*Math.cos(theta)
    const l=length/n,r=thickness
    for(let i=0;i<n;i++) {
      const t=r+(i===0&&n>2?9:0),x=i*l
      c.save(); c.translate(x,0)
      poly([[0,0],[u,v],[l+u,v],[l,0]],patina(.81))
      const face=new Path2D()
      face.moveTo(1,-t*.58);face.lineTo(u+1,v-t*.56)
      face.bezierCurveTo(u+3,v-t-5,u+l-4,v-t-5,u+l-1,v-t*.59)
      face.lineTo(l-1,-t*.56);face.bezierCurveTo(l-1,-t-5,3,-t-5,1,-t*.58)
      c.fillStyle=fade(0,0,l,0,patina(.58),gleam(.08),gleam(.28),leather,patina(.38));c.fill(face)
      poly([[l-1,-t*.56],[l+u-1,v-t*.59],[l+u,v],[l,0]],patina(.5))
      const side=new Path2D()
      side.moveTo(.4,-t*.44);side.bezierCurveTo(.4,-t-8,l-.4,-t-8,l-.4,-t*.43)
      side.quadraticCurveTo(l,2,l-8,3);side.lineTo(8,3);side.quadraticCurveTo(0,3,.4,-t*.44)
      c.fillStyle=fade(0,-t,0,4,gleam(.15),patina(.12),patina(.42),patina(.67));c.fill(side)
      c.lineWidth=1.08;c.strokeStyle=patina(.65);c.stroke(side)
      c.beginPath();c.moveTo(3,-t*.45);c.bezierCurveTo(3,-t-4,l-3,-t-4,l-3,-t*.45)
      c.setLineDash([2.6,2.4]);c.lineWidth=.85;c.strokeStyle=gleam(.34);c.stroke()
      c.restore()
    }
    c.restore()
  }
  function base() {
    wash(5,182,285,42,'#321a17b8','#49231c3c','#58211900')
    const hub=[-6,151]
    for(const [x,y] of [[-144,151],[118,154],[-172,193],[163,189],[-7,213]]) {
      wash(x,y+5,35,6,'#180b09a1','#190a0400')
      rect(x-12,y-4,24,8,black)
      tube(hub,[x,y-4],12)
    }
    rect(-24,81,36,72,fade(-24,0,12,0,...chrome))
    oval(-6,151,18,4,fade(-24,0,12,0,...chrome))
    rect(-19,76,26,38,fade(-19,0,7,0,black,'#494949','#151615'))
    oval(-6,104,19,4,black)
    rect(-38,75,64,20,fade(-38,0,26,0,...chrome))
  }
  let value=clamp((Number(p.recline)||0)/100),w,h,k
  function render(u) {
    const t=value=clamp(u)
    view.setAttribute('aria-valuenow',Math.round(100*t))
    view.setAttribute('aria-valuetext',Math.round(14+43*t)+' degrees from upright')
    if(!k)return
    c.setTransform(k,0,0,k,view.width/2,view.height/2)
    rect(-w/2,-h/2,w,h,fade(-w*.5,h*.32,w*.5,-h*.5,tint(p.paper,black,.19),p.paper,tint(p.paper,'#fffdfa',.79)))
    c.save();c.rotate(-.43)
    rect(-w,-h,Math.max(0,w-215),h*2,fade(-380,0,-215,0,'#644e5042','#785a5e43','#79545700'))
    rect(233,-h,w,h*2,fade(233,0,317,0,'#91655b00','#704a4121','#865e5d0c'))
    c.restore()
    c.save();c.translate(-32,-12)
    // The seat rocks about its centre. Derive the three upholstery spans and all linkage endpoints.
    const s=-.055-.17*t, a=pi*.5-(14+43*t)*pi/180
    const centre=[-41,56], hip=along(centre,s,-112), knee=along(centre,s,112)
    const head=along(hip,a,-260), heel=along(knee,(76-80*t)*pi/180,138)
    const anchor=[-43,87],elbow=along(hip,a,-100)
    const lever=mix(knee,heel,.61), top=add(mix(hip,knee,.77),-4,-75)
    base()
    tube(far(hip),far(head),15); tube(far(hip),far(knee),14); tube(far(knee),far(heel),13)
    tube(far(elbow),far(top),12);tube(far(top),far(mix(hip,knee,.75)),13)
    tube(far(elbow),far(mix(elbow,top,.89)),22,[gleam(.17),leather,patina(.76)])
    tube(hip,anchor,16);tube(anchor,knee,15)
    const piston=add(mix(hip,knee,.6),-10,32)
    tube(piston,lever,10);tube(piston,mix(piston,lever,.52),18,[black,'#68666a',black]);bolt(piston)
    cushion(knee,heel,2,27);cushion(hip,knee,2,34);cushion(head,hip,4,35)
    tube(head,hip,11);tube(hip,knee,13);tube(knee,heel,10)
    tube(knee,piston,13);tube(lever,mix(piston,lever,.82),9)
    tube(hip,anchor,13);tube(anchor,mix(hip,knee,.65),14)
    bolt(lever,6);bolt(anchor,12);bolt(knee,10);bolt(hip,12);bolt(heel,5);bolt(head,5)
    tube(elbow,top,12);tube(top,mix(hip,knee,.75),13)
    tube(mix(elbow,top,.23),mix(elbow,top,.95),22,[gleam(.25),leather,patina(.38),patina(.85)])
    bolt(top,6);bolt(elbow,7);bolt(mix(hip,knee,.75),7)
    c.restore();rect(-w/2,-h/2,w,h,grain)
  }
  api.resize((a,b)=>{
    const d=Math.min(2,1700/Math.max(a,b,1))
    view.width=Math.max(1,Math.round(a*d));view.height=Math.max(1,Math.round(b*d))
    k=Math.min(view.width/842,view.height/556);w=view.width/k;h=view.height/k
    render(value)
  })
  let drag
  const ease=t=>t*t*(3-2*t)
  function move(t){const from=value;api.tween(+p.duration*.67,q=>render(from+(clamp(t)-from)*ease(q)))}
  api.on(view,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop(); view.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,from:value,moved:false}
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>3)drag.moved=true
    if(drag.moved)render(drag.from-dx*w/(222*Math.max(1,view.getBoundingClientRect().width)))
  })
  api.on(view,'pointerup',e=>{if(drag?.id===e.pointerId){if(!drag.moved)move(value<.58?1:0);drag=null}})
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'keydown',e=>{
    const v={ArrowLeft:value+.1,ArrowRight:value-.1,ArrowUp:value-.1,ArrowDown:value+.1,Home:0,End:1,' ':value<.5?1:0}[e.key]
    if(v!=null){e.preventDefault();move(v)}
  })
  const start=value
  function seek(t){render(t<.42?start*(1-ease(t/.42)):ease((t-.42)/.58))}
  return {seek,play(){api.tween(+p.duration,seek)}}
}
