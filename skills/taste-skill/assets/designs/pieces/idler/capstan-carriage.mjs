export const meta={
  id:'capstan-carriage',title:'Capstan carriage',kind:'component',ratio:1.65,
  tags:['tape head','cutaway','playback','mechanical'],
  use:'Show how one play key raises a tape head and pivots the traction roller against the capstan.',
  interaction:'Press anywhere on the mechanism or use Space or Enter to engage it. Press again to park both parts.',
  defaults:{paper:'#1e2324',ink:'#080d0e',accent:'#fa492c',font:'"IBM Plex Mono",monospace',engraving:'4.76 cm/s',engaged:false,duration:1340}
}

export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;cursor:pointer;touch-action:manipulation;user-select:none}svg:focus-visible{outline-offset:-4px;outline-color:var(--accent)}')
  const art=api.svg('svg',{viewBox:'0 -5 1100 720',role:'button',tabindex:0,'aria-label':'Engage tape head and pinch roller'},root)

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

  const alloy=metal('ca-alloy',['#555b5d','#eef1ef','#a5aba9','#697170','#454d4f','#b7bfbe','#494f50'],.88,1)
  const edge=metal('ca-edge',['#333839','#85918e','#e1e4dc','#7c827f','#f2f4ef','#969b9a','#474b4a'],1,0)
  const spindle=metal('ca-spindle',['#252829','#c4c6c1','#e9edec','#626d70','#1f2629','#bfc9c9','#f7f9f8'],1,.7)
  const dark=metal('ca-dark',['#676f71','#252a2b','#111618','#3a4143'],.45,1)
  const brown=metal('ca-pad',['#835b47','#a67a5e','#583f35','#b8876e'],1,.18)
  const film=metal('ca-tape',['#6e3626','#cf8c5a','#592e1e','#d78961','#572f1f'],1,0)
  const plate=group(art)
  function boss(g,x,y,r,s=0){
    const base=group(g,'translate('+x+' '+y+')')
    disc(base,2,5,r+1,ink)
    disc(base,0,0,r,alloy)
    disc(base,0,0,r*.78,'#222829')
    disc(base,0,0,r*.65,spindle)
    path(base,'M'+(-r*.47)+' 0H'+r*.47,'none',ink,r*.2,{transform:'rotate('+s+')'})
  }
  // Carrier rails, the capstan bearing and two return springs sit below the moving assembly.
  for(const x of [239,458]){
    rect(plate,x-21,290,42,317,21,ink,{stroke:'#454d4e','stroke-width':3})
    rect(plate,x-9,307,18,285,8,edge)
    for(let i=0;i<17;i++)path(plate,'M'+(x-14)+' '+(477+i*6)+'l28 8','none',i%2?'#8f9999':'#c3c6c4',4)
  }
  path(plate,'M613 0H1017V126L959 200H563V46Z',ink,'#4e5657',2)
  path(plate,'M625 0V52L576 101V184H948L1006 120V0','none','#50585b',2)
  for(let i=0;i<9;i++)rect(plate,613,48+i*12,68,6,3,'#454e50')
  disc(plate,800,162,136,dark,{stroke:'#111515','stroke-width':4})
  disc(plate,800,162,117,ink,{stroke:'#646c6d','stroke-width':2})
  disc(plate,800,162,99,alloy)
  disc(plate,800,162,90,dark)
  disc(plate,800,162,74,ink)
  disc(plate,800,162,65,spindle,{stroke:'#cdcfcc','stroke-width':2})
  const drive=group(plate)
  for(let i=0;i<4;i++)disc(drive,800,115,5,'#282a2b',{transform:'rotate('+i*90+' 800 162)'})
  disc(plate,800,162,27,'none',{stroke:'#626764','stroke-width':3})
  disc(plate,800,162,23,edge)
  disc(plate,800,162,5,'#a2a3a1')
  for(const x of [115,987]){
    const guide=group(plate,'translate('+x+' 278)')
    disc(guide,0,6,58,ink)
    disc(guide,0,0,51,alloy)
    disc(guide,0,0,44,'#4c5150')
    disc(guide,0,0,36,spindle)
    boss(guide,0,0,24,x*.14)
    rect(plate,x-15,357,30,86,14,ink,{stroke:'#575e5e','stroke-width':2})
    boss(plate,x,388,13,x*.23)
  }
  // A spring-loaded felt pressure pad bears on the oxide when the head rises.
  path(plate,'M61 113H209L276 158H448L496 121H571','none','#121719',19)
  path(plate,'M61 107H209L276 152H448L496 115H571','none',alloy,13)
  for(const [x,y,a] of [[121,108,44],[523,116,-9],[960,66,21],[999,590,7]])boss(plate,x,y,28,a)
  const felt=group(art)
  rect(felt,282,149,156,52,5,edge)
  rect(felt,298,180,124,39,4,brown)
  for(let i=0;i<21;i++)rect(felt,304+i*5.5,184,1,29,0,'#2f1813',{opacity:.33})
  const tape=path(art,'M64 2290V278A51 51 0 0 1 115 227H987A51 51 0 0 1 1038 278V2290','none',film,8)
  const stripe=path(art,'','none','#ffdab2',1.9,{'stroke-dasharray':'22 158',opacity:.8})
  const head=group(art)
  rect(head,185,305,351,150,29,ink)
  rect(head,186,296,344,146,24,alloy,{stroke:'#eef1ef','stroke-width':2})
  rect(head,196,307,324,124,16,dark)
  for(const x of [238,477])boss(head,x,363,29,x*.3)
  path(head,'M267 405V289Q267 231 360 231Q453 231 453 289V405Z',edge,ink,4)
  path(head,'M275 401V290Q275 241 360 241Q445 241 445 290V401Z','#222828','#caccc8',2)
  path(head,'M288 385V289Q288 254 352 251V305H332V385ZM431 385V289Q431 254 368 251V305H388V385Z',spindle)
  rect(head,347,234,25,60,2,'#443e36')
  rect(head,358,234,3,69,0,'#ece8d7')
  for(let i=0;i<11;i++)rect(head,322,315+i*6,76,5,2,brown)
  const stroke=group(head)
  path(stroke,'M288 427H431L456 480H512V536H205V480H262Z',dark,ink,4)
  const pedal=group(head,'translate(212 479)')
  rect(pedal,0,13,293,76,9,ink)
  rect(pedal,0,4,293,76,9,'#692924')
  rect(pedal,0,0,293,72,8,accent)
  path(pedal,'M9 3H282','none','#fff',3,{opacity:.44})
  for(let i=0;i<10;i++)rect(pedal,22+i*6,12,2.4,48,1,ink,{opacity:.46})
  path(pedal,'M101 18V54L133 36Z',ink)
  const caption=String(p.engraving||'').slice(0,20)
  type(pedal,205,44,Math.min(22,203/Math.max(1,caption.length)),ink,caption,'middle',{'font-weight':700})
  const lever=group(art,'translate(540 408)')
  const arm=group(lever)
  path(arm,'M-41 -53Q-69 -20 -45 39Q-18 83 63 48L164 38L263 76V-78L164 -38L63 -48Z',alloy,ink,5)
  rect(arm,44,-19,131,38,19,ink)
  const link=path(art,'','none','#141717',41,{'stroke-linecap':'round'})
  const rim=path(art,'','none',spindle,33,{'stroke-linecap':'round'})
  boss(lever,0,0,43,82)
  const roller=group(arm,'translate(266 0)')
  disc(roller,3,9,127,ink,{opacity:.67})
  disc(roller,0,0,122,dark,{stroke:'#8c9795','stroke-width':3})
  disc(roller,0,0,112,'#141819')
  for(let i=0;i<6;i++)disc(roller,0,0,109-i*4,'none',{stroke:'#393c3b','stroke-width':1.2})
  disc(roller,0,0,83,alloy)
  disc(roller,0,0,75,'#242a2a')
  const fly=group(roller)
  for(let i=0;i<6;i++){
    const spoke=group(fly,'rotate('+i*60+')')
    disc(spoke,0,-55,14,ink,{stroke:'#565e5e','stroke-width':2})
    disc(spoke,0,-56,10,i?'#131819':accent)
  }
  boss(roller,0,0,34,32)
  let tNow=0,active=false
  function seek(t,requested=t>.5){
    const before=tNow
    tNow=clamp(t)
    const v=Math.min(1,tNow/.72),phase=v*v*(3-2*v)
    const angle=26-38.37*phase
    const down=127*(1-phase)
    head.setAttribute('transform','translate(0 '+down+')')
    felt.setAttribute('transform','translate(0 '+(6+phase*2)+')')
    arm.setAttribute('transform','rotate('+angle+')')
    const rod='M480 '+(402+down)+'L'+(540+114*Math.cos(angle*Math.PI/180))+' '+(408+114*Math.sin(angle*Math.PI/180))
    link.setAttribute('d',rod)
    rim.setAttribute('d',rod)
    const travel=Math.max(0,(tNow-.72)/.28)
    drive.setAttribute('transform','rotate('+(-280*travel)+' 800 162)')
    fly.setAttribute('transform','rotate('+(149*travel)+')')
    stripe.setAttribute('d',tape.getAttribute('d'))
    stripe.setAttribute('stroke-dashoffset',-318*travel)
    active=!!requested
    art.setAttribute('aria-pressed',tNow>.5)
    if(before!==tNow)root.dispatchEvent(new CustomEvent('position',{detail:{value:tNow},bubbles:true,composed:true}))
  }
  function change(target,notify=false){
    const from=tNow,to=target?1:0
    api.tween(p.duration*(target?1:.6),s=>{
      seek(from+(to-from)*s,target)
      if(s===1&&notify)root.dispatchEvent(new CustomEvent('select',{detail:{index:to},bubbles:true,composed:true}))
    })
  }
  api.on(art,'click',()=>change(!active,true))
  api.on(art,'keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)change(!active,true)}})
  seek(p.engaged?1:0)
  return {seek,play:()=>change(!active)}
}
