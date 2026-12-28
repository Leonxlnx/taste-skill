export const meta={
  id:'gimbal-jog',title:'Gimbal jog',kind:'component',ratio:1.41,
  tags:['joystick','direction','pan','spring'],
  use:'Steer a camera or choose a direction with a sprung eight-way joystick.',
  interaction:'Drag from the ball or press a directional mark. Arrow keys move the stick. Release to return it to centre.',
  defaults:{paper:'#edeb80',ink:'#282826',accent:'#2449b4',font:'Manrope, sans-serif',duration:2450}
}
export function mount(root,p,api){
  api.css(`
  .jog{position:absolute;left:50%;top:50%;width:630px;height:458px;cursor:grab;user-select:none;touch-action:none;outline:none}
  .jog:active{cursor:grabbing}
  .jog svg{width:100%;height:100%;display:block;overflow:visible}
  .jog:focus-visible .cue{stroke:var(--ink);stroke-width:3}
  `)
  const pad=api.el('div',{class:'jog',role:'group',tabindex:'0','aria-label':'Eight-way camera jog. Use arrow keys or drag.'},root)
  const s=api.svg,svg=s('svg',{viewBox:'0 0 630 458','aria-hidden':'true'},pad)
  const defs=s('defs',{},svg)
  const ellipse=(cx,cy,rx,ry,fill,extra={},parent=svg)=>s('ellipse',{cx,cy,rx,ry,fill,...extra},parent)
  function gradient(id,colors,radial=false){
    const g=s(radial?'radialGradient':'linearGradient',{id:'jog-'+id,...(radial?{cx:'.34',cy:'.21',r:'.78'}:{})},defs)
    for(const [offset,c,o=1] of colors)s('stop',{offset,'stop-color':c,'stop-opacity':o},g)
    return 'url(#jog-'+id+')'
  }
  const rubber=gradient('boot',[[0,'#1c1c1d'],[.18,'#5d5e5e'],[.27,'#494a4a'],[.5,'#2a2a2c'],[.77,'#0e0e10'],[1,'#282829']])
  const chrome=gradient('shaft',[[0,'#212227'],[.13,'#c7c7c7'],[.24,'#fcfcfa'],[.29,'#cac9c1'],[.48,'#73767d'],[.69,'#141620'],[.85,'#373939'],[1,'#acaeaf']])
  const ball=gradient('enamel',[[0,'#fff',.36],[.35,'#fff',.07],[.55,'#15141c',.06],[.81,'#060617',.54],[.95,'#0a0a13',.71],[1,'#fff',.14]],true)
  const blur=s('filter',{id:'jog-blur',x:'-50%',y:'-100%',width:'230%',height:'320%'},defs)
  s('feGaussianBlur',{stdDeviation:9},blur)
  const axes=[]
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=315+232*Math.sin(a),y=282-130*Math.cos(a)
    const mark=s('path',{d:i%2?'M-6 2L0 -5L6 2':'M-14 7L0 -7L14 7',transform:'translate('+x+' '+y+') scale(1 .82) rotate('+i*45+')',stroke:'var(--ink)','stroke-width':i%2?4:6,'stroke-linecap':'square',fill:'none'},svg)
    axes.push(mark)
  }
  ellipse(315,282,268,155,'none',{class:'cue'})
  ellipse(330,295,165,94,'#171713',{filter:'url(#jog-blur)',opacity:.42})
  const cast=ellipse(407,322,92,42,'#1d1c17',{filter:'url(#jog-blur)',opacity:.32})
  ellipse(315,282,163,96,'#141414',{stroke:'#fff','stroke-opacity':.36,'stroke-width':3})
  ellipse(315,274,157,91,rubber)
  ellipse(315,274,146,83,'#0a0b0c')
  const folds=[]
  for(let i=0;i<5;i++){
    const g=s('g',{},svg)
    const rx=138-i*18,ry=rx*.54
    ellipse(0,6,rx,ry,'#0b0b0d',{},g)
    ellipse(0,0,rx,ry,rubber,{stroke:'#fff','stroke-opacity':.13,'stroke-width':1.2},g)
    ellipse(0,-3,rx-10,ry-8,'#121315',{},g)
    folds.push(g)
  }
  const shaft=s('rect',{x:-15,y:-143,width:30,height:153,rx:14,fill:chrome},svg)
  const knob=s('g',{},svg)
  ellipse(0,0,75,75,'var(--accent)',{},knob)
  ellipse(0,0,75,75,ball,{},knob)
  s('path',{d:'M-70 23 Q-21 73 70 24',fill:'none',stroke:'#040418','stroke-width':1.5,opacity:.35},knob)
  s('path',{d:'M-53 -31 Q-42 -53 -18 -58 L-11 -46 Q-33 -40 -42 -20Z',fill:'#fff',opacity:.72},knob)
  s('path',{d:'M-1 -60Q16 -62 31 -51L26 -45Q12 -50 0 -48Z',fill:'#fff',opacity:.38},knob)
  s('path',{d:'M52 34Q70 19 67 -14',fill:'none',stroke:'#fff','stroke-width':3,'stroke-linecap':'round',opacity:.35},knob)
  let x=0,y=0,held=null,index=-1,ox=0,oy=0
  function pose(a,b){
    const length=Math.hypot(a,b)
    x=a/Math.max(1,length);y=b/Math.max(1,length)
    index=length<.19?-1:(8+Math.round(Math.atan2(x,-y)*4/Math.PI))%8
    for(const [i,mark] of axes.entries()){
      mark.setAttribute('stroke',i===index?'var(--accent)':'var(--ink)')
      mark.setAttribute('opacity',index<0||i===index?1:.46)
    }
    const tx=315+117*x,ty=130+55*y+21*Math.min(1,length)**2
    const px=315+36*x,py=231+20*y
    folds.forEach((g,i)=>g.setAttribute('transform','translate('+(315+36*x*(i/4)**1.5)+' '+(275-i*11+20*y*i/4)+')'))
    const angle=Math.atan2(tx-px,py-ty)*180/Math.PI,len=Math.hypot(tx-px,ty-py)
    shaft.setAttribute('transform','translate('+px+' '+py+') rotate('+angle+')')
    shaft.setAttribute('y',-len)
    shaft.setAttribute('height',len+9)
    knob.setAttribute('transform','translate('+tx+' '+ty+')')
    cast.setAttribute('cx',407+91*x)
    cast.setAttribute('cy',322+55*y)
  }
  function report(){
    if(index>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index,x,y},bubbles:true,composed:true}))
  }
  function release(){
    const a=x,b=y
    report()
    api.tween(480,t=>{
      const v=Math.cos(3*Math.PI*t)*(1-t)**3
      pose(a*v,b*v)
    })
  }
  function local(e){
    const r=pad.getBoundingClientRect()
    return [(e.clientX-r.left)*630/r.width,(e.clientY-r.top)*458/r.height]
  }
  api.on(pad,'pointerdown',e=>{
    if(e.button!==0||held!=null)return
    api.stop()
    held=e.pointerId
    pad.setPointerCapture(held)
    const [dx,dy]=local(e)
    if(Math.hypot(dx-315-117*x,dy-130-55*y)<80){ox=dx-117*x;oy=dy-68*y}
    else {ox=315;oy=282;pose((dx-ox)/117,(dy-oy)/68)}
  })
  api.on(pad,'pointermove',e=>{
    if(held!==e.pointerId)return
    const [dx,dy]=local(e)
    pose((dx-ox)/117,(dy-oy)/68)
  })
  api.on(pad,'lostpointercapture',e=>{if(held===e.pointerId){held=null;release()}})
  const keys=new Set()
  const directions={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}
  function keyed(){
    let a=0,b=0
    for(const key of keys){a+=directions[key][0];b+=directions[key][1]}
    if(keys.size)pose(a,b)
    else release()
  }
  for(const name of ['keydown','keyup'])api.on(pad,name,e=>{
    if(!Object.hasOwn(directions,e.key)||held!==null)return
    e.preventDefault()
    if(e.repeat)return
    api.stop()
    if(name==='keydown')keys.add(e.key)
    else keys.delete(e.key)
    keyed()
  })
  api.on(pad,'blur',()=>{if(keys.size){keys.clear();release()}})
  function seek(t){
    const u=Math.min(1,t/.82)
    const v=t<.82?Math.min(1,Math.sin(u*Math.PI*.65)*2.9):Math.cos((t-.82)*Math.PI*2/.18)*((1-t)/.18)**3
    pose(v*Math.sin(u*Math.PI*1.52),-v*Math.cos(u*Math.PI*1.52))
  }
  api.resize((w,h)=>pad.style.transform='translate(-50%,-50%) scale('+Math.min(w/630,h/458)+')')
  pose(0,0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
