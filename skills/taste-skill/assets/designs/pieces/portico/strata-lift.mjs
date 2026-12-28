export const meta={
  id:'strata-lift',title:'Strata lift',kind:'component',ratio:1.32,
  tags:['axonometric','architecture','photography','section','building'],
  use:'Cut into four storeys of an axonometric model to see the interior reference behind each facade.',
  interaction:'Press a facade to open that floor. Drag vertically along the lift shaft, or use Up, Down, Home and End.',
  defaults:{images:['@rooms/1','@rooms/2','@rooms/6','@rooms/3'],spaces:['Entry gallery','Reading room','Tea room','Upper landing'],
    paper:'#bdcee0',ink:'#142e36',accent:'#fff9e7',screen:'#62868a',duration:5400}
}

export function mount(root,p,api){
  api.css(`
    .block{display:block;width:100%;height:100%;user-select:none;touch-action:pan-y}
    .facade{cursor:pointer;outline:0}
    .facade .choice{opacity:0}
    .facade:focus-visible .choice,.facade:hover .choice{opacity:1}
    .shaft{cursor:ns-resize;touch-action:none}
  `)
  const {svg}=api,{paper,ink,accent,screen}=p
  const scene=svg('svg',{class:'block',viewBox:'-76 -544 898 685','aria-label':'Four-storey section model'},root)
  const defs=svg('defs',{},scene)
  const group=(g,transform,props)=>svg('g',{transform,...props},g)
  const path=(g,d,fill='none',stroke=ink,sw=1,opacity=1)=>svg('path',{d,fill,stroke,'stroke-width':sw,opacity,'stroke-linejoin':'round'},g)
  const rect=(g,x,y,width,height,fill,stroke=ink,sw=1)=>svg('rect',{x,y,width,height,fill,stroke,'stroke-width':sw},g)
  const point=(x,y,z=0)=>[x+.87*y,x*.178-y*.352-z]
  const front=(x,y,z)=>`matrix(1 .178 0 1 ${point(x,y,z).join(' ')})`
  const flank=(x,y,z)=>`matrix(.87 -.352 0 1 ${point(x,y,z).join(' ')})`
  const flat=(x,y,z)=>`matrix(1 .178 .87 -.352 ${point(x,y,z).join(' ')})`
  const W=497,D=246,B=55,extension=154,total=4*B+extension
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
  const floor=(g,x,y,z,w,d,t,colour=accent)=>{
    const a=point(x,y,z),b=point(x+w,y,z),c=point(x+w,y+d,z),e=point(x,y+d,z)
    path(g,`M${a}L${e}L${c}L${b}Z`,colour,ink,1.3)
    path(g,`M${a}L${b}v${t}L${point(x,y,z-t)}Z`,colour,ink,1.1)
    path(g,`M${b}L${c}v${t}L${point(x+w,y,z-t)}Z`,screen,ink,1.1)
  }
  const shade=svg('linearGradient',{id:'st-grey',x1:0,x2:0,y1:0,y2:1},defs)
  for(const [offset,v] of [[0,.66],[.22,.04],[.7,.02],[1,.38]]){
    svg('stop',{offset,'stop-opacity':v,'stop-color':ink},shade)
  }
  const fins=svg('pattern',{id:'st-fins',width:11,height:12,patternUnits:'userSpaceOnUse'},defs)
  rect(fins,0,0,11,12,ink,'none');rect(fins,1,0,5,12,screen,'none');rect(fins,1,0,1.7,12,accent,'none')
  const louvers=svg('pattern',{id:'st-rib',width:10,height:6,patternUnits:'userSpaceOnUse'},defs)
  rect(louvers,0,0,10,6,screen,'none')
  path(louvers,'M0 1H10','none',ink,2);path(louvers,'M0 3H10','none',accent,.85)
  // The footprint, shallow plinth and projecting entry steps share one projection.
  const ground=group(scene,flat(0,0,0))
  path(ground,'M0 0H497L690 -115H145Z',ink,'none',0,.22)
  path(ground,'M497 246L690 132V-115L497 0Z',ink,'none',0,.22)
  for(const x of [0,76,421,497])path(ground,`M${x} -74V310`,'none',ink,.8,.54).setAttribute('stroke-dasharray','7 5')
  for(const y of [0,246])path(ground,`M-90 ${y}H590`,'none',ink,.8,.54)
  for(let i=0;i<5;i++)floor(scene,37,-68+i*11,i*2,139,17,2.4)
  floor(scene,-11,-12,10,W+22,D+24,10)
  const floors=[]
  for(let level=0;level<4;level++){
    const name=String(p.spaces?.[level%p.spaces?.length]||meta.defaults.spaces[level])
    const layer=group(scene,null,{class:'facade',tabindex:'0',role:'button','aria-label':name})
    const side=group(layer,flank(W,0,0))
    const panel=rect(side,0,-B,D,B,screen)
    const vent=rect(side,9,-B,D-21,B-7,'url(#st-fins)')
    const brace=path(side,'','none',ink,1.6)
    const shaft=rect(side,D-88,-B,70,B,accent)
    const aperture=rect(side,D-82,-B,58,B,ink)
    const cabin=rect(side,D-80,-B,54,30,'url(#st-rib)')
    const glass=group(layer,front(0,0,0))
    const well=rect(glass,0,-B,W,B,ink)
    const clip=svg('clipPath',{id:'st-photo-'+level},defs)
    const crop=rect(clip,11,-B,W-22,B,ink,'none')
    const interior=group(glass,null,{'clip-path':'url(#st-photo-'+level+')'})
    const photo=svg('image',{x:10,y:-B,width:W-20,height:B+extension,preserveAspectRatio:'xMidYMid slice'},interior)
    if(p.images?.length)photo.setAttribute('href',p.images[level%p.images.length])
    const vignette=rect(interior,10,-B,W-20,B,'url(#st-grey)','none')
    const screenFront=group(glass)
    const privacy=rect(screenFront,10,-B,W-20,B,'url(#st-fins)')
    const horizon=rect(screenFront,10,-B,W-20,7,'url(#st-rib)')
    const posts=[0,12,113,383,W-18,W-6].map((x,i)=>rect(glass,x,-B,i===0||i===5?6:i===1||i===4?4:2.4,B,i===0||i===5?accent:ink,ink,.95))
    const rail=group(glass)
    path(rail,`M0 -21H${W}M0 -16H${W}`,'none',ink,2.5)
    path(rail,`M0 -22H${W}`,'none',accent,1)
    for(let i=0;i<31;i++){
      const x=3+(W-6)*i/30
      path(rail,`M${x} -21V0`,'none',ink,1.5)
    }
    const slab=group(layer)
    floor(slab,-8,-11,0,W+16,D+19,10.5)
    const lip=group(slab,front(-8,-11,0))
    path(lip,`M0 7H${W+16}`,'none',ink,.78)
    for(let x=15;x<W;x+=60)path(lip,`M${x} 0v7`,'none',ink,.8)
    const focus=path(lip,`M6 4H${W+10}`,'none',ink,3)
    focus.setAttribute('class','choice');focus.removeAttribute('opacity')
    const hit=rect(glass,0,-B,W,B,'transparent','none')
    const trigger=rect(side,D-92,-B,80,B,'transparent','none');trigger.setAttribute('class','shaft')
    floors.push({layer,panel,vent,brace,shaft,aperture,cabin,well,crop,photo,vignette,screenFront,privacy,horizon,posts,slab,hit,trigger})
  }
  // Draw the roof last so the parapet actually conceals the service penetrations.
  const roof=group(scene,`translate(0 ${-total-10})`)
  const tar=group(roof,flat(0,0,0))
  rect(tar,3,3,W-6,D-6,paper)
  for(let x=15;x<W-8;x+=28)path(tar,`M${x} 7V${D-7}`,'none',ink,.77,.34)
  for(let y=8;y<D-6;y+=40)path(tar,`M10 ${y}H${W-6}`,'none',ink,.66,.35)
  path(tar,'M60 86H367L335 34H20Z',ink,'none',0,.26)
  floor(roof,49,67,13,258,109,13)
  const sky=group(roof,flat(49,67,13))
  rect(sky,5,6,248,97,screen)
  for(let i=0;i<10;i++){
    rect(sky,9+i*24.3,11,20.8,87,paper)
    path(sky,`M${9+i*24.3} 11v70l21 -58V11Z`,accent,'none')
  }
  floor(roof,356,121,50,100,92,50)
  floor(roof,351,116,55,110,102,5)
  const house=group(roof,front(356,121,50))
  rect(house,7,10,86,33,'url(#st-rib)')
  const wall=group(roof,flank(456,121,50))
  rect(wall,11,7,28,43,ink);rect(wall,13,9,24,41,screen)
  for(const x of [30,469]){
    const q=point(x,214,0),r=point(x,214,39)
    path(roof,`M${q}L${r}`,'none',ink,2)
  }
  floor(roof,-6,-10,5,W+13,5,5)
  let state=[0,1,0,0],active=1,selected=1,grab=null
  function pose(weights){
    state=weights;active=weights.indexOf(Math.max(...weights))
    let z=10
    floors.forEach((f,i)=>{
      const t=weights[i],H=B+extension*t,gap=H-10.5
      f.layer.setAttribute('transform',`translate(0 ${-z})`)
      f.layer.setAttribute('aria-pressed',String(i===active))
      for(const node of [f.panel,f.vent,f.shaft,f.aperture,f.well,f.crop,f.vignette,f.privacy,...f.posts,f.hit,f.trigger]){
        node.setAttribute('y',-gap);node.setAttribute('height',gap)
      }
      f.brace.setAttribute('d',`M0 ${-gap}L145 0M0 0L145 ${-gap}M0 -21H${D}M0 -16H${D}`)
      f.cabin.setAttribute('y',-gap*.5-15)
      f.photo.setAttribute('y',-gap*.5-(B+extension)*.5)
      f.horizon.setAttribute('y',-gap+5)
      f.screenFront.setAttribute('opacity',1-Math.min(1,t*1.16))
      f.slab.setAttribute('transform',`translate(0 ${-H})`)
      z+=H
    })
  }
  function announce(index){
    if(selected===index)return
    selected=index
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function open(index){
    const from=state.slice(),j=clamp(index,0,3)
    announce(j)
    api.tween(750,t=>{
      const q=t*t*t*(10+t*(-15+6*t))
      pose(from.map((v,i)=>v*(1-q)+(j===i?q:0)))
    })
  }
  floors.forEach(({layer,trigger},i)=>{
    api.on(layer,'click',e=>{if(e.target!==trigger)open(i===active?(i+1)%4:i)})
    api.on(layer,'keydown',e=>{
      const j={ArrowUp:active+1,ArrowRight:active+1,ArrowDown:active-1,ArrowLeft:active-1,Home:0,End:3,' ':i,Enter:i}[e.key]
      if(typeof j!=='number')return
      e.preventDefault()
      const v=clamp(j,0,3)
      open(v);floors[v].layer.focus({preventScroll:true})
    })
    api.on(trigger,'pointerdown',e=>{
      if(grab||e.button!==0)return
      api.stop();trigger.setPointerCapture(e.pointerId)
      grab={id:e.pointerId,y:e.clientY,start:active,moved:false}
    })
    api.on(trigger,'pointermove',e=>{
      if(grab?.id!==e.pointerId)return
      const d=grab.y-e.clientY
      if(!grab.moved&&Math.abs(d)<4)return
      grab.moved=true
      const k=scene.getScreenCTM()?.a||1
      const v=clamp(grab.start+d/(k*95),0,3)
      pose(floors.map((_,j)=>Math.max(0,1-Math.abs(j-v))))
    })
    api.on(trigger,'pointerup',e=>{
      if(grab?.id!==e.pointerId)return
      open(grab.moved?active:i);grab=null
    })
    api.on(trigger,'lostpointercapture',()=>{if(grab){grab=null;open(active)}})
  })
  api.resize((w,h)=>{
    const a=w/Math.max(1,h)
    scene.setAttribute('viewBox',a<1.1?'-38 -553 855 733':'-76 -539 898 722')
  })
  pose(state)
  function seek(t){
    const v=t*3,a=Math.min(2,Math.floor(v)),u=clamp((v-a-.12)/.77,0,1)
    const k=a+.5-.5*Math.cos(Math.PI*u)
    pose(floors.map((_,i)=>Math.max(0,1-Math.abs(i-k))))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
