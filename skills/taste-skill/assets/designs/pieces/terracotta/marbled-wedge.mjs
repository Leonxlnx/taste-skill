export const meta={
 id:'marbled-wedge',title:'Marbled wedge',kind:'component',ratio:1.55,
 tags:['neriage','clay','mixer','recipe'],
 use:'Weigh two clay bodies against a batch total and preview the cut face of a marbled billet.',
 interaction:'Pull the brass wire across the clay or use the arrow keys to rebalance the two weights.',
 defaults:{paper:'#dbbcce',ink:'#351a24',accent:'#994937',font:'Bodoni Moda, Georgia, serif',light:'#fff1d2',bodies:['Red earth','Porcelain'],grams:1200,share:38,duration:2450}
}
export function mount(root,p,api){
 const S=api.svg,svg=S('svg',{width:'100%',height:'100%',viewBox:'-340 0 680 436'},root),defs=S('defs',{},svg)
 api.css(`
 svg{display:block;touch-action:pan-y;user-select:none;overflow:visible}
 .wire{outline:none;cursor:ew-resize}
 .wire:focus-visible .loop,.wire:hover .loop{stroke:var(--ink);stroke-width:3}
 `)
 function gradient(id,stops,x,y){
  const g=S('linearGradient',{id,x2:x,y2:y},defs)
  for(const [offset,c,o=1] of stops)S('stop',{offset,'stop-color':c,'stop-opacity':o},g)
  return 'url(#'+id+')'
 }
 const metal=gradient('wedge-brass',[[0,'#805028'],[.11,'#cc9f5e'],[.27,'#f8deb3'],[.5,'#c49350'],[.82,'#a37037'],[1,'#573923']],0,1)
 const face=gradient('wedge-face',[[0,'#fff5ce',.21],[.26,'#834129',.11],[.72,'#582312',.06],[1,'#3b1715',.19]],.15,1)
 const under=gradient('wedge-side',[[0,'#14080b',.58],[.09,'#14080b',.27],[.18,'#8f5838',.22],[.79,'#14080b',.45],[1,'#14080b',.65]],1,0)
 const tex=S('filter',{id:'wedge-grit',x:0,y:0,width:1,height:1},defs)
 S('feTurbulence',{type:'fractalNoise',baseFrequency:'.43',numOctaves:2,seed:17},tex)
 S('feColorMatrix',{type:'saturate',values:0},tex)
 const shape='M-246 105Q-237 77 -200 74Q-63 63 42 74Q112 78 203 71Q238 71 249 104Q273 169 263 249Q260 277 232 284Q162 298 57 292Q-22 284 -119 293Q-207 297 -242 281Q-277 267 -260 172Z'
 S('path',{d:shape},S('clipPath',{id:'wedge-cut'},defs))
 const zone=S('g',{class:'wire',tabindex:0,role:'slider','aria-label':'Proportion of first clay body, percent','aria-valuemin':5,'aria-valuemax':95},svg)
 S('rect',{x:-293,y:17,width:586,height:314,fill:'transparent'},zone)
 for(let i=3;i>0;i--)S('path',{d:shape,transform:'translate('+(i*4)+' '+(i*5+19)+')',fill:p.ink,opacity:.08*i},zone)
 const veining=S('g',{id:'wedge-layer','clip-path':'url(#wedge-cut)'},defs)
 S('path',{d:shape,fill:p.light},veining)
 const bands=[]
 for(let i=-1;i<12;i++){
  const layer=S('path',{fill:p.accent},veining)
  const stratum=S('path',{fill:p.light,'fill-opacity':.61},veining)
  bands.push({layer,stratum,i})
 }
 for(const shift of [22,12,0]){
  const layer=S('g',{transform:'translate(0 '+shift+')'},zone)
  S('use',{href:'#wedge-layer'},layer)
  S('path',{d:shape,fill:shift?under:face,stroke:shift?'none':'#fff6db','stroke-width':1.4,'stroke-opacity':.45},layer)
 }
 S('rect',{x:-300,y:58,width:600,height:250,'clip-path':'url(#wedge-cut)',filter:'url(#wedge-grit)',opacity:.23,style:'mix-blend-mode:multiply'},zone)
 const thread=S('g',{},zone)
 S('path',{d:'M11 53L-5 321',stroke:p.ink,'stroke-width':3,opacity:.25},thread)
 S('path',{d:'M7 50L-9 320',stroke:'#553421','stroke-width':3.5},thread)
 S('path',{d:'M6 48L-10 320',stroke:'#fff7dd','stroke-width':1.8},thread)
 for(const [cx,cy] of [[7,41],[-9,322]]){
  const tab=S('g',{transform:'translate('+cx+' '+cy+') rotate(3)'},thread)
  S('rect',{x:-31,y:-9,width:62,height:23,rx:11,fill:'#502414',opacity:.28},tab)
  S('rect',{class:'loop',x:-32,y:-12,width:64,height:23,rx:11,fill:metal,stroke:'#6f492c'},tab)
  for(const x of [-23,-19,19,23])S('path',{d:'M'+x+' -10v19',stroke:'#704524',opacity:.74},tab)
 }
 const titles=[0,1].map(i=>{
  const label=String(p.bodies?.[i]||meta.defaults.bodies[i]),x=i?176:-176
  const w=S('g',{transform:'translate('+x+' 0)',fill:p.ink,'text-anchor':'middle'},svg)
  S('text',{y:415,'font-family':'DM Sans, sans-serif','font-size':Math.min(17,310/Math.max(1,label.length))},w,label)
  return S('text',{y:389,'font-size':46,'letter-spacing':-1.6},w)
 })
 const batch=Math.max(2,Math.min(99999,Math.round(p.grams)||1200))
 const clamp=v=>Math.max(5,Math.min(95,Math.round(v)))
 const initial=clamp(Number(p.share)||38)
 let fraction=initial,drag=null,weight
 function place(x,y){
  let a=x-67,b=(y-184)*1.44
  const spin=3.55*Math.exp(-(a*a+b*b)/11200),c=Math.cos(spin),s=Math.sin(spin)
  const q=a*c-b*s+67,r=(a*s+b*c)/1.44+184
  a=q+154;b=(r-200)*1.52
  const curl=-2.8*Math.exp(-(a*a+b*b)/5900)
  return (a*Math.cos(curl)-b*Math.sin(curl)-154).toFixed(1)+' '+((a*Math.sin(curl)+b*Math.cos(curl))/1.52+200).toFixed(1)
 }
 function curve(i,bias,rev){
  let d=''
  for(let k=0;k<=105;k++){
   const x=(rev?315:-315)+(rev?-6:6)*k
   const y=55+(i+bias)*25+17*Math.sin(x*.019+i*.37)+.067*x+5*Math.sin(.036*x+i*.15)+4*Math.cos(x*.023+i*1.5)
   d+=(k===0&&!rev?'M':'L')+place(x,y)
  }
  return d
 }
 function paint(n,force=false){
  const next=clamp(n)
  if(next===fraction&&!force)return
  fraction=next;weight=Math.round(batch*fraction/100)
  for(const {layer,stratum,i} of bands){
   const f=fraction/100,j=.25*Math.sin(i*3.4)
   const size=f+j*Math.min(f,1-f),start=(1-size)*.41
   layer.setAttribute('d',curve(i,start,false)+curve(i,start+size,true)+'Z')
   stratum.setAttribute('d',curve(i,start+size*.22,false)+curve(i,start+size*(.22+.12*(1-f)),true)+'Z')
  }
  thread.setAttribute('transform','translate('+((fraction-50)*5.1)+' 0)')
  titles[0].textContent=weight+' g';titles[1].textContent=(batch-weight)+' g'
  zone.setAttribute('aria-valuenow',fraction)
  zone.setAttribute('aria-valuetext',weight+' grams to '+(batch-weight)+' grams')
 }
 function notify(){
  root.dispatchEvent(new CustomEvent('select',{detail:{index:fraction,grams:[weight,batch-weight]},bubbles:true,composed:true}))
 }
 function pull(e){
  const point=svg.createSVGPoint();point.x=e.clientX;point.y=e.clientY
  paint(50+point.matrixTransform(svg.getScreenCTM().inverse()).x/5.1)
 }
 api.on(zone,'pointerdown',e=>{
  if(e.button!==0||drag!==null)return
  api.stop();drag=e.pointerId;zone.setPointerCapture(drag);pull(e)
 })
 api.on(zone,'pointermove',e=>{if(e.pointerId===drag)pull(e)})
 api.on(zone,'lostpointercapture',()=>{drag=null;notify()})
 api.on(zone,'keydown',e=>{
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
  if(!step&&e.key!=='Home'&&e.key!=='End')return
  api.stop();e.preventDefault()
  paint(step?fraction+step*(e.shiftKey?10:1):e.key==='Home'?5:95);notify()
 })
 api.resize((w,h)=>svg.setAttribute('viewBox',w<h?'-293 0 586 436':'-340 0 680 436'))
 function seek(t){paint(initial+(69-initial)*(.5-.5*Math.cos(t*Math.PI))+15*Math.sin(2*t*Math.PI)**3)}
 paint(initial,true)
 return {seek,play(){api.tween(p.duration,seek)}}
}
