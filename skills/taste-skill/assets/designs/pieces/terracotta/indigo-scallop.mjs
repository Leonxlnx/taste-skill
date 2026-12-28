export const meta={
 id:'indigo-scallop',title:'Indigo scallop',kind:'component',ratio:1.32,
 tags:['porcelain','painting','decoration','pattern'],
 use:'Preview repeating brushwork on a scalloped porcelain platter and align it with the central carp.',
 interaction:'Choose a brush motif and turn the border by dragging the platter. Use arrow keys to rotate it.',
 defaults:{paper:'#edb640',ink:'#282129',accent:'#183f93',font:'DM Sans, sans-serif',motifs:['Bellflower','Reeds','Current'],duration:2750}
}
export function mount(root,p,api){
 const S=api.svg,svg=S('svg',{width:'100%',height:'100%',viewBox:'0 0 690 520'},root)
 const defs=S('defs',{},svg)
 api.css(`
 svg{display:block;user-select:none;overflow:visible}
 .dish{cursor:grab;touch-action:none;outline:none}
 .dish:active{cursor:grabbing}
 .press{cursor:pointer;outline:none}
 .press:focus-visible .imprint,.press:hover .imprint{stroke:var(--ink);stroke-width:2}
 .dish:focus-visible>.lip{stroke:var(--ink);stroke-width:4}
 `)
 function flowerShape(radius,amp){
  const pt=Array.from({length:360},(_,i)=>{
   const a=i*Math.PI/180,r=radius+amp*Math.cos(12*a)+.8*Math.sin(5*a+.6)+.55*Math.cos(3*a)
   return (Math.cos(a)*r).toFixed(2)+' '+(Math.sin(a)*r).toFixed(2)
  })
  return 'M'+pt.join('L')+'Z'
 }
 const porcelain=S('radialGradient',{id:'fish-stone',cx:'.52',cy:'.53',r:'.51',fx:'.68',fy:'.68'},defs)
 for(const [offset,c] of [[0,'#fffcf1'],[.56,'#fbf8eb'],[.72,'#e1e4dc'],[.79,'#c7cdce'],[.86,'#fffdf3'],[.98,'#faf9ed'],[1,'#e1e2d9']])S('stop',{offset,'stop-color':c},porcelain)
 const shade=S('radialGradient',{id:'fish-shade'},defs)
 for(const [offset,o] of [[0,.5],[.82,.38],[.94,.18],[1,0]])S('stop',{offset,'stop-color':'#61290d','stop-opacity':o},shade)
 const brush=S('filter',{id:'fish-bleed',x:'-10%',y:'-10%',width:'120%',height:'120%'},defs)
 S('feTurbulence',{type:'fractalNoise',baseFrequency:'.31',numOctaves:2,seed:3,result:'grain'},brush)
 S('feDisplacementMap',{in:'SourceGraphic',in2:'grain',scale:1.9,xChannelSelector:'R',yChannelSelector:'G'},brush)
 const brushwork=[
  ['M0 16C-17 16 -27 1 -22 -12Q-10 -10 -6 0Q-7 -16 0 -21Q9 -12 7 -1Q12 -14 22 -13Q25 12 0 16Z','M-5 15Q-22 8 -31 14Q-21 23 -5 15M5 15Q22 8 31 14Q21 23 5 15M-1 14Q-3 19 1 24Q4 20 2 14','M-9 12Q-19 6 -19 -5Q-16 5 -9 12M0 10Q-4 -4 0 -15Q3 -6 0 10M7 12Q17 5 18 -6Q19 2 7 12'],
  ['M-29 17Q-1 11 22 -14Q2 12 -29 20M-22 11Q-29 -14 -18 -21Q-12 -7 -22 11M-6 7Q-12 -15 3 -23Q3 -9 -6 7M7 -3Q9 -24 27 -21Q20 -12 7 -3','M-17 15Q-6 7 11 17Q0 23 -17 15M-1 7Q15 -4 30 3Q19 14 -1 7','M16 -8Q18 -11 24 -14Q16 -9 16 -8'],
  ['M-35 5Q-24 -16 -4 -21Q9 -23 15 -13Q22 0 10 5Q3 6 3 -4Q6 -8 12 -5Q9 -16 -5 -12Q-21 -10 -35 5M-31 13Q-18 -9 -2 -8Q-12 -6 -15 7Q-25 16 -31 13','M-22 20Q-11 13 -9 2Q-8 -3 -4 -5Q-5 8 10 10Q25 10 34 -5Q25 16 15 18Q3 21 -4 11Q-10 20 -22 20M21 -11Q27 -19 32 -14Q32 -8 21 -11','M-4 9Q1 13 9 14Q1 15 -4 9']
 ]
 for(let k=0;k<3;k++){
  const g=S('g',{id:'fish-print-'+k,fill:p.accent},defs)
  brushwork[k].forEach((d,j)=>S('path',{d,fill:j===2?'#f7f6e8':p.accent,opacity:[.97,.78,.85][j]},g))
  S('ellipse',{cx:-38,cy:1,rx:2.6,ry:3.4},g)
  S('ellipse',{cx:39,cy:1,rx:2.9,ry:3.3},g)
 }
 const tray=S('g',{},svg)
 S('ellipse',{cx:13,cy:17,rx:253,ry:247,fill:'url(#fish-shade)'},tray)
 const outline=flowerShape(224,5.8)
 S('path',{d:outline,transform:'translate(4 8)',fill:'#aa8f68'},tray)
 const dish=S('g',{class:'dish',tabindex:0,role:'slider','aria-label':'Border rotation in degrees','aria-valuemin':0,'aria-valuemax':360},tray)
 S('path',{class:'lip',d:outline,fill:'url(#fish-stone)',stroke:'#fefbee','stroke-width':3},dish)
 S('path',{d:flowerShape(217,5.25),stroke:p.accent,'stroke-width':3,opacity:.9,fill:'none'},dish)
 S('path',{d:flowerShape(212,5.25),stroke:p.accent,'stroke-width':1,opacity:.75,fill:'none'},dish)
 for(const r of [148,153])S('path',{d:flowerShape(r,.25),stroke:p.accent,'stroke-width':r===148?1.4:3.4,opacity:.87,fill:'none'},dish)
 const stamped=S('g',{},dish)
 const ring=Array.from({length:12},(_,i)=>S('use',{transform:'rotate('+(i*30)+') translate(0 -184) scale('+(1+.035*Math.sin(i*42))+')'},stamped))
 const painted=S('g',{fill:p.accent,filter:'url(#fish-bleed)'},dish)
 function line(g,d,w=2,c=p.accent,opacity=.9){
  S('path',{d,stroke:c,'stroke-width':w,'stroke-linecap':'round',fill:'none',opacity},g)
 }
 function carp(turn){
  const fish=S('g',{transform:'rotate('+turn+') translate(0 -50)'},painted)
  S('path',{d:'M-75 15C-54 -30 -19 -42 35 -28Q76 -18 88 20Q88 28 79 29Q58 45 21 29Q-31 -5 -67 20Q-76 25 -75 15Z'},fish)
  S('path',{d:'M-63 13Q-95 34 -108 22Q-104 39 -80 45Q-110 48 -121 77Q-76 68 -63 13M-42 -16Q-35 -57 0 -56Q-4 -47 20 -30M11 18Q-19 36 -21 60Q6 58 25 29',opacity:.8},fish)
  const white='#fcfce9'
  line(fish,'M42 -22Q30 5 46 32M49 -16Q39 5 51 24M72 25Q85 17 89 21',2.4,white)
  for(let i=0;i<5;i++){
   for(let j=0;j<4-Math.floor(i*.68);j++){
    const x=36-i*14,y=-21+13*j+i*1.35
    line(fish,'M'+x+' '+y+'q-14 3 -3 13',2,white,.84-i*.1)
   }
  }
  S('circle',{cx:64,cy:6,r:7,fill:white},fish)
  S('circle',{cx:66,cy:7,r:4},fish)
  line(fish,'M86 21q16 4 14 29M78 26Q91 32 86 47',1.8)
  for(let i=0;i<4;i++)line(fish,'M-69 21Q-82 '+(52-i*2)+' '+(-115+i*10)+' '+(71-i*3),1.4,white,.55)
  for(let i=0;i<3;i++)line(fish,'M'+(22-i*7)+' -'+(48+i*8)+'Q-1 -'+(58+i*8)+' -22 -'+(48+i*8),1.7)
 }
 carp(-27);carp(153)
 const rack=S('g',{},svg),buttons=[]
 let active=0,rotation=0,drag=null
 function update(n,angle){
  rotation=angle;active=n
  stamped.setAttribute('transform','rotate('+angle+')')
  dish.setAttribute('aria-valuenow',Math.round((angle%360+360)%360))
  for(const stamp of ring)stamp.setAttribute('href','#fish-print-'+n)
  buttons.forEach(({g,block,text},i)=>{
   g.setAttribute('aria-pressed',String(i===n))
   block.setAttribute('transform','translate(0 '+(n===i?4:0)+')')
   text.setAttribute('font-weight',i===n?700:400)
   text.setAttribute('opacity',i===n?1:.76)
  })
 }
 function emit(){
  root.dispatchEvent(new CustomEvent('select',{detail:{index:active,rotation:Math.round((rotation%360+360)%360)},bubbles:true,composed:true}))
 }
 for(let i=0;i<3;i++){
  const title=String(p.motifs?.[i]||meta.defaults.motifs[i])
  const g=S('g',{class:'press',role:'button',tabindex:0,'aria-label':title},rack)
  S('rect',{x:-53,y:-44,width:106,height:113,fill:'transparent'},g)
  S('rect',{x:-46,y:-29,width:92,height:75,rx:13,fill:'#754116',opacity:.3},g)
  S('rect',{x:-48,y:-32,width:95,height:75,rx:13,fill:'#b59256'},g)
  const block=S('g',{},g)
  S('rect',{x:-48,y:-38,width:95,height:75,rx:13,fill:'#fbfaee',class:'imprint'},block)
  S('use',{href:'#fish-print-'+i},block)
  const text=S('text',{y:70,'font-size':Math.min(17,177/title.length),'text-anchor':'middle',fill:p.ink},g,title)
  buttons.push({g,block,text})
  function choose(){
   const from=rotation
   api.tween(570,t=>update(i,from+30*(1-(1-t)**4)));emit()
  }
  api.on(g,'click',choose)
  api.on(g,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();choose()}})
 }
 const pointer=e=>{
  const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY
  const xy=pt.matrixTransform(dish.getScreenCTM().inverse())
  return Math.atan2(xy.y,xy.x)*180/Math.PI
 }
 api.on(dish,'pointerdown',e=>{
  if(e.button!==0||drag)return
  api.stop();drag={id:e.pointerId,last:pointer(e),moved:false};dish.setPointerCapture(e.pointerId)
 })
 api.on(dish,'pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  const a=pointer(e),d=(a-drag.last+540)%360-180
  if(Math.abs(d)>.1){drag.last=a;drag.moved=true;update(active,rotation+d)}
 })
 api.on(dish,'lostpointercapture',()=>{
  if(!drag)return
  if(!drag.moved)update(active,rotation+15)
  drag=null;emit()
 })
 api.on(dish,'keydown',e=>{
  const step={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key]
  if(!step)return
  api.stop();e.preventDefault();update(active,rotation+step*(e.shiftKey?15:3));emit()
 })
 api.resize((w,h)=>{
  const tall=w<1.04*h
  svg.setAttribute('viewBox',tall?'0 0 510 660':'0 0 690 520')
  tray.setAttribute('transform',tall?'translate(255 250)':'translate(270 260)')
  buttons.forEach(({g},i)=>g.setAttribute('transform',tall?'translate('+(112+i*143)+' 551)':'translate(587 '+(97+i*149)+')'))
 })
 function seek(t){update(Math.min(2,Math.floor(t*3)),120*(.5-.5*Math.cos(t*Math.PI)))}
 update(0,0)
 return {seek,play(){api.tween(p.duration,seek)}}
}
