export const meta={
  id:'ribbon-motor',title:'Ribbon motor',kind:'component',ratio:1.55,
  tags:['microphone','foil','vibration','cutaway'],
  use:'Inspect a corrugated microphone ribbon in an open magnetic circuit. Its deflection and ring-down are exaggerated to show the motion.',
  interaction:'Drag the foil and release it to see its damped vibration. Tap or press Space for a pressure pulse. Arrow keys move the ribbon and Enter releases it.',
  defaults:{paper:'#5f7386',ink:'#101c28',accent:'#deb261',font:'"IBM Plex Mono",monospace',engraving:'RM  •  8',cycles:5,duration:2350}
}

export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;cursor:pointer;touch-action:pan-y;user-select:none}svg:focus-visible{outline-offset:-4px;outline-color:var(--ink)}.foil{touch-action:none;cursor:ns-resize}')
  const art=api.svg('svg',{viewBox:'0 0 1240 800',tabindex:0,role:'slider','aria-label':'Ribbon displacement','aria-orientation':'vertical','aria-valuemin':-100,'aria-valuemax':100},root)

  const {svg:S}=api, defs=S('defs',{},art), ink=p.ink, accent=p.accent
  const group=(parent,transform,props)=>S('g',{transform,...props},parent)
  const rect=(parent,x,y,width,height,rx,fill,props)=>S('rect',{x,y,width,height,rx,fill,...props},parent)
  const disc=(parent,cx,cy,r,fill,props)=>S('circle',{cx,cy,r,fill,...props},parent)
  const path=(parent,d,fill='none',stroke,width,props)=>S('path',{d,fill,stroke,'stroke-width':width,...props},parent)
  const type=(parent,x,y,size,fill,text,anchor='middle',props)=>S('text',{x,y,fill,'font-size':size,'text-anchor':anchor,...props},parent,text)
  function metal(id,stops,x2=0,y2=1) {
    const grad=S('linearGradient',{id,x2,y2},defs)
    stops.forEach((v,i)=>S('stop',{offset:i/(stops.length-1),'stop-color':v},grad))
    return 'url(#'+id+')'
  }
  const clamp=v=>Math.min(1,Math.max(0,v))
  function position(e,plane=art) {
    const pt=art.createSVGPoint()
    pt.x=e.clientX
    pt.y=e.clientY
    return pt.matrixTransform(plane.getScreenCTM().inverse())
  }

  const nickel=metal('rm-nickel',['#343a42','#8d9496','#dfe4de','#a4a8a4','#555b60','#232a31','#828989','#bfc9c8','#474d4d'])
  const chrome=metal('rm-chrome',['#353d43','#c2cacb','#f0f3f0','#7e898c','#363d41','#868d8e','#cad2d3','#383e43'],.86,1)
  const rail=metal('rm-rail',['#545857','#b3bab8','#e5ece5','#949e9f','#373d42'])
  const iron=metal('rm-iron',['#454e56','#222b32','#0e171c','#373d42','#11171b'])
  const gold=metal('rm-gold',['#76532f',accent,'#fff1c8',accent,'#996932','#ceaf76'])
  const felt=S('pattern',{id:'rm-felt',width:8,height:8,patternUnits:'userSpaceOnUse'},defs)
  path(felt,'M0 0L8 8M0 8L8 0','none','#818984',1.45,{opacity:.43})
  const blur=S('filter',{id:'rm-ambient',x:'-50%',y:'-50%',width:'220%',height:'200%'},defs)
  S('feGaussianBlur',{stdDeviation:16},blur)
  const motor=group(art,'rotate(-11 620 400)')
  // Bell-shaped end cap, braided lead and the two halves of the cast shell.
  const lead='M182 400C-151 407 125 670 -167 711L-2200 996'
  path(motor,lead,'none','#0f151c',50)
  path(motor,lead,'none','#404952',39)
  path(motor,lead,'none','#111921',35,{'stroke-dasharray':'4 4'})
  path(motor,lead,'none','#899397',8,{opacity:.36})
  rect(motor,45,359,166,82,15,iron)
  for(let i=0;i<8;i++)rect(motor,51+i*9,359,4,82,1,'#11161b')
  rect(motor,129,341,56,118,8,nickel)
  rect(motor,150,332,55,136,9,chrome)
  rect(motor,179,187,980,468,113,'#07101a',{filter:'url(#rm-ambient)',opacity:.51})
  rect(motor,173,169,978,463,114,iron,{stroke:'#111820','stroke-width':4})
  rect(motor,185,161,956,468,110,nickel)
  rect(motor,201,175,923,443,99,ink)
  rect(motor,221,193,880,409,83,'url(#rm-felt)')
  for(const s of [-1,1]){
    const half=group(motor,'translate(0 400) scale(1 '+s+')')
    for(let i=0;i<4;i++){
      const y=145+i*20,x=223+i*10
      rect(half,x,y,1324-2*x,12,6,rail)
    }
    rect(half,361,144,607,77,5,ink)
    rect(half,376,149,577,62,4,iron)
    for(let n=0;n<38;n++)rect(half,388+n*14.75,158,5,45,2,'#0c1114')
    rect(half,295,91,735,58,14,rail)
    rect(half,310,95,705,43,9,ink)
    rect(half,358,97,610,17,5,iron)
    rect(half,366,121,592,3,1,accent)
    rect(half,284,64,760,28,5,chrome)
    rect(half,313,66,699,16,5,rail)
    path(half,'M364 65H959','none','#e1e9e4',3)
    path(half,'M452 93H866','none','#040709',2)
  }
  rect(motor,302,334,719,132,7,'#090e13')
  rect(motor,303,335,717,130,6,'url(#rm-felt)',{opacity:.6})
  const active=group(motor,null,{class:'foil'})
  const foil=group(active)
  const facets=[]
  const count=82
  const ribbon=path(foil,'',gold)
  for(let i=0;i<count;i++){
    facets.push(path(foil,'',i%2?'#4b2f15':'#f9e1a2',null,null,{opacity:i%2?.41:.62}))
  }
  const ridge=path(foil,'','none','#fff1c6',1.85)
  rect(active,335,330,654,140,12,'transparent')
  // Pinch blocks keep the ends of the spring fixed during every vibration mode.
  for(const i of [0,1]){
    const end=group(motor,'translate('+(i?1324:0)+' 0) scale('+(i?-1:1)+' 1)')
    path(end,'M236 241H307L340 285V514L305 554H236Q204 520 204 465V330Q204 276 236 241Z',nickel,'#171e23',3)
    rect(end,265,261,53,275,14,iron)
    rect(end,305,324,49,150,6,rail)
    rect(end,331,343,37,116,7,gold)
    rect(end,351,358,12,84,5,'#4e371d')
    for(const [x,y,a,r] of [[292,294,57,20],[292,505,24,20],[339,367,32,12],[339,433,81,12]]){
      const screw=group(end,'translate('+x+' '+y+') rotate('+(a+37*i)+')')
      disc(screw,0,0,r+3,'#151c21')
      disc(screw,0,0,r,chrome)
      rect(screw,-.76*r,-2,.76*r*2,4,0,'#1b2024')
    }
    rect(end,185,303,26,193,6,nickel)
    for(let j=0;j<12;j++)rect(end,186,310+j*15.3,25,5,2,'#1b2024')
  }
  const label=String(p.engraving||'').slice(0,25)
  rect(motor,554,562,216,40,5,ink)
  type(motor,662,591,Math.min(24,266/Math.max(1,label.length)),accent,label,'middle',{'letter-spacing':1.4})
  const cycles=Math.max(1,Math.min(9,Number(p.cycles)||5))
  const max=40
  let offset=0,held=null
  function pose(a,b=0){
    offset=a
    const points=[]
    for(let i=0;i<=count;i++){
      const u=i/count,x=364+596*u
      const center=400+a*Math.sin(u*Math.PI)+b*Math.sin(u*2*Math.PI)
      const corrugation=i%2?1.4:-1.4
      points.push({x,y:center+corrugation})
    }
    const half=16
    const top=points.map(({x,y})=>x+','+(y-half))
    const bottom=points.map(({x,y})=>x+','+(y+half))
    ribbon.setAttribute('d','M'+top.join('L')+'L'+[...bottom].reverse().join('L')+'Z')
    ridge.setAttribute('d','M'+top.join('L'))
    for(let i=0;i<count;i++){
      const slope=(points[i+1].y-points[i].y)/7.27
      facets[i].setAttribute('d','M'+top[i]+'L'+top[i+1]+'L'+bottom[i+1]+'L'+bottom[i]+'Z')
      facets[i].setAttribute('opacity',clamp(.17+.65*Math.abs(slope)))
    }
    art.setAttribute('aria-valuenow',Math.round(-a/max*100))
  }
  function decay(t,start,bias=0){
    const env=Math.exp(-2.6*t)*(1-t**3)
    pose(start*Math.cos(Math.PI*2*cycles*t)*env,bias*Math.cos(Math.PI*3.86*cycles*t)*env*env)
  }
  function seek(t){
    if(t<.2)pose(-max*Math.sin(t/.4*Math.PI))
    else decay((t-.2)/.8,-max)
  }
  function play(){
    if(api.reduced){pose(Math.abs(offset)>1?0:-max*.8);return}
    api.tween(p.duration,seek)
  }
  function release(a,b=0){api.tween(p.duration*.8,t=>decay(t,a,b))}
  api.on(art,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    const {x,y}=position(e,motor)
    held={id:e.pointerId,x,y,from:offset,a:0,b:0}
    art.setPointerCapture(e.pointerId)
  })
  api.on(art,'pointermove',e=>{
    if(e.pointerId!==held?.id)return
    const y=position(e,motor).y
    if(Math.abs(y-held.y)>2)held.drag=true
    if(!held.drag)return
    held.a=Math.max(-max,Math.min(max,held.from+y-held.y))
    held.b=held.a*.23*Math.sin((held.x-364)/596*Math.PI*2)
    pose(held.a,held.b)
  })
  api.on(art,'pointerup',e=>{
    if(e.pointerId!==held?.id)return
    if(held.drag)release(held.a,held.b)
    else play()
    held=null
  })
  api.on(art,'lostpointercapture',()=>{if(held)release(offset);held=null})
  api.on(art,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){
      e.preventDefault();if(!e.repeat){if(Math.abs(offset)>1)release(offset);else play()}
      return
    }
    const goal={ArrowUp:offset-5,ArrowDown:offset+5,ArrowLeft:offset+5,ArrowRight:offset-5,Home:max,End:-max}[e.key]
    if(goal==null)return
    e.preventDefault();api.stop();pose(Math.max(-max,Math.min(max,goal)))
  })
  pose(0)
  return {seek,play}
}
