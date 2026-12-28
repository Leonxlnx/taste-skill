export const meta={
  id:'field-caddy',title:'Field caddy',kind:'component',ratio:1.415,
  tags:['portable','cassette','eject','recorder'],
  use:'Reveal the removable tape in a milled aluminum field recorder with a smoked inspection window.',
  interaction:'Pull up the ribbed handle or tap the recorder to eject. Push back to load. Enter, Space and the vertical arrows operate the drawer.',
  defaults:{paper:'#9ba8ac',ink:'#182022',accent:'#e5422a',font:'"IBM Plex Mono",monospace',model:'FR–2',stock:'TYPE I',caption:'North pier',open:false,duration:1260}
}

export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;cursor:pointer;user-select:none;touch-action:pan-y}svg:focus-visible{outline-offset:-4px;outline-color:var(--ink)}.pull{touch-action:none;cursor:ns-resize}')
  const art=api.svg('svg',{viewBox:'0 0 1240 874',tabindex:0,role:'button','aria-label':'Open tape drawer'},root)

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

  const white='#edece2'
  const aluminium=metal('fc-alu',['#cdd4d4','#f2f4ef','#d6dbd6','#b0b9ba','#d4d7d2'],.98,.33)
  const frame=metal('fc-frame',['#aab0b1','#545e5d','#b6c0bf','#f0f3f1','#8c9391','#383f40','#606c6c'],1,0)
  const edge=metal('fc-edge',['#bac2c4','#484f52','#15191a','#0d0f10'])
  const clasp=metal('fc-clasp',['#6b7576','#171b1c','#414847','#141919'])
  const plastic=metal('fc-plastic',['#373e40',ink,'#080b0c','#495052'],1,.4)
  const glint=metal('fc-glass',['#b3c8cc','#5a7177','#2d383b','#5b6868'],.68,1)
  const reel=metal('fc-roll',['#5e3b2b','#241713','#473329','#271811'],.9,.55)
  const striations=S('pattern',{id:'fc-brushed',width:116,height:9,patternUnits:'userSpaceOnUse'},defs)
  path(striations,'M0 .5H116M34 4H94M0 8H55','none','#fff',1.2)
  path(striations,'M0 3H116M57 7H116','none','#4e5556',.82)
  const grille=S('pattern',{id:'fc-grille',width:18,height:20,patternUnits:'userSpaceOnUse'},defs)
  for(const [x,y] of [[4.5,4.75],[13.5,14.75]]){
    disc(grille,x,y+1.5,4.4,'#f8f8f4')
    disc(grille,x,y,4.4,'#687071')
    disc(grille,x,y+.35,3.8,ink)
  }
  const shade=S('filter',{id:'fc-blur',x:'-20%',y:'-25%',width:'150%',height:'160%'},defs)
  S('feGaussianBlur',{stdDeviation:17},shade)
  const chassis=group(art,'rotate(-5 620 437)')
  const body=group(chassis)
  const strap='M1058 434C1188 394 1187 529 1132 618C1087 693 1017 687 1029 572'
  path(body,strap,'none','#0c1517',29)
  path(body,strap,'none','#343a3b',19)
  path(body,strap,'none','#090f11',15,{'stroke-dasharray':'1.8 4.2'})
  path(body,strap,'none','#eef3ea',2,{opacity:.35,'stroke-dasharray':'9 10'})
  rect(body,124,103,980,575,51,'#071215',{filter:'url(#fc-blur)',opacity:.5})
  rect(body,97,82,995,580,46,ink)
  rect(body,101,83,989,575,43,frame)
  rect(body,99,69,990,575,41,'#12181a')
  rect(body,104,75,980,560,39,plastic)
  rect(body,420,81,649,547,23,'#0e1113')
  for(const x of [454,724,989]){
    rect(body,x,82,32,494,8,frame)
    rect(body,x+11,82,8,500,2,'#303a3a')
  }
  const drawer=group(body,null,{class:'pull'})
  rect(drawer,437,50,612,493,23,'#071113')
  rect(drawer,441,52,604,488,20,frame)
  rect(drawer,450,59,586,465,11,ink)
  const tape=group(drawer,'translate(464 82)')
  rect(tape,0,0,558,366,19,'#131617',{stroke:'#6f7e80','stroke-width':3})
  rect(tape,6,6,546,353,16,plastic)
  rect(tape,24,24,510,290,11,white)
  rect(tape,24,24,510,87,9,accent)
  rect(tape,24,90,510,19,0,accent)
  rect(tape,24,113,510,6,0,accent)
  const name=String(p.caption||'').slice(0,32)
  type(tape,45,82,Math.min(39,626/Math.max(1,name.length)),ink,name,'start',{'font-weight':700})
  type(tape,510,83,49,ink,'A','end',{'font-weight':700})
  rect(tape,42,146,474,146,69,'#171c1c')
  for(const x of [157,401]){
    const hub=group(tape,'translate('+x+' 219)')
    disc(hub,0,0,71,reel)
    for(let i=0;i<8;i++)disc(hub,0,0,69-i*2.7,'none',{stroke:'#806657','stroke-width':1,opacity:.38})
    disc(hub,0,0,44,white)
    disc(hub,0,0,26,ink)
    for(let i=0;i<6;i++)rect(hub,-4,-27,8,9,1,white,{transform:'rotate('+(i*60+17)+')'})
  }
  for(let i=0;i<13;i++)rect(tape,239+i*6.5,180,2,i%3?7:15,0,white)
  const stock=String(p.stock||'').slice(0,12)
  type(tape,279,248,Math.min(20,143/Math.max(1,stock.length)),white,stock)
  for(const [x,y] of [[15,14],[543,14],[15,350],[543,350]])disc(tape,x,y,6,frame)
  path(tape,'M104 363L129 322H429L454 363Z',edge)
  for(const x of [177,249,309,381])disc(tape,x,344,11,'#111819')
  // An actual opening leaves the moving cassette and both guide rails visible.
  const fascia='M140 69H414V626H140Q98 626 98 584V111Q98 69 140 69Z'
  const door='M421 69H1047Q1089 69 1089 111V584Q1089 626 1047 626H421ZM518 222Q486 222 486 254V345Q486 377 518 377H968Q1000 377 1000 345V254Q1000 222 968 222Z'
  for(const plate of [fascia,door]){
    path(body,plate,aluminium,'#f5f8f2',3,{'fill-rule':'evenodd'})
    path(body,plate,'url(#fc-brushed)',null,null,{opacity:.114,'fill-rule':'evenodd'})
  }
  rect(body,110,90,16,513,7,'#c3cacc')
  rect(body,113,92,3,510,2,'#eff3ee')
  rect(body,147,122,222,308,22,'url(#fc-grille)')
  const model=String(p.model||'').slice(0,14)
  type(body,141,557,Math.min(78,364/Math.max(1,model.length)),ink,model,'start',{'font-weight':700,'letter-spacing':-2.8})
  rect(body,145,581,221,6,1,ink)
  rect(body,145,581,55,6,1,accent)
  rect(body,477,212,532,175,40,'none',{stroke:'#f9fff9','stroke-width':5})
  rect(body,484,220,518,158,30,glint,{opacity:.29})
  rect(body,484,220,518,158,30,'none',{stroke:ink,'stroke-width':12})
  path(body,'M522 370L596 227H702L629 370ZM660 370L734 227H751L677 370ZM874 370L948 227H964L890 370Z','#fff',null,null,{opacity:.13})
  path(body,'M502 258Q502 237 527 237H961','none','#b8cbd0',3,{opacity:.53})
  rect(body,455,425,570,5,2,'#8e9897')
  rect(body,455,430,570,2,1,'#e6edec')
  // A continuous strip of knurling acts as the purchase for the door.
  for(let i=0;i<13;i++){
    rect(body,466,471+i*7,512,3,1,'#949e9c')
    rect(body,466,473+i*7,512,2,1,'#f1f3ea')
  }
  rect(body,986,471,35,87,3,accent)
  for(const x of [142,1050])for(const y of [106,589]){
    const screw=group(body,'translate('+x+' '+y+') rotate('+(x+y)*.13+')')
    disc(screw,0,1.8,11,'#f6f7ef')
    disc(screw,0,0,11,'#7f8784')
    disc(screw,0,0,9,frame)
    rect(screw,-7,-1.7,14,3.4,1,ink)
  }
  const grip=group(drawer,'translate(435 29)')
  rect(grip,0,0,614,46,12,clasp)
  rect(grip,14,3,586,7,3,'#656c6a')
  for(let i=0;i<47;i++)rect(grip,21+i*12.3,17,5,21,2,'#0a0e10')
  const top=group(body,null,{class:'pull'})
  rect(top,438,21,611,116,8,'transparent')
  path(body,'M716 146L742 123L768 146ZM717 152H767V159H717Z',ink)
  let amount=0,destination=0,hold=null
  function pose(t){
    const before=amount
    amount=clamp(t)
    body.setAttribute('transform','translate(620 437) scale('+(1-.138*amount)+') translate(-620 '+(-366+amount*116)+')')
    drawer.setAttribute('transform','translate(0 '+(-231*amount)+')')
    art.setAttribute('aria-expanded',amount>.5)
    art.setAttribute('aria-label',(amount>.5?'Close':'Open')+' tape drawer')
    if(before!==amount)root.dispatchEvent(new CustomEvent('position',{detail:{value:amount},bubbles:true,composed:true}))
  }
  function seek(t){destination=t>.5?1:0;pose(t)}
  function slide(to,notify){
    destination=to
    const a=amount
    api.tween(p.duration*(.33+.67*Math.abs(to-a)),t=>{
      const u=t*t*(3-2*t)
      const travel=to?1-(1-u)**1.85:u
      pose(a+(to-a)*travel)
      if(t===1&&notify)root.dispatchEvent(new CustomEvent('select',{detail:{index:to},bubbles:true,composed:true}))
    })
  }
  api.on(art,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    hold={id:e.pointerId,y:position(e,chassis).y,start:amount}
    art.setPointerCapture(e.pointerId)
  })
  api.on(art,'pointermove',e=>{
    if(e.pointerId!==hold?.id)return
    const dy=hold.y-position(e,chassis).y
    if(Math.abs(dy)>6)hold.moved=true
    if(hold.moved)pose(hold.start+dy/186)
  })
  api.on(art,'pointerup',e=>{
    if(e.pointerId!==hold?.id)return
    slide(hold.moved?+(amount>.5):1-destination,true)
    hold=null
  })
  api.on(art,'lostpointercapture',()=>{if(hold)slide(destination,false);hold=null})
  api.on(art,'keydown',e=>{
    const next={ArrowDown:0,ArrowUp:1,Enter:1-destination,' ':1-destination}[e.key]
    if(next==null)return
    e.preventDefault();if(!e.repeat)slide(next,true)
  })
  seek(p.open?1:0)
  return {seek,play:()=>slide(1-destination,false)}
}
