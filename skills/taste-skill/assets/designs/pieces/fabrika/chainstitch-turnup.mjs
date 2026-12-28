export const meta={
 id:'chainstitch-turnup',title:'Chainstitch turn-up',kind:'component',ratio:1.55,
 tags:['denim','hem','selvedge','fit'],
 use:'Preview the reverse twill, red line and sock exposure at different single cuff depths.',
 interaction:'Roll the cuff up or down. Tap to cycle through depths or use the arrows in half-centimetre increments.',
 defaults:{paper:'#edb940',ink:'#172f4a',accent:'#b92c22',font:'Anton, Impact, sans-serif',depth:5,duration:2450}
}
export function mount(root,p,api){
 api.css(`
  .leg{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-x;cursor:ns-resize;user-select:none;outline-offset:-5px}
  .leg text{font-family:var(--font);fill:var(--ink)}`)
 const s=api.svg,svg=s('svg',{class:'leg',tabindex:0,role:'slider','aria-label':'Cuff depth in centimetres','aria-orientation':'vertical','aria-valuemin':2,'aria-valuemax':8},root)
 const defs=s('defs',{},svg),path=(g,d,fill,attrs)=>s('path',{d,fill,...attrs},g)
 function shade(id,stops,vertical=false){
  const g=s('linearGradient',{id,x2:vertical?0:1,y2:vertical?1:0},defs)
  for(const [offset,color,alpha=1] of stops)s('stop',{offset,'stop-color':color,'stop-opacity':alpha},g)
  return 'url(#'+id+')'
 }
 const grain=s('pattern',{id:'cotton',patternUnits:'userSpaceOnUse',width:5,height:7,patternTransform:'skewX(-26)'},defs)
 path(grain,'M0 0v7M2.5 0v7','none',{stroke:'#050e22','stroke-width':1.2,opacity:.27})
 path(grain,'M1 0v4M3.5 3v4','none',{stroke:'#e8edf2',opacity:.23})
 const rib=s('pattern',{id:'ribbing',patternUnits:'userSpaceOnUse',width:8,height:8,patternTransform:'skewX(5)'},defs)
 path(rib,'M0 0v8M2 0v8','none',{stroke:'#642321','stroke-width':1.5,opacity:.33})
 path(rib,'M4 0v8','none',{stroke:'#fff8eb',opacity:.45})
 const side=shade('model',[[0,'#000618',.45],[.08,'#000618',.08],[.16,'#fbedd3',.13],[.38,'#fbedd3',0],[.75,'#00051d',.15],[.9,'#040f20',.6],[.98,'#566878',.22],[1,'black',.3]])
 const sheen=shade('rise',[[0,'#fef5d0',.63],[.24,'#e3cfb7',.18],[.47,'#102345',.15],[1,'#0b172b',.65]],true)
 const metal=shade('eyelet',[[0,'#59301a'],[.26,'#fee6a6'],[.6,'#946139'],[.91,'#fece76'],[1,'#431f0b']],true)
 const leather=shade('grain',[[0,'#3b1a14'],[.26,'#7b3320'],[.53,'#98432c'],[.77,'#632714'],[1,'#321715']])
 const cuffcloth=shade('inside',[[0,'#4e6378'],[.1,'#93a9b5'],[.39,'#9bafbf'],[.77,'#6f8998'],[.9,'#4b647b'],[1,'#89a2ad']])
 const body=s('g',{transform:'rotate(-5 310 320)'},svg)
 const sock='M171 180H431Q399 381 468 511H190Z'
 path(body,sock,'#fff2ce')
 for(const [y,h] of [[308,7],[322,19],[349,7],[363,5]]){
  path(body,`M182 ${y}q125 15 240 -2l1 ${h}q-115 18 -240 2Z`,'var(--accent)')
 }
 path(body,sock,'url(#ribbing)')
 path(body,sock,side)
 const shoe=s('g',{},body)
 path(shoe,'M382 445L474 390Q521 401 523 438L701 599L714 1600H390Z','#321914')
 path(shoe,'M103 1600L130 559Q132 456 121 411Q118 391 148 393Q300 438 428 388Q453 379 464 406Q493 482 546 516L596 1600Z',leather)
 path(shoe,'M126 408Q295 456 447 397L460 424Q291 482 129 434Z','#271612',{opacity:.85})
 path(shoe,'M127 413Q280 461 447 402M130 430Q296 472 450 415M360 420Q410 541 487 560','none',{stroke:'#d99855','stroke-width':2,'stroke-dasharray':'5 3'})
 for(let i=0;i<4;i++){
  const x=427+i*20+i*i*4,y=431+i*34
  s('circle',{cx:x,cy:y,r:13,fill:metal},shoe)
  s('circle',{cx:x,cy:y,r:7,fill:'#291607'},shoe)
  const d=`M${x} ${y}q40 -22 88 ${-17-i*2}`
  for(const [w,col] of [[12,'#31180c'],[8,'#da9f4e'],[2,'#803218']])path(shoe,d,'none',{stroke:col,'stroke-width':w,'stroke-linecap':'round','stroke-dasharray':w===2?'4 5':null})
 }
 const pant=s('g',{},body),denim='M39 -1500L507 -1500L491 16Q505 113 484 194L495 407H105L86 170Q77 145 82 110Z'
 path(pant,denim,'var(--ink)')
 path(pant,denim,side)
 path(pant,'M86 147Q210 90 325 40Q210 130 86 180ZM491 16Q483 52 333 119Q458 95 491 86ZM481 185Q229 203 116 279Q355 183 485 219Z','#020916',{opacity:.28})
 path(pant,denim,'url(#cotton)')
 path(pant,'M418 -1450Q420 -16 431 67Q438 116 426 140Q440 208 439 400','none',{stroke:'#081626','stroke-width':15,opacity:.77})
 for(const x of [421,430])path(pant,`M${x-4} -1450Q${x-7} 3 ${x} 67q8 48 -5 76q12 72 12 249`,'none',{stroke:'#db9b4a','stroke-width':1.9,'stroke-dasharray':'5 3'})
 const clip=s('clipPath',{id:'trouser-edge'},defs),stop=s('rect',{x:0,y:-1500,width:530},clip)
 pant.setAttribute('clip-path','url(#trouser-edge)')
 const roll=s('g',{},body),shadow=s('path',{fill:'#061020',opacity:.38},roll),cloth=s('path',{fill:cuffcloth},roll),under=s('path',{fill:'url(#cotton)'},roll)
 const tape=s('g',{},roll)
 for(const [x,w,c] of [[402,67,'#233c53'],[405,61,'#a8b8b8'],[409,53,'#f6eddc'],[415,3,'var(--accent)'],[453,3,'var(--accent)'],[432,8,'#344456'],[440,3,'#b99f77']])s('rect',{x,width:w,fill:c},tape)
 const lip=s('g',{},roll)
 path(lip,'M87 4Q215 7 487 0Q502 -1 503 16Q303 25 86 19Z',sheen)
 path(lip,'M88 8Q275 15 501 6M86 12Q272 19 502 10','none',{stroke:'#7d5727','stroke-width':2.8,'stroke-dasharray':'5 2'})
 path(lip,'M88 8Q275 15 501 6M86 12Q272 19 502 10','none',{stroke:'#ffcf69','stroke-width':1.6,'stroke-dasharray':'5 2'})
 const fold=s('path',{fill:side},roll)
 const mark=s('g',{},body),bracket=path(mark,'','none',{stroke:'var(--ink)','stroke-width':2.25})
 const value=s('text',{x:563,y:30,'font-size':78},mark)
 s('text',{x:564,y:60,'font-size':21,'letter-spacing':1},mark,'CM')
 let depth=5,scale=1,grab=null
 const clamp=d=>Math.max(2,Math.min(8,d)),start=clamp(Number(p.depth)||5)
 function paint(d){
  depth=clamp(d)
  const h=14*depth,b=397-h,t=b-h
  stop.setAttribute('height',1490+b)
  roll.setAttribute('transform','translate(0 '+t+')')
  const outline=`M87 5Q249 8 487 0Q503 -1 503 17L512 ${h-5}Q511 ${h+2} 497 ${h+3}Q288 ${h+13} 102 ${h+5}Q93 ${h+4} 93 ${h-4}L85 14Z`
  for(const r of [shadow,cloth,under,fold])r.setAttribute('d',outline)
  shadow.setAttribute('transform','translate(0 10)')
  for(const r of tape.children)r.setAttribute('height',h+4)
  mark.setAttribute('transform','translate(0 '+(t+h*.5)+')')
  bracket.setAttribute('d',`M519 ${-h/2}h23m-11 0v${h+2}m-11 0h23`)
  const str=(Math.round(depth*2)/2).toFixed(1)
  value.textContent=str
  svg.setAttribute('aria-valuenow',str)
 }
 function commit(d){
  const from=depth,to=clamp(Math.round(d*2)/2)
  api.tween(Math.min(p.duration*.25,340),u=>paint(from+(to-from)*(1-(1-u)**3)))
  root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round((to-2)*2),depth:to},bubbles:true,composed:true}))
 }
 api.resize((w,h)=>{
  const ratio=w/Math.max(1,h),width=ratio<1.17?635:Math.max(750,ratio*460),height=width/Math.max(.15,ratio)
  scale=height/Math.max(1,h)
  svg.setAttribute('viewBox',`${ratio<1.17?76:390-width/2} ${258-height*.5} ${width} ${height}`)
 })
 api.on(svg,'pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  api.stop();grab=[e.clientY,depth];svg.setPointerCapture(e.pointerId)
 })
 api.on(svg,'pointermove',e=>{if(grab&&e.isPrimary)paint(grab[1]+(grab[0]-e.clientY)*scale/28)})
 api.on(svg,'pointerup',e=>{
  if(!grab||!e.isPrimary)return
  const tap=Math.abs(e.clientY-grab[0])<4
  grab=null;commit(tap?(depth>6?2:depth+2):depth)
 })
 api.on(svg,'lostpointercapture',()=>{if(grab){const d=grab[1];grab=null;paint(d)}})
 api.on(svg,'keydown',e=>{
  const d={ArrowUp:depth+.5,ArrowRight:depth+.5,ArrowLeft:depth-.5,ArrowDown:depth-.5,Home:2,End:8}[e.key]
  if(d!=null){e.preventDefault();commit(d)}
 })
 function seek(t){paint(start+(7.5-start)*Math.sin(Math.PI*t*.83)**2-2.5*t**5)}
 paint(start)
 return {seek,play:()=>api.tween(p.duration,seek)}
}
