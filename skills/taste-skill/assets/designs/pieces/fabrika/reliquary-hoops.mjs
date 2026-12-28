export const meta={
 id:'reliquary-hoops',title:'Reliquary hoops',kind:'component',ratio:1.55,
 tags:['jewellery','earrings','charms','styling'],
 use:'Compose a mismatched pair of gold hoops. The pendants redistribute around the wire when you move one.',
 interaction:'Drag a pendant from one hoop to the other or tap to transfer. Focus any charm and use the arrows, Space or Enter.',
 defaults:{paper:'#16292a',ink:'#f3ca74',accent:'#39789c',names:['Sun','Pearl','Eye','Garnet'],duration:3150}
}
export function mount(root,p,api){
 api.css(`
  .jewel{position:absolute;inset:0;height:100%;width:100%;user-select:none;overflow:visible}
  .charm{cursor:grab;outline:none;touch-action:none}
  .charm:active{cursor:grabbing}
  .charm:focus-visible .fork,.charm:hover .fork{stroke:white}
 `)
 const s=api.svg,svg=s('svg',{class:'jewel',role:'group','aria-label':'Pair of charm earrings'},root)
 const defs=s('defs',{},svg),yellow='var(--ink)',cream='#fff5cf',black='#331d14',bronze='#784222',blue='var(--accent)'
 const path=(g,d,fill,a)=>s('path',{d,fill,...a},g)
 const line=(g,d,c,w,a)=>path(g,d,'none',{stroke:c,'stroke-width':w,'stroke-linecap':'round',...a})
 const disc=(g,x,y,r,fill,a)=>s('circle',{cx:x,cy:y,r,fill,...a},g)
 function ramp(id,stops,radial=false){
  const n=s(radial?'radialGradient':'linearGradient',{id,...(radial?{cx:.32,cy:.23,r:.79}:{x1:0,x2:.91,y2:.6})},defs)
  for(const [offset,c,v=1] of stops)s('stop',{offset,'stop-color':c,'stop-opacity':v},n)
  return 'url(#'+id+')'
 }
 const metal=ramp('metal',[[0,black],[.13,bronze],[.23,cream],[.34,yellow],[.51,bronze],[.56,black],[.57,yellow],[.7,cream],[.87,bronze],[1,yellow]])
 const gilt=ramp('gilt',[[0,cream],[.26,yellow],[.72,'#b67e3c'],[.93,bronze],[1,yellow]],true)
 const pearl=ramp('pearl',[[0,'#ffffff'],[.12,'#fff8e6'],[.29,'#e1ddd2'],[.45,'#f9e3cb'],[.5,'#fff9ec'],[.69,'#c7c7c6'],[.83,'#b29787'],[1,'#e6d9cd']],true)
 const eye=ramp('agate',[[0,'#eaf6ff'],[.33,blue],[.88,'#192239'],[1,'#050813']],true)
 const gem=ramp('ruby',[[0,'#ffb998'],[.3,'#eb5147'],[.66,'#911521'],[1,'#390b1a']],true)
 const loops=[0,1].map(()=>{
  const g=s('g',{},svg)
  const d='M-14 -127C-196 -127 -176 131 0 131C176 131 196 -127 16 -127'
  for(const [w,c,x,y] of [[22,'#06171a',4,8],[17,black,0,1],[14,metal,0,0],[3,gilt,-3,-1]])line(g,d,c,w,{transform:`translate(${x} ${y})`})
  line(g,'M-13 -127Q5 -134 26 -125',metal,5)
  for(const x of [-21,22]){
   s('rect',{x:x-10,y:-139,width:20,height:23,rx:4,fill:gilt,stroke:black},g)
   for(let j=0;j<3;j++)line(g,`M${x-5+j*5} -137v18`,metal,3)
  }
  for(const [a,b] of [[-101,-62],[-46,-30],[20,68],[75,100]]){
   const f=t=>[135*Math.sin(t*Math.PI/180),131*Math.cos(t*Math.PI/180)]
   line(g,`M${f(a)}A135 131 0 0 0 ${f(b)}`,cream,1.9,{opacity:.67})
  }
  return g
 })
 const pendants=meta.defaults.names.map((n,i)=>{
  const g=s('g',{class:'charm',role:'button',tabindex:0},svg)
  s('rect',{x:-43,y:-12,width:86,height:160,fill:'transparent'},g)
  s('ellipse',{rx:10,ry:20,cy:11,fill:'none',stroke:black,'stroke-width':10},g)
  s('ellipse',{rx:10,ry:20,cy:11,fill:'none',stroke:metal,'stroke-width':7,class:'fork'},g)
  disc(g,0,36,9,gilt,{stroke:black})
  return g
 })
 const sun=s('g',{transform:'translate(0 90)'},pendants[0])
 for(let i=0;i<18;i++){
  const t=s('g',{transform:'rotate('+(20*i)+')'},sun)
  path(t,'M-6 -26Q-1 -35 0 -54Q15 -49 5 -25Z',i%2?metal:gilt,{stroke:bronze})
  line(t,'M0 -46L2 -31',cream,1.3)
 }
 disc(sun,0,0,31,gilt,{stroke:bronze,'stroke-width':2})
 disc(sun,0,0,23,metal)
 disc(sun,0,0,21,gilt)
 path(sun,'M-15 -4Q-7 -12 -3 -4Q-7 0 -15 -4ZM3 -4Q7 -12 15 -4Q7 0 3 -4ZM1 -4L-3 5L2 4ZM-8 9Q0 14 8 9Q0 19 -8 9Z',bronze)
 const shell=pendants[1]
 path(shell,'M-5 41C-13 59 -36 84 -34 107C-33 127 -19 142 6 140C27 139 39 116 34 92C30 71 14 56 6 41Z',pearl,{stroke:'#79645a','stroke-width':1.4})
 path(shell,'M-15 80Q-6 55 0 55Q-11 82 -8 94Q-17 98 -15 80Z','#fff',{opacity:.68})
 path(shell,'M-14 54L-8 38H8L15 54L5 51L0 58L-6 51Z',metal)
 const iris=s('g',{transform:'translate(0 90)'},pendants[2])
 path(iris,'M0 -54Q21 -29 56 0Q32 37 0 54Q-36 35 -56 0Q-25 -29 0 -54Z',metal,{stroke:bronze,'stroke-width':2})
 path(iris,'M-49 0Q0 -52 49 0Q0 51 -49 0Z',cream,{stroke:black,'stroke-width':3})
 disc(iris,0,0,22,eye);disc(iris,0,0,11,'#181619');disc(iris,-7,-7,4.5,'#fff')
 for(const x of [-15,0,15])for(const d of [-1,1])disc(iris,x,d*(35-Math.abs(x)*.35),3,gilt,{stroke:bronze})
 const stone=s('g',{transform:'translate(0 93)'},pendants[3])
 const cut='M-14 -53H14L39 -28V25L15 52H-16L-40 24V-27Z'
 path(stone,cut,gem,{stroke:metal,'stroke-width':8})
 path(stone,'M-14 -52L-19 -25L-39 -28L-20 1L-16 29L-39 24ZM14 -52L21 -29L39 -28L19 -11L17 29L39 26L14 52L-16 51L-3 29L15 30Z','#ffd4b1',{opacity:.43})
 path(stone,'M-20 -25L-7 -35H9L21 -25V21L8 32H-12L-20 23Z',gem,{stroke:'#66141b'})
 line(stone,'M-31 -28L-13 -46H8',cream,2.4)
 for(const x of [-31,31])for(const y of [-32,32])disc(stone,x,y,5,gilt)
 let centers=[],position=[],compact=false,drag=null
 const state=[0,0,1,1]
 function layout(assign){
  return assign.map((side,i)=>{
   const count=assign.filter(s=>side===s).length,j=assign.slice(0,i).filter(s=>side===s).length
   const theta=(j-(count-1)/2)*(count===4?.65:.78)
   return [centers[side][0]+135*Math.sin(theta),centers[side][1]+131*Math.cos(theta),-theta*15]
  })
 }
 function draw(coords){
  position=coords
  coords.forEach(([x,y,a],i)=>{
   pendants[i].setAttribute('transform',`translate(${x} ${y}) rotate(${a})`)
   const label=String(p.names?.[i]||meta.defaults.names[i])
   pendants[i].setAttribute('aria-label',label+', hoop '+(state[i]+1)+'. Move to hoop '+(2-state[i]))
  })
 }
 function between(from,to,u){
  const v=.5-.5*Math.cos(Math.PI*u),swing=Math.sin(Math.PI*u)
  return from.map(([x,y,a],i)=>{
   const [tx,ty,ta]=to[i],travel=Math.hypot(tx-x,ty-y)
   return [x+(tx-x)*v+(compact?Math.min(travel*.3,106)*swing:0),y+(ty-y)*v-Math.min(88,travel*.28)*swing,a+(ta-a)*v+Math.min(26,travel*.23)*Math.sin(2*Math.PI*u)*swing]
  })
 }
 function transfer(i,target=1-state[i]){
  state[i]=target
  const from=position,to=layout(state)
  api.tween(Math.min(800,p.duration*.28),u=>draw(between(from,to,u)))
  root.dispatchEvent(new CustomEvent('select',{detail:{index:i,hoops:state.slice()},bubbles:true,composed:true}))
 }
 function point(e){
  const matrix=svg.getScreenCTM().inverse()
  return [matrix.a*e.clientX+matrix.e,matrix.d*e.clientY+matrix.f]
 }
 pendants.forEach((g,i)=>{
  api.on(g,'pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return
   api.stop();drag={start:point(e),coords:position,i};g.setPointerCapture(e.pointerId)
  })
  api.on(g,'pointermove',e=>{
   if(!e.isPrimary||drag?.i!==i)return
   const [x,y]=point(e),[a,b]=drag.start,[cx,cy,r]=drag.coords[i]
   const arr=position.slice()
   arr[i]=[cx+x-a,cy+y-b,r+Math.max(-20,Math.min(20,(a-x)*.12))]
   draw(arr)
  })
  api.on(g,'pointerup',e=>{
   if(!e.isPrimary||drag?.i!==i)return
   const [x,y]=point(e),[a,b]=drag.start
   drag=null
   transfer(i,Math.hypot(x-a,y-b)<6?1-state[i]:Number(compact?y>445:x>400))
  })
  api.on(g,'lostpointercapture',()=>{if(drag?.i===i){drag=null;draw(layout(state))}})
  api.on(g,'keydown',e=>{
   const side={ArrowLeft:0,ArrowUp:0,ArrowRight:1,ArrowDown:1,' ':1-state[i],Enter:1-state[i]}[e.key]
   if(side!=null){e.preventDefault();transfer(i,side)}
  })
  api.on(g,'click',e=>{if(e.detail===0)transfer(i)})
 })
 api.resize((w,h)=>{
  compact=w/Math.max(h,1)<.89
  centers=compact?[[196,172],[196,604]]:[[215,196],[585,196]]
  svg.setAttribute('viewBox',compact?'0 0 392 905':'0 0 800 520')
  loops.forEach((g,i)=>g.setAttribute('transform','translate('+centers[i]+')'))
  draw(layout(state))
 })
 function seek(t){
  const pairs=[[0,0,1,1],[0,1,1,1],[0,1,0,1]],i=t<.5?0:1,u=t*2-i
  state.splice(0,4,...pairs[i+Math.round(u)])
  draw(between(layout(pairs[i]),layout(pairs[i+1]),u))
 }
 return {seek,play:()=>api.tween(p.duration,seek)}
}
