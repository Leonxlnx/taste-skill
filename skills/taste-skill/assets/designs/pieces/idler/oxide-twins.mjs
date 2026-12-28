export const meta={
  id:'oxide-twins',title:'Oxide twins',kind:'component',ratio:1.43,
  tags:['cassette','transport','recording','scrub'],
  use:'Locate a passage on one side of a compact cassette. The tape packs exchange equal lengths of film as the hubs turn.',
  interaction:'Scrub across the shell, tap to cue, or move by one minute with the arrows. Space winds to the other end.',
  defaults:{paper:'#a9b6bb',ink:'#182022',accent:'#f04324',font:'"IBM Plex Mono",monospace',title:'Field notes',side:'A',minutes:30,start:0.285,duration:4100}
}

export function mount(root,p,api){
  const seconds=Math.max(60,Math.round((Number(p.minutes)||30)*60))
  api.css('svg{display:block;width:100%;height:100%;touch-action:pan-y;cursor:ew-resize;user-select:none}svg:focus-visible{outline-offset:-4px;outline-color:var(--ink)}')
  const art=api.svg('svg',{viewBox:'-73 -82 1146 798',tabindex:0,role:'slider','aria-label':'Cassette position, '+p.title,'aria-valuemin':0,'aria-valuemax':seconds},root)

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

  const casing=metal('ox-shell',['#b7bebe','#404849','#677477','#21292b','#939f9e','#242729'],.64,1)
  const chrome=metal('ox-post',['#4d5150','#f4f3e8','#8e8982','#fbfdf8','#202222'],1,.7)
  const resin=metal('ox-resin',['#7f9093','#2a3435','#182427','#647173'],1,.32)
  const shading=metal('ox-glint',['#f0fcff','#e1efef','#202727','#dde9eb','#324043','#abbaac'],1,.5)
  const oxide=metal('ox-film',['#210f0a','#58372b','#2d1f1b','#171211','#452b21','#1e1612'],.8,1)
  const ivory=metal('ox-cog',['#fffcf4','#c4c4bf','#eeebe1','#aaaead'],.5,1)
  const body=group(art,'rotate(-5 500 317)')
  const blur=S('filter',{id:'ox-blur',x:'-20%',y:'-20%',width:'140%',height:'160%'},defs)
  S('feGaussianBlur',{stdDeviation:14},blur)
  rect(body,5,21,1002,635,35,'#0b1216',{opacity:.48,filter:'url(#ox-blur)'})
  rect(body,1,7,1000,634,31,'#151c1e')
  rect(body,0,0,1000,634,31,casing,{stroke:'#233133','stroke-width':3})
  rect(body,9,10,982,612,24,ink,{stroke:'#eff8f5','stroke-width':1.6,'stroke-opacity':.62})
  rect(body,18,18,964,594,23,resin,{opacity:.67})
  for(const x of [0,1000]){
    const rib=group(body,'translate('+x+' 0) scale('+(x?-1:1)+' 1)')
    path(rib,'M13 144H58V36H215V16M214 23V74L113 177H38V395L94 457V507H18M230 608V532L198 500H127V595H60','none','#0f181b',9)
    path(rib,'M16 141H55V33H215V13M217 25V77L115 180H41V394L97 456V510H16M233 608V530L199 497H124V592H59','none','#bdcdca',2.4,{opacity:.6})
    for(let i=0;i<42;i++)rect(rib,12,165+i*5.7,17,2,1,i%3?'#7b8482':'#c6cfc9',{opacity:.48})
    for(let i=0;i<7;i++)rect(rib,53+i*8,72,3,68,1,'#99acaa',{opacity:.4})
    disc(rib,78,547,43,'#101819',{stroke:'#677273','stroke-width':4})
    disc(rib,78,547,36,ivory)
    disc(rib,78,547,24,'#737d7a',{stroke:'#252827','stroke-width':4})
    disc(rib,78,547,13,chrome)
    disc(rib,78,547,5,'#3f4240')
    rect(rib,159,563,53,37,8,'#0c0e0e')
    rect(rib,169,568,29,25,4,chrome)
  }
  path(body,'M35 275Q35 105 205 105H795Q965 105 965 275V332Q965 481 791 481H209Q35 481 35 332Z','#111617','#627173',4)
  path(body,'M290 105H710V466H290Z','#0a0c0e')
  const packs=[]
  for(const x of [301,699]){
    const wheel=group(body,'translate('+x+' 291)')
    disc(wheel,0,0,187,'#263033',{stroke:'#525c5f','stroke-width':3})
    disc(wheel,0,0,179,'#131617')
    const film=group(wheel)
    disc(film,0,0,174,oxide,{stroke:'#090b0b','stroke-width':3})
    for(let i=0;i<44;i++)disc(film,0,0,172-2.6*i,'none',{stroke:i%3===0?'#ab8669':'#0f0b0a','stroke-width':i%6===0?1.9:.9,opacity:.22})
    const strip=path(body,'','none','#542e1b',5)
    const gear=group(wheel)
    disc(gear,1,2,82,'#070909')
    disc(gear,0,0,79,ivory,{stroke:'#a4a8a2','stroke-width':3})
    disc(gear,0,0,69,'none',{stroke:'#767b74','stroke-width':1.9})
    disc(gear,0,0,50,p.paper,{stroke:'#535c5b','stroke-width':6})
    path(gear,'M-49 0A49 49 0 0 1 49 0A53 53 0 0 0 -49 0','#161c1d')
    for(let i=0;i<6;i++){
      const tooth=group(gear,'rotate('+i*60+')')
      path(tooth,'M-11 -54L-8 -31L7 -31L12 -54','#777f7b')
      path(tooth,'M-11 -56L-8 -35L7 -35L11 -56','#e7e7de')
      disc(tooth,0,-61,4.8,i===0?accent:'#8b8b83')
      path(tooth,'M15 -65L24 -48M15 -64L22 -68','#bdbeb9','#949995',2)
    }
    packs.push({gear,film,strip})
  }
  // The head bridge, pressure pad and runs of tape below the transparent shell.
  path(body,'M77 587H922','none','#5b3827',6)
  path(body,'M330 573L408 559L470 583H531L592 559L670 573','none','#b8a373',6)
  rect(body,463,581,74,19,3,'#574643')
  rect(body,461,598,78,5,2,'#dabfb0')
  path(body,'M32 130V47Q32 26 52 26H945Q971 26 971 55V125L922 165H83Z','#0e1011',null,null,{opacity:.56})
  rect(body,84,38,832,91,7,'#eae8df',{stroke:'#d6d7cd','stroke-width':3})
  rect(body,89,44,86,79,3,ink)
  type(body,132,107,64,'#f2f2eb',String(p.side||'A').slice(0,1),'middle',{'font-weight':700})
  rect(body,192,103,549,3,1,ink)
  const title=String(p.title||'').slice(0,38)
  type(body,193,91,Math.min(41,820/Math.max(1,title.length)),ink,title,'start',{'font-weight':600})
  rect(body,757,44,154,79,3,accent)
  type(body,834,98,42,ink,'C'+Math.round(seconds/30),'middle',{'font-weight':700})
  const ruler=group(body,'translate(500 290)')
  rect(ruler,-99,-39,198,79,30,'#819192',{opacity:.21,stroke:'#e6f4f6','stroke-width':3})
  for(let i=-9;i<=9;i++)rect(ruler,i*9.5-1,-29,2,i%3?7:13,0,'#e5e9df')
  const hand=path(ruler,'M-7 -12H7L0 -22Z',accent)
  const counter=type(ruler,0,21,31,'#f7f4e9','', 'middle',{'letter-spacing':3})
  path(body,'M47 451L185 153H270L133 451ZM156 451L294 153H313L174 451ZM706 450L855 148H897L752 450Z',shading,null,null,{opacity:.13})
  path(body,'M88 615L142 485Q145 471 163 471H837Q854 471 858 485L912 615Z',resin,'#111819',5,{opacity:.89})
  path(body,'M95 611L147 487Q149 476 164 476H836Q848 476 853 487L905 611','none','#a9b9ba',2)
  for(let k=0;k<8;k++)path(body,'M'+(161-2*k)+' '+(490+k*4)+'H'+(839+2*k),'none',k%2?'#0c1517':'#9daaaa',1.7,{opacity:.5})
  for(const x of [270,392,608,730]){
    const oval=x===392||x===608
    rect(body,x-26,538,52,oval?41:51,oval?12:26,'#050b0a',{stroke:'#96a3a0','stroke-width':3})
    rect(body,x-21,542,42,oval?31:41,oval?8:21,p.paper,{opacity:.8})
  }
  for(const [x,y,a] of [[38,37,34],[962,37,62],[38,592,73],[962,592,28],[500,508,51]]){
    const screw=group(body,'translate('+x+' '+y+') rotate('+a+')')
    disc(screw,0,0,25,'#101616',{stroke:'#89928e','stroke-width':1.4})
    disc(screw,0,0,17,chrome)
    path(screw,'M-10 0H10M0 -10V10','none','#101515',5)
  }
  path(body,'M155 633H415L423 610H577L585 633H845','none','#141818',5)
  rect(body,180,617,185,17,4,'#1b2020')
  rect(body,635,617,185,17,4,'#1b2020')
  let value=0,held=null
  function seek(t){
    const before=value
    value=clamp(t)
    const elapsed=Math.round(value*seconds), time=String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(elapsed%60).padStart(2,'0')
    counter.textContent=time
    hand.setAttribute('transform','translate('+(value*171-85.5)+' 0)')
    art.setAttribute('aria-valuenow',elapsed)
    art.setAttribute('aria-valuetext',time)
    // Equal-area wind. Angular travel is proportional to the change in pack radius.
    packs.forEach(({gear,film,strip},i)=>{
      const r=Math.sqrt(84**2+(174**2-84**2)*(i?value:1-value))
      gear.setAttribute('transform','rotate('+(i?(84-r)*12:(r-174)*12)+')')
      film.setAttribute('transform','scale('+(r/174)+')')
      const a=Math.atan2(256,-223)+Math.acos((r-40)/Math.hypot(223,256))
      const x=Math.cos(a),y=Math.sin(a)
      strip.setAttribute('d','M'+(301+r*x)+' '+(291+r*y)+'L'+(78+x*40)+' '+(547+y*40)+'A40 40 0 0 0 78 587')
      if(i)strip.setAttribute('transform','translate(1000 0) scale(-1 1)')
    })
    if(before!==value)root.dispatchEvent(new CustomEvent('position',{detail:{value},bubbles:true,composed:true}))
  }
  function wind(to,duration){
    const from=value
    api.tween(duration,t=>seek(from+(to-from)*t*t*(3-2*t)))
  }
  const cue=e=>clamp((position(e,body).x-94)/812)
  api.on(art,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();held={id:e.pointerId,x:e.clientX,from:value,at:cue(e)}
    art.setPointerCapture(e.pointerId)
  })
  api.on(art,'pointermove',e=>{
    if(e.pointerId!==held?.id)return
    if(Math.abs(e.clientX-held.x)>2)held.drag=true
    if(held.drag)seek(held.from+cue(e)-held.at)
  })
  api.on(art,'pointerup',e=>{
    if(held?.id!==e.pointerId)return
    if(!held.drag)wind(cue(e),440)
    held=null
  })
  api.on(art,'lostpointercapture',()=>{held=null})
  api.on(art,'keydown',e=>{
    const jump=60/seconds
    const to={ArrowLeft:value-jump,ArrowRight:value+jump,ArrowDown:value-jump,ArrowUp:value+jump,Home:0,End:1,' ':value>.5?0:1}[e.key]
    if(to==null)return
    e.preventDefault();wind(clamp(to),e.key===' '?p.duration:180)
  })
  seek(Number(p.start)||0)
  return {seek,play:()=>wind(value>.7?0:1,p.duration)}
}
