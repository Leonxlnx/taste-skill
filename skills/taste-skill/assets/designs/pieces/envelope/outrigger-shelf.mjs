export const meta={
  id:'outrigger-shelf',title:'Outrigger shelf',kind:'component',ratio:1.37,
  tags:['shelving','storage','aluminium','interior'],
  use:'Balance an asymmetric wall of books and ceramics by sliding three loaded shelf extrusions on fixed uprights.',
  interaction:'Drag any shelf sideways or tap near an end. Up and down select a tier, left and right move it, and Space centres it.',
  defaults:{paper:'#aab1a9',ink:'#1a2526',accent:'#99402c',font:'Archivo, sans-serif',text:'Forma',offsets:[-61,84,-19],duration:2350}
}
export function mount(root,p,api) {
  api.css('canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y pinch-zoom}canvas:active{cursor:grabbing}canvas:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}')
  const view=api.el('canvas',{role:'slider','aria-label':'Shelf position','aria-valuemin':-100,'aria-valuemax':100,tabindex:0},root)
  const c=view.getContext('2d'),clamp=x=>Math.min(1,Math.max(-1,x)), pi=Math.PI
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
  const black=p.ink, enamel=p.accent, dark=t=>tint(enamel,black,t), light=t=>tint(enamel,'#ffecbd',t)
  const silver=['#1b2024','#828889','#eeece8','#fcfcf7','#999a8e','#5c5a51','#242621','#d7d2c3']
  const texture=tooth(213,.045), level=[-103,46,195]
  const start=[0,1,2].map(i=>clamp((Number(p.offsets?.[i])||0)/100))
  let offsets=start.slice(), tier=1,w,h,k
  function shape(s,color){
    c.fillStyle=color;c.fill(new Path2D(s))
  }
  function bracket(x,y) {
    c.save(); c.translate(x,y)
    rect(-13,-49,26,52,fade(-13,0,13,0,...silver))
    oval(0,-49,13,3,'#807f71')
    rect(-8,-55,16,6,fade(-8,0,8,0,...silver))
    poly([[-8,-7],[30,11],[30,20],[-8,4]],'#454847')
    poly([[30,11],[43,9],[43,18],[30,20]],fade(30,0,43,0,...silver))
    oval(1,-42,3,3,black);line(-1,-41,3,-43,1,'#e0e1ce')
    c.restore()
  }
  function tray(x,y) {
    c.save();c.translate(x,y)
    poly([[-221,0],[-265,-31],[177,-31],[221,0]],fade(-160,-32,-160,1,'#908e81','#d8d6c6','#767872'))
    poly([[-265,-31],[-221,0],[-221,14],[-265,-17]],dark(.47))
    rect(-221,0,442,14,fade(0,0,0,14,light(.53),enamel,enamel,dark(.42)))
    line(-221,0,221,0,1.3,light(.63));line(-221,13,221,13,1.1,dark(.72))
    for(const dir of [-1,1]){
      const x=203*dir
      rect(x-9,3,18,6,fade(0,3,0,9,black,'#705a4c','#dac79d'))
      rect(x-6,4,12,3,black)
    }
    c.restore()
  }
  function turn(x,y) {
    c.save();c.translate(x,y)
    wash(5,0,88,10,'#16150eb8','#251e1300')
    // Loop handle is cast separately from the body of the glazed pitcher.
    c.beginPath();c.moveTo(20,-68);c.bezierCurveTo(69,-91,66,-23,27,-26)
    c.strokeStyle=fade(20,-64,51,-35,'#25363a','#445659','#1b2b2c');c.lineWidth=9;c.stroke()
    shape('M-16 -96 L18 -96 L15 -85 Q15 -79 28 -73 Q43 -68 36 -39 L29 -7 Q28 0 15 0 L-17 0 Q-31 0 -33 -11 L-39 -49 C-41 -69 -16 -68 -19 -84 L-36 -96Z',
      fade(-38,0,38,0,'#1b2729','#435c62','#708583','#2e4343','#152325','#0d191a'))
    oval(-9,-96,27,3,'#445654');oval(-9,-96,24,2.1,'#142527')
    shape('M-27 -68 Q-33 -52 -28 -32 L-23 -37 Q-27 -52 -22 -67Z','#f1fff667')
    c.restore()
  }
  function books(x,y) {
    c.save();c.translate(x,y)
    wash(-8,1,106,9,'#17130abe','#1a150c00')
    const covers=['#d7cdb1',black,'#d2653b','#f4f0e2']
    for(let i=0;i<4;i++){
      const left=-73+[-8,4,-3,7][i],d=[151,156,132,126][i],t=[17,11,14,21][i]
      const fill=covers[i]
      poly([[left,0],[left,-t],[left-22,-t-12],[left-22,-12]],'#746b55')
      poly([[left,-t],[left+d,-t],[left+d-22,-t-12],[left-22,-t-12]],tint(fill,'#ffffff',.11))
      rect(left,-t,d,t,fade(0,-t,0,0,tint(fill,'#ffedd7',.18),fill,tint(fill,black,.19)))
      if(i===3){ c.fillStyle=black;c.font='700 14px '+p.font; c.fillText(String(p.text),left+11,-6,d-35) }
      else{
        rect(left+12,-t*.58,d*.45,1.6,i===1?'#e7ded2':black)
        rect(left+d-22,-t*.6,10,2,i===1?'#efece6':black)
      }
      c.translate(0,-t)
    }
    c.restore()
  }
  function clock(x,y) {
    c.save();c.translate(x,y)
    wash(2,0,74,7,'#151611c7','#140e0600')
    rect(-26,-15,52,14,fade(-26,0,26,0,...silver))
    oval(-6,-51,49,49,fade(0,-100,0,-1,...silver))
    oval(0,-47,49,49,black)
    oval(0,-47,46,46,fade(-39,-74,37,-13,'#fffdf0','#dfd8c6'))
    c.translate(0,-47)
    for(let j=0;j<12;j++){c.rotate(pi/6);line(0,-42,0,-35,1.6,black)}
    line(-17,-18,0,0,4,black);line(0,0,30,-15,3,black)
    line(-5,8,15,-26,1.2,enamel);oval(0,0,3.8,3.8,enamel);c.restore()
  }
  function volumes(x,y){
    c.save();c.translate(x,y)
    wash(7,0,116,8,'#171215cd','#20161100')
    const paper=['#ded2ab','#9c9b8a','#1a2023','#d4c6a9','#c74c2e','#efe6cf','#363b33']
    for(let i=9;i>=0;i--){
      const height=77+i*11%29
      c.save(); c.translate(-81+16*i,0);if(i>6)c.rotate(.207)
      const col=paper[i%7]
      poly([[-15,-10],[-15,-height-10],[0,-height],[0,0]],tint(col,black,.53))
      poly([[-15,-height-10],[1,-height-10],[16,-height],[0,-height]],'#e4dcc7')
      rect(0,-height,16,height,fade(0,0,16,0,tint(col,black,.34),col,col,tint(col,black,.52)))
      rect(4,-height+7,7,5,i%3?black:'#f2eade')
      rect(5,-height+19,1.1,29,i%3?black:'#d1bc8d')
      rect(8,-height+19,.8,23,i%3?black:'#d1bc8d')
      rect(4,-12,7,1.8,i%3?black:'#d1bc8d')
      c.restore()
    }
    c.restore()
  }
  function decanters(){
    c.save(); c.translate(-119,-9)
    wash(0,0,90,8,'#12120eae','#20171000')
    // Two spun aluminium vessels, with knurled stoppers.
    for(let i=0;i<2;i++){
      c.save();c.translate(i?33:-22,i?0:-6);c.scale(i?.82:1,i?.73:1)
      shape('M-16 -87 H16 L16 -61 Q16 -57 27 -54 Q34 -52 34 -43 L32 -8 Q32 -2 23 -1 Q0 2 -23 -1 Q-32 -2 -32 -8 L-34 -43 Q-34 -52 -27 -54 Q-16 -57 -16 -61Z',
        fade(-34,0,34,0,'#444a46','#b0b5ac','#e9eee4','#888b82','#272c2a','#515856','#d3c8b3','#3c403e'))
      rect(-17,-92,34,14,fade(-17,0,17,0,...silver))
      oval(0,-92,17,2.1,'#e1e2d9')
      for(let j=-16;j<=16;j+=2)line(j,-91,j,-78,.6,'#25292388')
      line(-30,-45,31,-45,1.2,'#efe5c84f')
      c.restore()
    }
    c.restore()
  }
  function dishes(){
    c.save();c.translate(83,-9)
    wash(6,0,113,8,'#141610bb','#150d0400')
    for(let i=0;i<3;i++){
      c.translate(i===1?-6:4,i?-19:0)
      shape('M-78 -29 C-74 -13 -39 0 -22 0 L22 0 Q67 -4 78 -29Z',
        fade(-78,0,78,0,'#cfb793','#ece0cd','#bda788','#655643','#4a4134'))
      oval(0,-29,78,7,'#f1e2c6');oval(0,-29,75,5.5,fade(-75,0,75,0,'#836a4d','#bb9f7a','#dac7aa'))
    }
    c.restore()
  }
  function render(next){
    offsets=next
    view.setAttribute('aria-valuenow',Math.round(offsets[tier]*100))
    view.setAttribute('aria-label',['Top','Middle','Lower'][tier]+' shelf position. Up and down switch tiers.')
    if(!k)return
    c.setTransform(k,0,0,k,view.width/2,view.height/2)
    rect(-w/2,-h/2,w,h,fade(-w*.5,-h*.5,w*.4,h*.3,tint(p.paper,'#fff6ed',.51),p.paper,tint(p.paper,black,.19)))
    c.save();c.translate(19,15);c.transform(1,.078,0,1,0,0)
    for(const x of [-168,98]){
      rect(x+9,-h,29,h*2,fade(x+9,0,x+38,0,'#2b211400','#1a151422','#12120a00'))
      rect(x-8,-h,16,h*2,fade(x-8,0,x+8,0,...silver))
    }
    for(let i=0;i<3;i++){
      const x=offsets[i]*78,y=level[i]
      wash(x+11,y+17,312,69,'#1d211782','#131a1151','#10120f00')
      bracket(-168,y);bracket(98,y)
      tray(x,y)
      c.save();c.translate(x,y)
      if(i===0){turn(-138,-11);books(79,-9)}
      if(i===1){volumes(-90,-9);clock(113,-10)}
      if(i===2){decanters();dishes()}
      c.restore()
    }
    c.restore();rect(-w/2,-h/2,w,h,texture)
  }
  api.resize((a,b)=>{
    const d=Math.min(2,1810/Math.max(a,b,1))
    view.width=Math.max(1,Math.round(a*d));view.height=Math.max(1,Math.round(b*d))
    k=Math.min(view.width/732,view.height/552);w=view.width/k;h=view.height/k
    render(offsets)
  })
  let drag
  const ease=t=>t*t*(3-2*t)
  function select(index){
    if(index===tier)return
    tier=index;render(offsets)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function set(x){const next=offsets.slice();next[tier]=clamp(x);render(next)}
  function move(x){const from=offsets[tier];api.tween(+p.duration*.24,t=>set(from+(clamp(x)-from)*ease(t)))}
  api.on(view,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop(); view.setPointerCapture(e.pointerId)
    const r=view.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*w-19
    const y=((e.clientY-r.top)/r.height-.5)*h-15-x*.078
    select(y<-66?0:y<83?1:2)
    drag={id:e.pointerId,x:e.clientX,from:offsets[tier],target:x/145,moved:false}
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>3)drag.moved=true
    if(drag.moved)set(drag.from+dx*w/(78*Math.max(1,view.getBoundingClientRect().width)))
  })
  api.on(view,'pointerup',e=>{if(drag?.id===e.pointerId){if(!drag.moved)move(drag.target);drag=null}})
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();api.stop();select((tier+(e.key==='ArrowUp'?2:1))%3);return
    }
    const v={ArrowLeft:offsets[tier]-.2,ArrowRight:offsets[tier]+.2,Home:-1,End:1,' ':0}[e.key]
    if(v!=null){e.preventDefault();move(v)}
  })
  function seek(t){render(start.map((v,i)=>{
    const u=Math.max(0,Math.min(1,(t-i*.13)/.74))
    return v+((i===1?-1:.91)-v)*ease(u)
  }))}
  return {seek,play(){api.tween(+p.duration,seek)}}
}
