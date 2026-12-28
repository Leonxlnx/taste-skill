export const meta={
 id:'rib-and-caliper',title:'Rib & caliper',kind:'component',ratio:1.48,
 tags:['ceramics','measurements','profile','commission'],
 use:'Specify the mouth, belly and foot of a wheel-thrown vessel in millimetres.',
 interaction:'Pull any of the three calipers horizontally or use its arrow keys.',
 defaults:{paper:'#0e3434',ink:'#f7f3dc',accent:'#bf674c',font:'Newsreader, Georgia, serif',mouth:85,belly:231,foot:109,duration:2550}
}
export function mount(root,p,api){
 const S=api.svg,svg=S('svg',{width:'100%',height:'100%',viewBox:'-380 0 760 514','aria-label':'Thrown vase profile'},root)
 const defs=S('defs',{},svg)
 api.css(`
 svg{display:block;touch-action:pan-y;user-select:none;overflow:visible}
 .tool{cursor:ew-resize;touch-action:none;outline:none}
 .tool circle{stroke:var(--ink);fill:var(--paper)}
 .tool:hover circle,.tool:focus-visible circle,.tool:active circle{fill:var(--ink);stroke:var(--paper)}
 .tool:hover .cross,.tool:focus-visible .cross,.tool:active .cross{stroke:var(--paper)}
 .tool:focus-visible .rail{stroke-width:3}
 `)
 function gradient(id,colors,vertical=false){
  const g=S('linearGradient',{id,...(vertical?{x2:0,y2:1}:{})},defs)
  colors.forEach(([n,c,a=1])=>S('stop',{offset:n,'stop-color':c,'stop-opacity':a},g))
  return 'url(#'+id+')'
 }
 const bodyLight=gradient('cal-light',[[0,'#2d1209',.45],[.08,'#fff0c8',.22],[.26,'#ffe7bb',.43],[.42,'#ffe0ab',.19],[.59,'#5d2015',.12],[.8,'#281309',.6],[.936,'#32120a',.82],[1,'#371910',.57]])
 const across=gradient('cal-across',[[0,'#3b180d',.36],[.12,'#502313',.24],[.24,'#fcdaa0',.32],[.4,'#ffb89a',.03],[.73,'#411511',.24],[.97,'#1e0904',.89],[1,'#1e0a02',.71]],true)
 const cavity=gradient('cal-mouth',[[0,'#612910'],[.21,'#2a0f07'],[.5,'#210e07'],[.94,'#78391f'],[1,'#9b5031']])
 const lap=gradient('cal-table',[[0,'#204140'],[.34,'#597167'],[.57,'#375350'],[1,'#163535']])
 const noise=S('filter',{id:'cal-fibre',x:0,y:0,width:1,height:1},defs)
 S('feTurbulence',{type:'fractalNoise',baseFrequency:'.66 .86',numOctaves:2,seed:14},noise)
 S('feColorMatrix',{type:'saturate',values:0},noise)
 const clip=S('path',{},S('clipPath',{id:'cal-lathe'},defs))
 S('ellipse',{cx:6,cy:454,rx:305,ry:45,fill:'#091f21',opacity:.8},svg)
 S('path',{d:'M-281 439h562v17C281 508-281 508-281 456Z',fill:lap},svg)
 S('ellipse',{cy:439,rx:281,ry:40,fill:'#49655d',stroke:'#9bac90','stroke-width':1.4},svg)
 for(const r of [92,96,122,126,185,194,249,258,274]) S('ellipse',{cy:439,rx:r,ry:r*.142,fill:'none',stroke:'#b7bf97',opacity:r%2?.46:.23},svg)
 S('ellipse',{cx:44,cy:441,rx:135,ry:13,fill:'#081914',opacity:.48},svg)
 const cast=S('ellipse',{cy:439,ry:11,fill:'#091b19'},svg)
 const wall=S('g',{'clip-path':'url(#cal-lathe)'},svg)
 for(const fill of [p.accent,bodyLight,across]) S('rect',{x:-164,y:36,width:328,height:424,fill},wall)
 const lines=Array.from({length:76},(_,i)=>{
  const y=53+i*5.13+1.6*Math.cos(i*.83)
  return [S('path',{stroke:i%3?'#390f04':'#fff0c4',opacity:.05+.06*(.5+.5*Math.sin(i*1.77)),fill:'none','stroke-width':i%4?1.4:2.9},wall),y]
 })
 S('rect',{x:-164,y:36,width:328,height:424,filter:'url(#cal-fibre)',opacity:.24,style:'mix-blend-mode:overlay'},wall)
 const foot=S('path',{fill:'none',stroke:'#140502','stroke-width':3,opacity:.46},wall)
 const lip=S('ellipse',{cy:48,fill:p.accent},svg)
 const sheen=S('ellipse',{cy:48,fill:bodyLight,stroke:'#ffdbaf','stroke-opacity':.6,'stroke-width':1.35},svg)
 const inside=S('ellipse',{cy:48,fill:cavity},svg)
 const bounds=[[52,148],[166,290],[75,149]]
 const constrain=(n,i)=>Math.max(bounds[i][0],Math.min(bounds[i][1],n))
 const start=[p.mouth,p.belly,p.foot].map((n,i)=>constrain(+n||[85,231,109][i],i))
 let dim=start.slice(),edge=323,drag
 const handles=['Mouth','Belly','Foot'].map((name,i)=>{
  const [min,max]=bounds[i],sign=i===1?-1:1
  const g=S('g',{class:'tool',role:'slider',tabindex:0,'aria-label':name+' diameter in millimetres','aria-valuemin':min,'aria-valuemax':max},svg)
  const rail=S('path',{class:'rail',stroke:p.ink,'stroke-width':1.15,'stroke-opacity':.77},g)
  const title=S('text',{fill:p.ink,y:-10,'font-family':'IBM Plex Mono, monospace','font-size':13,'letter-spacing':1.2},g,name.toUpperCase())
  const value=S('text',{fill:p.ink,y:36,'font-size':30},g)
  const target=S('rect',{y:-40,height:88,fill:'transparent'},g)
  S('circle',{r:12,'stroke-width':1.5},g)
  S('path',{class:'cross',d:'M-2 -4L-6 0L-2 4M2 -4L6 0L2 4',fill:'none',stroke:p.ink,'stroke-width':1.4},g)
  api.on(g,'pointerdown',e=>{
   if(e.button!==0||drag)return
   api.stop();drag={x:e.clientX,from:dim[i],id:e.pointerId};g.setPointerCapture(e.pointerId)
  })
  api.on(g,'pointermove',e=>{
   if(drag?.id!==e.pointerId)return
   dim[i]=constrain(drag.from+sign*2*(e.clientX-drag.x)/(svg.getScreenCTM()?.a||1),i);paint()
  })
  api.on(g,'lostpointercapture',()=>{if(drag){drag=null;emit(i)}})
  api.on(g,'keydown',e=>{
   const dx={ArrowLeft:-sign,ArrowRight:sign,ArrowUp:1,ArrowDown:-1}[e.key]
   if(!dx&&e.key!=='Home'&&e.key!=='End')return
   api.stop();e.preventDefault()
   dim[i]=dx?constrain(dim[i]+dx*(e.shiftKey?10:2),i):e.key==='Home'?min:max
   paint();emit(i)
  })
  return (d,y)=>{
   const x=d/2*sign,dist=sign*edge-x
   g.setAttribute('transform','translate('+x+' '+y+')')
   rail.setAttribute('d','M0 0H'+dist)
   target.setAttribute('x',Math.min(-24,dist));target.setAttribute('width',Math.abs(dist)+24)
   for(const el of [title,value]){el.setAttribute('x',dist);el.setAttribute('text-anchor',sign>0?'end':'start')}
   value.setAttribute('font-size',Math.min(30,(Math.abs(dist)-5)/3.45))
   value.textContent=Math.round(d)+' mm'
   g.setAttribute('aria-valuenow',Math.round(d))
  }
 })
 function emit(i){root.dispatchEvent(new CustomEvent('select',{detail:{index:i,millimetres:dim.map(Math.round)},bubbles:true,composed:true}))}
 function paint(){
  const [m,b,f]=dim.map(d=>d/2)
  const stations=[[42,m*.92],[48,m],[55,m-1],[62,m-4],[103,m-5],[127,m*.96],[169,b*.64+m*.29],[212,b*.925],[248,b],[283,b*.985],[341,.78*b+.13*f],[392,.41*b+.44*f],[418,f-2],[425,f],[438,f]]
  function radius(y){
   let i=0
   while(i<stations.length-2&&y>stations[i+1][0])i++
   const [a,r]=stations[i],[z,s]=stations[i+1]
   const h=Math.min(1,Math.max(0,(y-a)/(z-a)))
   const slope=j=>{
    if(j===0||j===stations.length-1)return 0
    const [l,v]=stations[j-1],[c,w]=stations[j],[u,k]=stations[j+1]
    const before=(w-v)/(c-l),after=(k-w)/(u-c)
    return before*after>0?2*before*after/(before+after):0
   }
   return r+(s-r)*h*h*(3-2*h)+(z-a)*h*(1-h)*(slope(i)*(1-h)-slope(i+1)*h)+Math.sin(y*1.16)*.35+Math.cos(y*.47)*.44
  }
  let right='',left=''
  for(let y=48;y<=438;y+=2){
   const r=radius(y).toFixed(2)
   right+=(right?' L':'M')+r+' '+y;left=' L-'+r+' '+y+left
  }
  clip.setAttribute('d',right+'q0 12 -'+f+' 12q-'+f+' 0 -'+f+' -12'+left+'Z')
  for(const [path,y] of lines){
   const r=radius(y)+5
   path.setAttribute('d','M-'+r+' '+y+'q'+r+' '+(r*.29)+' '+2*r+' 0')
  }
  foot.setAttribute('d','M-'+f+' 424q'+f+' 18 '+2*f+' 0')
  cast.setAttribute('rx',f+9)
  for(const piece of [lip,sheen,inside]){
   piece.setAttribute('rx',piece===inside?m-7:m)
   piece.setAttribute('ry',piece===inside?m*.16:m*.16+4)
  }
  handles[0](m*2,48);handles[1](b*2,248);handles[2](f*2,426)
 }
 api.resize((w,h)=>{
  const width=Math.max(516,Math.min(852,514*w/(h||1)))
  edge=width/2-27
  svg.setAttribute('viewBox',[-width/2,0,width,514].join(' '));paint()
 })
 function seek(t){
  const morph=(v,a,b)=>v+(a-v)*Math.sin(Math.PI*t)**2+(b-v)*t*t*(3-2*t)
  dim=start.map((v,i)=>constrain(morph(v,[126,185,124][i],[66,270,92][i]),i));paint()
 }
 return {seek,play(){api.tween(p.duration,seek)}}
}
