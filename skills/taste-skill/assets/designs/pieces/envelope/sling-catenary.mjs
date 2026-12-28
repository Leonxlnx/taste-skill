export const meta={
  id:'sling-catenary',title:'Sling catenary',kind:'component',ratio:1.75,
  tags:['suspension','lighting','glass','cable'],
  use:'Set the sag of a suspended lighting assembly and audition three hand-blown glass profiles in place.',
  interaction:'Pull the cable up or down. Tap a shade or press 1, 2 or 3 to light it. Arrow keys change the drop.',
  defaults:{paper:'#dde2df',ink:'#202826',accent:'#44766e',drop:56,baseline:0,active:1,duration:2450}
}
export function mount(root,p,api) {
  api.css('canvas{display:block;width:100%;height:100%;cursor:ns-resize;touch-action:pan-x pinch-zoom}canvas:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}')
  const view=api.el('canvas',{role:'slider','aria-label':'Suspension depth. Press 1, 2 or 3 to light each shade.','aria-valuemin':0,'aria-valuemax':100,'aria-orientation':'vertical',tabindex:0},root)
  const c=view.getContext('2d'),clamp=x=>Math.max(0,Math.min(1,x))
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
  const toothprint=tooth(213,.036), smoked=p.accent, black=p.ink
  const glass=(t,a=1)=>tint(smoked,black,t,a), light=(t,a=1)=>tint(smoked,'#ffffff',t,a)
  const nickel=['#1b2826','#688083','#fffef7','#434944','#0f1617','#c3cac6']
  const profile=[
    'M-12 -83 C-18 -62 -59 -52 -59 -6 C-59 35 -43 78 -9 82 Q0 83 9 82 C43 78 59 35 59 -6 C59 -52 18 -62 12 -83Z',
    'M-15 -62 C-24 -47 -84 -62 -103 -14 C-122 37 -48 60 0 59 C48 60 122 37 103 -14 C84 -62 24 -47 15 -62Z',
    'M-12 -73 C-19 -66 -44 -67 -47 -46 C-53 -9 -52 64 -33 70 Q0 81 33 70 C52 64 53 -9 47 -46 C44 -67 19 -66 12 -73Z'
  ].map(path=>new Path2D(path))
  const usable=1-Math.max(0,Math.min(28,Number(p.baseline)||0))/100
  let value=clamp((Number(p.drop)||0)/100),active=Math.max(0,Math.min(2,Math.round(Number(p.active)||0)))
  let w,h,k,stations=[]
  const gains=[0,1,2].map(j=>+(j===active))
  function shade(index,x,y,energy) {
    c.save(); c.translate(x,y)
    const ht=[83,62,73][index], r=[59,106,51][index], a=profile[index]
    c.fillStyle=fade(0,-ht,0,ht,glass(.51,.6),light(.27,.18),glass(.04,.44),glass(.65,.91));c.fill(a)
    c.save();c.clip(a)
    // Window mullions reflected on both surfaces of the blown shell.
    c.fillStyle=fade(-r,0,r,0,glass(.8,.88),[.04,light(.83,.34)],[.085,glass(.4,.13)],[.22,light(.72,.5)],[.33,light(.96,.38)],[.65,glass(0,.01)],[.89,glass(.28,.29)],[.951,light(.96,.68)],glass(.56,.96));c.fill(a)
    rect(-7,-ht,14,ht*.78,fade(-7,0,7,0,...nickel))
    oval(0,-20,17,5,black)
    oval(0,2,26,26,glow(-9,-7,42,'#eaf0e9','#c9d7d0','#688275','#3a4b41'))
    c.save(); c.globalAlpha=energy
    wash(0,3,118,114,'#fffae1','#ffdc7eb5','#ffe98700')
    oval(0,2,26,26,glow(-4,-2,31,'#fffef5','#fffce1','#ffe69c'))
    c.restore()
    c.save();c.scale(r/100,ht/100)
    for(const [u,q,opacity] of [[-71,10,.61],[-56,3,.72],[77,4,.28]]){
      const offset=u*.16
      c.beginPath();c.moveTo(u-offset*1.6,-71);c.bezierCurveTo(u,-55,u+offset,-16,u,28)
      c.lineTo(u+q,26);c.bezierCurveTo(u+offset+q,-15,u+q,-55,u-offset*1.6+q,-71)
      c.fillStyle=fade(0,-71,0,27,'rgba(255,255,255,'+opacity+')','#faffff55','#ffffff00');c.fill()
    }
    c.restore()
    c.lineWidth=4;c.strokeStyle=fade(0,-ht,0,ht,glass(.82,.94),glass(.08,.38),glass(.74,.97));c.stroke(a)
    c.save();c.scale(.93,.927);c.lineWidth=1.6;c.strokeStyle=fade(0,0,0,ht,'#fbfff700','#fffffec9');c.stroke(a);c.restore()
    c.restore()
    c.strokeStyle=glass(.83,.83);c.lineWidth=.85;c.stroke(a)
    // Swaged neck with an opal light trap and threaded retaining screw.
    c.translate(0,-ht)
    oval(0,1,17,3,glass(.72));rect(-13,-12,26,13,fade(-13,0,13,0,...nickel))
    oval(0,-12,13,2.1,'#46493c');rect(-5,-21,10,9,fade(-5,0,5,0,...nickel))
    line(-12,-2,12,-2,.75,'#eefce3');oval(4,-7,1.7,1.7,'#191719')
    c.restore()
  }
  let lastReading,lastActive
  function draw(drop) {
    value=clamp(drop);view.setAttribute('aria-valuenow',Math.round(value*100))
    const reading=Math.round(value*100)
    if(reading!==lastReading||active!==lastActive){
      lastReading=reading;lastActive=active
      root.dispatchEvent(new CustomEvent('lampchange',{detail:{kind:'drop',value:reading,index:active},bubbles:true,composed:true}))
    }
    view.setAttribute('aria-valuetext',Math.round(value*100)+' percent drop, shade '+(active+1)+' lit')
    if(!k)return
    c.setTransform(k,0,0,k,view.width/2,view.height/2)
    const activeHeight=h*usable,dy=Math.max(0,activeHeight-488), y0=-183-dy*.27-(h-activeHeight)*.5, sag=48+value*(134+dy*.46)
    const half=317
    // Solve the catenary parameter for the requested centre deflection.
    let lo=49,hi=3000
    for(let i=0;i<18;i++){
      const a=(lo+hi)*.5
      if(a*(Math.cosh(half/a)-1)>sag)lo=a;else hi=a
    }
    const a=.5*(lo+hi),y=x=>y0+sag-a*(Math.cosh(x/a)-1)
    // Attachment positions are fractions of the actual cable length.
    stations=[-.608,.035,.623].map((s,i)=>{
      const x=a*Math.asinh(s*Math.sinh(half/a))
      return {x,y:y(x),cy:y(x)+[137,161,116][i]+dy*(i===1?.13:.04)}
    })
    rect(-w/2,-h/2,w,h,fade(-w*.5,h*.25,w*.6,-h*.35,tint(p.paper,black,.19),p.paper,light(.96)))
    c.save();c.rotate(-.29)
    rect(-w,-h,Math.max(0,w-229),h*2,fade(-416,0,-229,0,glass(.25,.22),glass(.4,.17),glass(.16,.01)))
    rect(186,-h,w,h*2,fade(186,0,286,0,light(.6,.12),light(.9,.19),light(.9,.02)))
    c.restore()
    const cable=new Path2D();cable.moveTo(-half,y(-half))
    for(let x=-half+2;x<=half;x+=2)cable.lineTo(x,y(x))
    c.save();c.translate(22,31)
    c.lineWidth=5;c.strokeStyle=glass(.7,.08);c.stroke(cable)
    for(const q of stations){
      line(q.x,q.y,q.x,q.cy-63,3,glass(.74,.07))
      wash(q.x+8,q.cy,124,111,glass(.26,.26),glass(.44,.105),glass(.59,0))
    }
    c.restore()
    for(const [j,q] of stations.entries()){
      c.save();c.globalAlpha=gains[j]
      wash(q.x,q.cy,218,191,'#fffee0dc','#fff0ad7d','#fff3ce00')
      c.restore()
    }
    c.lineWidth=4.8;c.strokeStyle=black;c.stroke(cable)
    c.save();c.translate(0,-1.45);c.lineWidth=.8;c.strokeStyle=light(.22);c.stroke(cable);c.restore()
    for(const x of [-half,half]){
      oval(x+4,y0-2,17,17,fade(x-10,y0-12,x+11,y0+10,...nickel))
      oval(x+1,y0,14,14,black);oval(x-3,y0,11,11,fade(x-11,y0-9,x+5,y0+7,...nickel))
      line(x-8,y0+3,x+1,y0-4,2,black)
    }
    for(const [j,q] of stations.entries()){
      line(q.x,q.y,q.x,q.cy-75,2.3,black)
      if(j===0)line(q.x,q.y,q.x,q.cy-99,2.3,black)
      c.save();c.translate(q.x,q.y);c.rotate(Math.atan(-Math.sinh(q.x/a)))
      rect(-12,-5,24,10,fade(0,-5,0,5,...nickel))
      oval(0,1,4,4,black);oval(0,1,2.1,2.1,'#bfc4b6')
      c.restore();shade(j,q.x,q.cy,gains[j])
    }
    rect(-w/2,-h/2,w,h,toothprint)
  }
  api.resize((a,b)=>{
    const d=Math.min(2,1830/Math.max(1,a,b))
    view.width=Math.max(1,Math.round(a*d));view.height=Math.max(1,Math.round(b*d))
    k=Math.min(view.width/725,view.height*usable/490);w=view.width/k;h=view.height/k
    draw(value)
  })
  let drag
  const ease=t=>t*t*(3-2*t)
  function lightShade(i){
    const from=gains.slice()
    active=i
    api.tween(+p.duration*.22,t=>{
      for(let j=0;j<3;j++)gains[j]=from[j]+(+(i===j)-from[j])*ease(t)
      draw(value)
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function move(t){
    const from=value
    api.tween(+p.duration*.27,q=>draw(from+(clamp(t)-from)*ease(q)))
  }
  api.on(root,'lampset',e=>{
    const command=e.detail
    if(Number.isInteger(command?.index)&&command.index>=0&&command.index<3){lightShade(command.index);return}
    if(Number.isFinite(command?.value))move(clamp(command.value/100))
  })
  api.on(view,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop(); view.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,from:value,y:e.clientY,moved:false}
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dy=e.clientY-drag.y
    if(Math.abs(dy)>4)drag.moved=true
    if(drag.moved)draw(drag.from+dy*h/(Math.max(1,view.getBoundingClientRect().height)*(134+.46*Math.max(0,h*usable-488))))
  })
  api.on(view,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(!drag.moved) {
      const r=view.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*w
      lightShade(x<(stations[0].x+stations[1].x)*.5?0:x>(stations[1].x+stations[2].x)*.5?2:1)
    }
    drag=null
  })
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'keydown',e=>{
    if(['1','2','3'].includes(e.key)){e.preventDefault();lightShade(Number(e.key)-1);return}
    const v={ArrowDown:value+.1,ArrowUp:value-.1,ArrowLeft:value-.1,ArrowRight:value+.1,Home:0,End:1}[e.key]
    if(v!=null){e.preventDefault();move(v)}
  })
  const start=value,initial=active
  function seek(t){
    const phase=t<.51?ease(t/.51):ease((t-.51)/.49), from=t<.51?initial:(initial+1)%3, to=(from+1)%3
    for(let i=0;i<3;i++)gains[i]=(i===from?1-phase:0)+(i===to?phase:0)
    active=phase<.5?from:to
    draw(t<.51?start*(1-phase):.93*phase)
  }
  return {seek,play(){api.tween(+p.duration,seek)}}
}
