export const meta={
 id:'encaustic-braid',title:'Encaustic braid',kind:'component',ratio:1.55,
 tags:['tiles','installation','pattern','ceramics'],
 use:'Plan how the inlaid curves of a single handmade tile will connect across a wall.',
 interaction:'Tap a tile to turn it by a quarter. Arrow keys move the focus, Enter turns the tile and Shift turns its matching repeats.',
 defaults:{paper:'#d1c9aa',ink:'#16383c',accent:'#c9ce54',slip:'#fff0cc',columns:6,rows:4,duration:2980}
}
export function mount(root,p,api){
 const S=api.svg,svg=S('svg',{width:'100%',height:'100%',role:'group','aria-label':'Turn individual inlaid tiles'},root)
 const defs=S('defs',{},svg),wall=S('g',{},svg)
 api.css(`
 svg{display:block;touch-action:manipulation;user-select:none;overflow:visible}
 .kiln{cursor:pointer;outline:none}
 .kiln:focus-visible .bevel,.kiln:hover .bevel{stroke:var(--slip,#fff9e4);stroke-width:3.6}
 `)
 svg.style.setProperty('--slip',p.slip)
 const count=Math.max(2,Math.min(9,Math.round(p.columns)||6))
 const rows=Math.max(2,Math.min(7,Math.round(p.rows)||4))
 const gloss=S('linearGradient',{id:'braid-light',x1:0,x2:'.83',y1:0,y2:1},defs)
 for(const [offset,c,o] of [[0,'#fffdec',.34],[.24,'#98875e',.02],[.48,'#fff',.03],[.71,'#143231',.09],[1,'#231e14',.18]])S('stop',{offset,'stop-color':c,'stop-opacity':o},gloss)
 const dust=S('filter',{id:'braid-mineral',x:0,y:0,width:1,height:1},defs)
 S('feTurbulence',{type:'fractalNoise',baseFrequency:'.22',numOctaves:2,seed:4},dust)
 S('feColorMatrix',{type:'saturate',values:0},dust)
 const biscuit='M-53 -57Q-18 -59 17 -57.7L52 -58Q58 -58 58 -52Q56 -18 58 16L57.6 52Q57 58 52 58L-12 57.6L-53 58Q-58 58 -58 52L-57.4 4L-58 -53Q-58 -57 -53 -57Z'
 S('path',{d:biscuit},S('clipPath',{id:'braid-edge'},defs))
 const face=S('g',{id:'braid-tile','clip-path':'url(#braid-edge)'},defs)
 S('rect',{x:-60,y:-60,width:120,height:120,fill:p.slip},face)
 for(const turn of [0,180]){
  const corner=S('g',{transform:'rotate('+turn+')'},face)
  for(const [r,fill] of [[82,p.ink],[77,p.slip],[74,p.ink],[46,p.accent],[40,p.ink],[37,p.accent]]){
   S('circle',{cx:-60,cy:-60,r,fill},corner)
  }
  S('path',{d:'M-59 -23Q-50 -43 -59 -60Q-68 -41 -59 -23M-24 -60Q-45 -50 -60 -60Q-43 -70 -24 -60',fill:p.ink},corner)
  for(let i=0;i<5;i++){
   const a=(i+.5)*Math.PI/10,x=-60+60*Math.cos(a),y=-60+60*Math.sin(a)
   const leaf=S('g',{transform:'translate('+x+' '+y+') rotate('+(i*18+9)+')'},corner)
   S('path',{d:'M-10 0Q-1 -12 10 0Q-1 10 -10 0Z',fill:i===2?p.accent:p.slip},leaf)
   S('path',{d:'M-8 0L6 -.4',fill:'none',stroke:p.ink,'stroke-width':1.4},leaf)
  }
 }
 S('path',{d:'M-12 0Q-3 -2 0 -12Q2 -3 12 0Q1 2 0 12Q-2 2 -12 0Z',fill:p.accent},face)
 S('rect',{x:-60,y:-60,width:120,height:120,filter:'url(#braid-mineral)',opacity:.23,style:'mix-blend-mode:soft-light'},face)
 let focus=0,vertical=false
 const sequence=Array.from({length:rows*count},(_,i)=>{
  const row=Math.floor(i/count),col=i%count
  return (col+row+(col%4===2&&row%3!==1?1:0))%2
 })
 let state=sequence.slice()
 const pieces=sequence.map((angle,i)=>{
  const col=i%count,row=Math.floor(i/count)
  const pivot=S('g',{transform:'translate('+(60+120*col)+' '+(60+120*row)+')'},wall)
  S('path',{d:biscuit,transform:'translate(2 2)',fill:'#483524',opacity:.67},pivot)
  const g=S('g',{class:'kiln',role:'button',tabindex:i===0?0:-1},pivot)
  S('path',{d:biscuit,fill:'#c3a37b',stroke:'#9d8b63','stroke-width':1.8},g)
  S('use',{href:'#braid-tile'},g)
  const glaze=S('path',{d:biscuit,fill:'url(#braid-light)',opacity:.77+Math.sin(i*356)*.2,class:'bevel',stroke:'#eaddbb','stroke-width':1.2},g)
  S('path',{d:'M-55 27L-55 -49Q-54 -55 -48 -55L22 -55',fill:'none',stroke:'#fff8e4','stroke-width':2.1,'stroke-linecap':'round',opacity:.56},g)
  api.on(g,'click',e=>{move(i);turn(i,e.shiftKey)})
  api.on(g,'keydown',e=>{
   let dx={ArrowLeft:-1,ArrowRight:1}[e.key]||0,dy={ArrowUp:-1,ArrowDown:1}[e.key]||0
   if(dx||dy){
    if(vertical)[dx,dy]=[dy,-dx]
    e.preventDefault();move(((row+dy+rows)%rows)*count+(col+dx+count)%count);pieces[focus].g.focus({preventScroll:true})
   }else if(e.key===' '||e.key==='Enter'){e.preventDefault();turn(i,e.shiftKey)}
  })
  return {pivot,g,glaze}
 })
 function move(i){
  pieces[focus].g.setAttribute('tabindex',-1)
  focus=i;pieces[focus].g.setAttribute('tabindex',0)
 }
 function paint(values){
  state=values
  pieces.forEach(({g,glaze},i)=>{
   const q=values[i],u=Math.sin(Math.PI*q)**2
   const scale=1-.28*u
   g.setAttribute('transform','translate(0 '+(-4*u)+') rotate('+(q*90+.38*Math.sin(i*11.7))+') scale('+scale+')')
   glaze.setAttribute('opacity',.78+Math.sin(i*356)*.2-u*.5)
   g.setAttribute('aria-label','Tile '+(Math.floor(i/count)+1)+', '+(i%count+1)+' at '+(Math.round(q)%4*90)+' degrees')
  })
 }
 function turn(i,repeat){
  const before=state.slice(),target=state.map((n,k)=>{
   const same=k%count%2===i%count%2&&Math.floor(k/count)%2===Math.floor(i/count)%2
   return Math.round(n)+(k===i||(repeat&&same)?1:0)
  })
  api.tween(485,t=>{
   const u=.5-.5*Math.cos(t*Math.PI)
   paint(before.map((n,k)=>n+(target[k]-n)*u))
   if(t===1)root.dispatchEvent(new CustomEvent('select',{detail:{index:i,turns:target.map(v=>v%4)},bubbles:true,composed:true}))
  })
 }
 api.resize((w,h)=>{
  vertical=w<h
  if(vertical){
   wall.setAttribute('transform','translate('+rows*120+' 0) rotate(90)')
   svg.setAttribute('viewBox','-8 -8 '+(120*rows+16)+' '+(120*count+16))
  }else{
   wall.removeAttribute('transform')
   svg.setAttribute('viewBox','-8 -8 '+(120*count+16)+' '+(120*rows+16))
  }
 })
 function seek(t){
  paint(sequence.map((n,i)=>{
   const row=Math.floor(i/count),col=i%count
   const start=.62*(row+col)/(rows+count-2)
   const q=Math.max(0,Math.min(1,(t-start)/.38))
   const delta=col%2===0?1:2
   return n+delta*(.5-.5*Math.cos(q*Math.PI))
  }))
 }
 paint(sequence.slice())
 return {seek,play(){api.tween(p.duration,seek)}}
}
