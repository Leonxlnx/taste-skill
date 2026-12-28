export const meta={
  id:'pass-the-mic',title:'Pass the mic',kind:'component',ratio:1.75,
  tags:['open mic','poetry','performers','stage'],
  use:'Cue the reader on a small stage and display the title of their piece.',
  interaction:'Swing the microphone to pass the floor forward or back, tap for the next reader, or use arrow keys.',
  defaults:{
    paper:'#150e16',ink:'#f7e9c7',accent:'#93212e',font:'Anton, Impact, sans-serif',
    metal:'#c7c2b9',station:'VERSE',readers:['TESS BANKS','KAI SATO','ROSA MOSS'],
    pieces:['After the last train','Lantern fish','All the rooms we knew'],duration:1290
  }
}
export function mount(root,p,api){
  api.css(`
    .curtain{position:absolute;inset:0;background:linear-gradient(0deg,#0f0412c9,#14050c15),
      repeating-linear-gradient(94deg,#00000030 0%,#0007 2.4%,#0000001a 4.7%,#fff1 5%,#0002 8.6%,#0006 10%,#0000 12%),
      var(--accent)}
    .beam{position:absolute;inset:-23%;background:radial-gradient(ellipse at 63% 46%,transparent 5%,#0001 21%,#000b 50%,var(--paper) 70%);pointer-events:none}
    .nameplate{position:absolute;left:45%;top:9%;height:82%;width:51%;display:flex;flex-direction:column;justify-content:center;transform-origin:left center}
    .artist{font-weight:400;line-height:1.035;letter-spacing:-.03em;overflow-wrap:anywhere;white-space:pre-line;text-shadow:.02em .03em .05em #1309113b}
    .title{font:400 5.2cqmin/1.05 'Instrument Serif',Georgia,serif;margin-top:.51em;text-wrap:balance;overflow-wrap:anywhere}
    .mic{position:absolute;left:5%;top:6%;width:36%;height:100%;padding:0;border:0;background:none;cursor:grab;
      touch-action:pan-y;transform-origin:50% 77%;filter:drop-shadow(.8cqmin 1.4cqmin 1.5cqmin #12040c80)}
    .mic:active{cursor:grabbing}.mic svg{display:block;width:100%;height:100%;overflow:visible}
    .mic:focus-visible{outline:2px solid currentColor;outline-offset:-6px}
    @container(max-aspect-ratio:1/1){
      .mic{height:81%;width:52%;top:26%;left:-6%}
      .nameplate{left:49%;width:49%;top:3%;height:74%}
      .title{font-size:6.25cqw}
    }
  `)
  api.el('div',{class:'curtain'},root)
  const beam=api.el('div',{class:'beam'},root)
  const plaque=api.el('div',{class:'nameplate','aria-live':'polite'},root)
  const artist=api.el('div',{class:'artist'},plaque)
  const title=api.el('div',{class:'title'},plaque)
  const mic=api.el('button',{class:'mic',type:'button','aria-label':meta.interaction},root)
  const svg=api.svg('svg',{viewBox:'0 0 360 620','aria-hidden':true},mic)
  const defs=api.svg('defs',{},svg)
  const dark='#15131b'
  function gradient(name,colors,vertical=false){
    const id='pass-the-mic-'+name
    const g=api.svg('linearGradient',{id,x1:0,x2:vertical?0:1,y1:0,y2:vertical?1:0},defs)
    colors.forEach(([offset,color])=>api.svg('stop',{offset,'stop-color':color},g))
    return 'url(#'+id+')'
  }
  const steel=gradient('steel',[[0,dark],[.048,'#989391'],[.115,p.metal],[.165,'#fff'],[.205,p.metal],[.41,'#8a8684'],[.62,'#34303a'],[.655,'#22212b'],[.84,p.metal],[.89,'#fff'],[.95,'#79777a'],[1,dark]])
  const rim=gradient('rim',[[0,'#fff'],[.09,p.metal],[.27,'#4d4a4b'],[.36,dark],[.54,'#757270'],[.8,p.metal],[.93,'#fff'],[1,dark]],true)
  const steelCap=gradient('cap',[[0,'#fff'],[.34,p.metal],[.67,'#524e52'],[1,dark]],true)
  const rect=(x,y,width,height,rx,fill,group=svg,extra={})=>api.svg('rect',{x,y,width,height,rx,fill,...extra},group)
  const circle=(cx,cy,r,fill,group=svg)=>api.svg('circle',{cx,cy,r,fill},group)
  rect(158,452,44,540,5,steel)
  rect(145,453,70,126,9,steel)
  for(const y of [465,472,545,555,564])rect(144,y,72,5,2,rim)
  rect(138,422,84,76,15,steel)
  rect(141,473,78,11,4,rim)
  const cradle=api.svg('g',{},svg)
  for(const [w,color] of [[37,dark],[34,rim],[22,steel]]){
    api.svg('path',{d:'M23 257 V365 Q23 449 107 449 H253 Q337 449 337 365 V257',stroke:color,'stroke-width':w,fill:'none'},cradle)
  }
  for(const x of [24,336]){
    circle(x,254,26,steel)
    circle(x,254,19,rim)
    circle(x,254,10,steel)
    rect(x-6,252,12,4,2,dark)
  }
  const capsule=api.svg('g',{},svg)
  rect(47,25,266,386,89,dark,capsule)
  rect(44,13,272,385,86,steel,capsule,{stroke:'#fff8','stroke-width':1.3})
  rect(54,24,252,360,78,steelCap,capsule,{opacity:.43})
  for(let i=0;i<8;i++){
    const y=57+i*38,off=i===0?19:i===7?8:0
    rect(57+off,y+3,246-off*2,23,11,'#ffffff8c',capsule)
    rect(57+off,y,246-off*2,23,11,dark,capsule)
    rect(66+off,y+3,228-off*2,3,1,'#000',capsule)
    const holes=Array.from({length:3},(_,j)=>`M${69+off+2*(j%2)} ${y+8+j*4} h${221-off*2}`).join(' ')
    api.svg('path',{d:holes,stroke:'#e9e3d360','stroke-width':1.5,'stroke-dasharray':'1.4 3.6'},capsule)
  }
  for(let i=0;i<6;i++)rect(118+i*23,22,10,23,5,dark,capsule)
  rect(156,42,49,294,16,steel,capsule)
  rect(164,55,33,268,13,steelCap,capsule)
  rect(169,73,23,226,11,p.accent,capsule)
  api.svg('path',{d:'M180 87 V278',stroke:'#fff3','stroke-width':2,'stroke-dasharray':'2 4'},capsule)
  rect(111,323,139,47,14,rim,capsule)
  rect(115,327,131,39,10,dark,capsule)
  api.svg('text',{x:181,y:354,'font-size':Math.min(23,125/Math.max(1,String(p.station).length)),fill:p.ink,'letter-spacing':3,'text-anchor':'middle'},capsule,p.station)
  for(const x of [93,269]){
    circle(x,347,8,rim,capsule)
    rect(x-4,346,8,2,1,dark,capsule)
  }
  const readers=p.readers.length?p.readers:meta.defaults.readers
  const n=readers.length,wrap=v=>(v%n+n)%n
  let value=0,display=-1,drag=null
  function typeset(){
    const words=String(readers[display]).trim().split(/\s+/)
    artist.textContent=words.join('\n')
    artist.style.fontSize=Math.min(plaque.clientWidth*1.72/Math.max(1,...words.map(s=>s.length)),plaque.clientHeight*.72/words.length)+'px'
  }
  function pose(a,direction=1){
    value=a
    const index=wrap(Math.round(a)),slip=a-Math.round(a)
    if(index!==display){
      display=index
      typeset()
      title.textContent=p.pieces[index]||''
    }
    const reach=direction*Math.sin(slip*Math.PI)**2
    mic.style.transform=`rotate(${-8+reach*14}deg)`
    capsule.setAttribute('transform',`rotate(${-reach*3} 180 254)`)
    beam.style.transform=`translateX(${reach*9}%)`
    plaque.style.transform=`translateX(${-slip*15}%) skewY(${reach*2}deg)`
    plaque.style.opacity=1-.56*reach*reach
  }
  function pass(to){
    const from=value
    api.tween(.66*p.duration,t=>pose(from+(to-from)*t*t*(3-2*t),Math.sign(to-from)||1))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:wrap(to)},bubbles:true,composed:true}))
  }
  api.on(mic,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,from:value}
    mic.setPointerCapture(e.pointerId)
  })
  api.on(mic,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    pose(drag.from+Math.min(.49,Math.max(-.49,(e.clientX-drag.x)/Math.max(1,root.clientWidth*.44))),Math.sign(e.clientX-drag.x)||1)
  })
  api.on(mic,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    pass(Math.round(drag.from)+(e.clientX-drag.x< -6?-1:1))
    drag=null
  })
  api.on(mic,'lostpointercapture',()=>{if(drag){pose(drag.from);drag=null}})
  api.on(mic,'click',e=>{if(!e.detail)pass(Math.round(value)+1)})
  api.on(mic,'keydown',e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    pass(Math.round(value)+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))
  })
  function seek(t){pose(t*t*(3-2*t))}
  function play(){api.tween(p.duration,seek)}
  seek(0)
  api.resize(typeset)
  return {seek,play}
}
