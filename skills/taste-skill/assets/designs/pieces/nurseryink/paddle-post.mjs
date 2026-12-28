export const meta={
  id:'paddle-post',title:'The paddle post',kind:'component',
  tags:['mechanics','riverboat','crank'],
  use:'Trace the link between a steam piston, its connecting rod and a working paddle wheel.',
  interaction:'Turn the paddle wheel in either direction. A tap or Space starts a crossing. Arrows turn one paddle at a time.',
  ratio:1.76,
  defaults:{paper:'#a8dcd7',ink:'#152948',accent:'#e74630',brass:'#ffce55',water:'#397c9b',duration:4300}
}
export function mount(root,p,api){
  const k=p.ink,r=p.accent,b=p.brass,a=p.water,s=p.paper,w='#fff9dc'
  api.css('button{all:unset;display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y}button:active{cursor:grabbing}button:focus-visible{outline:3px solid var(--ink);outline-offset:-6px}svg{display:block;width:100%;height:100%}')
  const btn=api.el('button',{type:'button','aria-label':'Run the paddle steamer. Turn with left and right arrows.'},root)
  const v=api.svg,svg=v('svg',{'aria-hidden':true},btn),defs=v('defs',{},svg)
  const g=(parent,transform)=>v('g',{transform},parent)
  const mark=(parent,d,fill,stroke,width)=>v('path',{d,fill,stroke,'stroke-width':width,'stroke-linecap':'round'},parent)
  const circ=(parent,cx,cy,r,fill,stroke,sw)=>v('circle',{cx,cy,r,fill,stroke,'stroke-width':sw},parent)
  const tx=(el,t)=>el.setAttribute('transform',t)
  const grain=v('pattern',{id:'paddle-grain',width:53,height:23,patternUnits:'userSpaceOnUse',patternTransform:'rotate(-3)'},defs)
  mark(grain,'M0 3L39 4L7 5ZM42 0L53 1L52 3ZM4 14L21 15L1 16ZM17 19L50 18L44 20ZM28 8L52 9L35 11Z',k)
  const sky=g(svg),plume=g(svg),sea=g(svg),hull=g(svg),wake=g(svg)
  const sun=g(sky,'translate(713 151)')
  circ(sun,0,0,104,b);circ(sun,0,0,104,'url(#paddle-grain)').setAttribute('opacity','.18')
  const banks=g(sky)
  mark(banks,'M-1800 352H-80L-50 260L-11 302L36 210L72 300L86 255L152 332L700 340L778 284L811 310L843 232L868 273L909 211L960 305L1040 230L1185 330L2500 352V560H-1800Z',a).setAttribute('opacity','.57')
  const birds=g(sky)
  mark(birds,'M566 98q18 -13 26 1q14 -21 38 -21q-20 8 -34 37q-9 -16 -30 -17M655 55q11 -9 23 0q12 -13 24 -12l-23 23Z',k)
  const fumes=Array.from({length:6},(_,i)=>{
    const puff=g(plume)
    mark(puff,'M-57 12Q-77 -8 -47 -18Q-48 -42 -20 -34C-2 -64 42 -46 41 -25Q80 -18 50 9Q41 29 11 22Q-27 44 -39 17Z',i%2?w:k)
    mark(puff,'M-47 -12Q-21 -31 -8 -18Q3 -39 33 -23Q8 -26 -3 -12Z',i%2?a:s)
    return puff
  })
  mark(sea,'M-1800 358H2600V2600H-1800Z',a)
  mark(hull,'M95 277L618 275L822 229L759 348Q711 395 624 393L193 399Q128 389 95 277Z',k)
  mark(hull,'M133 349Q440 371 772 333L740 372Q533 417 164 390Z',r)
  mark(hull,'M111 298L616 294L806 251L797 266L615 307L117 311Z',w)
  mark(hull,'M161 365L253 371L727 360L708 378L190 393Z','url(#paddle-grain)')
  for(const x of [165,210,255,652,697,741]){
    const y=x<300?332:322-(x-652)*.22
    circ(hull,x,y,10,b);circ(hull,x,y,6,k)
  }
  mark(hull,'M118 281L116 156L123 157L128 281ZM522 135L523 47L529 46L530 136Z',k)
  mark(hull,'M118 157L47 165L79 178L49 193L117 187ZM522 52L446 59L523 84Z',r)
  mark(hull,'M141 274L143 224L297 227L297 276M153 224L178 205H252L295 227M555 236L719 213L722 254M637 220L642 268M686 218L691 255','none',k,5)
  mark(hull,'M194 276V221L227 206L260 225V275Z',b)
  mark(hull,'M191 221L226 201L264 219L263 230L226 212L191 230Z',r)
  mark(hull,'M265 263L270 174L581 181L581 273Z',w)
  mark(hull,'M245 173L405 169L414 190L248 184Z',k)
  mark(hull,'M293 172L282 89L343 88L353 177Z',r)
  mark(hull,'M280 94L275 74L351 72L351 94ZM287 130L348 129L350 143L289 146Z',k)
  mark(hull,'M290 100L341 98L346 128L290 125Z','url(#paddle-grain)')
  mark(hull,'M422 182L422 116L570 111L584 181Z',b)
  mark(hull,'M401 109L586 104L594 121L402 126ZM397 184L600 178L600 192L398 198Z',k)
  for(let i=0;i<4;i++)mark(hull,'M'+(431+i*36)+' 134l25 -2 2 38 -26 1Z',k)
  mark(hull,'M552 139l12 -1 1 11 -7 3ZM480 137l9 -2 -15 21 -3 -7Z',w)
  for(let i=0;i<6;i++)mark(hull,'M'+(279+49*i)+' 204h33v33h-33Z',a)
  mark(hull,'M257 256L583 249L599 270L256 285Z',r)
  const wheelCenter=g(hull,'translate(376 319)')
  const rotor=g(wheelCenter)
  circ(rotor,0,0,104,k)
  circ(rotor,0,0,97,r)
  circ(rotor,0,0,83,k)
  for(let i=0;i<12;i++){
    const spoke=g(rotor,'rotate('+(i*30)+')')
    mark(spoke,'M-9 -10L-6 -90L6 -91L9 -10Z',r)
    mark(spoke,'M-19 -111L12 -110L15 -100L-22 -100Z',b)
    circ(spoke,0,-91,3,w)
  }
  circ(rotor,0,0,27,b,k,4);circ(rotor,0,0,12,k)
  const piston=g(hull)
  mark(hull,'M584 294L690 292V337H586Z',b,k,5)
  mark(hull,'M646 301h33v28h-33ZM586 305H619V323H586Z',k)
  const link=mark(hull,'M0 0L0 0','none',k,20)
  const bridge=mark(hull,'M0 0L0 0','none',w,11)
  const pin=g(hull)
  circ(pin,0,0,14,b,k,4);circ(pin,0,0,5,k)
  const shoe=g(hull)
  mark(shoe,'M-11 -15H12V15H-11Z',r,k,4)
  circ(shoe,0,0,4,w)
  mark(piston,'M0 -5H103V5H0Z',r)
  const waves=[380,411,450,493,563,659,778,889,1030].map((y,i)=>{
    const el=g(wake)
    let line='M-1200 0'
    for(let j=0;j<26;j++)line+='q35 '+(-35+(j%3)*7)+' 63 -9l-26 5q25 22 78 4'
    mark(el,line+'v1700h-2990Z',i%2?k:a)
    mark(el,line,'none',i<2?w:i%2?a:s,[4,9,5,4,3,7,5,6,6][i])
    let cuts=''
    for(let j=0;j<19;j++)cuts+='M'+(-1100+j*141)+' 20l64 -4 -38 6ZM'+(-1020+j*141)+' 31l53 -3 -12 4Z'
    mark(el,cuts,i%2?a:w)
    return {el,y}
  })
  let angle=0,grab=null
  api.resize((width,height)=>{
    const aspect=Math.max(.4,Math.min(3.2,width/Math.max(1,height)))
    const widthBox=Math.max(895,510*aspect),heightBox=widthBox/aspect
    svg.setAttribute('viewBox',[445-widthBox/2,275-heightBox/2,widthBox,heightBox].join(' '))
    tx(sun,'translate(713 '+(151-Math.min(165,Math.max(0,heightBox-590)*.35))+')')
  })
  const tau=Math.PI*2
  function turn(x){
    angle=x
    tx(rotor,'rotate('+(x*360)+')')
    tx(hull,'translate(0 '+(Math.sin(x*tau)*4)+') rotate('+(Math.sin(x*Math.PI*4)*.75)+' 440 319)')
    const dx=Math.cos(tau*x)*59,dy=Math.sin(tau*x)*59
    const px=376+dx+Math.sqrt(176*176-dy*dy)
    const line='M'+(376+dx)+' '+(319+dy)+'L'+px+' 319'
    link.setAttribute('d',line);bridge.setAttribute('d',line)
    tx(pin,'translate('+(376+dx)+' '+(319+dy)+')')
    tx(shoe,'translate('+px+' 319)');tx(piston,'translate('+px+' 319)')
    waves.forEach(({el,y},i)=>tx(el,'translate('+(-345*((x*(.58+i*.12))%1))+' '+(y+6*Math.cos(tau*x+i))+')'))
    fumes.forEach((f,i)=>{
      const t=((i/6+x*.43)%1+1)%1
      tx(f,'translate('+(313-390*t)+' '+(73-48*t-17*Math.sin(t*Math.PI*1.6))+') scale('+(.31+.95*t)+')')
      f.style.opacity=String(Math.min(1,t*18,(1-t)*4))
    })
    tx(birds,'translate('+(-30*Math.sin(x*2))+' '+(14*Math.sin(x*5))+')')
  }
  function advance(by,time){
    const from=angle
    api.tween(time,t=>turn(from+by*(t-Math.sin(t*tau)/tau)))
  }
  function bearing(e){
    const map=wheelCenter.getScreenCTM(),q=svg.createSVGPoint()
    q.x=e.clientX;q.y=e.clientY
    if(!map)return 0
    const pos=q.matrixTransform(map.inverse())
    return Math.atan2(pos.y,pos.x)
  }
  api.on(btn,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();grab={origin:angle,a:bearing(e),distance:0}
    btn.setPointerCapture(e.pointerId)
  })
  api.on(btn,'pointermove',e=>{
    if(!grab||!e.isPrimary)return
    const a=bearing(e),delta=a-grab.a
    grab.distance+=Math.atan2(Math.sin(delta),Math.cos(delta))/tau;grab.a=a
    turn(grab.origin+grab.distance)
  })
  api.on(btn,'pointerup',e=>{
    if(!grab||!e.isPrimary)return
    if(Math.abs(grab.distance)<.014)advance(2,p.duration)
    grab=null
  })
  api.on(btn,'pointercancel',()=>{grab=null})
  api.on(btn,'click',e=>{if(!e.detail)advance(2,p.duration)})
  api.on(btn,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();advance((e.key==='ArrowRight'?1:-1)/12,p.duration*.072)}
  })
  function seek(t){turn(.89+2.55*(t-Math.sin(t*tau)/tau))}
  turn(.89)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
