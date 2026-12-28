export const meta={
  id:'folded-baffle',title:'Folded baffle',kind:'component',ratio:1.415,
  tags:['loudspeaker','cutaway','acoustics','horn'],
  use:'Trace a rear-loaded horn from the magnet of a full-range driver, past two internal folds and out through the flared mouth.',
  interaction:'Trace the duct with a finger or use the arrows. Tap the speaker or press Space to send a pulse along the air path.',
  defaults:{paper:'#adc2b6',ink:'#251b18',accent:'#ffd95c',font:'"IBM Plex Mono",monospace',wood:'#965035',mark:'H–12',duration:3200}
}

export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;cursor:pointer;touch-action:pan-y;user-select:none}svg:focus-visible{outline-offset:-4px;outline-color:var(--ink)}.duct{touch-action:none;cursor:crosshair}')
  const art=api.svg('svg',{viewBox:'0 0 1160 822',tabindex:0,role:'slider','aria-label':'Acoustic path through the folded horn','aria-valuemin':0,'aria-valuemax':100},root)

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

  const wood=p.wood
  const edge=metal('fb-edge',['#dbaf7a','#ebc999','#bc875a','#ddb27d'],.2,1)
  const walnut=metal('fb-wood',['#593121',wood,'#56281b',wood,'#533124'],1,.18)
  const hollow=metal('fb-cavity',['#37241c',ink,'#41271e',ink,'#513023'],1,.9)
  const cone=metal('fb-cone',['#66645c','#393738','#1a1b1b','#2d2b2a','#69625a'],1,.36)
  const steel=metal('fb-steel',['#444543','#bdbdb0','#f4e3ba','#8c8a7b','#343432'])
  const lining=S('pattern',{id:'fb-veneer',patternUnits:'userSpaceOnUse',width:106,height:249},defs)
  for(let n=0;n<29;n++){
    const x=n*3.86-2,d=Math.sin(.21*n)*7
    path(lining,'M'+x+' 0Q'+(x+d)+' 63 '+x+' 125T'+x+' 249','none',n%4?'#341a11':'#e2a56d',.54+n%4*.34,{opacity:.19})
  }
  const shade=S('filter',{id:'fb-shadow',x:'-50%',y:'-70%',width:'220%',height:'270%'},defs)
  S('feGaussianBlur',{stdDeviation:14},shade)
  path(art,'M114 763L780 778L1010 681L414 695Z','#18120e',null,null,{filter:'url(#fb-shadow)',opacity:.43})
  const front=group(art,'translate(790 126) skewY(-20)')
  rect(front,0,0,230,632,0,walnut)
  rect(front,0,0,230,632,0,'url(#fb-veneer)')
  rect(front,9,13,212,372,5,'#181619',{opacity:.45})
  rect(front,7,398,202,215,4,'#150f0b')
  rect(front,14,407,188,198,2,hollow)
  path(front,'M14 407L89 458H202V406ZM202 606L159 577H14V606Z','#0a0806',null,null,{opacity:.64})
  const driver=group(front,'translate(115 194) scale(.645 1)')
  disc(driver,0,0,159,ink,{stroke:'#916746','stroke-width':3})
  disc(driver,0,0,150,cone)
  disc(driver,0,0,142,'#141413')
  disc(driver,0,0,127,cone)
  disc(driver,0,0,110,'#090a0a')
  const diaphragm=group(driver)
  disc(diaphragm,0,0,103,cone)
  for(let i=0;i<13;i++)disc(diaphragm,0,0,98-i*4,'none',{stroke:'#0b0c0b','stroke-width':2,opacity:.44})
  disc(diaphragm,0,0,49,'#131412')
  disc(diaphragm,0,0,43,steel)
  disc(diaphragm,0,0,37,'#242527')
  for(let j=0;j<8;j++){
    const screw=group(driver,'rotate('+j*45+')')
    disc(screw,0,145,5.9,steel)
    rect(screw,-4,144,8,2,0,ink)
  }
  const mark=String(p.mark||'').slice(0,16)
  type(front,114,373,Math.min(18,204/Math.max(1,mark.length)),'#f3d9b6',mark,'middle',{'letter-spacing':1.7})
  path(art,'M156 126L386 42H1020L790 126Z',walnut,'#754029',1.8)
  for(let i=0;i<24;i++)path(art,'M'+(157+i*9.5)+' '+(126-i*3.45)+'q185 '+(Math.sin(i*.48)*7)+' 321 0t311 0','none',i%3?ink:'#e19a5e',1.2,{opacity:.22})
  const cut=group(art)
  rect(cut,156,126,634,632,0,hollow)
  rect(cut,172,140,610,598,0,'url(#fb-veneer)',{opacity:.42})
  // End grain is visible only on the sawn faces of the plywood dividers.
  function plywood(d){
    path(cut,d,edge,ink,3)
    path(cut,d,'url(#fb-veneer)',null,null,{opacity:.48})
    path(cut,d,'none','#f8dbaf',1.3,{opacity:.73})
  }
  path(cut,'M171 279V526L269 476V201H228ZM529 149V438L604 383V148ZM374 292V485L417 436V268ZM184 742H777V660L331 689Z',ink,null,null,{opacity:.49})
  path(cut,'M465 430V145H531V422L514 444H486Z',walnut)
  plywood('M469 139H516V411L507 423H479L469 413Z')
  path(cut,'M326 293L372 269L397 272V487L423 518H777V554L378 567L338 525Z',walnut)
  plywood('M315 305L336 277H366V498Q366 537 418 537H790V557Q639 580 398 581Q315 581 315 508Z')
  plywood('M586 153H781V198H650L607 269H537V238Z')
  plywood('M610 375H780V531H553L610 466Z')
  plywood('M156 126H790V151H196L181 166V581L284 733H790V758H156Z')
  for(let i=0;i<4;i++)path(cut,'M'+(161+i*5)+' 750V'+(131+i*5)+'H790','none','#613e2c',1,{opacity:.5})
  // Sectioned motor, basket and voice coil.
  path(cut,'M645 305L769 192H790V415H769L645 335Z',cone,ink,3)
  path(cut,'M672 311L776 212V394L672 323Z','#aea497')
  path(cut,'M682 309L781 225V388L682 321Z',ink)
  rect(cut,638,263,58,98,6,steel)
  rect(cut,646,258,37,110,5,'#16191b')
  for(let i=0;i<6;i++)rect(cut,684+i*4,291,3,44,1,'#c4854a')
  path(cut,'M780 152V210M780 392V530','none',edge,20)
  // Use one sampled centerline for arc length, wavefronts and hit testing.
  const points=[{x:636,y:311,s:0}]
  function bezier(a,b,c,d,x,y){
    const from=points.at(-1)
    for(let i=1;i<=26;i++){
      const t=i/26,u=1-t,prev=points.at(-1)
      const X=from.x*u**3+3*a*u*u*t+3*c*u*t*t+x*t**3
      const Y=from.y*u**3+3*b*u*u*t+3*d*u*t*t+y*t**3
      points.push({x:X,y:Y,s:prev.s+Math.hypot(X-prev.x,Y-prev.y)})
    }
  }
  bezier(572,311,563,317,563,379)
  bezier(563,471,558,485,486,485)
  bezier(414,485,416,461,416,383)
  bezier(416,226,425,209,335,209)
  bezier(246,209,248,241,248,369)
  bezier(248,566,245,652,418,652)
  bezier(674,652,863,652,1097,652)
  const total=points.at(-1).s
  const route=points.map(({x,y},i)=>(i?'L':'M')+x+' '+y).join('')
  path(cut,route,'none',accent,2.4,{'stroke-dasharray':'4 7',opacity:.68})
  const trail=path(cut,route,'none',accent,3.8,{'stroke-linecap':'round'})
  const fronts=Array.from({length:12},()=>path(cut,'','none',accent,3.2,{'stroke-linecap':'round'}))
  path(cut,route,'none','transparent',72,{class:'duct'})
  let tNow=0,held=null
  function seek(t){
    tNow=clamp(t)
    const s=tNow*total
    trail.setAttribute('stroke-dasharray',s+' '+(total+1))
    fronts.forEach((g,j)=>{
      const d=s-j*14
      if(d<0){g.setAttribute('opacity',0);return}
      let k=1
      while(k<points.length-1&&points[k].s<d)k++
      const a=points[k-1],b=points[k],u=clamp((d-a.s)/(b.s-a.s))
      const x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u
      const r=15+36*d/total+46*clamp((x-802)/260)*clamp((y-605)/35)
      g.setAttribute('d','M0 '+(-r)+'Q'+(.57*r)+' 0 0 '+r)
      g.setAttribute('transform','translate('+x+' '+y+') rotate('+(Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI)+')')
      g.setAttribute('opacity',(1-j/12)**1.17)
    })
    diaphragm.setAttribute('transform','translate('+(Math.sin(30*tNow)*6*Math.exp(-tNow*6))+' 0)')
    art.setAttribute('aria-valuenow',Math.round(100*tNow))
  }
  function locate(e){
    const {x,y}=position(e)
    let nearest=Infinity,best=0
    for(const a of points){
      const delta=(x-a.x)**2+(y-a.y)**2
      if(delta<nearest){nearest=delta;best=a.s}
    }
    return best/total
  }
  const play=()=>api.tween(p.duration,seek)
  api.on(art,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();held={id:e.pointerId,x:e.clientX,y:e.clientY}
    art.setPointerCapture(e.pointerId)
  })
  api.on(art,'pointermove',e=>{
    if(held?.id!==e.pointerId)return
    if(Math.hypot(e.clientX-held.x,e.clientY-held.y)>3)held.drag=true
    if(held.drag)seek(locate(e))
  })
  api.on(art,'pointerup',e=>{if(held?.id===e.pointerId){if(!held.drag)play();held=null}})
  api.on(art,'lostpointercapture',()=>{held=null})
  api.on(art,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();play();return}
    const target={Home:0,End:1,ArrowRight:tNow+.04,ArrowUp:tNow+.04,ArrowLeft:tNow-.04,ArrowDown:tNow-.04}[e.key]
    if(target==null)return
    e.preventDefault();api.stop();seek(target)
  })
  seek(.89)
  return {seek,play}
}
