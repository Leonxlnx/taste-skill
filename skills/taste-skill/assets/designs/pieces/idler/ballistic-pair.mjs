export const meta={
  id:'ballistic-pair',title:'Ballistic pair',kind:'component',ratio:2.16,
  tags:['stereo','VU meter','balance','audio'],
  use:'Compare the two channel levels of a constant test tone with a sine and cosine pan law.',
  interaction:'Move a finger across both meters to pan. Tap a channel to favor it, double-tap to center or press the arrows, Home or End. Space centers the pair.',
  defaults:{paper:'#454949',ink:'#171b1c',accent:'#d4321d',font:'"IBM Plex Mono",monospace',channels:['L','R'],balance:0.36,duration:3200}
}

export function mount(root,p,api){
  api.css('svg{width:100%;height:100%;display:block;cursor:ew-resize;touch-action:pan-y;user-select:none}svg:focus-visible{outline-offset:-4px;outline-color:var(--accent)}')
  const art=api.svg('svg',{viewBox:'0 0 1240 550',role:'slider',tabindex:0,'aria-label':'Stereo balance','aria-valuemin':-100,'aria-valuemax':100},root)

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

  const bezel=metal('vu-outer',['#bac0c0','#7e8383','#282e2f','#131616','#080a0b'],.25,1)
  const lip=metal('vu-lip',['#070808','#070808','#242a2c','#a0a9a7'],.15,1)
  const card=metal('vu-card',['#b7b29f','#f6eed5','#f8f2dd','#ede7cf','#d4cdb0'],.12,1)
  const base=metal('vu-base',['#4d5150','#292c2b','#111414','#111313'])
  const pin=metal('vu-pin',['#f7f6f1','#5d6363','#9da39f','#f2f1e9','#46494b'],.6,1)
  const pi=Math.PI, origin=369
  function polar(db,r){
    const a=angle(db)*pi/180
    return [294+r*Math.sin(a),origin-r*Math.cos(a)]
  }
  function angle(gain){return -46+gain*63}
  function arc(low,high,r){
    return 'M'+polar(low,r)+' A'+r+' '+r+' 0 0 1 '+polar(high,r)
  }
  function meter(i){
    const unit=group(art)
    rect(unit,3,14,587,430,19,'#000',{opacity:.32})
    rect(unit,0,6,588,428,19,'#0d1010')
    rect(unit,0,0,588,428,19,bezel)
    rect(unit,4,4,580,419,16,ink)
    rect(unit,17,17,554,339,12,lip)
    rect(unit,24,24,540,325,8,card)
    rect(unit,25,25,538,324,9,'none',{stroke:'#0b0c0d','stroke-opacity':.25,'stroke-width':6})
    path(unit,arc(0,1.42,267),'none',ink,4)
    path(unit,arc(1,1.42,269),'none',accent,11)
    path(unit,arc(0,1,234),'none',ink,2)
    for(let n=0;n<=50;n++){
      const v=n/50
      path(unit,'M'+polar(v,234)+'L'+polar(v,n%5?229:219),'none',ink,n%5?1.6:2.5)
      if(n%10===0){
        const [x,y]=polar(v,203)
        type(unit,x,y+5,16,ink,n*2,'middle',{transform:'rotate('+angle(v)+' '+x+' '+y+')'})
      }
    }
    const marks=[-20,-10,-7,-5,-3,-2,-1,0,1,2,3]
    for(const db of [-20,-15,-12,-10,-9,-8,-7,-6,-5,-4,-3,-2,-1,0,.5,1,1.5,2,2.5,3]){
      const gain=10**(db/20),main=marks.includes(db),tint=db<0?ink:accent
      path(unit,'M'+polar(gain,266)+'L'+polar(gain,main?246:255),'none',tint,main?3.2:1.75)
      if(main){
        const [x,y]=polar(gain,298)
        type(unit,x,y+8,db===0?32:22,tint,Math.abs(db),'middle',{'font-weight':700,transform:'rotate('+angle(gain)+' '+x+' '+y+')'})
      }
    }
    const [maxX,maxY]=polar(1.11,206)
    type(unit,maxX,maxY+5,17,ink,'%')
    type(unit,78,134,30,ink,'−')
    type(unit,520,148,30,accent,'+')
    type(unit,293,251,43,ink,'VU','middle',{'font-weight':600,'letter-spacing':1})
    type(unit,294,276,12,ink,'dB','middle',{'letter-spacing':2})
    const gate=S('clipPath',{id:'vu-gate-'+i},defs)
    rect(gate,25,25,538,307,6,'white')
    const hand=group(group(unit,null,{'clip-path':'url(#vu-gate-'+i+')'}))
    path(hand,'M302 351L298 34L304 34L309 350Z','#473722',null,null,{opacity:.19})
    path(hand,'M289 361L292 40L295 40L298 361Z','#0a0c0d')
    path(hand,'M294 40L295 40L296 312L294 312Z','#313231')
    path(unit,'M24 325H185L216 295Q222 289 230 289H358Q366 289 372 295L403 325H564V350H24Z',base,'#101212',2)
    path(unit,'M31 326H184L217 296Q223 290 231 290H357Q366 290 371 296L402 326H558','none','#818483',2)
    path(unit,'M27 27H168L68 324H26ZM183 27H209L109 324H84ZM494 28H561V105L492 324H390Z','#fff',null,null,{opacity:.12})
    path(unit,'M25 25H561V90Q335 124 25 160Z','#fff',null,null,{opacity:.075})
    path(unit,'M28 29H558','none','#fff',2.2,{opacity:.63})
    const lab=String(p.channels?.[i]||['L','R'][i]).slice(0,8)
    type(unit,294,402,Math.min(31,225/lab.length),'#d0d6d4',lab,'middle',{'font-weight':600})
    for(const x of [44,544]){
      const adjuster=group(unit,'translate('+x+' 389) rotate('+(i*32+x*.07)+')')
      disc(adjuster,0,0,17,'#070909',{stroke:'#383c3c','stroke-width':1.4})
      disc(adjuster,0,0,12,pin)
      rect(adjuster,-10,-2.25,20,5,1,'#111414')
    }
    return {hand,unit}
  }
  const [left,right]=[meter(0),meter(1)]
  let stacked=false,held=null,balance=0
  api.resize((w,h)=>{
    stacked=w<1.17*h
    art.setAttribute('viewBox',stacked?'0 0 684 992':'0 0 1240 530')
    left.unit.setAttribute('transform',stacked?'translate(48 43)':'translate(25 44)')
    right.unit.setAttribute('transform',stacked?'translate(48 506)':'translate(627 44)')
    art.setAttribute('aria-orientation',stacked?'vertical':'horizontal')
    art.style.cursor=stacked?'ns-resize':'ew-resize'
  })
  function seek(t){
    const before=balance
    balance=clamp(t)
    const pan=Math.round(200*balance-100)
    art.setAttribute('aria-valuenow',pan)
    art.setAttribute('aria-valuetext',pan?Math.abs(pan)+' percent '+(pan<0?'left':'right'):'Centered')
    for(const [meter,gain] of [[left,Math.cos(balance*pi/2)],[right,Math.sin(balance*pi/2)]]){
      meter.hand.setAttribute('transform','rotate('+angle(gain*1.382)+' 294 '+origin+')')
    }
    if(before!==balance)root.dispatchEvent(new CustomEvent('position',{detail:{value:balance},bubbles:true,composed:true}))
  }
  function move(t){
    const a=balance,b=clamp(t)
    api.tween(480,u=>seek(a+(b-a)*(u===1?1:1-Math.exp(-6.3*u)*(Math.cos(8*u)+.78*Math.sin(8*u)))))
  }
  function read(e){
    const {x,y}=position(e)
    // A horizontal swipe on stacked touch screens leaves vertical page scrolling available.
    if(stacked&&e.pointerType==='touch'&&e.type==='pointermove')return clamp((x-65)/554)
    return clamp(stacked?(y-92)/805:(x-94)/1052)
  }
  api.on(art,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    held=e.pointerId
    art.setPointerCapture(held)
    move(read(e))
  })
  api.on(art,'pointermove',e=>{if(held===e.pointerId){api.stop();seek(read(e))}})
  api.on(art,'lostpointercapture',()=>{held=null})
  api.on(art,'dblclick',()=>move(.5))
  api.on(art,'keydown',e=>{
    const v={Home:0,End:1,ArrowLeft:balance-.05,ArrowRight:balance+.05,ArrowUp:balance+(stacked?-.05:.05),ArrowDown:balance+(stacked?.05:-.05),' ':.5}[e.key]
    if(v==null)return
    e.preventDefault()
    if(e.repeat){api.stop();seek(v)}else move(v)
  })
  seek(+p.balance||0)
  return {seek,play(){
    const a=balance
    api.tween(p.duration,t=>{
      const phase=t*3,k=Math.min(2,Math.floor(phase)),s=phase-k
      const keys=[a,.042,.958,.5]
      seek(keys[k]+(keys[k+1]-keys[k])*(1-Math.cos(pi*s))*.5)
    })
  }}
}
