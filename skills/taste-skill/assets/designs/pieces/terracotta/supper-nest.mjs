export const meta={
 id:'supper-nest',title:'Supper nest',kind:'component',ratio:1.55,
 tags:['stoneware','quantity','nesting','tableware'],
 use:'Assemble a nesting set of dinner bowls and price the set as pieces are added.',
 interaction:'Lift the stack to add bowls, press it down to remove them or use the minus and plus controls.',
 defaults:{paper:'#bed4d5',ink:'#182f37',accent:'#994d38',font:'Newsreader, Georgia, serif',glazes:['#313f51','#f0e2c8','#67847b','#66454b','#d5aa5e'],quantity:4,unitPrice:38,currency:'£',duration:2900}
}
export function mount(root,p,api){
 const S=api.svg,svg=S('svg',{width:'100%',height:'100%',viewBox:'0 0 760 490'},root),defs=S('defs',{},svg)
 api.css(`
 svg{display:block;user-select:none;overflow:visible}
 .bowls{outline:none;cursor:ns-resize;touch-action:none}
 .bowls:focus-visible .table{stroke:var(--ink);stroke-width:2}
 .amount{outline:none;cursor:pointer}
 .amount:hover .key,.amount:focus-visible .key{fill:var(--ink)}
 .amount:hover .sign,.amount:focus-visible .sign{stroke:var(--paper)}
 .amount[aria-disabled=true]{opacity:.25;cursor:default}
 `)
 function gradient(id,stops,radial=false){
  const g=S(radial?'radialGradient':'linearGradient',{id,...(radial?{cx:'.5',cy:'.27',r:'.75'}:{})},defs)
  for(const [offset,c,o=1] of stops)S('stop',{offset,'stop-color':c,'stop-opacity':o},g)
  return 'url(#'+id+')'
 }
 const light=gradient('nest-light',[[0,'#2c160e',.17],[.05,'#fff5cd',.18],[.2,'#fffadb',.29],[.43,'#fffddb',.05],[.6,'#160d08',.07],[.89,'#170f0b',.5],[1,'#231110',.16]])
 const well=gradient('nest-well',[[0,'#241005',.69],[.35,'#201211',.44],[.71,'#160f08',.26],[1,'#fff5ce',.14]])
 const base=gradient('nest-base',[[0,'#201309',0],[.44,'#1d0f09',.06],[.72,'#100d0b',.41],[1,'#120d0b',.64]],true)
 const shadow=S('radialGradient',{id:'nest-cast'},defs)
 for(const [offset,o] of [[0,.49],[.42,.3],[.81,.08],[1,0]])S('stop',{offset,'stop-color':p.ink,'stop-opacity':o},shadow)
 const texture=S('filter',{id:'nest-satin',x:0,y:0,width:1,height:1},defs)
 S('feTurbulence',{type:'fractalNoise',baseFrequency:'.51',numOctaves:2,seed:8},texture)
 S('feColorMatrix',{type:'matrix',values:'0 0 0 0 .11 0 0 0 0 .075 0 0 0 0 .04  0 0 6 0 -3.64'},texture)
 const stack=S('g',{class:'bowls',role:'slider','aria-label':'Bowls in set','aria-valuemin':1,'aria-valuemax':6,tabindex:0},svg)
 const cast=S('g',{},stack)
 S('ellipse',{cx:39,rx:184,ry:19,fill:'url(#nest-cast)',class:'table'},cast)
 S('ellipse',{rx:86,ry:9,fill:'url(#nest-cast)'},cast)
 const palette=meta.defaults.glazes.map((v,i)=>p.glazes?.[i]||v)
 palette.splice(2,0,p.accent)
 const interiors=S('g',{},stack),fronts=palette.map(()=>S('g',{},stack)).reverse()
 const pieces=palette.map((tone,i)=>{
  const g=fronts[i],back=S('g',{},interiors)
  const l=183+Math.sin(i*3.3)*3,r=184+Math.cos(i*1.1)*2
  const rim='M-'+l+' 0C-'+(l+3)+' 34 '+(r-2)+' 38 '+r+' 0'
  const form=rim+'Q'+(r-26)+' 111 68 134Q16 145 -69 133Q-'+(l-25)+' 108 -'+l+' 0Z'
  const hollow=rim+'C'+(r+4)+' -'+(35+i*.84)+' -'+l+' -31 -'+l+' 0Z'
  S('ellipse',{cx:4,cy:147,rx:87,ry:8,fill:'url(#nest-cast)'},g)
  S('path',{d:'M-70 128V142Q0 154 70 142V129Z',fill:'#b79578'},g)
  S('path',{d:'M-70 128V142Q0 154 70 142V129Z',fill:light},g)
  for(const fill of [tone,light,base])S('path',{d:form,fill},g)
  S('path',{d:form},S('clipPath',{id:'nest-wall-'+i},defs))
  S('rect',{x:-190,y:-6,width:380,height:153,filter:'url(#nest-satin)','clip-path':'url(#nest-wall-'+i+')',opacity:.38},g)
  S('path',{d:'M-151 55Q-96 94 -26 99M-137 72Q-98 97 -34 105',fill:'none',stroke:'#fff8e4',opacity:.14,'stroke-width':2,'stroke-linecap':'round'},g)
  S('path',{d:hollow,fill:tone,stroke:'#dfbd9e','stroke-width':4},back)
  S('path',{d:hollow,fill:well},back)
  S('path',{d:rim,stroke:'#ffedd1','stroke-width':2.8,opacity:.81,fill:'none'},g)
  S('path',{d:'M-171 8Q-148 20 -64 24',fill:'none',stroke:'#fffcea','stroke-width':3.4,'stroke-linecap':'round',opacity:.88},g)
  const shade=S('path',{d:hollow,fill:'#130c0c'},back)
  const overlap=S('path',{d:rim,transform:'translate(0 6) scale(.972 1)',fill:'none',stroke:'#392113','stroke-width':4},g)
  return {g,back,shade,overlap}
 })
 const order=S('g',{'text-anchor':'middle',fill:p.ink},svg)
 const total=S('text',{y:54,'font-size':126,'letter-spacing':-5},order)
 const summary=S('text',{y:104,'font-family':'DM Sans, sans-serif','font-size':22},order)
 const clamp=n=>Math.min(6,Math.max(1,n)),start=clamp(Math.round(p.quantity)||4)
 let value=start,chosen=start,drag=null,vertical=false
 const controls=[-1,1].map(d=>{
  const g=S('g',{class:'amount',role:'button',tabindex:0,'aria-label':d===1?'Add a bowl':'Remove a bowl',transform:'translate('+d*95+' 12)'},order)
  S('circle',{r:33,fill:'transparent'},g)
  S('circle',{r:23,class:'key',stroke:p.ink,'stroke-width':1.4,fill:'transparent'},g)
  S('path',{d:d<0?'M-10 0H10':'M-10 0H10M0 -10V10',stroke:p.ink,'stroke-width':2.6,class:'sign'},g)
  api.on(g,'click',()=>select(chosen+d))
  api.on(g,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();select(chosen+d)}})
  return g
 })
 function paint(v){
  value=clamp(v)
  const n=Math.round(value),y=280+(value-1)*23
  cast.setAttribute('transform','translate(0 '+(y+146)+')')
  pieces.forEach(({g,back,shade,overlap},i)=>{
   const into=Math.min(1,Math.max(0,value-i))
   for(const node of [back,g]){
   node.setAttribute('visibility',into?'visible':'hidden')
   node.setAttribute('opacity',Math.min(1,into*2.7))
   const rise=(1-into)**2
   node.setAttribute('transform','translate('+(Math.sin(i*5.7)*3+rise*39)+' '+(y-49*i-82*rise)+') rotate('+(Math.sin(i*8)*.9+rise*8)+')')
   }
   const covered=Math.min(1,Math.max(0,value-i-1))
   shade.setAttribute('opacity',covered*.76);overlap.setAttribute('opacity',covered*.34)
  })
  total.textContent=n
  const cost=Math.max(0,Number(p.unitPrice)||0)*n,currency=String(p.currency??'£')
  const label=n+(n===1?' bowl':' bowls')+' · '+currency+(Number.isInteger(cost)?cost:cost.toFixed(2))
  summary.textContent=label;summary.setAttribute('font-size',Math.min(22,386/label.length))
  stack.setAttribute('aria-valuenow',n)
  controls[0].setAttribute('aria-disabled',String(n===1))
  controls[1].setAttribute('aria-disabled',String(n===6))
 }
 function select(n){
  const old=value,to=clamp(n),different=to!==chosen
  chosen=to
  api.tween(485,t=>paint(old+(to-old)*(.5-.5*Math.cos(t*Math.PI))))
  if(different)root.dispatchEvent(new CustomEvent('select',{detail:{index:to-1,quantity:to,total:to*Math.max(0,Number(p.unitPrice)||0)},bubbles:true,composed:true}))
 }
 api.on(stack,'pointerdown',e=>{
  if(e.button!==0||drag)return
  api.stop();drag={id:e.pointerId,x:e.clientY,value};stack.setPointerCapture(e.pointerId)
 })
 api.on(stack,'pointermove',e=>{
  if(e.pointerId!==drag?.id)return
  paint(drag.value+(drag.x-e.clientY)/(stack.getScreenCTM().d*51||1))
 })
 api.on(stack,'lostpointercapture',()=>{if(drag){drag=null;select(Math.round(value))}})
 api.on(stack,'keydown',e=>{
  const step={ArrowUp:1,ArrowRight:1,ArrowLeft:-1,ArrowDown:-1}[e.key]
  if(!step&&e.key!=='Home'&&e.key!=='End')return
  e.preventDefault();select(step?chosen+step:e.key==='Home'?1:6)
 })
 api.resize((w,h)=>{
  vertical=w<h*1.09
  svg.setAttribute('viewBox',vertical?'0 0 474 684':'0 0 760 490')
  stack.setAttribute('transform',vertical?'translate(235 -74)':'translate(241 -88)')
  order.setAttribute('transform',vertical?'translate(237 532)':'translate(586 211)')
  paint(value)
 })
 function seek(t){paint(t<.5?start+(2-start)*Math.sin(t*Math.PI)**2:2+4*Math.cos(t*Math.PI)**2);chosen=Math.round(value)}
 return {seek,play(){api.tween(p.duration,seek)}}
}
