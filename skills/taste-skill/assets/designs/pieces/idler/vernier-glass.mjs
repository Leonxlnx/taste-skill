export const meta={
  id:'vernier-glass',title:'Vernier glass',kind:'component',ratio:2.06,
  tags:['receiver','lens','broadcast','frequency'],
  use:'Explore a set of radio presets on a back-printed glass dial. A cable-driven lens enlarges the frequency and station under the hairline.',
  interaction:'Slide the lens across the scale. Tap to settle on the closest preset. Arrows step through presets and Home or End finds the outer stations.',
  defaults:{paper:'#351d16',ink:'#092027',accent:'#fa5847',font:'"Space Grotesk",sans-serif',phosphor:'#c0efde',stations:['DELTA','FOLK','PACIFIC','SOL','ECHO','HERTZ','AIRE'],preset:3,duration:2450}
}

export function mount(root,p,api){
  const stations=(Array.isArray(p.stations)&&p.stations.length?p.stations:meta.defaults.stations).slice(0,9).map(v=>String(v).slice(0,16))
  const count=stations.length
  api.css('svg{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y;user-select:none}svg:focus-visible{outline-offset:-4px;outline-color:var(--accent)}')
  const art=api.svg('svg',{viewBox:'0 0 1240 602',role:'slider',tabindex:0,'aria-label':'FM tuner','aria-valuemin':88,'aria-valuemax':108},root)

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

  const lume=p.phosphor
  const gilt=metal('vg-gilt',['#402f19','#e4c890','#8f7951','#4c3824','#f2d89d','#836946','#b49a67'],1,.6)
  const brass=metal('vg-brass',['#49351c','#957a4f','#e3c991','#b39963','#6d502e','#493619'])
  const glass=metal('vg-plate',['#070e10',ink,'#123036',ink,'#030d0e'],.18,1)
  const trace=metal('vg-trace',['#050a0d','#5f6b6a','#16262a','#030a0c'])
  const shell=metal('vg-shell',['#b49859','#95703a','#d7bb80','#57351c','#a68b58'],1,.13)
  const g=group(art)
  for(const [y,side] of [[0,1],[602,-1]]){
    const veneer=group(g,'translate(0 '+y+') scale(1 '+side+')')
    for(let i=0;i<39;i++){
      const d='M-10 '+(2+i*1.57)+'Q170 '+(i*1.54+8*Math.sin(i*.27))+' 311 '+(i*1.44+5)+'T739 '+(i*1.2+11)+'T1280 '+(i*1.7)
      path(veneer,d,'none',i%3?'#1f130c':'#ba8658',.7+i%4*.24,{opacity:i%2?.32:.18})
    }
    rect(veneer,-5,50,1252,29,1,'#0e0e0b')
    rect(veneer,-5,53,1252,17,1,shell)
    rect(veneer,-5,54,1252,2,1,'#e1cf9f')
    rect(veneer,-5,69,1252,5,0,'#2c2216')
  }
  rect(g,-2,76,1244,449,0,glass)
  rect(g,-1,83,1242,77,0,'#050e11')
  rect(g,0,158,1241,12,0,trace)
  const drums=[]
  for(const x of [70,1170]){
    const pulley=group(g,'translate('+x+' 121)')
    disc(pulley,0,0,35,brass)
    const core=group(pulley)
    disc(core,0,0,29,'#3f3523')
    disc(core,0,0,23,gilt)
    for(let i=0;i<3;i++)disc(core,0,15,4.7,'#332612',{transform:'rotate('+(i*120)+')'})
    disc(core,0,0,8,'#2d210e')
    disc(core,0,0,5,'#c7af74')
    drums.push(core)
  }
  path(g,'M70 87H1170A34 34 0 0 1 1170 155H70A34 34 0 0 1 70 87Z','none','#b8a47f',3)
  for(let i=0;i<12;i++)path(g,'M'+(118+i*5)+' 144l5 22','none',gilt,3.8)
  const scale=group(g,null,{id:'vg-scale'})
  path(scale,'M82 272H1158M82 401H1158','none',lume,2,{opacity:.78})
  for(let i=0;i<=200;i++){
    const x=104+i*5.16
    const major=i%10===0,mid=i%5===0
    rect(scale,x-(major?1.5:.75),272,major?3:1.5,major?43:mid?29:17,0,lume,{opacity:major?1:.75})
    if(i%20===0)type(scale,x,245,34,lume,88+i*.1,'middle',{'font-weight':500})
  }
  const freq=i=>count>1?Math.round(10+180*i/(count-1))/200:.5
  const closest=t=>{
    let k=0
    for(let i=1;i<count;i++)if(Math.abs(freq(i)-t)<Math.abs(freq(k)-t))k=i
    return k
  }
  const axis=t=>104+t*1032
  for(const [i,name] of stations.entries()){
    const x=axis(freq(i)),y=i%2?383:351
    path(scale,'M'+x+' 319V'+(y-24),'none','#dcc997',2)
    type(scale,x,y,Math.min(23,154/Math.max(1,name.length)),'#e7d4a0',name,'middle',{'font-weight':600,'letter-spacing':1.4})
  }
  type(scale,101,465,26,lume,'FM','start',{'font-weight':600,'letter-spacing':2.2})
  type(scale,1138,465,24,lume,'MHz','end',{'font-weight':500})
  for(let i=0;i<=90;i++){
    const x=176+i*9.67
    rect(scale,x,431,1.5,i%5?7:13,0,'#dbc795',{opacity:.76})
    if(i%10===0)type(scale,x,471,18,'#e3cf9f',10+i)
  }
  // The lens uses the same physical print, transformed about a moving optical axis.
  const gate=S('clipPath',{id:'vg-gate'},defs)
  const aperture=rect(gate,-92,188,184,299,25,'white')
  const corrected=group(g,null,{'clip-path':'url(#vg-gate)'})
  rect(corrected,0,163,1240,341,0,ink)
  const enlarged=S('use',{href:'#vg-scale'},corrected)
  const lens=group(g)
  rect(lens,-99,181,198,313,32,'none',{stroke:'#0b1110','stroke-width':15})
  rect(lens,-99,181,198,313,32,'none',{stroke:gilt,'stroke-width':9})
  rect(lens,-91,188,182,299,25,'none',{stroke:'#d3e6dc','stroke-width':4,'stroke-opacity':.6})
  path(lens,'M-86 215Q-82 192 -61 192H8L-81 474Q-87 471 -87 447ZM30 192H59L-30 482H-59Z','#f1fffa',null,null,{opacity:.125})
  path(lens,'M-73 207Q-51 191 -27 198M72 465Q56 481 26 479','none','#fff',3.3,{opacity:.67})
  rect(lens,-32,122,64,69,5,brass)
  rect(lens,-28,126,56,30,3,'#554327')
  for(const x of [-18,18]){
    disc(lens,x,140,7,gilt)
    path(lens,'M'+(x-4)+' 143l8 -6','none','#272014',2)
  }
  path(lens,'M-14 186H14L0 214ZM-14 488H14L0 463Z',accent)
  path(lens,'M0 194V331M0 400V486','none',accent,3.2)
  rect(lens,-26,492,52,21,5,brass)
  path(g,'M0 76H383L180 523H109ZM432 76H525L312 523H252ZM1190 76H1240V324L1143 523H981Z','#e7fff8',null,null,{opacity:.043})
  path(g,'M0 80H1240M0 518H1240','none','#9aafa0',2,{opacity:.6})
  let current=0,selected=0,drag=null,viewport=1240
  function pose(t){
    current=clamp(t)
    const x=axis(current)
    aperture.setAttribute('x',x-92)
    enlarged.setAttribute('transform','translate('+x+' 336) scale(1.48 1.15) translate('+(-x)+' -336)')
    lens.setAttribute('transform','translate('+x+' 0)')
    for(const drum of drums)drum.setAttribute('transform','rotate('+(864*current)+')')
    const v=(88+current*20).toFixed(1),near=closest(current)
    art.setAttribute('aria-valuenow',v)
    art.setAttribute('aria-valuetext',v+' MHz'+(Math.abs(freq(near)-current)<.008?', '+stations[near]:''))
    if(viewport<1240)art.setAttribute('viewBox',Math.max(0,Math.min(1240-viewport,x-viewport/2))+' 0 '+viewport+' 602')
  }
  api.resize((w,h)=>{
    viewport=w&&h?Math.max(536,Math.min(1240,w/h*660)):1240
    if(viewport===1240)art.setAttribute('viewBox','0 0 1240 602')
    pose(current)
  })
  function seek(t){selected=closest(t);pose(t)}
  function tune(index,notify=false,span=p.duration*.34){
    selected=Math.max(0,Math.min(count-1,index))
    const a=current,b=freq(selected)
    api.tween(span,t=>{
      pose(a+(b-a)*t*t*(3-2*t))
      if(t===1&&notify)root.dispatchEvent(new CustomEvent('select',{detail:{index:selected},bubbles:true,composed:true}))
    })
  }
  api.on(art,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,from:current,goal:clamp((position(e).x-104)/1032),width:Math.max(1,art.getBoundingClientRect().width)}
    art.setPointerCapture(e.pointerId)
  })
  api.on(art,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    if(Math.abs(e.clientX-drag.x)>3)drag.moved=true
    if(drag.moved)pose(drag.from+(e.clientX-drag.x)/drag.width*1.2)
  })
  api.on(art,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    tune(closest(drag.moved?current:drag.goal),true,drag.moved?350:p.duration*.32)
    drag=null
  })
  api.on(art,'lostpointercapture',()=>{if(drag)tune(selected);drag=null})
  api.on(art,'keydown',e=>{
    const goal={ArrowLeft:selected-1,ArrowRight:selected+1,ArrowDown:selected-1,ArrowUp:selected+1,Home:0,End:count-1,' ':(selected+1)%count}[e.key]
    if(goal==null)return
    e.preventDefault();tune(goal,true)
  })
  tune(Math.round(Number(p.preset)||0),false,0)
  return {seek,play:()=>tune((selected+Math.max(1,Math.floor(count*.56)))%count,false,p.duration)}
}
