export const meta={
 id:'pulled-loop',title:'Pulled loop',kind:'component',ratio:1.55,
 tags:['mugs','handle','customisation','drag and drop'],
 use:'Fit one of three sculpted grips to a striped earthenware mug.',
 interaction:'Drag a grip onto the mug, tap its profile, or use the keyboard to fit a handle.',
 defaults:{paper:'#f4a8ae',ink:'#5a1724',accent:'#aa202b',font:'DM Sans, sans-serif',base:'#fee4d0',handles:['Low arch','Ribbon','High loop'],duration:2560}
}
export function mount(root,p,api){
 const S=api.svg,svg=S('svg',{width:'100%',height:'100%',viewBox:'0 0 760 490'},root),defs=S('defs',{},svg)
 api.css(`
 svg{display:block;touch-action:pan-y;user-select:none;overflow:visible}
 .sample{cursor:grab;outline:none;touch-action:none}
 .sample:active{cursor:grabbing}
 .sample:focus-visible .underline,.sample:hover .underline{opacity:1}
 `)
 function gradient(id,axis,stops){
  const g=S('linearGradient',{id,x2:axis[0],y2:axis[1]},defs)
  for(const [offset,c,o=1] of stops)S('stop',{offset,'stop-color':c,'stop-opacity':o},g)
  return 'url(#'+id+')'
 }
 const shine=gradient('loop-tint',[1,0],[[0,'#651525',.33],[.075,'#fff8e6',.06],[.24,'#fffbe9',.48],[.54,'#fff8e9',.06],[.75,'#590514',.23],[.96,'#3b0a15',.6],[1,'#ffbdb3',.13]])
 const foot=gradient('loop-base',[0,1],[[0,'#fff5cd',.02],[.79,'#812530',.04],[.96,'#621222',.5],[1,'#3c0913',.74]])
 const grip=gradient('loop-grip',[.35,1],[[0,'#521120',.26],[.16,'#ffe7c9',.41],[.26,'#ffe9d0',.08],[.68,'#550d1a',.28],[1,'#380314',.56]])
 const shade=S('radialGradient',{id:'loop-shadow'},defs)
 for(const [offset,o] of [[0,.76],[.54,.48],[1,0]])S('stop',{offset,'stop-color':p.ink,'stop-opacity':o},shade)
 const designs=[
  'M-12 -63C132 -103 145 61 -11 64',
  'M-9 -78Q35 -70 79 -80Q113 -85 107 -37Q100 30 54 46Q16 57 -13 81',
  'M-14 -73C68 -148 113 -85 88 -18C71 29 24 31 18 67Q15 81 -11 81'
 ]
 for(const [i,d] of designs.entries()){
  const g=S('g',{id:'loop-shape-'+i,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'},defs)
  const width=[35,41,31][i]
  for(const [stroke,w,x,y,o] of [[p.ink,width+2,1,3,.84],[p.accent,width,0,0,1],[grip,width,0,0,1],['#ffe4d5',4,-4,-8,.42],['#fff4e9',2,-4,-5,.34]]){
   S('path',{d,stroke,'stroke-width':w,transform:'translate('+x+' '+y+')',opacity:o},g)
  }
  S('ellipse',{cx:i===1?73:57,cy:[-63,-87,-105][i],rx:11,ry:3.3,fill:'#fff8eb',opacity:.68,transform:'rotate(18 '+(i===1?73:57)+' '+[-63,-87,-105][i]+')'},g)
 }
 const floor=S('g',{},svg)
 S('ellipse',{cx:39,cy:144,rx:216,ry:23,fill:'url(#loop-shadow)'},floor)
 S('ellipse',{cy:143,rx:142,ry:10,fill:'url(#loop-shadow)'},floor)
 const fitted=S('g',{'pointer-events':'none'},svg)
 const loops=designs.map((_,i)=>S('use',{href:'#loop-shape-'+i},fitted))
 const cup=S('g',{'pointer-events':'none'},svg)
 S('path',{d:'M-118 117L-114 138C-106 159 99 159 114 140L118 115Z',fill:'#a4584f'},cup)
 const body='M-135 -129Q-139 -136 -125 -136L133 -132Q137 -122 136 -107L128 110Q127 138 104 140Q-22 158 -108 138Q-131 132 -130 104Z'
 S('path',{d:body,fill:p.base},cup)
 S('path',{d:body},S('clipPath',{id:'loop-pot'},defs))
 const work=S('g',{'clip-path':'url(#loop-pot)'},cup)
 for(let i=0;i<11;i++){
  const theta=(i+.28)*Math.PI/11
  const l=-137*Math.cos(theta),r=-137*Math.cos(theta+.128)
  const j=Math.sin(i*12.23)*3
  S('path',{d:'M'+l+' -128Q'+(l+j+3)+' -55 '+(l+j)+' 8T'+(.94*l+j)+' 160L'+(r*.93+j)+' 160Q'+(r+1)+' 25 '+(r+j)+' -4T'+r+' -128Z',fill:p.accent},work)
 }
 for(const fill of [shine,foot])S('path',{d:body,fill},work)
 S('path',{d:'M-102 -94L-100 31M-94 -96L-93 -44',stroke:'#fff8e9','stroke-width':5,'stroke-linecap':'round',opacity:.44},work)
 S('path',{d:'M-135 -127C-136 -161 141 -159 136 -125C136 -93 -133 -91 -135 -127Z',fill:p.accent},cup)
 S('ellipse',{cx:.5,cy:-126,rx:127,ry:18.8,fill:p.base},cup)
 S('ellipse',{cx:.5,cy:-126,rx:127,ry:18.8,fill:shine,transform:'rotate(180 .5 -126)'},cup)
 S('path',{d:'M-128 -130Q-119 -147 -19 -148M-116 -114Q-87 -104 -23 -104',stroke:'#fff3df',opacity:.84,fill:'none','stroke-width':2.8,'stroke-linecap':'round'},cup)
 const options=S('g',{},svg)
 let pose=[],hub=[365,240],selected=2,current=[0,0,1],drag=null,ghost=null
 const samples=designs.map((d,i)=>{
  const label=String(p.handles?.[i]||meta.defaults.handles[i])
  const g=S('g',{class:'sample',role:'button','aria-label':'Fit '+label,tabindex:0},options)
  S('rect',{x:-68,y:-72,width:136,height:144,fill:'transparent'},g)
  const swatch=S('use',{href:'#loop-shape-'+i,transform:'translate(-22 -12) scale(.43)'},g)
  const text=S('text',{y:60,'font-size':Math.min(17,188/label.length),'text-anchor':'middle',fill:p.ink},g,label)
  const mark=S('path',{d:'M-32 69h64',stroke:p.ink,class:'underline','stroke-width':2.4},g)
  api.on(g,'pointerdown',e=>{
   if(e.button!==0||drag)return
   api.stop()
   const pt=coords(e)
   drag={id:e.pointerId,x:pt.x,y:pt.y,i,moved:false};g.setPointerCapture(e.pointerId)
  })
  api.on(g,'pointermove',e=>{
   if(e.pointerId!==drag?.id)return
   const pt=coords(e)
   if(!drag.moved&&Math.hypot(pt.x-drag.x,pt.y-drag.y)<6)return
   drag.moved=true
   ghost??=S('use',{href:'#loop-shape-'+i,'pointer-events':'none'},svg)
   ghost.setAttribute('transform','translate('+(pt.x-31)+' '+pt.y+') scale(.76)')
   swatch.setAttribute('opacity',.19)
  })
  api.on(g,'pointerup',e=>{
   if(e.pointerId!==drag?.id)return
   const pt=coords(e),fits=!drag.moved||(pt.x>hub[0]-285&&pt.x<hub[0]+160&&Math.abs(pt.y-hub[1])<172)
   const source=drag.moved?[pt.x-31,pt.y,.76]:null
   clear();select(fits?i:selected,fits?source:null)
  })
  function clear(){drag=null;ghost?.remove();ghost=null;swatch.setAttribute('opacity',1)}
  api.on(g,'lostpointercapture',()=>{if(drag){clear();select(selected)}})
  api.on(g,'keydown',e=>{
   if(e.key===' '||e.key==='Enter'){e.preventDefault();select(i)}
  })
  return {g,text,mark}
 })
 function coords(e){
  const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY
  return pt.matrixTransform(svg.getScreenCTM().inverse())
 }
 function paint(state,origin=null,at=selected){
  current=state
  loops.forEach((g,i)=>{
   const u=state[i],source=origin&&i===at?origin:pose[i]
   const x=source[0]*(1-u)+u*hub[0],y=source[1]*(1-u)+u*hub[1]-44*Math.sin(u*Math.PI)
   const scale=source[2]*(1-u)+u
   g.setAttribute('transform','translate('+x+' '+y+') rotate('+(15*Math.sin(u*Math.PI))+') scale('+scale+')')
   g.setAttribute('opacity',origin&&i===at?1:Math.min(1,u*2.7))
   const pick=samples[i]
   pick.mark.setAttribute('opacity',i===at?1:0)
   pick.text.setAttribute('font-weight',i===at?700:400)
   pick.g.setAttribute('aria-pressed',String(i===at))
  })
 }
 function select(i,source=null){
  const old=selected,before=current.slice();selected=i
  api.tween(540,t=>{
   const v=t*t*(3-2*t)
   paint(before.map((a,j)=>j===i?a+(1-a)*v:a*(1-v)),source)
  })
  if(old!==i)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
 }
 api.resize((w,h)=>{
  const tall=w<1.17*h
  svg.setAttribute('viewBox',tall?'0 0 500 575':'0 0 760 490')
  const x=tall?187:249,y=tall?195:241
  hub=[x+128,y+5]
  for(const g of [floor,cup])g.setAttribute('transform','translate('+x+' '+y+')')
  pose=samples.map(({g},i)=>{
   const sx=tall?95+i*155:615,sy=tall?465:89+i*148
   g.setAttribute('transform','translate('+sx+' '+sy+')')
   return [sx-22,sy-12,.43]
  })
  paint(current)
 })
 function seek(t){
  const cycle=[2,0,1],n=t<.5?0:1,u=(t*2-n),v=.5-.5*Math.cos(u*Math.PI)
  selected=cycle[n+(v>=.5?1:0)]
  paint(loops.map((g,i)=>i===cycle[n]?1-v:i===cycle[n+1]?v:0))
 }
 return {seek,play(){api.tween(p.duration,seek)}}
}
