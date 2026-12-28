export const meta={
  id:'braided-return',title:'Braided return',kind:'component',ratio:1.55,
  tags:['patch cord','routing','audio','jacks'],
  use:'Select an input by plugging a right-angle interconnect into the side of a recorder.',
  interaction:'Pull the plug to another jack, tap a socket or use the arrow keys to repatch it.',
  defaults:{paper:'#a3b2b5',ink:'#161d1e',accent:'#ea4927',font:'"IBM Plex Mono",monospace',inputs:['MIC','LINE','AUX'],input:1,duration:1460}
}

export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none;touch-action:pan-y;cursor:pointer}svg:focus-visible{outline-offset:-4px;outline-color:var(--ink)}.jack{cursor:grab;touch-action:none}.jack:active{cursor:grabbing}')
  const art=api.svg('svg',{viewBox:'0 0 1100 700',role:'slider',tabindex:0,'aria-label':'Patch input','aria-orientation':'vertical','aria-valuemin':0,'aria-valuemax':2},root)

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

  const labels=['MIC','LINE','AUX'].map((a,i)=>String(p.inputs?.[i]||a).slice(0,12))
  const chrome=metal('br-chrome',['#282b2d','#aaaead','#545954','#e4e6dc','#f3f5ed','#707b7e','#aab0ad','#2e3536'],1,.85)
  const barrel=metal('br-barrel',['#353b3c','#939b9c','#ecf2f1','#bfc4bf','#7b8282','#4e5556','#343a3b','#8f9b9d'])
  const boot=metal('br-boot',['#101415','#555c5c','#363d3e','#242729','#121617','#070a0a','#292d2e'])
  const faces=metal('br-face',['#dae1de','#aeb6b6','#939b9b','#e2e8e4'],.95,.32)
  const shade=S('filter',{id:'br-haze',x:'-50%',y:'-50%',width:'200%',height:'200%'},defs)
  S('feGaussianBlur',{stdDeviation:9},shade)
  const machine=group(art,'rotate(3 736 349)')
  const shell=group(machine)
  // The recorder and cord continue beyond the crop even in tall editorial placements.
  const penumbra=S('linearGradient',{id:'br-shadow',x2:1,y2:0},defs)
  for(const [offset,opacity] of [[0,0],[.6,.09],[1,.44]])S('stop',{offset,'stop-opacity':opacity,'stop-color':'#091214'},penumbra)
  rect(shell,568,-1780,39,4260,0,'url(#br-shadow)')
  rect(shell,601,-1780,1990,4260,0,ink)
  rect(shell,610,-1780,1970,4260,0,chrome)
  rect(shell,619,-1780,1950,4260,0,faces)
  const mill=S('pattern',{id:'br-lathe',width:170,height:11,patternUnits:'userSpaceOnUse'},defs)
  path(mill,'M0 1H170M51 4H123M0 8H153','none','#f8faf5',1.8)
  path(mill,'M67 6H170M0 9H118','none','#555b5b',.8)
  rect(shell,620,-1780,1940,4260,0,'url(#br-lathe)',{opacity:.13})
  rect(shell,645,-1780,214,4260,0,ink)
  rect(shell,649,-1780,2,4260,0,'#939a9a')
  rect(shell,858,-1780,3,4260,0,'#fafdf6')
  rect(shell,1058,-1780,4,4260,0,'#737c7c')
  rect(shell,1062,-1780,3,4260,0,'#f3f6f1')
  const rows=[126,350,574], indicators=[]
  function nut(surface,r,fill,props){
    const points=Array.from({length:6},(_,i)=>[r*Math.cos(i*Math.PI/3),r*Math.sin(i*Math.PI/3)])
    return S('polygon',{points:points.join(' '),fill,...props},surface)
  }
  for(const [i,y] of rows.entries()){
    const hole=group(shell,'translate(752 '+y+')')
    disc(hole,0,3,91,'#555b5a')
    disc(hole,0,0,91,'#0a0d0e')
    disc(hole,0,0,83,chrome)
    disc(hole,0,0,79,'#303335')
    nut(hole,77,chrome,{transform:'rotate('+(i*18-6)+')'})
    disc(hole,0,0,57,'#252828')
    disc(hole,0,0,53,chrome)
    disc(hole,0,0,42,'#0e1111')
    disc(hole,0,0,35,'#535857')
    disc(hole,0,-5,34,'#040607')
    path(hole,'M-27 4L-20 -17L-8 -25L-9 -18L-21 -5Z','#b7a577')
    type(hole,143,10,Math.min(31,225/labels[i].length),ink,labels[i],'start',{'font-weight':700,'letter-spacing':.7})
    indicators.push(rect(hole,134,-30,6,56,1,accent))
  }
  const cords=group(machine,null,{class:'jack'})
  const strokes=[]
  function braid(color,width,attrs={}){
    strokes.push(path(cords,'','none',color,width,attrs))
  }
  // Opposed stepped dashes describe a braided sheath along the changing curve.
  braid('#02090d',55,{transform:'translate(-4 16)',opacity:.35,filter:'url(#br-haze)'})
  braid('#251e1a',56)
  braid(accent,54)
  braid('#120d0c',53,{opacity:.42})
  braid(accent,47)
  braid('#120b08',41,{opacity:.15})
  braid(accent,37)
  for(let n=0;n<10;n++){
    braid('#171313',50-4.8*n,{'stroke-dasharray':'1.8 12','stroke-dashoffset':n*1.35,opacity:.35})
    braid('#ffece2',50-4.8*n,{'stroke-dasharray':'1.1 12.7','stroke-dashoffset':-n*1.35,opacity:.35})
  }
  braid('#fff',13,{opacity:.12})
  const plug=group(machine,null,{class:'jack'})
  const contact=group(plug)
  disc(contact,0,0,41,'#282e2d')
  disc(contact,0,0,34,barrel)
  const hand=group(plug)
  const shadow=group(hand,'translate(-3 11)',{filter:'url(#br-haze)',opacity:.45})
  rect(shadow,-361,-54,439,115,37,'#050909')
  disc(shadow,0,0,80,'#050909')
  path(hand,'M-419 -33L-296 -49H-216V49H-296L-419 33Z',boot,ink,2)
  for(let i=0;i<8;i++){
    const d=32+i*1.68
    rect(hand,-412+i*13,-d,7,d*2,3,'#0e1212')
    rect(hand,-410+i*13,-d+3,4,d*.84,2,'#262b2c')
  }
  rect(hand,-300,-52,39,104,4,barrel)
  rect(hand,-273,-57,8,114,1,ink)
  rect(hand,-266,-61,155,122,8,barrel)
  for(let i=0;i<36;i++)path(hand,'M'+(-260+i*3.97)+' -56v112','none','#212727',1.3,{opacity:.65})
  for(let i=0;i<13;i++)path(hand,'M-262 '+(-53+8.8*i)+'h139','none','#3d4141',1,{opacity:.53})
  rect(hand,-147,-62,21,124,3,accent)
  rect(hand,-125,-61,10,122,2,'#1f2526')
  rect(hand,-115,-63,129,126,9,boot)
  disc(hand,0,2,79,'#121616')
  disc(hand,0,0,75,chrome)
  disc(hand,0,0,70,boot)
  disc(hand,0,0,59,ink,{stroke:'#111414','stroke-width':3})
  disc(hand,0,0,46,'none',{stroke:'#676f70','stroke-width':1.4})
  disc(hand,0,0,21,chrome)
  path(hand,'M-12 8L12 -8','none','#131a1b',5.5)
  rect(hand,-100,-42,7,84,2,accent)
  let current=1,selected=1,held=null
  const nearest=k=>Math.min(2,Math.max(0,Math.round(k)))
  function pose(y,pull,lift){
    current=(y-126)/224
    plug.setAttribute('transform','translate('+(752-pull)+' '+y+')')
    hand.setAttribute('transform','translate('+(-lift*6)+' '+(-lift*21)+') scale('+(1+.056*lift)+')')
    shadow.setAttribute('transform','translate('+(-3-15*lift)+' '+(11+42*lift)+')')
    const x=359-pull-28*lift,z=y-21*lift
    const d='M293 -1940C303 -1110 655 -230 331 -70C48 70 30 608 160 613C'+(x+10)+' 621 '+(x-129)+' '+z+' '+x+' '+z
    for(const cord of strokes)cord.setAttribute('d',d)
    const index=nearest(current)
    indicators.forEach((v,i)=>v.setAttribute('opacity',i===index?1:0))
    art.setAttribute('aria-valuenow',index)
    art.setAttribute('aria-valuetext',labels[index])
  }
  let lastPull=0
  function plugIn(index,notify=false,fromDrag=false){
    selected=nearest(index)
    const from=current,dist=selected-from,x0=lastPull
    api.tween(p.duration*(fromDrag?.38:.77),t=>{
      const u=t*t*(3-2*t),lift=fromDrag?1-u:Math.sin(Math.PI*t)
      const pull=fromDrag?(1-u)*x0:102*lift
      pose(126+(from+dist*u)*224,pull,lift)
      if(t===1&&notify)root.dispatchEvent(new CustomEvent('select',{detail:{index:selected},bubbles:true,composed:true}))
    })
  }
  function seek(t){
    selected=nearest(2*t)
    const lift=Math.abs(Math.sin(t*Math.PI*2))
    pose(126+448*t,lift*102,lift)
  }
  api.on(art,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    const pt=position(e,machine)
    api.stop()
    held={id:e.pointerId,x:pt.x,y:pt.y,base:126+current*224,grab:pt.x<853&&Math.abs(pt.y-(126+current*224))<92}
    art.setPointerCapture(e.pointerId)
  })
  api.on(art,'pointermove',e=>{
    if(e.pointerId!==held?.id||!held.grab)return
    const pt=position(e,machine)
    if(Math.hypot(pt.x-held.x,pt.y-held.y)>5)held.drag=true
    if(!held.drag)return
    lastPull=Math.max(24,Math.min(173,held.x-pt.x+27))
    pose(Math.max(103,Math.min(615,held.base+pt.y-held.y)),lastPull,1)
  })
  api.on(art,'pointerup',e=>{
    if(e.pointerId!==held?.id)return
    const dest=held.drag?nearest(current):nearest((position(e,machine).y-126)/224)
    plugIn(dest,true,!!held.drag)
    held=null
  })
  api.on(art,'lostpointercapture',()=>{if(held)plugIn(selected,false,!!held.drag);held=null})
  api.on(art,'keydown',e=>{
    const goal={ArrowLeft:selected-1,ArrowUp:selected-1,ArrowDown:selected+1,ArrowRight:selected+1,Home:0,End:2,' ':(selected+1)%3}[e.key]
    if(goal==null)return
    e.preventDefault();plugIn(goal,true)
  })
  seek(nearest(Number(p.input)||0)/2)
  return {seek,play:()=>plugIn((selected+1)%3)}
}
