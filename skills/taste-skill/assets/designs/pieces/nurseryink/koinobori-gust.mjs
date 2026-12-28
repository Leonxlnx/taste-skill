export const meta={
  id:'koinobori-gust',title:'Wind in the carp',kind:'component',
  tags:['wind','textiles','koinobori'],
  use:'Explore the movement of a Japanese carp streamer as the wind rises and falls.',
  interaction:'Aim the tail with a finger or arrow keys. Release or press Space to send a gust along the cloth.',
  ratio:1.75,
  defaults:{paper:'#fff8e4',ink:'#193679',accent:'#e13c2a',saffron:'#ffbc32',mist:'#afcfc7',duration:2450}
}
export function mount(root,p,api){
  const n=p.ink,c=p.accent,w=p.paper,b=p.saffron,h=p.mist
  api.css('button{all:unset;display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y}button:active{cursor:grabbing}button:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}svg{display:block;width:100%;height:100%;user-select:none}')
  const control=api.el('button',{type:'button','aria-label':'Send a gust through the carp. Aim with arrow keys.'},root)
  const v=api.svg,svg=v('svg',{'aria-hidden':true},control),defs=v('defs',{},svg)
  const path=(parent,d,fill,stroke,sw)=>v('path',{d,fill,stroke,'stroke-width':sw,'stroke-linecap':'round','stroke-linejoin':'round'},parent)
  const group=(parent,transform)=>v('g',{transform},parent)
  const dot=(parent,cx,cy,r,fill)=>v('circle',{cx,cy,r,fill},parent)
  const tx=(el,t)=>el.setAttribute('transform',t)
  const ink=v('pattern',{id:'carp-weft',width:11,height:9,patternUnits:'userSpaceOnUse',patternTransform:'rotate(-19)'},defs)
  path(ink,'M0 1L11 0L7 1.2ZM0 5H11L2 6ZM6 1L7 8L5.8 7Z',n)
  const sun=group(svg)
  dot(sun,0,0,139,c);dot(sun,0,0,139,'url(#carp-weft)').setAttribute('opacity','.28')
  const clouds=[1,2,3].map((_,i)=>{
    const el=group(svg)
    path(el,'M-156 0Q-163 -11 -144 -12H-65Q-87 -35 -53 -37H89Q115 -34 91 -20H35Q11 -20 36 -11H151Q175 -6 157 1ZM-64 17Q-65 10 -54 10H75Q87 12 70 17Z',h)
    return el
  })
  const pole=group(svg)
  path(pole,'M-5 0L-8 1800H13L5 0Z',n)
  const spinner=group(pole,'translate(0 -61)')
  for(let i=0;i<8;i++){
    const blade=group(spinner,'rotate('+(i*45)+')')
    path(blade,'M-2 0L-14 -36L12 -28Z',i%2?n:b)
  }
  dot(spinner,0,0,11,c)
  dot(pole,0,0,9,n)
  const cords=path(svg,'M0 0','none',n,2.4)
  const kite=group(svg)
  const dorsal=path(kite,'',b,n,3),tail=path(kite,'',c,n,3),rays=path(kite,'',n)
  const skin=path(kite,'',n)
  const body=v('clipPath',{id:'koi-body'},defs),bodyEdge=path(body,'','black')
  const panels=v('g',{'clip-path':'url(#koi-body)'},kite)
  const scales=[]
  for(let i=9;i>=0;i--){
    for(let j=-2;j<=2;j++){
      const plate=group(panels)
      path(plate,'M-28 -27C9 -32 39 -17 39 0S11 32 -28 26Z',i===4?c:n,w,4.2)
      path(plate,'M-8 -15C21 -18 31 -2 17 10Q25 -2 -8 -15Z',b)
      scales.push({plate,x:141+42*i+(j%2?0:21),z:j*49+(i%2?1:-1)*1.5})
    }
  }
  const lines=path(panels,'','url(#carp-weft)')
  lines.setAttribute('opacity','.22')
  const head=group(kite)
  path(head,'M0 -88C46 -100 108 -101 146 -90Q204 -7 124 90Q44 91 0 76Z',w,n,4)
  path(head,'M-3 -86Q34 -92 85 -92Q30 -45 39 9Q29 36 56 81L-3 78Z',c)
  path(head,'M87 -91Q121 -101 145 -88Q186 -13 125 86L97 88Q154 13 144 -8L98 8L130 -41Z',c)
  path(head,'M97 -86L140 -66L115 -23L125 -58L88 -65Z',n)
  path(head,'M14 37Q83 68 123 26Q112 62 70 59L95 74L49 70Z',n)
  dot(head,74,-29,48,n);dot(head,74,-29,41,b)
  dot(head,75,-28,31,w);dot(head,73,-27,24,n);dot(head,62,-35,7,w)
  v('ellipse',{cx:-1,cy:-4,rx:23,ry:84,fill:n,stroke:c,'stroke-width':8},head)
  path(head,'M-8 -63Q-21 -10 -10 42Q-12 8 -4 -52Z',w)
  const fin=group(kite)
  path(fin,'M-9 -5Q63 7 125 77L85 74L77 98L45 81L27 98Q-20 65 -9 -5Z',b,n,3)
  path(fin,'M2 14L67 77L22 48ZM17 14L96 64L58 52ZM4 42L30 81L18 76Z',n)
  const streamers=[c,b,n].map(fill=>path(svg,'',fill))
  let upright=false,baseX=100,baseY=227,angle=0,phase=0,pressure=0,wind=0,hold=null
  function radius(x){return 93-47*Math.pow(x/550,2)+7*Math.sin(x/107)}
  function wave(x){
    const t=x/600
    return (35+pressure*20)*(Math.sin(t*7.7+phase)-Math.sin(phase))*t+12*Math.sin(phase*1.6+t*12)*t
  }
  function slope(x){return Math.atan2(wave(x+1)-wave(x-1),2)*180/Math.PI}
  function point(x,y){return x+' '+(wave(x)+y)}
  function cloth(value,cycle=0,gust=0){
    phase=cycle;pressure=gust;wind=value
    angle=upright?70-value*16:value*13
    tx(kite,'translate('+baseX+' '+baseY+') rotate('+angle+')')
    const a=angle*Math.PI/180
    cords.setAttribute('d','M'+(baseX+Math.sin(a)*86)+' '+(baseY-Math.cos(a)*86)+'L54 '+(upright?110:222)+'L'+(baseX-Math.sin(a)*78)+' '+(baseY+Math.cos(a)*78))
    tx(spinner,'translate(0 -61) rotate('+(cycle*40+value*50)+')')
    let d='M'+point(0,-radius(0))
    for(let x=10;x<=550;x+=10)d+='L'+point(x,-radius(x))
    for(let x=550;x>=0;x-=10)d+='L'+point(x,radius(x))
    for(const piece of [skin,bodyEdge,lines])piece.setAttribute('d',d+'Z')
    dorsal.setAttribute('d','M'+point(207,-71)+'Q'+point(279,-141)+' '+point(357,-119)+'L'+point(334,-94)+'L'+point(395,-99)+'L'+point(364,-63)+'Z')
    tail.setAttribute('d','M'+point(522,-43)+'Q'+point(571,-51)+' '+point(658,-111)+'L'+point(621,-3)+'L'+point(666,110)+'Q'+point(556,57)+' '+point(521,41)+'Z')
    let ray=''
    for(const z of [-1,1])ray+='M'+point(541,z*36)+'L'+point(636,z*88)+'L'+point(580,z*32)+'ZM'+point(545,z*15)+'L'+point(614,z*35)+'L'+point(594,z*13)+'Z'
    rays.setAttribute('d',ray)
    scales.forEach(({plate,x,z})=>tx(plate,'translate('+point(x,z*radius(x)/93)+') rotate('+(slope(x)*.68)+') scale(1 '+radius(x)/93+')'))
    tx(fin,'translate('+point(161,23)+') rotate('+(slope(161)+9*Math.sin(phase))+')')
    streamers.forEach((el,i)=>{
      const x=upright?69+i*11:54, y=(upright?110:222)+13+i*11
      const endX=upright?107+32*i+18*Math.sin(cycle+i):282+60*i, endY=upright?520+i*43:395+i*21+wind*73+Math.sin(i+cycle)*18
      el.setAttribute('d','M'+x+' '+y+'Q'+(x+13)+' '+(y+202)+' '+endX+' '+endY+'Q'+(x-18)+' '+(y+218)+' '+x+' '+y+'Z')
    })
    clouds.forEach((el,i)=>{
      const [x,y,z]=(upright?[[435,215,.88],[193,672,.95],[511,805,.54]]:[[282,91,.79],[740,421,1],[536,383,.55]])[i]
      tx(el,'translate('+(x+24*Math.sin(cycle*.5+i))+' '+y+') scale('+z+')')
    })
  }
  api.resize((width,height)=>{
    upright=width<height
    baseX=upright?209:138;baseY=upright?119:225
    svg.setAttribute('viewBox',upright?'0 0 639 902':'0 -60 865 537')
    tx(sun,upright?'translate(435 363)':'translate(647 116)')
    tx(pole,'translate(54 '+(upright?110:222)+')')
    cloth(wind,phase,pressure)
  })
  function blow(from,to){
    const start=phase
    api.tween(p.duration,t=>cloth(from+(to-from)*(.5-.5*Math.cos(t*Math.PI)),start-t*4*Math.PI,Math.sin(t*Math.PI)))
  }
  api.on(control,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();hold={x:e.clientX,y:e.clientY,wind,phase}
    control.setPointerCapture(e.pointerId)
  })
  api.on(control,'pointermove',e=>{
    if(!hold||!e.isPrimary)return
    const delta=upright?(e.clientX-hold.x)/control.clientWidth:(e.clientY-hold.y)/control.clientHeight
    cloth(Math.max(-1,Math.min(1,hold.wind+delta*3.4)),hold.phase-delta*8,Math.min(1,Math.abs(delta*4)))
  })
  api.on(control,'pointerup',e=>{if(hold&&e.isPrimary){hold=null;blow(wind,wind>.22?-.53:.42)}})
  api.on(control,'pointercancel',()=>{hold=null})
  api.on(control,'click',e=>{if(!e.detail)blow(wind,wind>0?-.53:.42)})
  api.on(control,'keydown',e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();api.stop()
    cloth(Math.max(-1,Math.min(1,wind+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-.2:.2))),phase)
  })
  function seek(t){cloth(-.14+.52*Math.sin(1.7*Math.PI*t),-t*4*Math.PI,Math.sin(t*Math.PI))}
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
