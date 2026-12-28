export const meta={
 id:'seven-wells',title:'Seven wells',kind:'component',ratio:1.28,
 tags:['flower frog','botanical','arrangement','stoneware'],
 use:'Arrange five individual stems in a seven-hole ceramic flower frog.',
 interaction:'Drag any bloom to bend the stem or select an empty well to replant the last stem. Arrow keys move a focused bloom.',
 defaults:{paper:'#a8aac7',ink:'#263e2b',accent:'#bf2f2c',porcelain:'#e5e9d8',pollen:'#f8bd3d',duration:3100}
}
export function mount(root,p,api){
 const S=api.svg,svg=S('svg',{width:'100%',height:'100%',viewBox:'0 0 720 560','aria-label':'Rearrange flowers in a seven-hole stoneware bowl'},root)
 const defs=S('defs',{},svg)
 api.css(`
 svg{display:block;touch-action:pan-y;user-select:none;overflow:visible}
 .bloom{outline:none;cursor:grab;touch-action:none}
 .bloom:active{cursor:grabbing}
 .bloom:focus-visible .target{stroke:var(--ink);stroke-dasharray:3 6;stroke-width:2}
 .socket{outline:none;cursor:pointer}
 .socket:hover .edge,.socket:focus-visible .edge{stroke:var(--ink);stroke-width:2}
 `)
 function gradient(id,colors,radial=false){
  const g=S(radial?'radialGradient':'linearGradient',{id},defs)
  for(const [offset,c,o=1] of colors)S('stop',{offset,'stop-color':c,'stop-opacity':o},g)
  return 'url(#'+id+')'
 }
 const ceramic=gradient('well-wall',[[0,'#55604a',.28],[.09,'#fdfde9',.28],[.24,'#ffffee',.5],[.52,'#2c3021',.08],[.92,'#313827',.59],[1,'#515a4b',.4]])
 const reflection=gradient('well-shadow',[[0,'#091816',.6],[.51,'#1c241d',.3],[1,'#101612',0]],true)
 const leaves=gradient('well-leaf',[[0,'#365635'],[.47,p.ink],[.52,'#547040'],[1,'#404a20']])
 const petal=gradient('well-petal',[[0,'#ffc980',.43],[.37,'#e66c35',.1],[.81,'#761528',.44],[1,'#500723',.57]])
 const stone=S('g',{},svg)
 S('ellipse',{cx:398,cy:492,rx:251,ry:27,fill:reflection},stone)
 S('path',{d:'M234 476Q230 503 362 502Q493 502 486 469Z',fill:'#5a5a50'},stone)
 const shell='M145 418Q153 492 350 496C487 498 581 460 570 414C559 363 145 363 145 418Z'
 for(const fill of [p.porcelain,ceramic])S('path',{d:shell,fill},stone)
 S('ellipse',{cx:357.5,cy:414,rx:212,ry:39,fill:p.porcelain,stroke:'#faf9df','stroke-width':2.8},stone)
 for(let i=0;i<3;i++)S('path',{d:'M'+(166+i*14)+' '+(443+i*11)+'Q307 '+(496+i*3)+' '+(546-i*10)+' '+(442+i*10),fill:'none',stroke:'#717461',opacity:.23},stone)
 const positions=[[201,417],[248,402],[291,430],[357,400],[409,430],[461,402],[509,419]]
 const sockets=S('g',{},svg),arrangement=S('g',{},svg)
 const rims=[]
 const holes=positions.map(([x,y],i)=>{
  const g=S('g',{class:'socket',role:'button',tabindex:0,transform:'translate('+x+' '+y+')','aria-label':'Plant in well '+(i+1)},sockets)
  S('ellipse',{rx:25,ry:17,fill:'transparent'},g)
  rims.push(S('ellipse',{rx:17,ry:7,fill:'#abae9a',stroke:'#fffee5','stroke-width':2.8,class:'edge'},g))
  S('ellipse',{cy:1.2,rx:14,ry:5.7,fill:'#444736'},g)
  S('ellipse',{cy:2,rx:12,ry:4.7,fill:'#23261b'},g)
  api.on(g,'click',()=>plant(i))
  api.on(g,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();plant(i)}})
  return g
 })
 function poppy(g,r,color,n){
  const bud=S('g',{transform:'scale('+r+')'},g)
  for(let k=0;k<n;k++){
   const seg=S('g',{transform:'rotate('+(360*k/n+3*Math.sin(k*2))+') scale('+(1+.106*Math.sin(k*18))+')'},bud)
   const d='M0 4Q-28 -9 -32 -37Q-38 -52 -28 -52Q-23 -66 -9 -60Q-2 -67 8 -61Q24 -68 27 -57Q43 -52 32 -39Q23 -11 0 4Z'
   for(const fill of [color,petal])S('path',{d,fill},seg)
   for(let j=0;j<5;j++)S('path',{d:'M0 0Q'+(-17+7*j)+' -28 '+(-26+j*12)+' -53',stroke:'#f4b099',fill:'none','stroke-width':1.2,opacity:.34},seg)
  }
  S('ellipse',{rx:16,ry:17,fill:'#361728'},bud)
  for(let j=0;j<23;j++){
   const a=j*2*Math.PI/23,radius=18+3*Math.sin(j*12.23)
   S('ellipse',{cx:radius*Math.cos(a),cy:radius*Math.sin(a),rx:1.3,ry:2.1,fill:p.pollen},bud)
  }
  S('circle',{r:9,fill:'#749153'},bud)
  for(let j=0;j<7;j++)S('path',{d:'M-8 0H8',transform:'rotate('+j*25+')',stroke:'#122e22',opacity:.76},bud)
 }
 function leaf(g,x,y,angle,size){
  const b=S('g',{transform:'translate('+x+' '+y+') rotate('+angle+') scale('+size+')'},g)
  S('path',{d:'M0 0Q-39 -47 1 -117Q26 -43 0 0Z',fill:leaves},b)
  S('path',{d:'M0 0Q-9 -48 1 -116',fill:'none',stroke:'#9ba962','stroke-width':1.2},b)
 }
 const defaults=[[110,253],[253,135],[401,91],[511,274],[596,159]]
 let loc=defaults.map(v=>v.slice()),slots=[0,1,3,4,6],active=1,drag=null
 const names=['Pale poppy','Scarlet poppy','Olive twig','Open poppy','Poppy bud']
 const stems=names.map((name,i)=>{
  const g=S('g',{class:'bloom',tabindex:0,role:'button','aria-label':name+', arrow keys to position. Enter selects for replanting.'},arrangement)
  const branch=S('path',{stroke:p.ink,'stroke-width':i===2?3.7:4.5,'stroke-linecap':'round',fill:'none'},g)
  const blade=S('g',{},g)
  leaf(blade,0,0,i%2?34:-47,.8)
  if(i===2)leaf(blade,3,-4,-27,.73)
  const head=S('g',{},g)
  if(i===0)poppy(head,.63,'#f9e3ce',6)
  if(i===1)poppy(head,1,p.accent,7)
  if(i===3)poppy(head,.82,p.accent,6)
  if(i===2){
   S('path',{d:'M0 107Q-13 25 0 -29',fill:'none',stroke:p.ink,'stroke-width':3.5},head)
   for(let j=0;j<6;j++)leaf(head,-4,j*18,j%2?-49:62,.42+j*.052)
   leaf(head,-1,-10,12,.54)
  }
  if(i===4){
   S('path',{d:'M0 6Q-39 -18 -21 -52Q-9 -65 0 -51Q32 -59 26 -18Q24 1 0 6Z',fill:p.accent},head)
   S('path',{d:'M0 7Q-44 -9 -23 -40Q-11 -7 -3 -20Q9 -10 26 -35Q33 -1 0 7Z',fill:leaves},head)
  }
  S('circle',{cy:i===2?14:-5,r:i===1?73:59,class:'target',fill:'transparent'},head)
  api.on(g,'pointerdown',e=>{
   if(e.button!==0||drag)return
   api.stop();active=i;paint();drag={id:e.pointerId,x:e.clientX,y:e.clientY,origin:loc[i].slice()};g.setPointerCapture(e.pointerId)
  })
  api.on(g,'pointermove',e=>{
   if(e.pointerId!==drag?.id)return
   const scale=svg.getScreenCTM()?.a||1
   position(i,drag.origin[0]+(e.clientX-drag.x)/scale,drag.origin[1]+(e.clientY-drag.y)/scale)
  })
  api.on(g,'lostpointercapture',()=>{if(drag){drag=null;notify()}})
  api.on(g,'keydown',e=>{
   const dx={ArrowLeft:-1,ArrowRight:1}[e.key]||0,dy={ArrowUp:-1,ArrowDown:1}[e.key]||0
   if(dx||dy||e.key==='Enter'||e.key===' '){
    e.preventDefault();api.stop();active=i
    position(i,loc[i][0]+dx*10,loc[i][1]+dy*10);notify()
   }
  })
  return {branch,head,blade}
 })
 function position(i,x,y){
  loc[i]=[Math.min(635,Math.max(85,x)),Math.min(333,Math.max(i===2?93:82,y))];paint()
 }
 function paint(reroute={}){
  stems.forEach(({branch,head,blade},i)=>{
   const [x,y]=loc[i],[bx,by]=reroute[i]||positions[slots[i]]
   const midX=bx*.46+x*.54+(i%2?31:-32),midY=by*.37+y*.63
   branch.setAttribute('d','M'+bx+' '+by+'Q'+midX+' '+midY+' '+x+' '+y)
   head.setAttribute('transform','translate('+x+' '+y+') rotate('+Math.max(-46,Math.min(46,(x-bx)*.19+(i%2?-12:16)))+')')
   blade.setAttribute('transform','translate('+(.36*bx+.48*midX+.16*x)+' '+(.36*by+.48*midY+.16*y)+')')
  })
  holes.forEach((g,i)=>{
   const selected=slots[active]===i
   rims[i].setAttribute('stroke',selected?p.pollen:'#fffee5')
   g.setAttribute('aria-pressed',String(selected))
  })
 }
 function plant(i){
  const prev=slots.slice(),other=slots.indexOf(i)
  if(other===active)return
  if(other>=0)slots[other]=slots[active]
  slots[active]=i
  api.tween(500,t=>{
   const moved={},v=(1-Math.cos(t*Math.PI))*.5
   slots.forEach((n,j)=>{
    if(prev[j]===n)return
    const a=positions[prev[j]],b=positions[n]
    moved[j]=[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v-52*Math.sin(v*Math.PI)]
   })
   paint(moved)
  })
  notify()
 }
 function notify(){
  root.dispatchEvent(new CustomEvent('select',{detail:{index:active,slots:slots.slice(),stems:loc.map(v=>v.map(Math.round))},bubbles:true,composed:true}))
 }
 function seek(t){
  const end=[[161,144],[338,217],[475,112],[600,226],[243,261]]
  slots=[0,1,3,4,6]
  loc=defaults.map(([x,y],i)=>{
   const u=Math.min(1,Math.max(0,t*1.52-i*.13)),v=.5-.5*Math.cos(Math.PI*u)
   return [x+(end[i][0]-x)*v,y+(end[i][1]-y)*v+Math.sin(v*Math.PI)*29]
  })
  paint()
 }
 paint()
 return {seek,play(){api.tween(p.duration,seek)}}
}
