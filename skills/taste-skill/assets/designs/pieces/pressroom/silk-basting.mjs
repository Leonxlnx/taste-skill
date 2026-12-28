export const meta={
  id:'silk-basting',title:'Silk basting',kind:'text',
  tags:['thread','couture','sewing'],
  use:'Lace a wordmark with a loop of silk passing through the actual letter stems.',
  interaction:'Drag right to take up slack, or use the arrow keys to tension the thread. Enter plays a complete pull.',
  ratio:1.75,defaults:{text:'Seam',font:'Instrument Serif, Georgia, serif',paper:'#f8eae6',ink:'#28211f',accent:'#d61728',duration:2450}
}
export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;touch-action:pan-y;cursor:ew-resize}canvas:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}')
  const sheet=api.el('canvas',{tabindex:0,role:'slider','aria-label':p.text+'. Silk tension','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'18'},root)
  const c=sheet.getContext('2d')
  const letters=document.createElement('canvas'), stamp=letters.getContext('2d',{willReadFrequently:true})
  const word=String(p.text).replace(/\s+/gu,' ').trim()
  const type='400 240px '+p.font
  let w=0,h=0,unit=1,pins=[],amount=.18,drag=null,level=0
  function puncture(){
    if(!w||!h) return
    stamp.clearRect(0,0,w,h)
    stamp.font=type
    const m=stamp.measureText(word)
    const asc=m.actualBoundingBoxAscent||170,desc=m.actualBoundingBoxDescent||0
    const scale=Math.min(.687*w/Math.max(1,m.width),.485*h/(asc+desc))
    unit=Math.min(w,1.8*h)
    stamp.save(); stamp.translate(.487*w,.481*h+scale*(asc-desc)/2)
    stamp.scale(scale,scale);stamp.textAlign='center';stamp.fillStyle=p.ink;stamp.fillText(word,0,0)
    stamp.restore()
    // Locate solid cuts along the seam. The same code works for serifs, cursive or a new word.
    level=Math.min(h-1,Math.floor(.481*h+.129*(asc+desc)*scale))
    const row=stamp.getImageData(0,level,w,1).data
    pins=[]
    let start=-1
    for(let i=0;i<=w;i++){
      if(i<w&&row[i*4+3]>99){if(start===-1)start=i;continue}
      if(start<0)continue
      const center=(start+i)/2
      if(i-start>=Math.max(1,.002*unit)&&(!pins.length||center-pins.at(-1)>.021*unit))pins.push(center)
      start=-1
    }
    if(!pins.length) pins=[.24*w,.71*w]
    paint(amount)
  }
  function needle(x,y,t){
    const len=.163*unit,r=Math.max(1.05,.0037*unit)
    c.save();c.translate(x,y);c.rotate(-.64+.43*t)
    const steel=c.createLinearGradient(0,-r,0,r)
    ;[[0,'#2c3032'],[.27,'#f9ffff'],[.52,'#aeafb0'],[1,'#383e40']].forEach(([a,b])=>steel.addColorStop(a,b))
    c.fillStyle=steel
    c.beginPath();c.moveTo(-2*r,0)
    c.bezierCurveTo(-2*r,-r*1.7,r,-1.4*r,len,0)
    c.bezierCurveTo(8*r,1.12*r,-2*r,1.8*r,-2*r,0)
    c.closePath()
    c.ellipse(.04*len,0,.057*len,.42*r,0,0,Math.PI*2)
    c.fill('evenodd')
    c.restore()
  }
  function paint(t){
    amount=t;sheet.setAttribute('aria-valuenow',Math.round(100*t))
    if(!pins.length)return
    const loose=1-t, left=pins[0], end=pins.at(-1)
    const eyeX=Math.min(w-.18*unit,end+(.012+.123*t)*unit)
    const eyeY=level+(.131*loose+.021)*unit
    const thickness=Math.max(1.12,.0035*unit)
    const thread=new Path2D()
    thread.moveTo(-10,level+.114*unit*loose)
    thread.bezierCurveTo(left*.64,level+.108*unit*loose,left+.086*unit*loose,level-.14*unit*loose,left+.038*unit*loose,level-.193*unit*loose)
    thread.bezierCurveTo(left-.029*unit*loose,level-.267*unit*loose,left-.145*unit*loose,level-.065*unit*loose,left,level)
    for(let i=1;i<pins.length;i++){
      const gap=pins[i]-pins[i-1]
      const belly=Math.min(.093*unit,gap*.97)*loose*(i%2===1?1:-.82)
      thread.quadraticCurveTo(pins[i-1]+gap*.43,level+belly,pins[i],level)
    }
    thread.bezierCurveTo(end+.14*unit*loose,level-.02*unit,end+.109*unit*loose,level+.257*unit*loose,eyeX,eyeY)
    c.fillStyle=p.paper;c.fillRect(0,0,w,h)
    function stitch(){
      c.lineCap='round'
      c.strokeStyle=p.accent;c.lineWidth=thickness;c.stroke(thread)
      c.save();c.translate(0,-thickness*.25)
      c.strokeStyle='#ffffff63';c.lineWidth=thickness*.24;c.stroke(thread);c.restore()
    }
    stitch()
    c.drawImage(letters,0,0)
    c.save();c.beginPath()
    // Pass the silk in front, then behind, at each puncture.
    let x=0
    for(let i=0;i<pins.length;i++){
      if(i%2===0)c.rect(x,0,pins[i]-x,h)
      x=pins[i]
    }
    c.rect(x,0,w-x,h)
    c.clip();stitch();c.restore()
    c.fillStyle=p.ink
    for(const pin of pins){
      c.beginPath();c.ellipse(pin,level,thickness*.49,thickness*.78,-.31,0,Math.PI*2);c.fill()
    }
    needle(eyeX,eyeY,t)
    c.beginPath();c.moveTo(eyeX,eyeY)
    c.quadraticCurveTo(eyeX+.016*unit,eyeY+.036*unit,eyeX-.015*unit,eyeY+.054*unit)
    c.strokeStyle=p.accent;c.lineWidth=thickness*.84;c.stroke()
  }
  function seek(t){
    const smooth=x=>x*x*(3-2*x)
    const tension=t<.63?smooth(t/.63):1-smooth((t-.63)/.37)
    paint(.18+.82*tension)
  }
  function play(){drag=null;api.tween(p.duration,seek)}
  api.resize((a,b)=>{
    if(a<=0||b<=0)return
    const r=Math.min(devicePixelRatio||1,2,1640/Math.max(a,b))
    sheet.width=letters.width=w=Math.max(1,Math.round(a*r))
    sheet.height=letters.height=h=Math.max(1,Math.round(b*r))
    puncture()
  })
  document.fonts.load(type,word).then(()=>{if(!api.signal.aborted)puncture()}).catch(()=>{})
  api.on(sheet,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop();sheet.setPointerCapture(e.pointerId)
    drag={x:e.clientX,from:amount,moved:false}
  })
  api.on(sheet,'pointermove',e=>{
    if(!drag||!e.isPrimary)return
    const shift=e.clientX-drag.x
    if(Math.abs(shift)<3&&!drag.moved)return
    drag.moved=true
    paint(Math.min(1,Math.max(0,drag.from+2.35*shift/sheet.getBoundingClientRect().width)))
  })
  api.on(sheet,'pointerup',()=>{if(drag&&!drag.moved)play();drag=null})
  api.on(sheet,'pointercancel',()=>{drag=null})
  api.on(sheet,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();api.stop();paint(Math.max(0,Math.min(1,amount+(e.key==='ArrowRight'?.1:-.1))))
    }
    if(e.key==='Enter'||e.key===' '){e.preventDefault();play()}
  })
  return {seek,play}
}
