export const meta={
  id:'folio-reader',title:'Folio reader',kind:'component',ratio:1.55,
  tags:['task light','design','book','enamel'],
  use:'Aim a folded enamel reading light and see how its articulated support keeps the beam on the spread.',
  interaction:'Point at a page or drag the lamp sideways. Use left and right arrows to aim in smaller increments.',
  defaults:{paper:'#263348',ink:'#080f1c',accent:'#bec633',font:'Newsreader, Georgia, serif',text:'Fjell',aim:72,duration:1900}
}
export function mount(root,p,api) {
  api.css('canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y pinch-zoom}canvas:active{cursor:grabbing}canvas:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}')
  const view=api.el('canvas',{role:'slider','aria-label':'Reading beam from left to right page','aria-valuemin':0,'aria-valuemax':100,tabindex:0},root)
  const c=view.getContext('2d')
  const clamp=x=>Math.max(0,Math.min(1,x)), pi=Math.PI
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
  const grain=tooth(257,.049), coat=p.accent, black=p.ink
  const shade=t=>tint(coat,black,t), gloss=t=>tint(coat,'#ffffe9',t)
  const steel=['#161e20','#c9cbc5','#fdfbe0','#768184','#23303a','#54656e','#bdb8a8']
  let aim=clamp((Number(p.aim)||0)/100),w,h,k
  // The head rides on two equal length links. Compute their elbow from the end points.
  function rod(x,y,u,v,d){
    const len=Math.hypot(u-x,v-y)
    c.save(); c.translate(x,y); c.rotate(Math.atan2(v-y,u-x))
    rect(0,-d/2,len,d,fade(0,-d/2,0,d/2,...steel))
    c.restore()
  }
  function hinge(x,y,r) {
    oval(x-2,y+2,r+2,r+1,'#0b1321')
    oval(x,y,r,r,fade(x-r,y-r,x+r,y+r,...steel))
    oval(x,y,r-2,r-2,fade(x,y-r,x,y+r,'#959e9f','#444d56','#17202a'))
    oval(x,y,r*.54,r*.54,fade(x,y-r*.65,x,y+r*.5,...steel))
    line(x-3,y+1,x+3,y-1,1.3,black)
  }
  function base() {
    c.save(); c.translate(-206,125)
    c.lineWidth=4.8;c.strokeStyle='#0a0c12';c.beginPath();c.moveTo(-44,-9);c.bezierCurveTo(-108,-28,-94,50,-w,17);c.stroke()
    wash(-12,5,148,30,'#020713ef','#03081597','#050a1000')
    oval(0,4,91,23,'#06080b')
    rect(-91,-18,182,21,fade(-91,0,91,0,shade(.83),shade(.39),shade(.16),shade(.49),shade(.06)))
    oval(0,0,91,19,fade(-91,0,91,0,shade(.83),shade(.39),shade(.16),shade(.49),shade(.06)))
    oval(0,-18,91,19,fade(-91,0,91,0,shade(.38),coat,gloss(.55)))
    oval(0,-17.5,89,17.4,fade(-91,0,91,0,shade(.38),shade(.07),gloss(.22)))
    oval(-7,-17,21,7,'#242622');rect(-24,-40,34,22,fade(-24,0,10,0,...steel));oval(-7,-40,17,5,'#2c3433')
    oval(47,-15,11,3,black);rect(37,-24,20,9,fade(37,0,57,0,...steel))
    oval(47,-24,10,3,'#222a30'); line(38,-24,56,-25,.85,'#dfe0ce')
    c.restore()
  }
  function spread(){
    c.save(); c.translate(104,143);c.rotate(-.11);c.transform(1,.035,.28,.52,0,0)
    wash(1,38,280,155,'#01040dfc','#01040da3','#03081100')
    for(let side of [-1,1]){
      c.save(); c.scale(side,1)
      const page=new Path2D('M0 -104 Q35 -130 104 -112 Q152 -101 194 -112 L194 110 Q150 121 104 110 Q36 92 0 118Z')
      c.translate(0,25);c.fillStyle='#422214';c.fill(page)
      c.translate(0,-4);c.fillStyle='#b14822';c.fill(page)
      c.translate(0,-3);c.fillStyle='#858175';c.fill(page)
      for(let j=0;j<8;j++){
        c.translate(0,-2.25)
        c.fillStyle=j%3?'#afab97':'#c9c4b0';c.fill(page)
      }
      c.fillStyle=fade(0,0,194,0,'#918364','#d2ccb1','#fffae7','#f4f1de','#ece5cd','#fffbea');c.fill(page)
      if(side===-1){
        c.scale(-1,1);c.textAlign='center'; c.fillStyle='#171d22'
        c.font='56px '+p.font; c.fillText(String(p.text),-96,-20,139)
        line(-163,2,-31,2,1.2,black)
        for(let j=0;j<7;j++)line(-153,17+j*7,-44-(j===6?57:j%3*3),17+j*7,1.45,'#53463a98')
      } else {
        c.beginPath(); c.rect(23,-81,146,159); c.clip()
        rect(23,-81,146,159,'#e1d9bc'); oval(108,-31,30,30,'#bd3c28')
        for(let j=0;j<31;j++){
          c.beginPath();c.moveTo(20,29+j*3);c.bezierCurveTo(55,40+j*2,53,-53+j*5.7,85,-28+j*4.4);c.bezierCurveTo(121,1+j*4,122,-17+j*3,181,-45+j*4);c.lineTo(181,83);c.lineTo(20,83)
          c.fillStyle='#222b30';c.fill();c.strokeStyle='#e2d9bf';c.lineWidth=1.35;c.stroke()
        }
      }
      c.restore()
    }
    c.restore()
  }
  function head(x,y,angle) {
    c.save();c.translate(x,y);c.rotate(angle)
    // Folded, open-ended aluminium housing with a warm liner and a rolled leading edge.
    poly([[-85,31],[-49,-5],[59,-5],[93,31],[109,60],[-98,60]],fade(0,-10,0,60,shade(.6),coat))
    poly([[-98,60],[-68,32],[86,32],[109,60]],fade(0,32,0,60,'#fbdf9c','#ffffee'))
    poly([[-68,-24],[54,-24],[86,32],[-68,32]],fade(0,-24,0,32,gloss(.5),coat,shade(.1)))
    poly([[54,-24],[91,4],[109,60],[86,32]],fade(48,0,110,0,shade(.39),shade(.63)))
    poly([[-68,-24],[-68,32],[-98,60],[-93,5]],fade(-98,0,-68,0,shade(.76),shade(.31)))
    poly([[-68,32],[86,32],[109,60],[-98,60]],fade(0,32,0,60,shade(.12),coat,gloss(.29)))
    line(-68,32,86,32,1.4,gloss(.61));line(-68,-24,54,-24,1,gloss(.69))
    line(-97,60,108,60,2,gloss(.24));line(-95,62,107,62,2.4,'#fffada')
    for(let j=-4;j<=4;j++)line(3+j*8,-14,7+j*8,-6,2.2,shade(.64))
    hinge(-71,3,11)
    wash(4,64,138,26,'#fffad673','#ffea9715','#ffefad00')
    c.restore()
  }
  let lastReading
  function render(u) {
    aim=clamp(u)
    view.setAttribute('aria-valuenow',Math.round(100*aim))
    const reading=Math.round(aim*100)
    if(reading!==lastReading){
      lastReading=reading
      root.dispatchEvent(new CustomEvent('lampchange',{detail:{kind:'aim',value:reading},bubbles:true,composed:true}))
    }
    view.setAttribute('aria-valuetext',aim<.4?'Left page':aim>.6?'Right page':'Book gutter')
    if(!k)return
    c.setTransform(k,0,0,k,view.width/2,view.height/2)
    const target=-12+230*aim
    const x=35+115*aim,y=-164+38*aim, angle=Math.atan2(x-target,145-y)
    const jx=x-71*Math.cos(angle)-3*Math.sin(angle),jy=y-71*Math.sin(angle)+3*Math.cos(angle)
    const ax=-213,ay=85,dx=jx-ax,dy=jy-ay,len=Math.hypot(dx,dy)
    const reach=Math.sqrt(Math.max(0,223**2-len**2/4))
    const ex=(ax+jx)/2+dy*reach/len,ey=(ay+jy)/2-dx*reach/len
    rect(-w/2,-h/2,w,h,fade(-w*.5,-h*.5,w*.38,h*.5,black,p.paper,'#151c2a'))
    wash(target,7,372,310,'#f8eab95a','#c8d3c01c','#bbc0d600')
    rect(-w/2,47,w,h,fade(-w*.46,0,w*.5,0,black,p.paper,black))
    wash(target,136,380,162,'#fff8cbce','#fff2c968','#f5e3a900')
    base()
    spread()
    // Oblique pool on both the tabletop and the folded paper, with a soft penumbra.
    rect(-w/2,44,w,h,glow(target,139,337,'#05132400','#10152643','#0b152bbb'))
    c.save();c.beginPath();c.moveTo(x-91,y+40);c.lineTo(x+95,y+37)
    c.lineTo(target+238,145);c.quadraticCurveTo(target,282,target-238,145);c.closePath()
    c.fillStyle=fade(0,y+35,0,221,'#fffcc434','#ad924b0d','#fada8600');c.fill()
    c.restore()
    wash(target,142,234,103,'#ffec9e24','#fff5a70d','#ffec9700')
    // Round counterweight, harness and captive pivots.
    c.beginPath(); c.moveTo(ax-6,84); c.quadraticCurveTo(ex-42,ey+17,ex,ey-9)
    c.bezierCurveTo(ex+34,ey-38,jx-32,jy+49,jx,jy); c.strokeStyle='#080d11';c.lineWidth=4;c.stroke()
    rod(ax,ay,ex,ey,17);rod(ax+11,ay,ex+11,ey,5)
    rod(ex,ey,jx,jy,13);rod(ex,ey+13,jx,jy+13,4)
    rod(ex,ey,ex-dx*.205,ey-dy*.02,8)
    c.save(); c.translate(ex,ey)
    rect(-62,-11,48,22,fade(0,-11,0,11,shade(.26),gloss(.31),shade(.22),shade(.84)))
    oval(-62,0,4,11,shade(.76));oval(-14,0,4,11,shade(.34));c.restore()
    hinge(ax,ay,17);hinge(ex,ey,14)
    head(x,y,angle)
    rect(-w/2,-h/2,w,h,grain)
  }
  api.resize((a,b)=>{
    const d=Math.min(2,1800/Math.max(a,b,1))
    view.width=Math.max(1,Math.round(a*d));view.height=Math.max(1,Math.round(b*d))
    k=Math.min(view.width/694,view.height/504);w=view.width/k;h=view.height/k
    render(aim)
  })
  let drag
  const ease=t=>t*t*(3-2*t)
  const move=x=>{const from=aim;api.tween(+p.duration*.32,t=>render(from+(clamp(x)-from)*ease(t)))}
  api.on(root,'lampset',e=>{
    const command=e.detail
    if(Number.isFinite(command?.value))move(clamp(command.value/100))
  })
  api.on(view,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop(); view.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,from:aim,move:false}
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>3)drag.move=true
    if(drag.move)render(drag.from+dx*w/(225*Math.max(1,view.getBoundingClientRect().width)))
  })
  api.on(view,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(!drag.move){
      const r=view.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*w
      move((x+12)/230)
    }
    drag=null
  })
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'keydown',e=>{
    const v={ArrowDown:aim-.1,ArrowUp:aim+.1,ArrowRight:aim+.1,ArrowLeft:aim-.1,Home:0,End:1,' ':aim<.5?1:0}[e.key]
    if(v!=null){e.preventDefault();move(v)}
  })
  const start=aim
  function seek(t){render(t<.5?start*(1-ease(t*2)):ease(t*2-1))}
  return {seek,play(){api.tween(+p.duration,seek)}}
}
