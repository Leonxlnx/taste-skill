export const meta={
  id:'relay-of-ink',title:'Relay of ink',kind:'component',ratio:1.55,
  tags:['drawing','bouquet','collaboration','workshop'],
  use:'Pass a shared drawing around the table. Each new stroke hands the pen to the next artist.',
  interaction:'Draw a stroke or move the pen with arrows and press Space to lower or lift it. Tap the signature to undo.',
  defaults:{
    paper:'#fff0cd',ink:'#25195d',accent:'#e63426',font:'Newsreader, Georgia, serif',
    petal:'#f4aa16',artists:['Dara','Fio','Jo'],strokes:[],width:5,
    undo:'Undo last stroke',duration:2200
  }
}
export function mount(root,p,api){
  const artists=p.artists.length?p.artists:meta.defaults.artists
  const colors=[p.accent,p.ink,p.petal]
  const pen=Math.max(1,Number(p.width)||1)
  api.css(`
    .drawing{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:crosshair;touch-action:none;user-select:none}
    .drawing:focus-visible{outline:2px solid currentColor;outline-offset:-6px}
    .signature{position:absolute;bottom:5%;right:5.5%;display:flex;align-items:center;gap:.32em;max-width:45%;
      border:0;background:none;cursor:pointer;padding:.14em;font-size:5.4cqmin;font-style:italic;letter-spacing:-.04em;transform:rotate(-5deg)}
    .signature span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1;padding:.12em .12em 0}
    .signature:disabled{opacity:1;cursor:default}
    .signature svg{width:1.3em;flex:none}
    .drawing:not(:focus-visible) .point{display:none}
  `)
  const sheet=api.svg('svg',{class:'drawing',viewBox:'0 0 1000 675',tabindex:0,role:'application',
    'aria-label':meta.interaction,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'},root)
  const still=api.svg('g',{'aria-hidden':true},sheet)
  function line(d,stroke=p.ink,width=4,fill='none',parent=still){
    return api.svg('path',{d,stroke,'stroke-width':width,fill},parent)
  }
  line('M-1500 562 Q-120 565 93 554 L464 555 M80 558 Q396 544 1020 566 L2200 567',p.ink,2.1)
  line('M615 616 Q134 597 219 579 Q283 567 476 574 Q79 556 173 599 Q230 622 615 616',p.ink,2.7,p.petal)
  const stems=[
    'M502 436 Q525 293 412 138',
    'M529 433 Q584 297 733 192',
    'M520 452 Q442 351 257 325 Q141 290 150 193',
    'M523 417 Q409 336 354 234',
    'M543 420 Q569 222 584 83',
    'M472 407 Q494 342 460 288',
    'M546 418 Q691 342 821 365'
  ]
  stems.forEach((s,i)=>line(s,p.ink,3.8+i%3))
  function leaf(x,y,angle,length,bend){
    const g=api.svg('g',{transform:`translate(${x} ${y}) rotate(${angle}) scale(${length/100} ${bend*length/100})`},still)
    line('M0 0 Q28 -46 101 -6 Q86 -5 72 8 Q30 34 0 0',p.ink,1.8,p.ink,g)
    line('M3 0 Q40 -9 88 -6 M26 -4 L43 -16 M39 -5 L67 6 M50 -6 L71 -10',p.paper,1.6,'none',g)
  }
  ;[[514,365,-145,157,1],[506,370,-62,142,-1],[328,336,-151,176,-1],[287,330,-205,114,1],
    [481,288,-170,115,1],[462,241,-82,112,-1],[570,228,-50,121,1],[568,249,-124,129,-1],
    [655,266,-70,127,-1],[649,276,12,175,1],[662,373,39,121,1],[629,379,-21,115,1],
    [186,288,-165,111,1],[190,294,-84,67,-1]].forEach(args=>leaf(...args))
  function flower(x,y,k,count,color,spin){
    const g=api.svg('g',{transform:`translate(${x} ${y}) scale(${k}) rotate(${spin})`},still)
    for(let i=0;i<count;i++){
      const len=71+Math.sin(i*15)*11
      const petal=api.svg('g',{transform:`rotate(${i*360/count}) scale(${.89+.14*Math.sin(i*8)} ${len/76})`},g)
      line('M2 -4 Q-39 -57 -15 -73 Q-6 -83 4 -75 Q18 -82 23 -62 Q30 -40 2 -4',color,2,color,petal)
      line('M0 -14 Q-11 -46 -10 -60 M1 -9 Q7 -27 13 -54',p.paper,1.8,'none',petal)
    }
    line('M-20 -4 Q-16 -23 2 -19 Q21 -19 20 -1 Q21 20 1 19 Q-24 20 -20 -4Z',p.ink,4,p.ink,g)
    for(let i=0;i<16;i++){
      const r=4+i*.75
      line(`M${r*Math.cos(i*2.4)} ${r*Math.sin(i*2.4)} l1.5 2`,p.paper,2.2,'none',g)
    }
  }
  flower(150,185,.71,10,p.accent,15)
  flower(413,141,1.29,11,p.accent,24)
  flower(580,87,.67,9,p.petal,5)
  flower(343,219,.93,6,p.petal,10)
  flower(741,177,1.43,10,p.accent,122)
  flower(457,286,.72,8,p.accent,32)
  line('M437 385 Q504 367 603 384 Q570 410 622 462 Q696 550 575 609 Q498 626 427 602 Q362 557 394 486 Q410 451 431 441 Q452 423 437 385Z',p.ink,6,p.paper)
  line('M437 385 Q508 403 603 384 M449 430 Q549 447 590 424 M428 603 Q470 574 576 609',p.ink,4)
  for(let i=-4;i<=4;i++){
    const x=512+i*17
    line(`M${x} 392 Q${x-i*3} 428 ${x} 439 Q${x+i*26} 530 ${x-i*.9} ${591+Math.abs(i)*2}`,p.ink,6+Math.cos(i)*2)
  }
  line('M405 472 Q483 490 617 464 M408 571 Q497 553 619 572',p.ink,2.75)
  const example=line('M644 382 Q718 353 820 365 C786 267 880 243 840 343 C863 228 980 294 854 349 C1002 304 962 406 852 363 C989 389 935 459 850 381 C936 469 808 499 831 383 C786 523 721 399 813 377 C711 434 703 313 825 356 C849 326 879 383 826 386 Q794 360 837 347 C891 386 789 393 833 351 Q868 366 837 378 Q816 369 838 360',p.accent,pen)
  example.setAttribute('pathLength',1)
  example.setAttribute('stroke-dasharray','1 1')
  const history=api.svg('g',{},sheet)
  const pointer=api.svg('circle',{class:'point',cx:821,cy:365,r:9,stroke:p.ink,'stroke-width':2,fill:p.paper},sheet)
  const sign=api.el('button',{class:'signature',type:'button','aria-label':p.undo},root)
  const mark=api.svg('svg',{viewBox:'0 0 78 38',fill:'none',stroke:'currentColor','stroke-width':4,'stroke-linecap':'round'},sign)
  api.svg('path',{d:'M11 26 Q84 4 53 24 Q91 12 65 30 M5 10 4 27 19 34'},mark)
  const author=api.el('span',{'aria-live':'polite'},sign)
  let current=null,pos=[821,365],pointerId=null,box=[0,0,1000,675]
  const stack=p.strokes.filter(d=>typeof d==='string'&&d.length).map((d,i)=>line(d,colors[(i%artists.length)%colors.length],pen,'none',history))
  function turn(signal){
    const index=stack.length%artists.length
    const color=colors[index%colors.length]
    sign.disabled=!stack.length
    author.textContent=artists[index]
    mark.style.color=color
    pointer.setAttribute('fill',color)
    if(signal) root.dispatchEvent(new CustomEvent('select',{detail:{index,strokes:stack.map(v=>v.getAttribute('d'))},bubbles:true,composed:true}))
  }
  function begin(){
    if(current)return
    const d='M'+pos.join(' ')
    current={d,node:line(d+'l.1 .1',colors[(stack.length%artists.length)%colors.length],pen,'none',history)}
  }
  function move(x,y){
    x=Math.round(Math.min(box[2],Math.max(box[0],x)))
    y=Math.round(Math.min(box[3],Math.max(box[1],y)))
    if(current&&(x!==pos[0]||y!==pos[1])){
      current.d+=` Q${pos[0]} ${pos[1]} ${(pos[0]+x)/2} ${(pos[1]+y)/2}`
      current.node.setAttribute('d',current.d+` L${x} ${y}`)
    }
    pos=[x,y]
    pointer.setAttribute('cx',x);pointer.setAttribute('cy',y)
  }
  function end(save){
    if(!current)return
    if(save)stack.push(current.node)
    else current.node.remove()
    current=null
    pointerId=null
    turn(save)
  }
  function undo(){
    if(current)end(false)
    else if(stack.length){stack.pop().remove();turn(true)}
  }
  api.on(sign,'click',undo)
  function mouse(e){
    const pt=sheet.createSVGPoint()
    pt.x=e.clientX;pt.y=e.clientY
    const mapped=pt.matrixTransform(sheet.getScreenCTM().inverse())
    move(mapped.x,mapped.y)
  }
  api.on(sheet,'pointerdown',e=>{
    if(current||!e.isPrimary||e.button!==0)return
    sheet.setPointerCapture(e.pointerId)
    pointerId=e.pointerId
    mouse(e)
    begin()
  })
  api.on(sheet,'pointermove',e=>{if(pointerId===e.pointerId)mouse(e)})
  api.on(sheet,'pointerup',e=>{if(pointerId===e.pointerId){mouse(e);end(true)}})
  api.on(sheet,'lostpointercapture',e=>{if(pointerId===e.pointerId)end(false)})
  api.on(sheet,'blur',()=>{if(current&&pointerId===null)end(true)})
  api.on(sheet,'keydown',e=>{
    if(pointerId!==null)return
    const delta=({ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]})[e.key]
    if(delta)move(...pos.map((v,i)=>v+delta[i]*(e.shiftKey?30:8)))
    else if(e.key===' '&&!e.repeat)current?end(true):begin()
    else if(e.key==='Escape')end(false)
    else if(e.key==='Backspace'||(e.key.toLowerCase()==='z'&&(e.ctrlKey||e.metaKey)))undo()
    else return
    e.preventDefault()
  })
  api.resize((w,h)=>{
    const k=Math.min(w/1000,h/675)||1
    box=[500-w/(2*k),337.5-h/(2*k),500+w/(2*k),337.5+h/(2*k)]
  })
  function seek(t){example.setAttribute('stroke-dashoffset',1-t);example.style.visibility=t?'visible':'hidden'}
  function play(){api.tween(p.duration,seek)}
  turn(false)
  seek(0)
  return {seek,play}
}
