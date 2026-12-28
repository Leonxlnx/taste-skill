export const meta={
  id:'ceramic-rehaut',title:'Ceramic rehaut',kind:'component',ratio:1.55,
  tags:['watch','bezel','ceramic','configurator'],
  use:'Try three removable chapter inserts on a steel dive watch. Each carries its own elapsed or remaining minute scale.',
  interaction:'Tap an insert, drag it onto the case or use the arrow keys to fit it. Tap the crystal to cycle.',
  defaults:{paper:'#a8bac3',ink:'#101e27',accent:'#903c32',font:'"Archivo", sans-serif',day:24,duration:2650}
}

export function mount(root,p,api){
  // Embedders can request a static portrait without the tray of loose inserts.
  const watchOnly=p.watchOnly===true
  api.css('canvas{display:block;width:100%;height:100%}canvas[role=slider]{cursor:pointer;touch-action:pan-y}canvas:focus-visible{outline-offset:-4px}')
  const surface=api.el('canvas',watchOnly?{role:'img','aria-label':'Steel dive watch with an oxide bezel'}:
    {role:'slider','aria-label':'Minute scale','aria-valuemin':0,'aria-valuemax':2,tabindex:0},root)
  const base=api.el('canvas'),out=surface.getContext('2d')
  let c=out,W,H,k,cx,cy,slots=[],index=0,flight=null,drag=null
  const pi=Math.PI,tau=2*pi
  const variants=[['Oxide elapsed',p.accent,'#5d2220'],['Midnight countdown',p.ink,'#03090f'],['Tidal quarter','#13534e','#0f3131']]
  function tint(x,y,X,Y,colors){
    const g=c.createLinearGradient(x,y,X,Y)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
  }
  function disk(r,paint,x=0,y=0){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=paint;c.fill()
  }
  function arc(r,paint,width,a=0,b=tau){
    c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=paint;c.lineWidth=width;c.stroke()
  }
  function bar(x,y,w,h,paint,r=0){
    c.fillStyle=paint;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  const metal=['#21272a','#6a757d','#e9f1f5','#7c8a93','#0d141a','#aab9c5','#f7ffff','#424a51']
  function ring(i,x,y,s,angle=0,lift=0){
    const [,a,b]=variants[i]
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(angle)
    c.save();c.translate(4+lift*9,8+lift*18);arc(209,'#040c1647',40);c.restore()
    arc(209,'#070d12',42)
    arc(209,tint(-160,-168,170,155,metal),40)
    arc(209,tint(-134,-211,94,228,[a,b,a,b]),36)
    if(i===2)arc(209,p.accent,36,-pi*.5,0)
    arc(192,'#0000006d',1.8)
    arc(226,'#ffffff87',.8)
    c.textAlign='center';c.textBaseline='middle'
    c.font='700 23px '+p.font
    for(let n=0;n<60;n++){
      c.save();c.rotate(n*tau/60)
      if(!n){
        c.beginPath();c.moveTo(-14,-222);c.lineTo(14,-222);c.lineTo(0,-195);c.closePath()
        c.fillStyle='#fffbeb';c.fill()
        disk(6,b,0,-214);disk(4,'#e1ead5',0,-214)
      }else if(n%10===0){
        c.fillStyle='#fff9eb';c.fillText(String(i===1?60-n:n),0,-208,31)
      }else if(n%5===0)bar(-2.2,-219,4.4,19,'#fffdf4',.8)
      else if(n<=15||i!==0)bar(-1,-221,2,i===2?10:7,'#e6e9df')
      c.restore()
    }
    arc(210,tint(-220,-160,120,180,['#ffffff00','#ffffff37','#ffffff00','#00000022']),33)
    c.restore()
  }
  function dial(){
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    c.fillStyle=tint(0,0,W,H,['#ffffff35','#ffffff00','#1429392e']);c.fillRect(0,0,W,H)
    c.save();c.translate(cx,cy)
    c.save();c.rotate(-.16)
    const length=Math.hypot(W,H)
    bar(-98,-length,220,2*length,'#0e202e38')
    bar(-111,-length,222,2*length,tint(-111,0,111,0,['#131c21','#47545b','#192127',p.ink,'#152126','#424d54','#0a1216']))
    for(let i=-Math.floor(length/12);i<length/12;i++){
      bar(-88,i*12,176,7,tint(0,i*12,0,i*12+7,['#4e585c','#26333b','#06111c']),2)
    }
    for(const dir of [-1,1]){
      c.save();c.scale(1,dir)
      for(const side of [-1,1]){
        c.save();c.scale(side,1)
        const lug=new Path2D('M103 164L104 277Q106 286 131 281L150 272Q160 184 218 96Z')
        c.fillStyle=tint(104,188,167,210,metal);c.fill(lug);c.strokeStyle='#1b2832';c.lineWidth=2;c.stroke(lug)
        c.restore()
      }
      c.restore()
    }
    c.restore()
    disk(245,'#1c313d35',18,17);disk(243,'#10202c31',9,11)
    bar(216,-70,38,140,tint(221,-70,230,70,metal),15)
    bar(247,-44,28,88,tint(250,-44,250,44,metal),8)
    for(let y=-39;y<=39;y+=5)bar(249,y,26,2,'#121d24c4')
    const spun=c.createConicGradient(.1,0,0)
    const palette=[...metal,...metal,metal[0]]
    palette.forEach((a,i)=>spun.addColorStop(i/(palette.length-1),a))
    disk(242,'#081219');disk(240,spun)
    for(let i=0;i<150;i++){
      c.save();c.rotate(i*tau/150);bar(-1.6,-241,3.2,9,'#06131da9',1);bar(1.7,-240,1,7,'#f2feffb5');c.restore()
    }
    disk(231,'#060d10');disk(189,spun);disk(184,'#060b11')
    disk(178,tint(-100,-145,72,177,['#314147',p.ink,'#091117','#14222a']))
    for(let i=0;i<60;i++){
      c.save();c.rotate(i*tau/60)
      bar(-.95,-174,1.9,i%5?7:10,'#eeeada')
      if(i%5===0&&i!==15){
        const edge=tint(-13,-152,14,-132,metal)
        if(i%15){
          disk(12.5,'#03090c',2,-143);disk(12,edge,0,-145);disk(9,'#f4eed6',0,-145)
        }else if(!i){
          for(const d of [-1,1]){bar(d*8-7,-161,14,39,edge,1);bar(d*8-4,-158,8,33,'#f8f2d9')}
        }else{
          bar(-10,-160,20,37,edge,1);bar(-7,-157,14,31,'#f3eed8')
        }
      }
      c.restore()
    }
    bar(119,-16,44,32,spun,1);bar(122,-13,38,26,'#eee8d7')
    c.fillStyle=p.ink;c.font='700 22px '+p.font;c.textAlign='center';c.textBaseline='middle'
    c.fillText(String(Math.min(31,Math.max(1,Math.floor(+p.day||1)))),141,1,33)
    function hand(a,l,b){
      c.save();c.rotate(a)
      const path=new Path2D('M-'+b+' 24L-'+b+' -'+(l-15)+'L0 -'+l+'L'+b+' -'+(l-15)+'L'+b+' 24Z')
      c.translate(3,5);c.fillStyle='#0009';c.fill(path);c.translate(-3,-5)
      c.fillStyle=tint(-b,0,b,0,['#8d989d','#ffffff','#616c77','#d9e3ea']);c.fill(path)
      bar(-b*.63,-l+18,b*1.26,l-37,'#faf4db')
      c.restore()
    }
    const linked=Number.isFinite(p.minutes)
    hand(linked?tau*p.minutes/720:-.965,106,13)
    hand(linked?tau*p.minutes/60:1.09,154,8)
    c.save();c.rotate(3.47);bar(-1.5,-166,3,214,'#ef5940');disk(8,'#ef5940',0,-122);disk(4,'#fffce7',0,-122);c.restore()
    disk(12,spun);disk(6,'#101c22');disk(2,'#d7e3e5')
    disk(183,tint(-112,-155,113,142,['#ffffff30','#ffffff05','#ffffff00','#05101804','#b5deff18']))
    c.restore()
  }
  function draw(){
    if(!W)return
    c=out;c.resetTransform();c.drawImage(base,0,0);c.scale(k,k)
    ring(index,cx,cy,1)
    if(watchOnly)return
    slots.forEach(([x,y],i)=>{
      if(flight?.i===i||drag?.i===i)return
      c.globalAlpha=i===index?.43:1
      ring(i,x,y,i===index?.283:.311)
      c.globalAlpha=1
    })
    if(flight||drag){
      const o=drag||flight
      ring(o.i,o.x,o.y,o.s,o.a,1)
    }
    surface.setAttribute('aria-valuenow',index)
    surface.setAttribute('aria-valuetext',variants[index][0])
  }
  api.resize((w,h)=>{
    if(!w||!h)return
    const d=Math.min(2,1500/Math.max(w,h))
    base.width=surface.width=Math.round(w*d);base.height=surface.height=Math.round(h*d)
    const tall=w/h<1.05
    k=tall?Math.min(base.width/565,base.height/731):Math.min(base.width/803,base.height/553)
    W=base.width/k;H=base.height/k
    cx=W/2-(tall?12:107);cy=H/2-(tall?94:0)
    slots=[-1,0,1].map(n=>tall?[W/2+n*170,cy+349]:[cx+392,cy+n*169])
    c=base.getContext('2d');c.scale(k,k);dial();draw()
  })
  if(watchOnly)return {seek(){},play(){}}
  function arrival(i,u,x,y,size){
    const f=u*u*(3-2*u),rise=Math.sin(f*Math.PI)
    flight=u<1?{i,x:x+(cx-x)*f,y:y+(cy-y)*f-44*rise,s:size+(1-size)*f+.14*rise,a:-rise*.48}:null
    if(!flight)index=i
    draw()
  }
  function choose(i,from){
    api.stop()
    const [x,y]=slots[i]
    api.tween(p.duration*.31,u=>{
      arrival(i,u,from?.x??x,from?.y??y,from?.s??.31)
      if(u===1)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    })
  }
  function local(e){
    const b=surface.getBoundingClientRect()
    return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]
  }
  api.on(surface,'pointerdown',e=>{
    if(e.button!==0||drag)return
    const [x,y]=local(e),i=slots.findIndex(([X,Y])=>Math.hypot(X-x,Y-y)<84)
    if(i<0){if(Math.hypot(x-cx,y-cy)<241)choose((index+1)%3);return}
    api.stop();flight=null;surface.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x,y,i,s:.36,a:0};draw()
  })
  api.on(surface,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const [x,y]=local(e)
    Object.assign(drag,{x,y,s:.34+.64*Math.max(0,1-Math.hypot(x-cx,y-cy)/380)});draw()
  })
  api.on(surface,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const d=drag;drag=null;choose(d.i,d)
  })
  api.on(surface,'lostpointercapture',()=>{drag=null;draw()})
  api.on(surface,'keydown',e=>{
    const d={ArrowLeft:2,ArrowRight:1,ArrowUp:2,ArrowDown:1,Enter:1,' ':1}[e.key]
    if(d){e.preventDefault();choose((index+d)%3)}
  })
  function seek(t){
    if(!slots.length)return
    const n=t<.5?1:2
    index=n-1;drag=null
    arrival(n,Math.min(1,(t-(n-1)/2)*2.65),...slots[n],.31)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
