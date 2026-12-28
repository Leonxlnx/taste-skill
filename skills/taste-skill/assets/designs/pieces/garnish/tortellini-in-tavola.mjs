export const meta={
  id:'tortellini-in-tavola',title:'Tortellini in tavola',kind:'component',ratio:1.28,
  tags:['pasta','plating','porcelain','composition'],
  use:'Arrange five photographed tortellini in a shallow pool of golden broth.',
  interaction:'Move a tortellino with your finger or arrow keys. Tap one to rotate it, or tap the porcelain to change the arrangement. Home restores the original setting.',
  defaults:{paper:'#e8e4d7',ink:'#214272',accent:'#faf6ed',images:['@kitchen/7'],duration:2100}
}
export function mount(root,p,api){
  api.css(`
    .cloth{position:absolute;inset:0;isolation:isolate;overflow:hidden;user-select:none;outline-offset:-4px;cursor:pointer}
    .cloth:before{content:'';position:absolute;inset:-40%;transform:rotate(-12deg);background:
      repeating-linear-gradient(90deg,transparent 0 5.2cqmin,color-mix(in srgb,var(--ink) 44%,transparent) 5.2cqmin 10.4cqmin),
      repeating-linear-gradient(transparent 0 5.2cqmin,color-mix(in srgb,var(--ink) 44%,transparent) 5.2cqmin 10.4cqmin),var(--paper)}
    .cloth:after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0 1px,#fff2 1px 2px),repeating-linear-gradient(0deg,#0001 0 1px,transparent 1px 2px);mix-blend-mode:overlay}
    .dish{position:absolute;left:50%;top:50%;width:92cqmin;height:92cqmin;transform:translate(-50%,-50%);border-radius:50%;
      background:radial-gradient(circle,#fff4 0%,transparent 55%,#5a3d1810 58%,#fff5 64%,#fff0 67%),linear-gradient(142deg,#fff8,transparent 44%,#8d764720),var(--accent);
      box-shadow:inset .5cqmin .4cqmin .45cqmin #fff9,inset -.46cqmin -.6cqmin .6cqmin #8e7c5369,.8cqmin 1.5cqmin .5cqmin #20170444,2.2cqmin 3.1cqmin 4cqmin #1d160c66}
    .dish:before{content:'';position:absolute;inset:1.4%;border:solid .38cqmin var(--ink);border-radius:50%;opacity:.94}
    .dish:after{content:'';position:absolute;inset:11%;border-radius:50%;box-shadow:inset .6cqmin .9cqmin 1.5cqmin #7a613a30,-.3cqmin -.5cqmin 1cqmin #fff9}
    svg{width:100%;height:100%;display:block;position:relative;overflow:visible;z-index:1}
    .pasta{cursor:grab;outline:none;touch-action:none;filter:drop-shadow(2px 6px 4px #54260073) drop-shadow(5px 13px 10px #7f54134a)}
    .pasta:active{cursor:grabbing}
    .pasta:focus-visible .focus{stroke:var(--ink);stroke-width:2.4;stroke-dasharray:5 4}
    .trim{fill:var(--ink);opacity:.86;pointer-events:none}
  `)
  const cloth=api.el('div',{class:'cloth',tabindex:'0',role:'group','aria-label':'Change the arrangement of five tortellini in broth'},root)
  const dish=api.el('div',{class:'dish'},cloth)
  const s=api.svg,svg=s('svg',{viewBox:'-600 -600 1200 1200'},dish)
  const defs=s('defs',{},svg),sample=s('g',{id:'serving'},defs)
  s('rect',{width:1024,height:683,fill:'#de9d28'},sample)
  if(p.images?.[0])s('image',{width:1024,height:683,href:p.images[0],preserveAspectRatio:'xMidYMid slice'},sample)
  const trim=s('g',{class:'trim'},svg)
  for(const r of [502,510,559])s('circle',{r,stroke:'var(--ink)','stroke-width':r===510?4:1.7,fill:'none'},trim)
  const bud=s('g',{id:'bud'},defs)
  s('path',{d:'M-24 -535 Q-4 -558 0 -535 Q10 -553 24 -535 Q5 -514 0 -535 Q-12 -516 -24 -535Z'},bud)
  s('circle',{cx:39,cy:-535,r:4.7},bud)
  for(let j=0;j<42;j++)s('use',{href:'#bud',transform:'rotate('+(360*j/42)+')'},trim)
  const broth=s('radialGradient',{id:'broth',cx:'.48',cy:'.47',r:'.53'},defs)
  for(const [offset,color,opacity] of [[0,'#ffec9f',.42],[.81,'#fbd575',.48],[.94,'#e3ac44',.58],[1,'#a8660f',.51]]){
    s('stop',{offset,'stop-color':color,'stop-opacity':opacity},broth)
  }
  const bowl=s('g',{'pointer-events':'none'},svg)
  s('circle',{r:453,fill:'url(#broth)',stroke:'#b98c4160','stroke-width':3},bowl)
  s('path',{d:'M-439 -85 A447 447 0 0 1 -214 -392 M154 -419 A447 447 0 0 1 248 -372',stroke:'#fff8df','stroke-width':5,'stroke-linecap':'round',fill:'none',opacity:.8},bowl)
  const shapes=[
    [548,322,'M507 312 Q511 283 527 281 C551 278 561 289 571 305 Q591 317 589 333 Q584 359 553 366 C539 367 522 353 514 343 Q504 332 507 312Z'],
    [699,141,'M655 128 Q663 99 686 99 C709 99 725 116 741 137 Q754 161 731 178 Q705 199 684 184 Q656 162 655 128Z'],
    [714,588,'M669 570 Q673 565 680 580 Q694 598 715 597 Q688 586 699 563 Q708 553 720 557 C735 565 749 547 763 558 Q777 579 746 609 Q719 633 693 613 Q665 591 669 570Z'],
    [809,449,'M760 444 C762 426 776 417 790 417 Q811 414 839 429 Q850 435 855 447 L862 456 Q858 482 835 482 C809 476 782 475 768 465 Q758 460 760 444Z'],
    [474,143,'M428 143 C430 121 454 108 477 106 Q499 96 514 110 Q530 126 513 157 Q488 188 455 183 Q432 171 428 143Z']
  ]
  function clipping(host,d,id,cx,cy,scale){
    const clip=s('clipPath',{id},defs)
    s('path',{d},clip)
    const group=s('g',{transform:'scale('+scale+') translate('+(-cx)+' '+(-cy)+')'},host)
    s('use',{href:'#serving','clip-path':'url(#'+id+')',style:'filter:contrast(1.17) brightness(1.08)'},group)
    return group
  }
  const open=[[21,-196,-14],[218,-19,10],[83,188,12],[-151,130,-34],[-199,-117,-19]]
  const circle=[[-15,-284,13],[267,-99,47],[184,236,64],[-178,229,-30],[-279,-91,-67]]
  let alternate=false,drag
  const pieces=shapes.map(([cx,cy,d],i)=>{
    const part=s('g',{class:'pasta',tabindex:0,role:'button','aria-label':'Move or rotate tortellino '+(i+1)},svg)
    const inner=clipping(part,d,'piece'+i,cx,cy,[2.65,2.38,2.26,2.29,2.28][i])
    s('path',{d,class:'focus',fill:'none','pointer-events':'all'},inner)
    return {part,pose:open[i]}
  })
  function place(piece,v,lift=0){
    const [x,y,a]=v
    piece.pose=v
    piece.part.setAttribute('transform','translate('+x+' '+y+') rotate('+a+') scale('+(1+lift)+')')
  }
  function arrange(t,from,target){
    const smooth=x=>x*x*(3-2*x)
    pieces.forEach((piece,i)=>{
      const q=Math.max(0,Math.min(1,(t-.047*i)/.812))
      place(piece,from[i].map((v,j)=>v+(target[i][j]-v)*smooth(q)),.08*Math.sin(q*Math.PI))
    })
  }
  function regroup(next){
    const start=pieces.map(t=>t.pose)
    alternate=next
    api.tween(p.duration,t=>arrange(t,start,next?circle:open))
  }
  function turn(piece){
    const [x,y,a]=piece.pose
    api.tween(320,t=>place(piece,[x,y,a+45*t*(2-t)],.065*Math.sin(Math.PI*t)))
  }
  function move(piece,x,y,a){
    const bound=Math.max(1,Math.hypot(x,y)/317)
    place(piece,[x/bound,y/bound,a])
  }
  for(const [index,piece] of pieces.entries()){
    const {part}=piece
    api.on(part,'pointerdown',e=>{
      if(drag||e.button!==0)return
      api.stop();drag={piece,id:e.pointerId,x:e.clientX,y:e.clientY,src:piece.pose,scale:1200/Math.max(1,dish.getBoundingClientRect().width)}
      part.setPointerCapture(e.pointerId)
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    })
    api.on(part,'pointermove',e=>{
      if(drag?.piece!==piece||drag.id!==e.pointerId)return
      const x=e.clientX-drag.x,y=e.clientY-drag.y
      if(Math.hypot(x,y)>3)drag.moved=true
      if(drag.moved)move(piece,drag.src[0]+x*drag.scale,drag.src[1]+y*drag.scale,drag.src[2])
    })
    function drop(e){
      if(drag?.piece!==piece||drag.id!==e.pointerId)return
      if(!drag.moved&&e.type==='pointerup')turn(piece)
      drag=null
    }
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])api.on(part,ev,drop)
    api.on(part,'keydown',e=>{
      const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
      if(!dir&&![' ','Enter','Home'].includes(e.key))return
      e.preventDefault();e.stopPropagation();api.stop()
      if(dir)move(piece,piece.pose[0]+20*dir[0],piece.pose[1]+20*dir[1],piece.pose[2])
      else if(e.key==='Home')regroup(false)
      else turn(piece)
    })
  }
  api.on(cloth,'click',e=>{if(!e.target.closest('.pasta'))regroup(!alternate)})
  api.on(cloth,'keydown',e=>{
    if([' ','Enter','Home'].includes(e.key)){e.preventDefault();regroup(e.key==='Home'?false:!alternate)}
  })
  function seek(t){alternate=t>.5;arrange(t,open,circle)}
  seek(0)
  return {seek,play(){regroup(!alternate)}}
}
