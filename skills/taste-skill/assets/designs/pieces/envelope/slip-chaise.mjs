export const meta={
  id:'slip-chaise',title:'Slip chaise',kind:'component',ratio:1.55,
  tags:['sofa','modular','furniture','upholstery'],
  use:'Try the foot module of a three-bay sofa on either end or pull it clear as a separate ottoman.',
  interaction:'Slide the footrest along the front of the seats, tap a bay or use left and right arrows to dock it.',
  defaults:{paper:'#e5e3db',ink:'#131628',accent:'#304c8e',pillow:'#da622d',position:2,duration:2100}
}
export function mount(root,p,api) {
  api.css('canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y pinch-zoom}canvas:active{cursor:grabbing}canvas:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}')
  const view=api.el('canvas',{role:'slider','aria-label':'Ottoman placement','aria-valuemin':0,'aria-valuemax':2,tabindex:0},root)
  const c=view.getContext('2d'), clamp=x=>Math.max(0,Math.min(2,x))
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
  const black=p.ink,cloth=p.accent,light=t=>tint(cloth,'#fffae8',t),shadow=t=>tint(cloth,black,t)
  const weave=tooth(126,.119),surface=tooth(164,.04)
  let pose=clamp(Number(p.position)||0),index=Math.round(pose),k=1,w,h
  const path=(s,fill,edge,width=.85)=>{
    const a=typeof s==='string'?new Path2D(s):s
    if(fill){c.fillStyle=fill;c.fill(a)}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(a)}
    return a
  }
  function fabric(s,color) {
    const a=path(s,color)
    c.fillStyle=weave;c.fill(a)
    return a
  }
  function plinth(){
    const wood=fade(-85,0,131,0,'#614234','#291d17','#654236','#251712','#322119')
    path('M-87 58 L136 20 L136 33 L55 105 L-87 70Z',wood)
    fabric('M-93 42 Q-95 62 -89 67 L44 102 Q58 105 67 96 L143 33 Q148 24 146 5 L74 -14Z',
      fade(-89,0,148,0,shadow(.4),cloth,[.55,shadow(.44)],[.61,shadow(.86)],shadow(.68)))
    path('M-90 55 Q-91 62 -80 64 L47 97 Q56 99 64 92 L140 29',null,shadow(.86),1.2)
  }
  function seat(){
    // Plump top, deep welt and the rounded boxing are separate pieces of fabric.
    fabric('M-92 13 Q-100 31 -93 51 Q-90 59 -73 63 L35 91 Q56 96 68 87 Q114 51 142 22 Q153 11 145 -23 L41 -30Z',
      fade(-95,8,147,8,shadow(.29),light(.055),cloth,[.564,shadow(.14)],[.644,shadow(.62)],shadow(.42),shadow(.75)))
    path('M-93 44 Q-92 55 -72 59 L34 86 Q55 93 66 84 Q116 45 144 17',null,shadow(.58),.92)
    const top='M-86 7 Q-72 -12 -15 -63 Q-7 -71 10 -68 Q92 -55 133 -35 Q152 -26 143 -12 Q127 8 70 52 Q57 62 35 58 L-77 31 Q-101 25 -86 7Z'
    const a=fabric(top,fade(-25,-57,-54,45,shadow(.47),cloth,light(.11),light(.18)))
    c.save();c.clip(a)
    wash(25,-15,99,63,'#0e111638','#17172800')
    c.restore()
    path('M-93 15 Q-95 29 -77 33 L37 60 Q58 65 73 52 Q137 -1 144 -14',null,shadow(.36),1.3)
    path('M-93 16 Q-94 27 -77 31 L37 58 Q58 63 72 50 Q137 -3 144 -14',null,light(.24),1.2)
  }
  function back(){
    fabric('M-23 -75 L-16 -138 Q-15 -169 14 -166 L133 -137 Q150 -131 150 -112 L148 -20 L115 8Z',
      fade(-19,-135,153,-99,shadow(.43),cloth,shadow(.65)))
    fabric('M-21 -156 Q-11 -180 9 -176 L128 -147 Q147 -142 145 -122 L142 -63 Q137 -38 112 -34 L-34 -82Z',
      fade(113,-147,138,-44,light(.42),light(.08),shadow(.4),shadow(.79)))
    const face='M-42 -61 Q-36 -130 -27 -149 Q-24 -164 -7 -161 Q28 -160 103 -135 Q121 -130 118 -111 Q117 -75 106 -37 Q102 -23 81 -26 Q19 -38 -24 -50 Q-39 -53 -42 -61Z'
    const pad=fabric(face,fade(49,-153,23,-42,light(.3),light(.135),cloth,shadow(.22),shadow(.58)))
    c.save();c.clip(pad)
    wash(71,-65,56,40,'#080e171b','#11121c00')
    for(let i=0;i<5;i++){
      const x=-19+i*26
      path('M'+x+' '+(-148+i*6)+' q 3 -8 3 -18',null,'#ffffff14',1)
    }
    c.restore()
    path(face,null,light(.13),.82)
    path('M-31 -53 Q27 -34 86 -23 Q105 -19 109 -36 Q117 -61 120 -98',null,shadow(.63),1.4)
  }
  function arm(left) {
    c.save()
    if(left)c.translate(-44,-11);else c.translate(441,114)
    fabric('M-90 -32 Q-98 -12 -92 51 Q-90 61 -80 64 L-57 71 Q-43 73 -33 65 L38 3 Q47 -6 46 -20 L46 -100Z',
      fade(-94,0,45,0,shadow(.17),cloth,[.33,shadow(.28)],[.385,shadow(.55)],shadow(.76)))
    fabric('M-91 -37 Q-74 -59 -8 -113 Q-3 -119 14 -117 L33 -112 Q49 -106 39 -92 L-33 -27 Q-51 -12 -74 -18 Q-97 -23 -91 -37Z',
      fade(-44,-97,3,-29,light(.29),light(.13),shadow(.12)))
    path('M-92 -33 Q-93 -21 -74 -17 Q-49 -10 -32 -26 L38 -90',null,light(.21),1.05)
    path('M-73 -16 Q-48 -10 -47 1 L-47 61',null,shadow(.36))
    c.restore()
  }
  function bolster(){
    c.save();c.translate(14,-48);c.rotate(.248)
    wash(-5,17,75,15,'#070e1bcc','#09152200')
    const burnt=t=>tint(p.pillow,black,t)
    const linen=t=>tint(p.pillow,'#ffefcc',t)
    const a=fabric('M-44 -21 Q-57 -19 -57 0 Q-57 19 -44 21 L43 21 L43 -21Z',
      fade(0,-21,0,21,linen(.34),p.pillow,burnt(.2),burnt(.66)))
    c.save();c.clip(a)
    for(const x of [-35,-28,28,35])path('M'+x+' -22 q -24 22 0 44',null,linen(.59),3)
    c.restore()
    oval(43,0,13,21,linen(.31));oval(43.7,0,12.4,20.2,fade(33,-14,57,15,burnt(.13),burnt(.59)))
    oval(44,0,3.8,5.4,burnt(.72));oval(44,-.8,3,4.7,burnt(.27))
    c.restore()
  }
  function render(u) {
    pose=clamp(u)
    view.setAttribute('aria-valuenow',Math.round(pose))
    view.setAttribute('aria-valuetext',['Left chaise','Freestanding ottoman','Right chaise'][Math.round(pose)])
    if(!w)return
    c.setTransform(k,0,0,k,view.width/2,view.height/2)
    rect(-w/2,-h/2,w,h,fade(-w*.35,-h/2,w*.4,h*.3,tint(p.paper,'#fff',.53),p.paper,tint(p.paper,black,.19)))
    c.save();c.translate(-19,66);c.rotate(.037);c.scale(1,.52)
    const rug=tint(p.paper,'#b59d7b',.37)
    oval(0,3,364,364,tint(rug,black,.31));oval(0,0,364,364,fade(-250,-300,290,245,p.paper,rug,tint(rug,black,.11)))
    for(let i=0;i<31;i++){
      c.beginPath();c.arc(0,0,362-3.5*i,0,2*Math.PI);c.strokeStyle=i%4?'#5c392310':'#fff7da60';c.lineWidth=1.5;c.stroke()
    }
    c.restore();rect(-w/2,-h/2,w,h,surface)
    c.translate(-143,-55)
    const gap=78*Math.sin(Math.PI*pose/2)
    const ox=148*pose-95-gap*.66,oy=38*pose+83+gap*.79
    c.save();c.translate(140,113);c.rotate(.25)
    wash(0,0,395,124,'#140a12b8','#140b0f66','#0f0a1000')
    wash(5,9,335,88,'#130c11dd','#160f14ad','#120b1000');c.restore()
    wash(ox+23,oy+67,174,86,'#15141cc9','#120d1181','#100b0e00')
    wash(-91,71,75,27,'#11131e8e','#090a0d00')
    wash(407,185,86,32,'#11131e8e','#090a0d00')
    arm(true)
    for(let i=0;i<3;i++){
      c.save();c.translate(i*148,i*38)
      plinth();seat();back()
      c.restore()
    }
    arm(false)
    c.save();c.translate(148*(2-pose),38*(2-pose));bolster();c.restore()
    c.save();c.translate(ox,oy);plinth();seat();c.restore()
  }
  api.resize((a,b)=>{
    const d=Math.min(2,1800/Math.max(1,a,b))
    view.width=Math.max(1,Math.round(a*d));view.height=Math.max(1,Math.round(b*d))
    k=Math.min(view.width/794,view.height/533); w=view.width/k; h=view.height/k
    render(pose)
  })
  let drag
  const ease=t=>t*t*(3-2*t)
  function dock(v) {
    const from=pose, to=Math.round(clamp(v))
    api.tween(+p.duration*(.22+Math.abs(from-to)*.18),t=>render(from+(to-from)*ease(t)))
    if(to!==index){index=to;root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))}
  }
  api.on(view,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop(); view.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,from:pose,moved:false}
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    if(Math.abs(e.clientX-drag.x)>3)drag.moved=true
    if(drag.moved)render(drag.from+(e.clientX-drag.x)*w/(148*Math.max(1,view.getBoundingClientRect().width)))
  })
  api.on(view,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const r=view.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*w
    const bay=Math.round(clamp((x+120)/148))
    dock(drag.moved?pose:bay===index?(index+1)%3:bay)
    drag=null
  })
  api.on(view,'lostpointercapture',()=>{if(drag)dock(index);drag=null})
  api.on(view,'keydown',e=>{
    const v={ArrowDown:index-1,ArrowLeft:index-1,ArrowUp:index+1,ArrowRight:index+1,Home:0,End:2,' ':(index+1)%3}[e.key]
    if(v!=null){e.preventDefault();dock(v)}
  })
  const start=pose
  function seek(t){const u=t<.51?start+(1-start)*ease(t/.51):1+(start>1?-1:1)*ease((t-.51)/.49);render(u);index=Math.round(u)}
  return {seek,play(){api.tween(+p.duration,seek)}}
}
