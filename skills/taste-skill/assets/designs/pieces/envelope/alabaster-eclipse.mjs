export const meta={
  id:'alabaster-eclipse',title:'Alabaster eclipse',kind:'component',ratio:1.42,
  tags:['sconce','alabaster','brass','lighting'],
  use:'View the changing crescent and wall light as a brushed brass shutter crosses translucent stone.',
  interaction:'Swing the brass shutter around its lower pivot. Tap either side or use the arrow keys to turn it.',
  defaults:{paper:'#803a2e',ink:'#331315',accent:'#b78958',rotation:-33,scale:1,duration:2100}
}

export function mount(root,p,api) {
  api.css('canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y pinch-zoom}canvas:active{cursor:grabbing}canvas:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}')
  const view=api.el('canvas',{role:'slider','aria-label':'Brass shutter angle','aria-valuemin':-72,'aria-valuemax':72,tabindex:0},root)
  const c=view.getContext('2d'), pi=Math.PI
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
  const brass=p.accent, black=p.ink, patina=t=>tint(brass,black,t), highlight=t=>tint(brass,'#fff4c9',t)
  const plaster=tooth(221,.089)
  // Fractured translucent bands build up in layers inside the carved stone, once per mount.
  function carve(){
    const tile=api.el('canvas',{width:640,height:640}), g=tile.getContext('2d')
    const data=g.createImageData(640,640), a=data.data
    let seed=3395
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    const field=Float32Array.from({length:4096},random)
    const at=(x,y)=>field[(x&63)+64*(y&63)]
    function noise(x,y) {
      const fx=Math.floor(x),fy=Math.floor(y),u=x-fx,v=y-fy
      return (at(fx,fy)*(1-u)+at(fx+1,fy)*u)*(1-v)+(at(fx,fy+1)*(1-u)+at(fx+1,fy+1)*u)*v
    }
    for(let i=0;i<640;i++)for(let j=0;j<640;j++){
      const n=(j+i*640)*4
      const x=j*.007,y=i*.009+x*.52
      const z=noise(x,y)+.41*noise(x*2.7,y*2.7)+.17*noise(x*9,y*8)+.065*noise(x*27,y*23)+.019*random()
      const v=Math.abs(Math.sin(z*12+y*1.52))
      const q=11*noise(x*3,y*4)+19*z+Math.pow(1-v,4)*38+random()*11
      a[n]=255;a[n+1]=Math.min(255,273-q);a[n+2]=Math.min(255,249-q*1.68);a[n+3]=255
    }
    g.putImageData(data,0,0)
    return tile
  }
  const alabaster=carve()
  function brushed(){
    const tile=api.el('canvas',{width:518,height:518}), g=tile.getContext('2d')
    let seed=5371
    for(let j=0;j<1170;j++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      g.fillStyle=j%3===0?'#ffffdd12':'#3105070f'
      g.fillRect((seed%300)-110,(seed>>>13)%518,200+(seed%300),.5+(j%4)/6)
    }
    return tile
  }
  const brush=brushed()
  let w=0,h=0,k=1,angle=Math.max(-72,Math.min(72,+p.rotation||0))
  let lastReading
  function render(degrees) {
    angle=Math.min(72,Math.max(-72,degrees))
    view.setAttribute('aria-valuenow',Math.round(angle))
    const reading=Math.round(angle)
    if(reading!==lastReading){
      lastReading=reading
      root.dispatchEvent(new CustomEvent('lampchange',{detail:{kind:'rotation',value:reading},bubbles:true,composed:true}))
    }
    view.setAttribute('aria-valuetext',Math.round(Math.abs(angle))+' degrees '+(angle<0?'left':'right'))
    if(!k)return
    const theta=angle*pi/180, x=145*Math.sin(theta),y=145*(1-Math.cos(theta))
    c.setTransform(k,0,0,k,view.width/2,view.height/2)
    const left=-w/2, top=-h/2
    rect(left,top,w,h,fade(left,top,w*.4,h*.3,black,p.paper,p.paper,black))
    const b=Math.abs(x)
    wash(-x*.73,-y*.64,348+b*.8,345+b*.78,'#fff9b7','#ffc770b0','#ec76363d','#fd925500')
    // A projecting plaster return casts a hard diagonal shadow at the edge of the alcove.
    c.save(); c.transform(1,-.078,0,1,0,0)
    rect(298,top-w*.1,w*.5,h+w*.2,fade(298,0,500,0,'#2b0d13','#55211c',black))
    rect(298,top-w*.1,27,h+w*.2,fade(298,0,325,0,'#ffb16e','#ca5635','#9d3e2e'))
    rect(325,top-w*.1,w*.5,h+w*.2,fade(325,0,462,0,black,p.paper))
    c.restore()
    rect(left,top,w,h,plaster)
    c.translate(-16,-11)
    c.transform(.91,-.085,0,1,0,0)
    wash(11,-1,261,261,'#fffcd7','#fff0adbd','#ffcd6800')
    // Turned brass collar and a bevel ground all around the luminous diffuser.
    oval(13,0,174,174,fade(0,-174,0,174,highlight(.63),patina(.12),patina(.72),black))
    oval(9,0,172,172,fade(0,-166,0,166,highlight(.98),'#ffd073','#fff1a7','#af6936'))
    oval(0,0,172,172,'#fff9c7')
    c.save(); c.clip()
    c.drawImage(alabaster,-173,-173,346,346)
    oval(0,0,172,172,glow(0,0,172,'#fffbe569','#fffed81c',[.923,'#ffcc6d00'],[.991,'#ffad3d44'],'#fffdf4'))
    wash(x+10,y+6,172,172,'#673219ab','#5e2a162b',[.83,'#6a360e4d'],'#66300900')
    c.restore()
    c.save();c.translate(0,145);c.rotate(theta)
    // Slotted spindle runs through a radial handle. Its centre remains fixed.
    rect(-24,-56,48,59,fade(-24,0,24,0,patina(.46),highlight(.86),brass,patina(.56)))
    oval(0,0,24,24,fade(-19,-18,18,16,highlight(.26),brass,patina(.74)))
    c.translate(0,-145)
    oval(5,2,142,142,fade(0,-142,0,142,highlight(.6),patina(.31),highlight(.75),patina(.74),black))
    oval(0,0,142,142,fade(-115,-90,105,106,highlight(.91),brass,patina(.8),highlight(.36)))
    oval(0,0,140,140,fade(-83,-126,75,142,highlight(.42),brass,patina(.31),patina(.14),patina(.62)))
    c.save();c.clip()
    wash(-83,-118,205,186,'#fff6b378','#ffffd907','#fffed900')
    c.drawImage(brush,-142,-142,284,284)
    c.restore()
    // The fold of a finger recess is milled into the moving shutter.
    oval(0,-103,13,13,fade(0,-116,0,-90,patina(.59),brass,highlight(.81)))
    oval(0,-103,11.8,11.8,fade(0,-115,0,-91,patina(.88),patina(.2)))
    c.translate(0,145)
    oval(0,0,16,16,fade(-8,-12,8,12,black,patina(.29),highlight(.91)))
    oval(0,0,13,13,fade(-3,-13,4,13,highlight(.85),brass,patina(.21)))
    line(-8,0,8,0,2.4,black);line(-8,1.3,8,1.3,.8,highlight(.6));c.restore()
  }
  api.resize((a,b)=>{
    const d=Math.min(2,1740/Math.max(a,b,1))
    view.width=Math.max(1,Math.round(a*d));view.height=Math.max(1,Math.round(b*d))
    k=Math.min(view.width/575,view.height/522)*Math.max(.5,Math.min(1,Number(p.scale)||1));w=view.width/k;h=view.height/k
    render(angle)
  })
  const ease=t=>.5-.5*Math.cos(t*pi)
  const move=x=>{const from=angle,tgt=Math.min(72,Math.max(-72,x));api.tween(+p.duration*.33,t=>render(from+(tgt-from)*ease(t)))}
  let drag
  function bearing(e){
    const r=view.getBoundingClientRect()
    const x=(((e.clientX-r.left)/r.width-.5)*w+16)/.91
    const y=((e.clientY-r.top)/r.height-.5)*h+11+.085*x
    return Math.atan2(x,Math.max(28,145-y))*180/pi
  }
  api.on(root,'lampset',e=>{
    const command=e.detail
    if(Number.isFinite(command?.value))move(command.value)
  })
  api.on(view,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop(); view.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,offset:angle-bearing(e),moved:false}
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    if(Math.abs(e.clientX-drag.x)>3)drag.moved=true
    if(drag.moved)render(bearing(e)+drag.offset)
  })
  api.on(view,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(!drag.moved){const dest=bearing(e);move(Math.abs(dest-angle)<12?angle>0?-62:62:dest)}
    drag=null
  })
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'keydown',e=>{
    const v={ArrowDown:angle-12,ArrowUp:angle+12,ArrowLeft:angle-12,ArrowRight:angle+12,Home:-72,End:72,' ':0}[e.key]
    if(v!=null){e.preventDefault();move(v)}
  })
  const start=angle
  function seek(t){render(t<.68?start+(72-start)*ease(t/.68):72-67*ease((t-.68)/.32))}
  return {seek,play(){api.tween(+p.duration,seek)}}
}
