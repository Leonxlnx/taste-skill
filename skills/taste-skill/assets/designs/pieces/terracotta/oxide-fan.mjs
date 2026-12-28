export const meta={
 id:'oxide-fan',title:'Oxide fan',kind:'component',ratio:1.55,
 tags:['glaze','samples','finish','ceramics'],
 use:'Choose a glaze from overlapping fired test tiles, each showing how colour settles into fluting.',
 interaction:'Lift a sample by tapping it, dragging across the fan or pressing the arrow keys.',
 defaults:{paper:'#34242c',ink:'#f3d9c0',accent:'#90b9aa',font:'Instrument Serif, Georgia, serif',glazes:['Sumac','Ink pool','Celadon','Persimmon','Oat milk'],oxides:['#a34f56','#344990','#ce7742','#dfd4b8'],duration:2650}
}
export function mount(root,p,api){
 const S=api.svg,svg=S('svg',{width:'100%',height:'100%',viewBox:'-351 0 702 466','aria-label':'Select a fired glaze',role:'group'},root)
 const defs=S('defs',{},svg),deck=S('g',{},svg)
 api.css(`
 svg{display:block;touch-action:pan-y;user-select:none;overflow:visible}
 .test{cursor:pointer;outline:none}
 .test:hover .edge,.test:focus-visible .edge{stroke:var(--ink);stroke-width:3}
 `)
 const colors=meta.defaults.oxides.map((c,i)=>p.oxides?.[i]||c)
 colors.splice(2,0,p.accent)
 const names=meta.defaults.glazes.map((v,i)=>String(p.glazes?.[i]||v))
 let chosen=2,value=2,drag=null,range=1
 function grad(id,stops,horiz=false){
  const g=S('linearGradient',{id,x2:horiz?1:0,y2:horiz?0:1},defs)
  for(const [offset,c,o=1] of stops)S('stop',{offset,'stop-color':c,'stop-opacity':o},g)
  return 'url(#'+id+')'
 }
 const glaze=grad('oxide-lacquer',[[0,'#e1f4ec',.67],[.038,'#f5fbff',.14],[.22,'#fff8df',.04],[.52,'#172021',.24],[.79,'#101722',.15],[.93,'#19110c',.48],[1,'#502414',.72]])
 const ridge=grad('oxide-flute',[[0,'#101314',.03],[.22,'#131512',.31],[.6,'#031523',.16],[.73,'#fff',.21],[1,'#fff',.01]],true)
 const clay=grad('oxide-biscuit',[[0,'#f6d5aa'],[.82,'#ceb28c'],[1,'#b49072']])
 const texture=S('filter',{id:'oxide-bloom',x:0,y:0,width:1,height:1},defs)
 S('feTurbulence',{type:'fractalNoise',baseFrequency:'.1 .045',numOctaves:4,seed:65},texture)
 S('feColorMatrix',{type:'matrix',values:'1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  4 0 0 0 -1.6'},texture)
 const glazeLine='M-63 -247Q-65 -262 -51 -263L50 -262Q65 -261 64 -245L63 -70Q58 -62 49 -68T37 -63Q35 -45 28 -52T15 -66Q-4 -65 -12 -62Q-19 -47 -25 -60Q-27 -68 -39 -64T-63 -70Z'
 S('path',{d:glazeLine},S('clipPath',{id:'oxide-edge'},defs))
 const plate='M-63 -246Q-65 -262 -51 -263L50 -262Q65 -261 64 -245L63 -1Q63 16 48 17L-46 17Q-63 17 -63 1Z'
 const name=S('text',{x:0,y:452,'text-anchor':'middle',fill:p.ink,'font-size':47,'letter-spacing':-.9},svg)
 const turn=(i,notify=true)=>{
  const old=value,changed=chosen!==i
  chosen=i
  api.tween(500,t=>paint(old+(i-old)*(1-Math.pow(1-t,4))))
  if(notify&&changed)root.dispatchEvent(new CustomEvent('select',{detail:{index:i,glaze:names[i],color:colors[i]},bubbles:true,composed:true}))
 }
 const items=colors.map((color,i)=>{
  const g=S('g',{class:'test',role:'button','aria-label':names[i],tabindex:0},deck)
  for(const n of [15,10,5])S('path',{d:plate,transform:'translate('+n*.8+' '+n+')',fill:'#1b0c0b',opacity:.14},g)
  S('path',{d:plate,transform:'translate(2 5)',fill:'#8f6e54'},g)
  S('path',{d:plate,fill:clay,class:'edge',stroke:'#e9cda6','stroke-width':.85},g)
  S('path',{d:glazeLine,fill:color},g)
  S('path',{d:glazeLine,fill:glaze},g)
  const pattern=S('g',{'clip-path':'url(#oxide-edge)'},g)
  S('rect',{x:-66,y:-268,width:132,height:230,filter:'url(#oxide-bloom)',opacity:.43,style:'mix-blend-mode:soft-light'},pattern)
  for(let k=0;k<6;k++){
   const l=-51+17*k
   S('path',{d:'M'+l+' -244q8 -5 16 1l.6 112q-6 7 -16 0Z',fill:ridge},pattern)
   S('path',{d:'M'+(l+12)+' -240l.5 98',fill:'none',stroke:'#fff8e4','stroke-width':1.3,'stroke-opacity':.23},pattern)
  }
  S('path',{d:'M-59 -84V-244Q-60 -257 -49 -257L48 -256',stroke:'#fefafa',fill:'none','stroke-width':2.8,'stroke-linecap':'round',opacity:.67},g)
  S('path',{d:'M58 -244V-80',stroke:'#271510',opacity:.35,'stroke-width':3},g)
  S('path',{d:'M-50 -43q42 3 100 -1',stroke:'#805d40',opacity:.32,fill:'none'},g)
  S('circle',{cy:-12,r:11,fill:'#856950',stroke:'#f7d8b2','stroke-width':2},g)
  S('circle',{cy:-10,r:8.7,fill:'#332223'},g)
  S('path',{d:'M25 -8q6 -2 6 -12q8 6 6 14q5 -8 10 -8',fill:'none',stroke:'#8c684b','stroke-width':2},g)
  api.on(g,'pointerdown',e=>{
   if(e.button!==0||drag)return
   api.stop();drag={id:e.pointerId,x:e.clientX,index:i};g.setPointerCapture(e.pointerId)
  })
  api.on(g,'pointermove',e=>{
   if(drag?.id!==e.pointerId)return
   const d=(e.clientX-drag.x)/(svg.getScreenCTM()?.a||1)
   if(Math.abs(d)>6||drag.hasMoved){drag.hasMoved=true;paint(Math.min(4,Math.max(0,i+d/105)))}
  })
  api.on(g,'pointerup',e=>{
   if(drag?.id!==e.pointerId)return
   const dest=drag.hasMoved?Math.round(value):i
   drag=null;turn(dest)
  })
  api.on(g,'lostpointercapture',()=>{if(drag){drag=null;turn(chosen,false)}})
  api.on(g,'keydown',e=>{
   let n=i
   if(e.key==='ArrowRight')n=(i+1)%5
   else if(e.key==='ArrowLeft')n=(i+4)%5
   else if(e.key!=='Enter'&&e.key!==' ')return
   e.preventDefault();turn(n);items[n].focus({preventScroll:true})
  })
  return g
 })
 function paint(v){
  value=v
  const active=Math.round(v)
  items.forEach((g,i)=>{
   const delta=i-v,amount=Math.max(0,1-Math.abs(delta)),a=amount*amount*(3-2*amount)
   const theta=(i-2)*28*range-(v-2)*3
   g.setAttribute('transform','translate('+((i-2)*13)+' 346) rotate('+theta+') translate(0 '+(-a*53)+')')
   g.setAttribute('aria-pressed',String(i===active))
  })
  name.textContent=names[active]
  name.setAttribute('font-size',Math.min(47,550/Math.max(1,names[active].length)))
  name.setAttribute('opacity',1-Math.abs(active-v)*1.3)
 }
 api.resize((w,h)=>{
  range=Math.min(1,Math.max(.79,1.5*w/(h||1)))
  const width=range<1?616:726
  svg.setAttribute('viewBox',[-width/2,0,width,466].join(' '));paint(value)
 })
 function seek(t){
  const path=[2,0,4,3],at=Math.min(t*3,2.999999),i=Math.floor(at),f=at-i
  paint(path[i]+(path[i+1]-path[i])*(1-Math.cos(f*Math.PI))/2)
  chosen=Math.round(value)
 }
 return {seek,play(){api.tween(p.duration,seek)}}
}
