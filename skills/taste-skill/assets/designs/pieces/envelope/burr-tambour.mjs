export const meta={
  id:'burr-tambour',title:'Burr tambour',kind:'component',ratio:1.62,
  tags:['storage','joinery','cabinet','interior'],
  use:'Explore wraparound ash tambours and the recessed record deck of a low radiused cabinet.',
  interaction:'Pull either brass grip outwards to open both shutters. Tap to reverse or use the arrow keys.',
  defaults:{paper:'#5d6e5f',ink:'#1a1614',accent:'#a84d2d',font:'Archivo, sans-serif',text:'Adagio',opening:39,duration:1620}
}
export function mount(root,p,api) {
  api.css('canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y pinch-zoom}canvas:active{cursor:grabbing}canvas:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}')
  const view=api.el('canvas',{role:'slider','aria-label':'Cabinet opening','aria-valuemin':0,'aria-valuemax':100,tabindex:0},root)
  const c=view.getContext('2d'),clamp=x=>Math.min(1,Math.max(0,x))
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
  const black=p.ink,wood=p.accent, stain=t=>tint(wood,black,t), wax=t=>tint(wood,'#ffdea4',t)
  const brass=['#6c4823','#d8b274','#fff1bb','#936939','#3f2714'], grain=tooth(191,.06)
  let w,h,k,value=clamp((Number(p.opening)||0)/100)
  function shape(s,color) {const path=new Path2D(s);c.fillStyle=color;c.fill(path);return path}
  function foot(x) {
    c.save();c.translate(x,91)
    wash(5,79,56,9,'#0c09069f','#09040200')
    shape('M-16 0 H19 L8 76 H-7Z',fade(-16,0,17,0,black,stain(.75),stain(.58),black))
    rect(-7,70,15,7,fade(-7,0,8,0,...brass));oval(.5,77,7.5,1.7,black)
    c.restore()
  }
  function interior(){
    rect(-248,-69,496,174,fade(0,-69,0,105,'#100c0b','#46251c','#1d0f0b'))
    // A small turntable behind the linked shutters.
    rect(-135,-35,272,46,fade(-135,0,137,0,'#353733','#69655b','#232320'))
    rect(-135,-41,272,6,'#a69b83')
    oval(-22,-43,94,10,'#898276');oval(-22,-46,93,9,'#070909');oval(-22,-48,32,3.3,'#b74529')
    rect(-23,-53,3,7,'#eadebf');oval(100,-43,14,3,black)
    rect(95,-58,11,16,fade(95,0,106,0,...brass));line(101,-57,46,-50,3,'#d7c5a5')
    rect(41,-53,12,6,black)
    for(const x of [88,115]){
      oval(x,-11,9,9,black);oval(x,-12,8,8,fade(x-8,-20,x+8,-4,'#e5e3d6','#7a776b','#383735'))
      line(x,-17,x+3,-14,1,'#faf9db')
    }
    c.font='600 10px '+p.font;c.fillStyle='#efe6d2';c.fillText(String(p.text),-119,-9,162)
    rect(-236,9,472,11,fade(0,9,0,20,wax(.09),stain(.42)))
    for(let i=0;i<34;i++){
      const x=-194+i*6.2,hh=60+(i*19)%16
      const color=['#9f3a29','#cebd9e','#485458','#a49b88','#f0dda7','#39322c','#282724'][i%7]
      c.save();c.translate(x,100);c.rotate(i>27?.18:0)
      rect(0,-hh,5.9,hh,fade(0,0,6,0,black,color,color,black))
      rect(1.7,-hh+4,2.1,3,'#1510069c')
      rect(1.7,-hh+12,1.3,25,'#ede6d452')
      c.restore()
    }
    rect(40,25,178,75,fade(40,0,218,0,stain(.56),stain(.22),stain(.51)))
    rect(40,62,178,2,black)
    for(const y of [43,80]){oval(105,y+2,7,7,black);oval(105,y,7,7,fade(97,y-6,110,y+6,...brass))}
  }
  // Slats move by arc length. Upon reaching a corner each follows a quarter ellipse towards the back.
  function shutter(sign,opening) {
    c.save(); c.scale(sign,1)
    const gap=1.6+190*opening
    const front=s=>{
      const a=Math.max(0,Math.min(Math.PI*.5,(s-224)/91))
      return [s<224?s:224+91*Math.sin(a),-25*(1-Math.cos(a))]
    }
    rect(Math.max(0,gap-44),-67,44,169,fade(gap-44,0,gap,0,'#13080700','#12080643','#0b0605aa'))
    for(let n=0;n<36;n++){
      const slat=gap+n*10.4
      if(slat>367)break
      const [x,y]=front(slat),[xx,yy]=front(slat+10.4)
      const width=xx-x
      if(width<.012)continue
      c.save(); c.translate(x,y-69);c.transform(width/10.4,(yy-y)/10.4,0,1,0,0)
      const f=sign===1?.26:.03
      const darkness=f+Math.max(0,slat-224)/345+.047*Math.sin(n*7.9)
      rect(-.2,0,10.8,173,black)
      rect(.3,0,9.95,173,fade(0,0,10.4,0,stain(.59),wax(.26-darkness*.55),stain(darkness),stain(darkness+.09),stain(darkness+.42)))
      for(let j=1;j<=4;j++){
        const d=(j*2+n*.53)%8+1
        c.beginPath();c.moveTo(d,0);c.bezierCurveTo(d+2,n*1.3,d-1.6,108,d+Math.cos(j*n),172)
        c.strokeStyle=j%3?'#230d092d':'#fff4d114';c.lineWidth=.6;c.stroke()
      }
      rect(.3,0,10,173,fade(0,0,0,173,'#1c0b0b80','#63200000','#fff5cd08','#10080438'))
      c.restore()
    }
    c.translate(gap+19,17)
    rect(-3,-34,11,66,'#1d0c0a81')
    for(const y of [-27,27]){oval(1,y,8,6,black);oval(0,y-1,7,6,fade(-7,0,7,0,...brass))}
    rect(-4,-31,8,62,fade(-4,0,4,0,...brass)); oval(0,-31,4,1.5,'#edd399')
    c.restore()
  }
  function top() {
    // Continuous veneered top with an ebonised reveal.
    const top='M-223 -78 C-345 -78 -345 -128 -223 -128 L224 -128 C345 -128 345 -78 224 -78Z'
    c.save();c.translate(0,9);shape(top,fade(-315,0,315,0,stain(.5),stain(.22),stain(.26),stain(.76)));c.restore()
    c.save();c.clip(shape(top,fade(-235,0,316,0,wax(.29),wax(.08),stain(.21))))
    for(let j=0;j<52;j++){
      const y=-78-j
      c.beginPath(); c.moveTo(-326,y); c.bezierCurveTo(-154,y+Math.sin(j*.36)*3,-62,y-5,332,y+1)
      c.lineWidth=j%3===0?.8:.4; c.strokeStyle=j%4?'#47100645':'#fff2bb5c';c.stroke()
    }
    c.restore()
    line(-224,-78,224,-78,1.2,wax(.43))
    // Asymmetrical punched stoneware ring on a pin foot.
    c.save();c.translate(-178,-99)
    wash(23,0,108,10,'#0e0706c9','#13040600')
    rect(-22,-17,44,17,fade(-22,0,22,0,'#e2d6af','#8f7855','#413427'))
    const vessel=new Path2D('M-14 -7 C-76 -13 -66 -61 -41 -88 Q-25 -104 -16 -123 L11 -124 Q14 -107 30 -98 C79 -64 40 -9 13 -7Z M-18 -31 C21 -4 44 -79 -2 -82 C-35 -82 -41 -49 -18 -31Z')
    c.fillStyle=fade(-51,-99,47,-21,'#eee4c6','#b09c77','#5d4c37','#302c23');c.fill(vessel,'evenodd')
    oval(-2,-124,14,2,'#382d22')
    c.restore()
  }
  function render(u) {
    value=clamp(u); view.setAttribute('aria-valuenow',Math.round(value*100))
    if(!k)return
    c.setTransform(k,0,0,k,view.width/2,view.height/2)
    rect(-w/2,-h/2,w,h,fade(-w*.54,-94,w*.5,2,tint(p.paper,'#fff5cd',.47),p.paper,tint(p.paper,black,.7)))
    c.save();c.translate(0,26);c.transform(1,-.068,0,1,0,0)
    rect(-w/2,108,w,h,fade(0,108,0,320,tint(p.paper,black,.65),p.paper,tint(p.paper,'#dfcf9e',.31)))
    wash(47,159,406,59,'#140c09dc','#19130d82','#100c0600')
    foot(-233);foot(233)
    rect(-242,95,484,20,stain(.83))
    interior()
    for(const s of [-1,1])shutter(s,value)
    shape('M-315 78 Q-309 101 -224 101 H224 Q308 101 315 78 L315 88 Q310 112 224 112 H-224 Q-310 112 -315 88Z',fade(-315,0,315,0,stain(.51),stain(.12),stain(.32),stain(.79)))
    line(-224,101,224,101,1,wax(.15))
    top()
    c.restore()
    rect(-w/2,-h/2,w,h,grain)
  }
  api.resize((a,b)=>{
    const d=Math.min(2,1776/Math.max(a,b,1))
    view.width=Math.max(1,Math.round(a*d));view.height=Math.max(1,Math.round(b*d))
    k=Math.min(view.width/731,view.height/488);w=view.width/k;h=view.height/k
    render(value)
  })
  let drag
  const ease=t=>t*t*(3-2*t)
  function move(t){const from=value;api.tween(+p.duration*.55,q=>render(from+(clamp(t)-from)*ease(q)))}
  api.on(view,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop(); view.setPointerCapture(e.pointerId)
    const r=view.getBoundingClientRect()
    drag={id:e.pointerId,x:e.clientX,dir:e.clientX<r.left+r.width*.5?-1:1,from:value,moved:false}
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>3)drag.moved=true
    if(drag.moved)render(drag.from+drag.dir*dx*w/(190*Math.max(1,view.getBoundingClientRect().width)))
  })
  api.on(view,'pointerup',e=>{if(drag?.id===e.pointerId){if(!drag.moved)move(value<.58?1:0);drag=null}})
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'keydown',e=>{
    const v={ArrowLeft:value-.1,ArrowRight:value+.1,ArrowUp:value+.1,ArrowDown:value-.1,Home:0,End:1,' ':value<.5?1:0}[e.key]
    if(v!=null){e.preventDefault();move(v)}
  })
  const start=value
  function seek(t){render(t<.34?start*(1-ease(t/.34)):ease((t-.34)/.66))}
  return {seek,play(){api.tween(+p.duration,seek)}}
}
