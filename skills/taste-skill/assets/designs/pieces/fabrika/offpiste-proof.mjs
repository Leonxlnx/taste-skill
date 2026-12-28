export const meta={
 id:'offpiste-proof',title:'Off-piste proof',kind:'component',ratio:1.75,
 tags:['streetwear','tee','graphic','print'],
 use:'Proof an image as a full-size tour print and a pocket or nape stamp on both sides of a T-shirt.',
 interaction:'Press either shirt to put the large print on that side. Use the left and right arrows to switch between front and back.',
 defaults:{paper:'#a8b8cd',ink:'#182027',accent:'#d0ed55',font:'Anton, Impact, sans-serif',images:['@alpine/7'],text:'OFF PISTE',duration:2200}
}
export function mount(root,p,api){
 api.css(`
  .proof{position:absolute;inset:0;width:100%;height:100%;user-select:none;outline-offset:-4px}
  .tee{cursor:pointer;outline:none}
  .tee:focus-visible .hem{stroke:var(--accent);stroke-width:3}
  .tee text{font-family:var(--font)}
  .tee image{filter:grayscale(1) contrast(1.34);mix-blend-mode:multiply}
  .art{isolation:isolate}
 `)
 const s=api.svg,svg=s('svg',{class:'proof',role:'group','aria-label':'Full print placement'},root),defs=s('defs',{},svg)
 const path=(g,d,fill,a)=>s('path',{d,fill,...a},g)
 const line=(g,d,c,w,a)=>path(g,d,'none',{stroke:c,'stroke-width':w,...a})
 const ink='var(--ink)',acid='var(--accent)',black='#05080b',white='#eaf3f8'
 function shading(id,stops){
  const n=s('linearGradient',{id,x1:0,x2:1,y2:.1},defs)
  for(const [offset,c,v] of stops)s('stop',{offset,'stop-color':c,'stop-opacity':v},n)
  return 'url(#'+id+')'
 }
 const wear=shading('jersey',[[0,black,.49],[.09,white,.04],[.18,black,.75],[.22,white,.09],[.29,black,.35],[.48,white,.04],[.69,black,.07],[.75,white,.1],[.8,black,.72],[.93,white,.04],[1,black,.6]])
 const rib=shading('ribbing',[[0,'#000',.8],[.16,'#fff',.13],[.58,'#fff',.02],[.89,'#000',.26],[1,'#000',.79]])
 const clip=s('clipPath',{id:'snow-line'},defs)
 path(clip,'M-102 5A102 102 0 1 1 102 5H-102ZM-102 11H102L100 26H-100ZM-99 31H99L95 45H-95ZM-92 51H92L85 63H-85ZM-80 69H80L71 79H-71ZM-63 85H63L47 94H-47Z','white')
 const shoulder='M-53 -194Q0 -186 53 -194L158 -154L236 -35L167 8L142 -19Q133 64 151 190Q118 211 26 202L-45 204Q-130 202 -150 191Q-136 71 -141 -16L-164 10L-238 -33L-159 -155Z'
 const tees=[0,1].map(i=>{
  const g=s('g',{class:'tee',role:'button',tabindex:0,'aria-label':'Full print on '+(i?'back':'front')},svg)
  path(g,shoulder,'#06131e',{transform:'translate(9 12)',opacity:.23})
  path(g,shoulder,'#06131e',{transform:'translate(4 5)',opacity:.3})
  path(g,shoulder,ink,{class:'hem',stroke:'#090c12','stroke-width':2})
  path(g,shoulder,wear)
  for(const side of [-1,1]){
   const h=s('g',{transform:`scale(${side} 1)`},g)
   path(h,'M158 -151Q126 -96 142 -19Q140 -76 158 -151ZM142 -19Q92 10 92 116Q107 38 142 -19ZM142 -19L203 -89Q184 -53 142 -19ZM139 109L112 166L144 137Z',black,{opacity:.43})
   path(h,'M155 -144Q154 -52 145 -31Q144 -118 155 -144ZM121 20L140 -16Q106 68 111 92ZM89 142L115 189L104 189Z',white,{opacity:.085})
   line(h,'M158 -154Q128 -98 142 -19M161 -152Q131 -98 145 -19M160 -1L231 -44M162 3L233 -40M148 180Q74 195 -1 190M148 184Q74 199 -1 194',white,1.35,{opacity:.29,'stroke-dasharray':'3 2'})
  }
  path(g,'M-53 -194Q-1 -213 53 -194Q0 -149 -53 -194Z',black)
  if(i===0){
   path(g,'M-50 -194C-42 -130 42 -130 50 -194Q0 -180 -50 -194Z','#0a0c10')
   s('rect',{x:-14,y:-189,width:28,height:20,fill:'#cfd3c7'},g)
   path(g,'M-10 -173L-2 -184L1 -180L5 -185L11 -173Z',ink)
  }
  const neck=i?'M-54 -193Q0 -167 54 -193':'M-53 -193C-39 -125 39 -125 53 -193'
  line(g,neck,ink,18);line(g,neck,rib,18);line(g,neck,black,14,{'stroke-dasharray':'1 2',opacity:.36})
  const print=s('g',{class:'art'},g)
  const photo=s('g',{'clip-path':'url(#snow-line)'},print)
  s('rect',{x:-108,y:-110,width:216,height:224,fill:acid},photo)
  if(p.images?.length)s('image',{href:p.images[0],x:-108,y:-104,width:216,height:216,preserveAspectRatio:'xMidYMid slice'},photo)
  path(print,'M-104 8L-73 -24L-62 -15L-6 -68L24 -28L44 -48L105 8L58 -20L29 -8L-6 -44L-34 -10L-55 2L-72 -7Z',acid,{opacity:.78})
  const word=String(p.text||meta.defaults.text).toUpperCase().slice(0,30)
  const text=s('text',{x:0,y:8,'text-anchor':'middle',fill:acid,stroke:ink,'stroke-width':4,'paint-order':'stroke','font-size':Math.min(64,520/word.length),textLength:224,lengthAdjust:'spacingAndGlyphs',transform:'skewY(-7)'},print,word)
  path(print,'M-21 94L-9 77L0 89L9 77L21 94H13L9 89L1 100L-9 89L-13 94Z',acid)
  api.on(g,'click',()=>select(i))
  api.on(g,'keydown',e=>{
   if(['Enter',' ','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault()
    const n=['ArrowLeft','ArrowUp'].includes(e.key)?0:['ArrowRight','ArrowDown'].includes(e.key)?1:i
    select(n)
    tees[n].g.focus()
   }
  })
  return {g,print,text}
 })
 let narrow=false,pos=0,index=0
 function paint(a){
  pos=a
  const spread=Math.sin(Math.PI*a)
  for(let i=0;i<2;i++){
   const k=i===0?1-a:a,dir=i*2-1,{g,print}=tees[i]
   const x=narrow?277+dir*(15+45*spread):435+dir*(186+41*spread)
   const y=narrow?409+dir*(177+29*spread):254+15*(1-k)-20*spread
   g.setAttribute('transform',`translate(${x} ${y}) rotate(${dir*(6+spread*8)}) scale(${.855+.145*k})`)
   const size=.27+.73*k
   print.setAttribute('transform',`translate(${i?0:71*(1-k)} ${(i?-120:-71)*(1-k)-17*k}) scale(${size})`)
   g.setAttribute('aria-pressed',i===Math.round(a))
  }
  const front=tees[Math.round(a)].g
  if(svg.lastElementChild!==front){
   const focused=front.matches(':focus')
   svg.appendChild(front)
   if(focused)front.focus({preventScroll:true})
  }
 }
 function select(i){
  const from=pos
  index=i
  api.tween(Math.min(p.duration*.43,720),t=>paint(from+(i-from)*(.5-.5*Math.cos(t*Math.PI))))
  root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
 }
 api.resize((w,h)=>{
  narrow=w/Math.max(1,h)<1.07
  svg.setAttribute('viewBox',narrow?'0 0 554 838':'0 0 870 515')
  paint(pos)
 })
 function seek(t){paint(.5-.5*Math.cos(Math.PI*t));index=Math.round(pos)}
 return {seek,play:()=>api.tween(p.duration,seek)}
}
