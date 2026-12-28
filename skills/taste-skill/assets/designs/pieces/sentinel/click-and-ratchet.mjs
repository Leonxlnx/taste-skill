export const meta={
  id:'click-and-ratchet',title:'Click and ratchet',kind:'component',ratio:1.55,
  tags:['watchmaking','winding','spring','mechanism'],
  use:'Show how the click of a watch lets a ratchet wheel advance in just one direction.',
  interaction:'Turn clockwise and release between teeth to see the backlash. Tap or press Space to wind one tooth.',
  defaults:{paper:'#0b2627',ink:'#d9e8e3',accent:'#deb261',teeth:20,duration:3900}
}

export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none;touch-action:pan-y}svg:focus-visible{outline-offset:-5px}.wind{cursor:grab;touch-action:none}.wind:active{cursor:grabbing}')
  const svg=api.svg('svg',{role:'button',tabindex:0,'aria-label':'Wind the ratchet clockwise by one tooth'},root)
  const s=(type,attrs,parent=svg)=>api.svg(type,attrs,parent)
  const path=(g,d,fill,stroke,width=1,opacity=1)=>s('path',{d,fill,stroke,'stroke-width':width,opacity,'stroke-linejoin':'round'},g)
  const ring=(g,r,fill,stroke,width=1,opacity=1)=>s('circle',{r,fill,stroke,'stroke-width':width,opacity},g)
  const layer=(x,y,g=svg)=>s('g',{transform:'translate('+x+' '+y+')'},g)
  const defs=s('defs',{})
  function alloy(id,color,dark,high,rot){
    const metal=s('linearGradient',{id,gradientTransform:'rotate('+rot+' .5 .5)'},defs)
    for(const [offset,c] of [[0,color],[.16,high],[.46,color],[.68,dark],[.78,color],[.98,high]])s('stop',{offset,'stop-color':c},metal)
    return 'url(#'+id+')'
  }
  const gold=alloy('ratchet-gold',p.accent,'#89643a','#ffe8a6',37)
  const steel=alloy('ratchet-steel',p.ink,'#758585','#fbfffe',74)
  const edge=alloy('ratchet-edge','#648383','#273a3b',p.ink,141)
  const dark='#091514',n=Math.max(14,Math.min(32,Math.round(Number(p.teeth)||20))),deg=360/n
  const rad=a=>a*Math.PI/180
  const xy=(r,a)=>[r*Math.sin(rad(a)),-r*Math.cos(rad(a))].map(x=>x.toFixed(2)).join(' ')
  function screw(g,x,y,r,a){
    const m=layer(x,y,g)
    ring(m,r+6,dark,p.ink,1.3)
    ring(m,r+2,edge,dark,1)
    ring(m,r,steel,'#fffae5',1.8)
    ring(m,r-4,'none','#29474c',1,.65)
    const b=s('g',{transform:'rotate('+a+')'},m)
    s('rect',{x:-r+1,y:-.154*r,width:2*r-2,height:.31*r,rx:2,fill:dark},b)
    path(b,'M'+(1-r)+' '+(.155*r)+'H'+(r-1),'none','#ffffff',1.6)
  }
  const base=layer(580,440)
  ring(base,397,'none',p.ink,1,.46)
  ring(base,391,'none',p.ink,1,.26)
  ring(base,354,dark,p.ink,1.2,.65)
  ring(base,348,'none',dark,12,.8)
  for(let i=0;i<60;i++)path(base,'M'+xy(383,i*6)+'L'+xy(i%5?377:362,i*6),'none',p.ink,i%5?1:2,.36)
  const plate=layer(0,0)
  path(plate,'M-140 172H144C198 172 215 214 191 259C152 335 159 406 119 451Q84 493 -32 493H-140Z',edge,p.ink,2)
  path(plate,'M-100 182H141C185 182 205 214 182 255C145 341 149 401 113 445Q82 483 -42 483H-100','none',dark,2)
  screw(plate,98,397,31,37)
  const rotor=layer(580,440)
  const wheel=s('g',{class:'wind'},rotor)
  let teeth='M0 -292'
  for(let i=0;i<n;i++){
    const a=deg*i
    teeth+='L'+xy(324,a)+'L'+xy(324,a+.08*deg)+'Q'+xy(314,a+.53*deg)+' '+xy(292,a+deg)
  }
  teeth+='Z'
  path(wheel,teeth,gold,dark,3)
  for(let i=0;i<n;i++){
    const g=s('g',{transform:'rotate('+i*deg+')'},wheel)
    path(g,'M0 -292V-324L'+xy(324,.08*deg)+'Q'+xy(314,.53*deg)+' '+xy(292,deg)+'L'+xy(284,deg)+'Q'+xy(306,.53*deg)+' '+xy(316,.1*deg)+'Z',edge,dark,1.2)
    path(g,'M2 -293V-320L'+xy(322,.08*deg)+'Q'+xy(313,.53*deg)+' '+xy(292,deg),'none','#fff9d8',1.6)
  }
  ring(wheel,278,'none',dark,2)
  ring(wheel,274,'none','#fff5cb',1.5)
  ring(wheel,264,'none','#ffe3aa',5)
  ring(wheel,256,'none',dark,1.3)
  for(let i=0;i<6;i++){
    const g=s('g',{transform:'rotate('+60*i+')'},wheel)
    const hole='M-17 -111Q0 -119 17 -111L73 -211Q78 -224 64 -228A237 237 0 0 0 -64 -228Q-78 -224 -73 -211Z'
    path(g,hole,p.paper,dark,7)
    path(g,hole,'none','#ffeac0',1.8)
    path(g,'M-59 -218A224 224 0 0 1 59 -218L3 -120','none',dark,7)
    const spoke=s('g',{transform:'rotate(30)'},g)
    path(spoke,'M-17 -99L-30 -239Q0 -250 30 -239L17 -99Z','none','#935925',1.3)
    if(i%2===0)screw(spoke,0,-203,16,5+i*19)
    else ring(layer(0,-201,spoke),15,'none',dark,2)
  }
  ring(wheel,102,gold,dark,2.4)
  for(let i=0;i<7;i++)ring(wheel,98-4*i,'none',i%2?p.ink:dark,1,.6)
  screw(wheel,0,0,61,24)
  const spring=s('g',{})
  const leaf=path(spring,'','none',dark,18)
  const leafFace=path(spring,'','none',steel,12)
  const leafEdge=path(spring,'','none','#f8fff8',1.9)
  path(svg,'M887 61H1170V314H1005Q962 316 946 269L881 105Q870 72 887 61Z',edge,dark,4)
  path(svg,'M935 65H1170V292H1005Q979 292 966 262L905 109Q890 65 935 65',steel,p.ink,1.4)
  screw(svg,962,120,23,126)
  const bearing=layer(176,117)
  const finger=s('g',{},bearing)
  const contour='M-61 0A61 61 0 0 1 43 -43C86 -1 213 -25 304 -34Q414 -46 412 -13L416 31H404Q378 -7 278 4C165 12 76 9 44 43A61 61 0 0 1 -61 0Z'
  path(finger,contour,dark,dark,12,.8).setAttribute('transform','translate(3 7)')
  path(finger,contour,steel,dark,3)
  path(finger,'M52 -27C118 10 238 -45 378 -30Q404 -29 406 -11L410 19H407C348 -51 90 19 52 21Z',edge,dark,1)
  path(finger,'M69 -16C171 3 321 -53 411 -13Q406 0 394 -3C309 -35 172 6 69 -8Z',steel,p.ink,1)
  path(finger,'M393 12L395 -16L412 -9L416 31H404Z',p.accent,dark,2)
  screw(bearing,0,0,42,-25)
  let turns=0
  function pose(pos){
    turns=pos
    const f=pos-Math.floor(pos)
    const q=Math.min(1,f/.92)
    const lift=(44*q-12*q*q)*(1-Math.max(0,(f-.972)/.028))
    const y=76-lift*.77
    wheel.setAttribute('transform','rotate('+(deg*pos+2.48)+')')
    finger.setAttribute('transform','rotate('+(-lift*180/(Math.PI*412))+')')
    const d='M947 113C835 -21 668 '+(y-62)+' 527 '+y
    leaf.setAttribute('d',d);leafFace.setAttribute('d',d);leafEdge.setAttribute('d',d)
  }
  api.resize((w,h)=>{
    const a=w/Math.max(h,1)
    const width=Math.min(1150,Math.max(740,a*620))
    const height=Math.min(940,Math.max(586,width/Math.max(.5,a)))
    svg.setAttribute('viewBox',[(1055-width)/2,(624-height)*.24,width,height].join(' '))
  })
  let drag
  function angle(e){
    const m=svg.getScreenCTM()
    return Math.atan2((e.clientY-m.f)/m.d-440,(e.clientX-m.e)/m.a-580)
  }
  function wind(){
    const a=turns,b=Math.floor(a+1.00001)
    api.tween(Math.min(675,p.duration/5),t=>pose(a+(b-a)*t*t*(3-2*t)))
  }
  api.on(svg,'pointerdown',e=>{
    if(e.button!==0||drag)return
    api.stop();drag={id:e.pointerId,angle:angle(e),x:e.clientX,y:e.clientY,moved:false}
    svg.setPointerCapture(e.pointerId)
  })
  api.on(svg,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4&&!drag.moved)return
    drag.moved=true
    const a=angle(e),d=a-drag.angle
    pose(Math.max(Math.floor(turns),turns+Math.atan2(Math.sin(d),Math.cos(d))/rad(deg)))
    drag.angle=a
  })
  function end(e){
    if(e.pointerId!==drag?.id)return
    const tap=!drag.moved&&e.type==='pointerup';drag=null
    if(tap){wind();return}
    const a=turns
    api.tween(210,t=>pose(Math.floor(a)+(a%1)*(1-t)**3))
  }
  api.on(svg,'pointerup',end);api.on(svg,'lostpointercapture',end)
  api.on(svg,'keydown',e=>{if([' ','Enter','ArrowRight'].includes(e.key)){e.preventDefault();wind()}})
  function seek(t){pose(5*(.5-.5*Math.cos(t*Math.PI)))}
  pose(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
