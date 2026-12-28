export const meta={
  id:'runout-arc',title:'Runout arc',kind:'component',ratio:1.425,
  tags:['vinyl','track list','tonearm','music'],
  use:'Cue tracks by touching the etched bands on a record. The stylus follows a fixed-length pivot arc to each lead-in.',
  interaction:'Touch a groove or drag the headshell to cue a track. The arrows move between cuts. Space lifts the arm for the next track.',
  defaults:{paper:'#3646a3',ink:'#0b0c11',accent:'#dff643',font:'"Archivo",sans-serif',album:'Downswell',tracks:['Shell','Distant bell','Ferry','Amber room','Dry dock'],track:1,duration:1900}
}

export function mount(root,p,api){
  const tracks=(Array.isArray(p.tracks)&&p.tracks.length?p.tracks:meta.defaults.tracks).slice(0,8).map(String)
  const n=tracks.length
  api.css('svg{display:block;width:100%;height:100%;cursor:crosshair;touch-action:pan-y;user-select:none}svg:focus-visible{outline-offset:-4px;outline-color:var(--accent)}.cartridge{cursor:grab;touch-action:none}.cartridge:active{cursor:grabbing}')
  const art=api.svg('svg',{viewBox:'0 0 1240 874',tabindex:0,role:'slider','aria-label':'Select a cut on '+p.album,'aria-valuemin':1,'aria-valuemax':n},root)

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

  const pi=Math.PI, cx=408,cy=445,px=1001,py=185,L=578
  const gap=247/n
  const silver=metal('ra-silver',['#535960','#cad0d1','#f4f3ec','#929598','#383e43','#d2d7d4','#4a5358'],.72,1)
  const tube=metal('ra-tube',['#252c33','#84898c','#eff2f1','#bfc4c6','#74797c','#393f43','#16191d'])
  const rubber=metal('ra-rubber',['#101113','#52565b','#303640','#07090a','#303438'])
  const black=metal('ra-black',['#0d0e12','#282930',ink,'#08090c'],1,1)
  const blur=S('filter',{id:'ra-blur',x:'-50%',y:'-50%',width:'200%',height:'200%'},defs)
  S('feGaussianBlur',{stdDeviation:9},blur)
  const platter=group(art,'translate('+cx+' '+cy+')')
  disc(platter,6,25,497,'#040418',{filter:'url(#ra-blur)',opacity:.62})
  disc(platter,0,9,494,'#25272c')
  disc(platter,0,0,494,silver,{stroke:'#111217','stroke-width':3})
  disc(platter,0,0,489,'#383d44')
  for(let i=0;i<3;i++){
    const r=485-i*7.5
    disc(platter,0,0,r,'none',{stroke:silver,'stroke-width':5.4,'stroke-dasharray':(11-i*3)+' '+(4-i*.4),'stroke-dashoffset':i*1.7})
  }
  disc(platter,0,0,466,ink)
  disc(platter,0,0,452,black,{stroke:'#373c43','stroke-width':4})
  const highlight=disc(platter,0,0,0,'none',{stroke:'#c7c9dc','stroke-opacity':.095})
  for(let i=0;i<n;i++){
    const r=431-i*gap
    disc(platter,0,0,r,'none',{stroke:'#4b4e56','stroke-width':1})
    for(let j=2.1;j<gap-5.3;j+=2.8){
      disc(platter,0,0,r-j,'none',{stroke:'#b6b9c9','stroke-width':1.26,'stroke-opacity':.105+.064*Math.sin(j*3.1+i)})
    }
    disc(platter,0,0,r-gap+5.3,'none',{stroke:'#4d5156','stroke-width':1.6})
  }
  for(const angle of [26,206,105,285]){
    const sheen=group(platter,'rotate('+angle+')',{opacity:angle%180===26?.92:.45})
    // Tapered bands of reflected light across a circular lacquer surface.
    for(let i=0;i<14;i++){
      const a=.39-i*.026,q=Math.sin(a),z=Math.cos(a)
      const sector='M'+(q*445)+' '+(-z*445)+'A445 445 0 0 0 '+(-q*445)+' '+(-z*445)+'L'+(-q*155)+' '+(-z*155)+'A155 155 0 0 1 '+(q*155)+' '+(-z*155)+'Z'
      path(sheen,sector,'#d7e0f2',null,null,{opacity:.014})
    }
  }
  disc(platter,0,0,166,'none',{stroke:'#797d85','stroke-width':1.2})
  disc(platter,0,0,161,'none',{stroke:'#020408','stroke-width':4})
  const vinyl=group(platter)
  path(vinyl,'M0 -183A183 183 0 1 1 -179 0A174 174 0 1 1 0 176A166 166 0 1 1 166 0','none','#acb3bc',.9,{opacity:.43})
  disc(vinyl,0,0,154,accent,{stroke:ink,'stroke-width':3})
  disc(vinyl,0,0,143,'none',{stroke:ink,'stroke-width':1.3,opacity:.34})
  const album=String(p.album||'').slice(0,28)
  type(vinyl,0,-59,Math.min(47,355/Math.max(1,album.length)),ink,album,'middle',{'font-weight':900,'letter-spacing':-1.6})
  const print=group(vinyl,'translate(0 0)')
  for(let i=-6;i<=6;i++){
    const y=i*5
    for(const sign of [-1,1]){
      const x=sign*(49+18*Math.sin(i*.65))
      path(print,'M'+(sign*132)+' '+y+'H'+x,'none',ink,3.8)
    }
  }
  const trackPrint=type(vinyl,0,76,27,ink,'','middle',{'font-weight':700})
  type(vinyl,0,111,14,ink,'33 ⅓   •   STEREO','middle',{'letter-spacing':1.4,'font-weight':700})
  disc(platter,0,3,17,'#17191b')
  disc(platter,0,0,15,silver)
  disc(platter,0,0,9,tube)
  const pivot=group(art,'translate('+px+' '+py+')')
  disc(pivot,4,13,121,'#030517',{opacity:.56,filter:'url(#ra-blur)'})
  disc(pivot,0,0,118,rubber)
  disc(pivot,0,0,108,silver)
  disc(pivot,0,0,100,ink)
  disc(pivot,0,0,92,rubber)
  for(let i=0;i<6;i++)disc(pivot,0,101,4,'#0c1012',{transform:'rotate('+(i*60+17)+')'})
  const shadow=path(art,'','none','#05040b',34,{filter:'url(#ra-blur)',opacity:.67})
  const arm=group(pivot)
  rect(arm,-212,-23,746,46,15,ink)
  rect(arm,-210,-21,746,42,12,tube)
  rect(arm,-195,-63,98,126,9,rubber)
  for(let i=0;i<17;i++)rect(arm,-190+i*5,-61,2,122,1,'#0c0e0f')
  rect(arm,-119,-67,17,134,3,tube)
  rect(arm,76,-24,24,48,2,rubber)
  rect(arm,96,-22,4,44,0,accent)
  rect(arm,416,-24,35,48,3,rubber)
  for(let i=0;i<8;i++)rect(arm,421+i*3,-23,1,46,0,'#939a9b')
  rect(arm,455,-26,14,52,2,tube)
  const cartridge=group(arm,'translate('+L+' 0) rotate(17)',{class:'cartridge'})
  path(cartridge,'M-136 53V-3L-55 -41H16L43 -22V18L19 37H-57Z',rubber,'#0c0f12',3)
  path(cartridge,'M-121 32L-46 -15H14V14H-46Z',ink)
  for(let i=0;i<5;i++)rect(cartridge,-65+i*15,-18,8,36,4,'#53575b')
  rect(cartridge,-7,-43,26,86,3,accent)
  for(const y of [-27,27]){
    disc(cartridge,-22,y,8,silver)
    rect(cartridge,-27,y-1.5,10,3,0,ink)
  }
  path(cartridge,'M-17 -36L-1 -116Q3 -126 22 -121L40 -114L15 -34Z',tube,ink,2)
  disc(pivot,0,0,70,silver,{stroke:ink,'stroke-width':5})
  disc(pivot,0,0,58,rubber)
  disc(pivot,0,0,39,silver)
  disc(pivot,0,0,31,ink)
  rect(pivot,-19,-3,38,6,2,silver,{transform:'rotate(-28)'})
  let radius=431,selected=0,turn=0,hold=null
  const radiusFor=i=>431-(i+.275)*gap
  const indexFor=r=>Math.min(n-1,Math.max(0,Math.floor((431-r)/gap)))
  function pose(r,rotation,lift=0){
    radius=Math.max(184.1,Math.min(431,r))
    turn=rotation
    const index=indexFor(radius),D=Math.hypot(px-cx,py-cy)
    const a=Math.atan2(cy-py,cx-px)-Math.acos((D*D+L*L-radius*radius)/(2*L*D))
    arm.setAttribute('transform','rotate('+(a*180/pi)+')')
    shadow.setAttribute('d','M'+(px+12)+' '+(py+18)+'L'+(px+L*Math.cos(a)+14+lift*17)+' '+(py+L*Math.sin(a)+18+lift*22))
    vinyl.setAttribute('transform','rotate('+turn+')')
    highlight.setAttribute('r',431-(index+.5)*gap)
    highlight.setAttribute('stroke-width',gap-6)
    const now=(index+1)+'   '+tracks[index].slice(0,25)
    trackPrint.textContent=now
    trackPrint.setAttribute('font-size',Math.min(28,391/now.length))
    art.setAttribute('aria-valuenow',index+1)
    art.setAttribute('aria-valuetext',tracks[index])
  }
  function cue(index,notify=false,span=p.duration){
    selected=Math.min(n-1,Math.max(0,index))
    const a=radius,b=radiusFor(selected),start=turn,end=Math.floor(start/360+1.25)*360
    api.tween(span,t=>{
      const u=clamp((t-.05)/.72)
      pose(a+(b-a)*u*u*(3-2*u),start+(end-start)*(.5-.5*Math.cos(t*pi)),Math.sin(t*pi))
      if(t===1&&notify)root.dispatchEvent(new CustomEvent('select',{detail:{index:selected},bubbles:true,composed:true}))
    })
  }
  function seek(t){
    selected=indexFor(431-247*t)
    pose(431-247*t,t*720)
  }
  const distance=e=>{const {x,y}=position(e);return Math.hypot(x-cx,y-cy)}
  api.on(art,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();hold={id:e.pointerId,r:distance(e),start:turn}
    art.setPointerCapture(e.pointerId)
  })
  api.on(art,'pointermove',e=>{
    if(e.pointerId!==hold?.id)return
    const r=distance(e)
    if(Math.abs(r-hold.r)>5)hold.drag=true
    if(hold.drag)pose(r,hold.start+(hold.r-r)*.45,1)
  })
  api.on(art,'pointerup',e=>{
    if(e.pointerId!==hold?.id)return
    const r=distance(e)
    cue(!hold.drag&&r<160?(selected+1)%n:indexFor(r),true,p.duration*.6)
    hold=null
  })
  api.on(art,'lostpointercapture',()=>{if(hold)cue(selected);hold=null})
  api.on(art,'keydown',e=>{
    const goal={ArrowLeft:selected-1,ArrowUp:selected-1,ArrowRight:selected+1,ArrowDown:selected+1,Home:0,End:n-1,' ':(selected+1)%n}[e.key]
    if(goal==null)return
    e.preventDefault();cue(goal,true,p.duration*.58)
  })
  selected=Math.min(n-1,Math.max(0,Math.round(Number(p.track)||0)))
  pose(radiusFor(selected),0)
  return {seek,play:()=>cue((selected+Math.max(1,Math.floor(n/2)))%n)}
}
