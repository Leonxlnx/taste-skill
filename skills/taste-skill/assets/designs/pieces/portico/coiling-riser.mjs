export const meta={
  id:'coiling-riser',title:'Coiling riser',kind:'component',ratio:1.43,
  tags:['staircase','isometric','parametric','architecture'],
  use:'Wind a fixed flight of cantilevered treads around its core to compare the landing angles.',
  interaction:'Wind the flight by dragging sideways. Press Left or Right for five-degree turns, Up or Down to change viewpoint.',
  defaults:{paper:'#fc6240',ink:'#241c28',accent:'#fff9d9',font:'"Barlow Condensed", Impact, sans-serif',steps:25,turn:405,duration:4300}
}

export function mount(root,p,api){
  api.css(`
    .winder{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;outline:0}
    .winder:active{cursor:grabbing}
    .winder:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
    .winder canvas{width:100%;height:100%;display:block}
    .sweep{position:absolute;display:flex;align-items:flex-start;font-weight:600;line-height:.75;letter-spacing:-.043em;font-variant-numeric:tabular-nums;pointer-events:none}
    .sweep sup{font-size:.59em;line-height:.79;font-weight:500;letter-spacing:0}
  `)
  const {paper,ink,accent}=p
  const scene=api.el('div',{class:'winder',tabindex:'0',role:'slider','aria-label':'Stair turn in degrees, up and down adjust the view','aria-valuemin':180,'aria-valuemax':540},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},scene)
  const readout=api.el('div',{class:'sweep','aria-hidden':'true'},scene)
  const value=api.el('span',{},readout)
  api.el('sup',{},readout,'°')
  const c=canvas.getContext('2d')
  const clamp=(v,l,h)=>Math.max(l,Math.min(v,h)), rad=Math.PI/180
  const count=clamp(Math.round(p.steps)||25,14,39), height=304, rise=height/count
  let turn=clamp(+p.turn||405,180,540),yaw=0,w=0,h=0,grab
  const project=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r*.419-z]
  function shape(pts,fill,stroke,width=1,opacity=1){
    const P=new Path2D()
    P.moveTo(...pts[0])
    for(let i=1;i<pts.length;i++)P.lineTo(...pts[i])
    c.globalAlpha=opacity
    if(fill){P.closePath();c.fillStyle=fill;c.fill(P)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(P)}
    c.globalAlpha=1
  }
  function arc(a,b,r,z,k=8,dh=0){
    return Array.from({length:k+1},(_,i)=>project(a+(b-a)*i/k,r,z+dh*i/k))
  }
  function point(q,r,col){
    c.fillStyle=col;c.beginPath();c.arc(...q,r,0,Math.PI*2);c.fill()
  }
  function draw(){
    if(!w||!h)return
    const wide=w/h>1.17
    const s=wide?Math.min(w/810,h/642):Math.min(w/535,h/708)
    const X=w/2+(wide?104:0)*s,Y=h/2+(wide?171:123)*s
    const k=canvas.width/w
    c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,w,h)
    c.translate(X,Y);c.scale(s,s);c.lineJoin='round';c.lineCap='round'
    const a0=(125+yaw)*rad,b=a0+turn*rad,d=(b-a0)/count
    const textSize=s*(wide?103:82)
    value.textContent=String(Math.round(turn))
    readout.style.fontSize=textSize+'px'
    readout.style.top=(wide?Y-226*s:Y+143*s)+'px'
    readout.style.left=(wide?X-475*s:X)+'px'
    readout.style.transform=wide?'':'translateX(-50%)'
    scene.setAttribute('aria-valuenow',String(Math.round(turn)))
    scene.setAttribute('aria-valuetext',Math.round(turn)+' degrees')
    const rim=215, hub=49, side=Math.min(9,rise*.52)
    // The projected plan and azimuth ring sit on the same datum as the first tread.
    for(const r of [hub,rim,rim+32])shape(arc(0,2*Math.PI,r,0,136),null,ink,.96,.46)
    for(let i=0;i<120;i++){
      const a=i*Math.PI/60
      shape([project(a,rim+32,0),project(a,rim+(i%10===0?13:i%5===0?19:25),0)],null,ink,i%10===0?1.7:.9,.72)
    }
    const sun=[-.36,.14]
    for(let j=0;j<count;j++){
      const a=a0+d*j,z=(j+1)*rise
      const shadow=[...arc(a,a+d,rim,0),...arc(a+d,a,hub,0)].map(([x,y])=>[x+z*sun[0],y+z*sun[1]])
      shape(shadow,ink,null,0,.135)
    }
    shape([[0,0],project(a0,267,0)],null,ink,1.8)
    shape([[0,0],project(b,267,0)],null,accent,2.1)
    if(wide){
      shape([[-471,-123],[-299,-123],[-223,-47],[0,0]],null,ink,1.05,.72)
      point([-471,-123],3.7,ink)
    }
    c.setLineDash([3.5,4])
    shape([project(b,246,0),project(b,246,height),project(b,200,height)],null,accent,1.1)
    c.setLineDash([])
    point(project(b,246,0),4,accent)
    function rail(a,z,index){
      const r=rim-5, end=z+rise*.5+54
      const q=project(a,r,z), top=project(a,r,end)
      shape([q,top],null,ink,2.7)
      shape([[q[0]-.67,q[1]],[top[0]-.67,top[1]]],null,accent,.65)
      point(q,2.1,ink)
      if(index===0||index===count)point(top,3.8,ink)
      if(index<count){
        const line=arc(a,a+d,r,end,7,rise)
        shape(line,null,ink,5.3)
        shape(line.map(([x,y])=>[x,y-1.6]),null,accent,1.1)
        shape(arc(a,a+d,r,end-12,7,rise),null,ink,1.25)
      }
    }
    // A solid core is built in courses. Back flights tuck into it and front flights lap it.
    function drum(z){
      const body=[...arc(0,Math.PI,hub,z,24),...arc(Math.PI,0,hub,z+rise,24)]
      shape(body,ink,ink,1)
      for(let j=0;j<=16;j++){
        const a=1.65+j*.082
        shape([project(a,hub+.1,z),project(a,hub+.1,z+rise)],null,accent,1,.48)
      }
      shape(arc(0,Math.PI,hub,z+rise,25),null,accent,.54,.42)
    }
    function tread(a,z){
      const e=a+d
      const top=[...arc(a,e,rim,z),...arc(e,a,hub-1,z)]
      const fascia=[...arc(a,e,rim,z),...arc(e,a,rim,z-side)]
      for(const q of [a,e]){
        const face=[project(q,hub,z),project(q,rim,z),project(q,rim,z-side),project(q,hub,z-side)]
        shape(face,ink,ink,1.35)
        shape([project(q,hub,z-side+1),project(q,rim,z-side+1)],null,accent,.48,.7)
      }
      shape(fascia,ink,ink,1.15)
      shape(top,accent,ink,1.35)
      shape([...arc(a,e,rim-10,z),...arc(e,a,rim-12,z)],paper,null)
      shape([project(a+.038*d,hub+2,z),project(a+.038*d,rim-3,z)],null,ink,.7)
      for(let j=0;j<3;j++)shape(arc(a+.18*d,e-.18*d,hub+5+j*3,z),null,ink,.68)
    }
    for(let i=0;i<count;i++){
      const a=a0+i*d,z=(i+1)*rise,front=Math.sin(a+d/2)>0
      if(front)drum(i*rise)
      if(!front)rail(a,z,i)
      tread(a,z)
      if(front)rail(a,z,i)
      if(!front)drum(i*rise)
    }
    rail(b,height+rise,count)
    shape(arc(0,Math.PI*2,hub,height,64),accent,ink,1.75)
    shape(arc(0,Math.PI*2,hub-7,height,64),ink,ink,1.1)
    shape(arc(0,Math.PI*2,hub-12,height-3,64),null,accent,.65)
    const cap=project(b,rim-5,height+rise*1.5+54)
    point(cap,8,ink);point(cap,5,accent)
  }
  api.resize((W,H)=>{
    w=W;h=H
    const k=Math.min(2,1750/Math.max(1,w,h))
    canvas.width=Math.round(w*k);canvas.height=Math.round(h*k);draw()
  })
  api.on(scene,'pointerdown',e=>{
    if(e.button!==0||grab)return
    api.stop();scene.setPointerCapture(e.pointerId)
    grab={x:e.clientX,turn,id:e.pointerId}
  })
  api.on(scene,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    turn=clamp(grab.turn+(e.clientX-grab.x)*480/scene.getBoundingClientRect().width,180,540);draw()
  })
  api.on(scene,'lostpointercapture',()=>{grab=null})
  api.on(scene,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key==='ArrowUp'||e.key==='ArrowDown')yaw+=e.key==='ArrowUp'?10:-10
    else turn=clamp(({Home:180,End:540,ArrowLeft:turn-5,ArrowRight:turn+5})[e.key],180,540)
    draw()
  })
  function seek(t){turn=225+150*(1-Math.cos(t*Math.PI));yaw=-17+42*t;draw()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
