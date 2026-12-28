export const meta={
 id:'urushi-mend',title:'Urushi mend',kind:'component',ratio:1.26,
 tags:['repair','kintsugi','lacquer','porcelain'],
 use:'Reveal the repair lines of a fractured tenmoku dish, one fragment at a time.',
 interaction:'Slide detached fragments against their matching edges or tap a piece to join or separate it. Enter and Space work on each fragment.',
 defaults:{paper:'#a83c31',ink:'#293232',accent:'#f2c56d',brush:'#b4b198',duration:3380}
}
export function mount(root,p,api){
 const S=api.svg,svg=S('svg',{width:'100%',height:'100%',viewBox:'-351 -295 702 590'},root)
 const defs=S('defs',{},svg)
 api.css(`
 svg{display:block;touch-action:pan-y;user-select:none;overflow:visible}
 .piece{outline:none;cursor:grab;touch-action:none}
 .piece:active{cursor:grabbing}
 .piece:focus-visible .tracer,.piece:hover .tracer{stroke:var(--accent);stroke-width:2}
 `)
 function gradient(id,colors,radial=false){
  const g=S(radial?'radialGradient':'linearGradient',{id,...(radial?{fx:'.47',fy:'.54'}:{gradientUnits:'userSpaceOnUse',x1:-210,y1:-210,x2:210,y2:210})},defs)
  for(const [offset,c,o=1] of colors)S('stop',{offset,'stop-color':c,'stop-opacity':o},g)
  return 'url(#'+id+')'
 }
 const light=gradient('urushi-depth',[[0,'#24392e',.26],[.47,'#0e0d11',.42],[.69,'#080d0f',.68],[.79,'#151c1c',.84],[.86,'#958975',.15],[.93,'#737969',.23],[.96,'#281a11',.23],[.98,'#bbb295',.53],[1,'#231b15',.58]],true)
 const lacquer=gradient('urushi-seam',[[0,'#a77332'],[.17,'#ffe8b1'],[.23,p.accent],[.38,'#967239'],[.58,p.accent],[.71,'#fffada'],[.76,p.accent],[.93,'#bd8e47'],[1,'#ffe8b0']])
 const reflection=gradient('urushi-reflect',[[0,'#d7e2c9',.29],[.3,'#e5e9d8',.01],[.68,'#131112',.1],[1,'#05080b',.34]])
 const grit=S('filter',{id:'urushi-grit',x:0,y:0,width:1,height:1},defs)
 S('feTurbulence',{type:'fractalNoise',baseFrequency:'.74',numOctaves:2,seed:3},grit)
 S('feColorMatrix',{type:'saturate',values:0},grit)
 const plate=S('g',{id:'urushi-object'},defs)
 for(const fill of [p.ink,light])S('circle',{r:215,fill},plate)
 for(let k=0;k<23;k++){
  const r=29+7.61*k
  S('ellipse',{rx:r,ry:r-.94,cx:1.23*Math.sin(k),cy:.2*Math.cos(k),fill:'none',stroke:'#9ba79c','stroke-width':k%4===0?2.36:1,opacity:.035+.048*Math.sin(k*.7)**2},plate)
 }
 function pol(r,angle){
  const a=angle*Math.PI/180
  return [(r*Math.cos(a)).toFixed(2),(r*Math.sin(a)).toFixed(2)]
 }
 function brush(cx,cy,r,from,until,width){
  let d=''
  for(let i=0;i<78;i++){
   const t=i/77,a=from+(until-from)*t
   const pt=pol(r+Math.sin(7*t)*5+3*Math.sin(13*t),a)
   d+=(i?'L':'M')+pt.join(' ')
  }
  for(let i=77;i>=0;i--){
   const t=i/77,a=from+(until-from)*t
   const pt=pol(r+Math.sin(7*t)*5+3*Math.sin(13*t)+width*(1-t)**.7*(1+.085*Math.sin(53*t)),a)
   d+='L'+pt.join(' ')
  }
  S('path',{d:d+'Z',transform:'translate('+cx+' '+cy+')',fill:p.brush,opacity:.76},plate)
 }
 brush(-13,10,106,-76,180,22)
 brush(-13,10,131,-79,122,6)
 brush(-13,10,99,-71,175,4)
 brush(1,21,76,108,282,13)
 brush(1,21,92,111,303,3)
 S('circle',{r:215,fill:reflection},plate)
 S('rect',{x:-215,y:-215,width:430,height:430,filter:'url(#urushi-grit)',opacity:.23,style:'mix-blend-mode:soft-light'},plate)
 S('circle',{r:211,fill:'none',stroke:'#bca080',opacity:.68,'stroke-width':2.4},plate)
 const offsets=[-146,-62,-8,58,139]
 const lines=[
  [[-31,22],[-54,9],[-78,3],[-81,-11],[-98,-27],[-112,-35],[-109,-38],[-134,-48],[-145,-62],[-156,-94]],
  [[-31,22],[-23,-8],[-1,-46],[6,-43],[18,-56],[25,-81],[21,-91],[37,-102],[39,-121],[61,-132],[62,-143],[76,-161]],
  [[-31,22],[11,2],[36,-11],[51,-6],[65,-18],[83,-24],[98,-21],[109,-29],[122,-20],[139,-26],[144,-22],[162,-31],[177,-33]],
  [[-31,22],[4,43],[31,52],[53,69],[55,87],[71,96],[75,110],[85,119],[82,132],[94,145],[111,159]],
  [[-31,22],[-45,61],[-67,68],[-81,84],[-91,83],[-107,91],[-104,103],[-119,108],[-128,123],[-144,128]]
 ]
 lines.forEach((v,i)=>v.push(pol(215,offsets[i])))
 const travel=[[-21,-42,-4],[71,-26,9],[39,34,4],[-14,41,-5],[-58,1,-7]]
 const rest=[1,0,1,1,0]
 let progress=rest.slice(),drag=null
 const under=S('g',{},svg),deck=S('g',{},svg),gold=S('g',{'pointer-events':'none'},svg)
 const joints=lines.map(points=>{
  const d='M'+points.map(a=>a.join(' ')).join('L')
  const seam=S('g',{fill:'none','stroke-linejoin':'round','stroke-linecap':'round'},gold)
  S('path',{d,stroke:'#462a16','stroke-width':6.2},seam)
  S('path',{d,stroke:lacquer,'stroke-width':4.5},seam)
  S('path',{d,stroke:'#fff8ca','stroke-width':.85,transform:'translate(-.6 -.7)',opacity:.84},seam)
  return seam
 })
 const pieces=lines.map((points,i)=>{
  const reverse=lines[(i+1)%5].slice().reverse()
  const d='M'+points.map(pt=>pt.join(' ')).join('L')+'A215 215 0 0 1 '+reverse.map(pt=>pt.join(' ')).join('L')+'Z'
  const g=S('g',{class:'piece',role:'button','aria-label':'Join fragment '+(i+1),tabindex:0},deck)
  S('path',{d},S('clipPath',{id:'urushi-part-'+i},defs))
  const back=S('g',{},under)
  const shade=S('path',{d,fill:'#331613',opacity:.32},back)
  S('path',{d,fill:'#412e24',transform:'translate(2 5)'},back)
  S('path',{d,fill:'#866246',transform:'translate(1 2.5)'},back)
  S('use',{href:'#urushi-object','clip-path':'url(#urushi-part-'+i+')'},g)
  S('path',{d,fill:'transparent',stroke:'#b49672','stroke-width':.7,class:'tracer'},g)
  api.on(g,'pointerdown',e=>{
   if(e.button!==0||drag)return
   api.stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:progress[i],loose:false,i};g.setPointerCapture(e.pointerId)
  })
  api.on(g,'pointermove',e=>{
   if(drag?.id!==e.pointerId)return
   const scale=svg.getScreenCTM()?.a||1
   const dx=(e.clientX-drag.x)/scale,dy=(e.clientY-drag.y)/scale
   if(Math.hypot(dx,dy)<4&&!drag.loose)return
   drag.loose=true
   const [x,y]=travel[i],a=1-drag.from
   drag.offset=[Math.max(-110,Math.min(110,x*a+dx)),Math.max(-63,Math.min(63,y*a+dy))]
   progress[i]=Math.max(0,Math.min(.95,1-Math.hypot(...drag.offset)/Math.hypot(x,y)))
   paint()
  })
  api.on(g,'lostpointercapture',()=>{
   if(!drag)return
   const next=drag.loose?Number(Math.hypot(...drag.offset)<36):Number(drag.from<.5)
   const pos=drag.offset;drag=null;join(i,next,pos)
  })
  api.on(g,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();join(i,Number(progress[i]<.5))}})
  return {g,shade,back}
 })
 function paint(extra){
  pieces.forEach(({g,shade,back},i)=>{
   const a=1-progress[i],[dx,dy,r]=travel[i]
   const [x,y]=(drag?.i===i&&drag.offset)||extra?.[i]||[a*dx,a*dy]
   g.setAttribute('transform','translate('+x+' '+y+') rotate('+(a*r)+')')
   back.setAttribute('transform',g.getAttribute('transform'))
   g.setAttribute('aria-pressed',String(progress[i]>.98))
   shade.setAttribute('transform','translate('+(5+a*7)+' '+(6+a*8)+')')
   joints[i].setAttribute('opacity',Math.max(0,1-7*Math.max(a,1-progress[(i+4)%5])))
  })
 }
 function join(i,target,offset){
  const old=progress[i],end=progress.map(v=>Math.round(v)),before=progress.slice()
  end[i]=target
  api.tween(500,t=>{
   const u=1-(1-t)**4
   progress=before.map((v,k)=>v+(end[k]-v)*u)
   const extra=offset?{[i]:offset.map((v,j)=>v+(travel[i][j]*(1-target)-v)*u)}:null
   paint(extra)
   if(t===1&&old!==target)root.dispatchEvent(new CustomEvent('select',{detail:{index:i,joined:end.map(Boolean)},bubbles:true,composed:true}))
  })
 }
 function seek(t){
  progress=rest.map((n,i)=>{
   const v=Math.max(0,Math.min(1,(t-[.08,.56,.19,.3,.44][i])/.42))
   return n?1-.37*Math.sin(Math.PI*v)**2:.5-.5*Math.cos(Math.PI*v)
  })
  paint()
 }
 paint()
 return {seek,play(){api.tween(p.duration,seek)}}
}
