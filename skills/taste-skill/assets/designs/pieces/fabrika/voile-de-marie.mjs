export const meta={
 id:'voile-de-marie',title:'Voile de Marie',kind:'component',ratio:1.32,
 tags:['millinery','lace','portrait','veil'],
 use:'Preview the fall of an embroidered tulle edge across an editorial portrait.',
 interaction:'Draw the lace sideways, tap to sweep it open or closed or use the arrow keys to position the edge.',
 defaults:{paper:'#4d4946',ink:'#fffbeb',accent:'#e9c480',images:['@fashion/4'],alt:'Monochrome portrait in sunglasses',coverage:.34,duration:2800}
}
export function mount(root,p,api){
 api.css(`
  .portrait,.tulle{position:absolute;inset:0;width:100%;height:100%;display:block}
  .portrait{object-fit:cover;object-position:50% 36%;filter:grayscale(1) brightness(.84) contrast(1.05);user-select:none;pointer-events:none}
  .tulle{color:var(--ink);outline-offset:-5px;user-select:none;cursor:ew-resize;touch-action:pan-y}
 `)
 if(p.images?.length)api.el('img',{class:'portrait',src:p.images[0],alt:p.alt,draggable:false},root)
 const s=api.svg,svg=s('svg',{class:'tulle',role:'slider',tabindex:0,'aria-label':'Veil coverage','aria-valuemin':'0','aria-valuemax':'100'},root)
 const defs=s('defs',{},svg),lace='var(--ink)',pearl='var(--accent)'
 const path=(g,d,fill,a)=>s('path',{d,fill,...a},g)
 const line=(g,d,c,w,a)=>path(g,d,'none',{stroke:c,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round',...a})
 const dot=(g,x,y,r,fill,attr)=>s('circle',{cx:x,cy:y,r,fill,...attr},g)
 const mesh=s('pattern',{id:'net',width:10,height:16,patternUnits:'userSpaceOnUse',patternTransform:'skewX(-11)'},defs)
 line(mesh,'M0 0L5 8L10 0M0 16L5 8L10 16',lace,.92,{opacity:.7})
 dot(mesh,5,8,1,lace)
 const gauze=s('linearGradient',{id:'gauze',x1:0,x2:1,y2:.24},defs)
 for(const [offset,v] of [[0,.22],[.11,.38],[.3,.19],[.41,.4],[.59,.18],[.78,.53],[.85,.28],[.95,.47],[1,.24]])s('stop',{offset,'stop-color':lace,'stop-opacity':v},gauze)
 const blossom=s('g',{id:'rosette'},defs)
 for(let i=0;i<8;i++){
  const petal=s('g',{transform:'rotate('+(45*i)+')'},blossom)
  path(petal,'M0 -3C-9 -10 -10 -23 -4 -24Q0 -29 4 -24C11 -19 9 -10 0 -3Z',lace,{'fill-opacity':.53,stroke:lace,'stroke-width':1.7})
  line(petal,'M0 -5L-2 -18M1 -7L2 -20',lace,1.3)
 }
 dot(blossom,0,0,7,pearl,{stroke:lace,'stroke-width':2})
 dot(blossom,-2,-2,2.4,lace)
 const leaf=s('g',{id:'leaflet'},defs)
 path(leaf,'M0 0Q-16 -23 0 -40Q17 -21 0 0Z',lace,{'fill-opacity':.32,stroke:lace,'stroke-width':1.8})
 line(leaf,'M0 -1V-36M0 -8L-5 -16M0 -11L6 -19M0 -16L-5 -24M0 -19L5 -25',lace,1.5)
 const edge=s('g',{id:'border'},defs)
 const tile=(g,id,x,y,a=0,k=1)=>s('use',{href:'#'+id,transform:`translate(${x} ${y}) rotate(${a}) scale(${k})`},g)
 const scallop='M0 0C74 25 74 95 0 120'
 path(edge,scallop+'Z','url(#net)')
 path(edge,scallop+'Z',lace,{'fill-opacity':.27})
 line(edge,scallop,lace,5)
 line(edge,'M-2 6C61 31 61 88 -2 114',lace,2.4)
 line(edge,'M-6 0C-25 46 -20 87 -6 120',lace,2.8)
 line(edge,'M-12 0C-31 45 -25 88 -12 120',lace,1.8,{'stroke-dasharray':'1 3'})
 for(let j=1;j<=13;j++){
  const u=j/14,x=222*u*(1-u),y=75*u*(1-u)**2+285*u*u*(1-u)+120*u**3
  dot(edge,x+3,y,4.2,'none',{stroke:lace,'stroke-width':1.65})
  if(j%2)dot(edge,x+4,y,2,pearl)
 }
 line(edge,'M-4 0Q24 19 14 53Q5 89 0 120M-12 110C-62 111 -32 33 -94 19Q-147 5 -118 56Q-104 72 -95 52Q-94 42 -103 44M-34 91Q-74 57 -102 86',lace,2.9)
 for(const [x,y,a,k] of [[-1,36,22,.86],[15,88,140,.71],[-56,49,6,.83],[-60,43,-69,.78],[-75,77,-115,.88],[-40,89,-28,1],[-38,99,-90,.66],[-107,22,-78,.75]])tile(edge,'leaflet',x,y,a,k)
 tile(edge,'rosette',12,60,8,.95)
 tile(edge,'rosette',-55,37,16,.76)
 tile(edge,'rosette',-114,91,5,.56)
 tile(edge,'rosette',-4,0,0,.49)
 for(const [x,y] of [[-143,54],[-155,49],[-159,40],[-180,89],[-71,107],[37,32],[32,86]])dot(edge,x,y,2.5,pearl,{stroke:lace,'stroke-width':1.4})
 const ground=path(svg,'','url(#gauze)'),net=path(svg,'','url(#net)',{opacity:.59})
 const fold=path(svg,'','none',{stroke:lace,'stroke-width':12,opacity:.22})
 const repeats=Array.from({length:13},()=>s('use',{href:'#border'},svg))
 const clamp=t=>Math.max(0,Math.min(1,t)),base=clamp(Number(p.coverage)||0)
 let coverage=base,width=800,height=600,down=null
 function draw(u,billow=0){
  coverage=clamp(u)
  function sample(y){
   return -51+(width+85)*coverage+16*Math.sin(y*.009+coverage*2)+billow*(.3-y/height)*57
  }
  let edgeLine='M'+sample(-120)+' -120'
  repeats.forEach((g,i)=>{
   const y=(i-1)*120,x=sample(y),b=sample(y+120)
   g.setAttribute('transform',`matrix(1 0 ${(b-x)/120} 1 ${x} ${y})`)
   edgeLine+='L'+b+' '+(y+120)
  })
  const d=edgeLine+'H-350V-120Z'
  ground.setAttribute('d',d);net.setAttribute('d',d)
  fold.setAttribute('d',edgeLine)
  fold.setAttribute('transform','translate(-164 0)')
  mesh.setAttribute('patternTransform',`translate(${coverage*width} 0) skewX(${-11+billow*4})`)
  svg.setAttribute('aria-valuenow',Math.round(coverage*100))
  svg.setAttribute('aria-valuetext',Math.round(coverage*100)+'% drawn')
 }
 function settle(u){
  const from=coverage,to=clamp(u)
  api.tween(Math.min(925,p.duration*.36),t=>draw(from+(to-from)*(.5-.5*Math.cos(t*Math.PI)),Math.sin(2*Math.PI*t)*(to-from)))
  root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round(to*100),coverage:to},bubbles:true,composed:true}))
 }
 api.on(svg,'pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  api.stop();down={x:e.clientX,from:coverage};svg.setPointerCapture(e.pointerId)
 })
 api.on(svg,'pointermove',e=>{
  if(!down||!e.isPrimary)return
  const dx=(e.clientX-down.x)/Math.max(svg.clientWidth,1)
  draw(down.from+dx,Math.sin(dx*Math.PI)*.34)
 })
 api.on(svg,'pointerup',e=>{
  if(!down||!e.isPrimary)return
  const tap=Math.abs(e.clientX-down.x)<5
  down=null
  settle(tap?(coverage>.5?.14:.88):coverage)
 })
 api.on(svg,'lostpointercapture',()=>{if(down){draw(down.from);down=null}})
 api.on(svg,'keydown',e=>{
  const u={Home:0,End:1,ArrowRight:coverage+.05,ArrowLeft:coverage-.05,ArrowUp:coverage+.05,ArrowDown:coverage-.05}[e.key]
  if(u!=null){e.preventDefault();settle(u)}
 })
 api.resize((w,h)=>{
  const ratio=Math.max(.31,w/Math.max(1,h))
  height=Math.max(560,Math.min(1350,570/ratio));width=height*ratio
  svg.setAttribute('viewBox',`0 0 ${width} ${height}`)
  draw(coverage)
 })
 function seek(t){draw(base+(.92-base)*Math.sin(t*Math.PI*.85)**2,Math.sin(2*t*Math.PI))}
 return {seek,play:()=>api.tween(p.duration,seek)}
}
