export const meta={
  id:'crane-marionette', title:'Crane marionette', kind:'component',
  tags:['character animation','inverse kinematics','illustration','rigging'],
  use:'Pose a cut-paper crane. The bent leg keeps both segments at a fixed length while the neck follows the head.',
  interaction:'Pull the rings at the temple or ankle. Tab selects a joint and the arrows nudge it. Space hides the rig and Escape resets the pose.',
  ratio:1.39, defaults:{paper:'#ce362b',ink:'#211e23',accent:'#fff7dd',guide:'#8effe2',duration:2850}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none} .grip{cursor:grab;touch-action:none;outline:none} .grip:active{cursor:grabbing} .grip:focus-visible .hoop,.grip:hover .hoop{stroke-width:6} .hidden{opacity:0} .grip:focus-visible,.grip:hover{opacity:1}')
  const s=api.svg('svg',{viewBox:'0 0 886 650',role:'group','aria-label':'Pose the crane'},root)
  const {ink,accent,guide}=p
  const path=(d,fill=ink,g=s,extra={})=>api.svg('path',{d,fill,...extra},g)
  const disk=(cx,cy,r,fill,g=s)=>api.svg('circle',{cx,cy,r,fill},g)
  const stroke=(d,color,width,g=s)=>path(d,'none',g,{stroke:color,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'})
  const pose=(g,x,y,a=0)=>g.setAttribute('transform','translate('+x+' '+y+') rotate('+a+')')
  const q=(x,a,b)=>Math.max(a,Math.min(x,b))
  const ground=path('M241 600Q500 593 750 600Q450 606 241 600')
  ground.setAttribute('opacity','.35')
  path('M524 339L548 348L543 463L537 581Q538 589 556 593L572 596L514 593L437 597Q470 589 522 584L530 473L522 459Z')
  path('M527 583Q462 583 462 588L529 588M515 593L458 602L520 596')
  disk(535,461,10,ink)
  const leg=stroke('',ink,12)
  const shin=stroke('',ink,8)
  const knuckle=disk(0,0,10,ink)
  const toes=api.svg('g',{},s)
  path('M-3 -8Q-4 0 -18 3L-78 20L-18 10L-63 35L-3 10L-26 35L2 12L27 17L4 2L3 -9Z',ink,toes)
  const neck=path('',accent)
  const bib=path('')
  const throat=path('',accent)
  const head=api.svg('g',{},s)
  path('M-33 -5L-210 62L-101 39L-30 20L3 15Z',ink,head)
  path('M-38 1L-205 61L-30 12Z','#ceaf76',head)
  path('M-54 1C-35 -37 18 -34 39 -5L28 21Q-14 40 -54 1Z',ink,head)
  path('M-41 -11C-23 -31 10 -32 26 -20L31 -9L-8 -9Z',accent,head)
  path('M-44 -9Q-19 -34 8 -20Q-11 -7 -44 -9Z','#ff8271',head)
  path('M-11 0Q31 -31 58 -12Q48 -13 21 9Z',accent,head)
  disk(-30,0,6,'#ebc584',head)
  disk(-31,-1,3.8,ink,head)
  disk(-32,-2,1.3,accent,head)
  // Large secondary feathers sit over the thin, separate tail primaries.
  path('M487 275Q600 218 704 288Q784 339 833 390Q810 392 747 370L810 407Q772 415 713 389L774 426Q728 429 669 405L714 431Q588 437 532 384Z')
  path('M327 300Q344 253 431 239Q543 215 651 283L781 352L706 345L749 370L641 361Q508 446 383 386Q321 355 327 300Z',accent)
  path('M397 398Q441 411 522 400L533 412Q483 431 413 411Z',ink,s,{opacity:.19})
  const wing=api.svg('g',{},s)
  for(let i=0;i<8;i++){
    const x=679+10*i,y=400-8*i
    path('M395 301Q525 '+(425-i*10)+' '+x+' '+y+'Q574 '+(277-i*8)+' 437 264Z',ink,wing)
    path('M445 311Q546 '+(383-i*9)+' '+(x-10)+' '+(y-3)+'Q590 '+(321-i*8)+' 444 298Z',accent,wing)
  }
  path('M361 308C422 186 580 247 669 305L619 299L664 319L598 315L637 338L578 326L600 347L548 339L569 355Q413 359 361 308Z',accent,wing)
  for(let i=0;i<6;i++)path('M'+(431+i*20)+' '+(309-i*7)+'q33 28 81 24q-53 8 -81 -24',ink,wing,{opacity:.45})
  const hinges=api.svg('g',{'pointer-events':'none'},s)
  const rigLine=stroke('',guide,1.65,hinges)
  rigLine.setAttribute('stroke-dasharray','6 5')
  const joint=(x,y)=>api.svg('circle',{cx:x,cy:y,r:5,stroke:guide,'stroke-width':2,fill:ink},hinges)
  joint(440,365)
  const knee=joint(0,0)
  const home=[[294,122],[323,504]]
  const limits=[[241,447,79,213],[268,550,392,578]]
  let a,b,grab=null,clean=false
  const rings=['Head','Raised ankle'].map((name,i)=>{
    const g=api.svg('g',{class:'grip',tabindex:0,role:'button','aria-label':name+'. Use arrows to pose, Space to hide the rig.'},s)
    const ring=api.svg('circle',{class:'hoop',r:18,fill:'none',stroke:guide,'stroke-width':3},g)
    disk(0,0,4,guide,g)
    disk(0,0,42,'transparent',g)
    api.on(g,'pointerdown',e=>{
      if(grab||e.button!==0)return
      api.stop();g.setPointerCapture(e.pointerId)
      grab={id:e.pointerId,at:point(e),from:i?b:a}
      show(true)
    })
    api.on(g,'pointermove',e=>{
      if(grab?.id!==e.pointerId)return
      const pt=point(e)
      place(i,grab.from.map((v,k)=>v+pt[k]-grab.at[k]))
    })
    api.on(g,'lostpointercapture',()=>grab=null)
    api.on(g,'keydown',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();show(clean);return}
      if(e.key==='Escape'){api.stop();show(true);draw(...home);return}
      const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
      if(!dir)return
      api.stop();e.preventDefault();show(true)
      place(i,(i?b:a).map((v,k)=>v+dir[k]*(e.shiftKey?20:5)))
    })
    return g
  })
  function point(e){
    const t=s.createSVGPoint()
    t.x=e.clientX;t.y=e.clientY
    const u=t.matrixTransform(s.getScreenCTM().inverse())
    return [u.x,u.y]
  }
  function show(visible){
    clean=!visible
    for(const g of [hinges,...rings])g.classList.toggle('hidden',clean)
  }
  function place(i,next){
    const [l,r,t,d]=limits[i]
    const pt=[q(next[0],l,r),q(next[1],t,d)]
    draw(i?a:pt,i?pt:b)
  }
  function draw(h,f){
    a=h
    const [x,y]=h
    const angle=(y-112)*-.26+.1*(x-300)
    pose(head,x,y,angle)
    neck.setAttribute('d','M'+(x+2)+' '+(y-19)+' C'+(x+161)+' '+(y-11)+' 289 255 446 254 L401 389 C219 320 '+(x+103)+' '+(y+59)+' '+(x-10)+' '+(y+17)+' Z')
    bib.setAttribute('d','M'+(x-14)+' '+(y+6)+' C'+(x+102)+' '+(y+10)+' 253 275 364 363 L356 366 C238 273 '+(x+91)+' '+(y+55)+' '+(x-20)+' '+(y+20)+' Z')
    throat.setAttribute('d','M'+x+' '+y+'q53 -22 81 37q-34 -40 -81 -37')
    const dx=f[0]-440,dy=f[1]-365,d=Math.max(.01,Math.hypot(dx,dy)),u=dx/d,v=dy/d
    const r=q(d,67,255),m=(117**2-143**2+r*r)/(2*r),n=Math.sqrt(Math.max(0,117**2-m*m))
    const kx=440+m*u+n*v,ky=365+m*v-n*u
    b=[440+u*r,365+v*r]
    const start='M440 365L'+kx+' '+ky,end='L'+b.join(' ')
    leg.setAttribute('d',start)
    shin.setAttribute('d','M'+kx+' '+ky+end)
    pose(knuckle,kx,ky);pose(knee,kx,ky)
    pose(toes,...b,(b[1]-555)*-.15)
    pose(rings[0],...a);pose(rings[1],...b)
    rigLine.setAttribute('d',start+end)
    wing.setAttribute('transform','rotate('+((b[1]-505)*.036)+' 399 306)')
  }
  function seek(t){
    const u=t*t*(3-2*t),v=Math.sin(u*Math.PI)
    show(true)
    draw([294+69*u-47*v,122-28*u+112*v],[323+112*u-64*v,504+67*u-105*v])
  }
  draw(...home)
  return {seek,play(){api.tween(p.duration,seek)}}
}
