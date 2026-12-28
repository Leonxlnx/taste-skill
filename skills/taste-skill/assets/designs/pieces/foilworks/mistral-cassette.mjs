export const meta={
  id:'mistral-cassette',title:'Mistral cassette',kind:'component',ratio:1.55,
  tags:['label','cassette','album artwork','reels'],
  use:'Wrap a landscape and a recording title around a pair of working tape reels.',
  interaction:'Wind either hub in a circle, drag along the case or use the arrow keys to transfer the tape. Press to wind to the other end.',
  defaults:{paper:'#d8a675',ink:'#f5edda',accent:'#f55a31',font:'Space Grotesk, Arial, sans-serif',text:'MISTRAL',line:'Ressac',images:['@coast/8'],duration:4100}
}

export function mount(root,p,api){
  api.css(`
    .unit{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;
      background:linear-gradient(127deg,#fff1,transparent 58%,#41281215)}
    .unit:active{cursor:grabbing}
    .unit:focus-visible{outline-offset:-6px}
    svg{width:100%;height:100%;display:block;pointer-events:none}
    .cassette{filter:drop-shadow(1px 5px 2px #1e191783) drop-shadow(12px 21px 14px #2c19134a)}
  `)
  const pad=api.el('div',{class:'unit',tabindex:0,role:'slider','aria-label':p.text+' — '+p.line+' tape position','aria-valuemin':0,'aria-valuemax':100},root)
  const s=api.svg,svg=s('svg',{viewBox:'-465 -314 930 628','aria-hidden':true},pad),defs=s('defs',{},svg)
  const rect=(g,x,y,width,height,rx,fill,attrs={})=>s('rect',{x,y,width,height,rx,fill,...attrs},g)
  const circle=(g,cx,cy,r,fill,attrs={})=>s('circle',{cx,cy,r,fill,...attrs},g)
  const path=(g,d,fill,atts={})=>s('path',{d,fill,...atts},g)
  const gradient=(id,colors)=>{
    const g=s('linearGradient',{id,x1:.1,y1:.05,x2:.68,y2:.93},defs)
    for(const [offset,c] of colors)s('stop',{offset,'stop-color':c},g)
    return 'url(#'+id+')'
  }
  const plastic=gradient('mistral-shell',[[0,'#616367'],[.13,'#2c3032'],[.22,'#363737'],[.57,'#1f2224'],[.9,'#292929'],[1,'#141619']])
  const chrome=gradient('mistral-chrome',[[0,'#938c85'],[.25,'#ede7d7'],[.48,'#aaa79f'],[.55,'#847f7b'],[1,'#555654']])
  const glass=gradient('mistral-window',[[0,'#fff6'],[.24,'#fcfff228'],[.45,'#fcfff222'],[.46,'#10142611'],[.88,'#10121b08'],[1,'#fcfff232']])
  const g=s('g',{class:'cassette',transform:'rotate(-5)'},svg)
  const cream='var(--ink)',accent='var(--accent)',black='#17191b'
  rect(g,-381,-236,764,485,23,'#0e1114')
  rect(g,-382,-241,764,480,22,plastic,{stroke:'#fff8','stroke-width':1.6})
  rect(g,-374,-233,748,463,17,'none',{stroke:'#0b1014','stroke-width':2})
  const stencil=s('clipPath',{id:'mistral-window-clip'},defs)
  rect(stencil,-256,-82,512,164,82,'black')
  rect(g,-352,-207,704,362,14,'#110f0d',{stroke:'#505251','stroke-width':2})
  const label=s('clipPath',{id:'mistral-label'},defs)
  rect(label,-347,-202,694,352,11,'black')
  const print=s('g',{'clip-path':'url(#mistral-label)'},g)
  rect(print,-347,-202,694,352,0,'#2c4d4a')
  s('image',{href:p.images?.[0]||null,x:-347,y:-202,width:694,height:352,preserveAspectRatio:'xMidYMid slice'},print)
  rect(print,-347,-202,694,352,0,'#02181638')
  circle(print,259,-131,32,accent)
  s('text',{x:-308,y:-111,fill:cream,'font-weight':700,'letter-spacing':'-.065em','font-size':Math.max(33,Math.min(96,1480/Math.max(1,p.text.length))),textLength:Math.min(500,p.text.length*65),lengthAdjust:'spacingAndGlyphs'},print,p.text)
  rect(print,-347,96,694,54,0,cream)
  for(const x of [-345,183])for(let i=0;i<5;i++)rect(print,x,104+8*i,162,4,0,accent)
  s('text',{x:0,y:135,'text-anchor':'middle',fill:black,'font-size':34,'font-weight':600,textLength:Math.min(317,p.line.length*19),lengthAdjust:'spacingAndGlyphs'},print,p.line)
  rect(g,-268,-94,536,188,94,plastic,{stroke:'#ccccbd80','stroke-width':1.5})
  const spoolBay=s('g',{'clip-path':'url(#mistral-window-clip)'},g)
  rect(spoolBay,-260,-84,520,168,0,'#66584c')
  rect(spoolBay,-102,-65,204,130,24,'var(--paper)')
  const rolls=[-166,166].map(x=>{
    const coil=s('g',{},spoolBay)
    circle(coil,0,0,100,'#211812',{stroke:'#110f0d','stroke-width':3})
    for(let i=0;i<6;i++)circle(coil,0,0,54+i*8,'none',{stroke:'#00000070','stroke-width':1,'stroke-dasharray':'28 3'})
    return coil
  })
  rect(spoolBay,-256,-82,512,164,82,glass,{stroke:'#070b0d','stroke-width':9})
  for(let i=-4;i<=4;i++)rect(spoolBay,i*18-1,-73,2,i%2?10:17,1,'#eee8d49f')
  const hubs=[-166,166].map(x=>{
    const hub=s('g',{transform:'translate('+x+' 0)'},g)
    circle(hub,0,0,60,'#0c0e0e',{stroke:'#fff5','stroke-width':1.8})
    circle(hub,0,0,55,cream)
    circle(hub,0,0,45,'var(--paper)',{stroke:'#3c382c','stroke-width':3})
    for(let i=0;i<6;i++){
      const teeth=s('g',{transform:'rotate('+i*60+')'},hub)
      rect(teeth,-7,-48,14,18,2,cream)
      path(teeth,'M-7 -30 L7 -30 L10 -33 L10 -45 L7 -45 L7 -33 L-7 -33Z','#3c30287a')
    }
    circle(hub,0,-50,3.8,accent)
    return hub
  })
  const lower='M-264 234 L-232 178 Q-229 171 -220 171 H220 Q229 171 232 178 L264 234Z'
  path(g,lower,plastic,{stroke:'#111416','stroke-width':3})
  path(g,'M-259 231 L-230 178 Q-228 174 -220 174 H220 Q228 174 230 178 L259 231','none',{stroke:'#cccdcc5a','stroke-width':1.5})
  for(let i=-4;i<=4;i++)rect(g,-60,191+i*4,120,1.8,1,'#080e10')
  for(const x of [-196,-129,129,196]){
    circle(g,x,204,14,'#090c0e',{stroke:'#6f706b','stroke-width':1.4})
    circle(g,x,204,9,'var(--paper)')
  }
  for(const [x,y,a] of [[-351,-214,13],[351,-214,24],[-350,207,69],[350,207,-13],[0,203,31]]){
    const screw=s('g',{transform:'translate('+x+' '+y+') rotate('+a+')'},g)
    circle(screw,0,0,13,'#111516')
    circle(screw,0,0,10,chrome)
    path(screw,'M-7 0H7M0 -7V7','none',{stroke:'#2d2e31','stroke-width':3})
  }
  let position=.23,drag
  function pose(a){
    position=Math.max(0,Math.min(1,a))
    const core=62,area=144**2-core**2
    for(let i=0;i<2;i++){
      const r=Math.sqrt(core**2+area*(i?position:1-position))
      rolls[i].setAttribute('transform','translate('+(i?166:-166)+' 0) scale('+(r/100)+')')
      // Integrated angular travel for a reel with changing circumference.
      const rotation=(i?1:-1)*12*(r-core)
      hubs[i].setAttribute('transform','translate('+(i?166:-166)+' 0) rotate('+rotation+')')
    }
    pad.setAttribute('aria-valuenow',Math.round(position*100))
  }
  function wind(end){
    const start=position
    api.tween(480+p.duration*.56*Math.abs(end-start),t=>pose(start+(end-start)*(.5-.5*Math.cos(t*Math.PI))))
  }
  function local(e){
    const m=g.getScreenCTM().inverse()
    return [m.a*e.clientX+m.c*e.clientY+m.e,m.b*e.clientX+m.d*e.clientY+m.f]
  }
  api.on(pad,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    const [x,y]=local(e),hub=x<0?-166:166
    drag={id:e.pointerId,x,hub,from:position,turn:Math.hypot(x-hub,y)<81,angle:Math.atan2(y,x-hub),moved:false}
    pad.setPointerCapture(e.pointerId)
  })
  api.on(pad,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const [x,y]=local(e)
    if(drag.turn){
      const angle=Math.atan2(y,x-drag.hub),delta=angle-drag.angle
      if(Math.hypot(x-drag.hub,y)>10){
        pose(position+Math.atan2(Math.sin(delta),Math.cos(delta))/17)
        if(Math.abs(position-drag.from)>.004)drag.moved=true
      }
      drag.angle=angle
    }else{
      pose(drag.from+(x-drag.x)/515)
      if(Math.abs(x-drag.x)>5)drag.moved=true
    }
  })
  api.on(pad,'pointerup',e=>{
    if(drag?.id===e.pointerId&&!drag.moved)wind(position>.5?0:1)
    drag=null
  })
  api.on(pad,'lostpointercapture',()=>{drag=null})
  api.on(pad,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End',' ','Enter'].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key==='Enter'||e.key===' ')wind(position>.5?0:1)
    else pose(e.key==='Home'?0:e.key==='End'?1:position+(['ArrowLeft','ArrowDown'].includes(e.key)?-.04:.04))
  })
  pose(position)
  function seek(t){pose(.23+.71*(.5-.5*Math.cos(t*Math.PI)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
