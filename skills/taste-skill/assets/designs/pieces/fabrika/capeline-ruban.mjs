export const meta={
 id:'capeline-ruban',title:'Capeline ruban',kind:'component',ratio:1.55,
 tags:['millinery','straw','bow','placement'],
 use:'Set the position of a grosgrain bow on a wide-brimmed woven hat.',
 interaction:'Drag the knot around the crown or press a point on the brim. The arrow keys rotate the ribbon in fifteen-degree steps.',
 defaults:{paper:'#154ca0',ink:'#48162b',accent:'#deb368',angle:49,duration:2800}
}
export function mount(root,p,api){
 api.css(`
  .hat{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:crosshair;outline-offset:-4px;user-select:none;color:var(--accent)}
  .hat .knot{cursor:grab;touch-action:none}
  .hat .knot:active{cursor:grabbing}
 `)
 const s=api.svg,svg=s('svg',{class:'hat',role:'slider',tabindex:0,'aria-label':'Bow position around crown','aria-valuemin':0,'aria-valuemax':359},root)
 const defs=s('defs',{},svg),g=s('g',{},svg),bordeaux='var(--ink)',straw='var(--accent)',flax='#ffedb9',brown='#88461f',black='#1e0e1a'
 const path=(parent,d,fill,a)=>s('path',{d,fill,...a},parent)
 function tone(id,stops,radial=false){
  const n=s(radial?'radialGradient':'linearGradient',{id,...(radial?{cx:.35,cy:.3,r:.78}:{x2:.98,y2:.15})},defs)
  for(const [offset,c,v=1] of stops)s('stop',{offset,'stop-color':c,'stop-opacity':v},n)
  return 'url(#'+id+')'
 }
 const sun=tone('raffia',[[0,flax],[.51,straw],[.79,straw],[.97,'#af7448'],[1,brown]],true)
 const band=tone('band',[[0,black],[.16,bordeaux],[.31,'#89465c'],[.47,bordeaux],[.68,black],[.9,bordeaux],[1,black]])
 const light=tone('light',[[0,'#1b080e',.31],[.05,'#fff5b9',.43],[.38,'white',0],[.69,'#1b0811',.42],[.94,'white',.24],[1,black,.7]])
 const rib=s('pattern',{id:'rib',width:4,height:3,patternUnits:'userSpaceOnUse',patternTransform:'skewX(-11)'},defs)
 path(rib,'M0 0V3','none',{stroke:'white','stroke-width':1.25,opacity:.27})
 path(rib,'M2 0V3','none',{stroke:black,'stroke-width':1.5,opacity:.4})
 const ellipse=(parent,cx,cy,rx,ry,fill,attr)=>s('ellipse',{cx,cy,rx,ry,fill,...attr},parent)
 function braid(cx,cy,rx,ry,hole){
  const hat=s('g',{transform:`translate(${cx} ${cy}) scale(1 ${ry/rx})`},g)
  s('circle',{r:rx,fill:sun,stroke:brown,'stroke-width':5},hat)
  for(let r=rx;r>hole;r-=6.5){
   const tilt=r%12*5
   s('circle',{r,stroke:brown,'stroke-width':1.6,opacity:.57,fill:'none'},hat)
   s('circle',{r:r-2.8,stroke:flax,'stroke-width':3.7,'stroke-dasharray':'4.1 3.3','stroke-dashoffset':tilt,opacity:.72,fill:'none'},hat)
   s('circle',{r:r-1,stroke:'#6f391d','stroke-width':2,'stroke-dasharray':'2 5.4','stroke-dashoffset':tilt-4,opacity:.53,fill:'none'},hat)
  }
  s('circle',{r:rx-5,stroke:brown,'stroke-width':6,'stroke-dasharray':'2 7',fill:'none'},hat)
  s('circle',{r:rx-5,stroke:flax,'stroke-width':6,'stroke-dasharray':'3 6','stroke-dashoffset':-3,fill:'none'},hat)
 }
 ellipse(g,20,28,345,228,'#091744',{opacity:.36})
 ellipse(g,9,13,343,234,'#081331',{opacity:.35})
 braid(0,0,343,232,114)
 ellipse(g,17,7,188,140,'#592619',{opacity:.27})
 ellipse(g,12,0,185,134,'#572416',{opacity:.41})
 ellipse(g,0,-12,183,137,band)
 ellipse(g,0,-12,176,132,'none',{stroke:'#d3a68a','stroke-width':2,'stroke-dasharray':'5 3',opacity:.8})
 braid(-5,-41,166,123,6)
 const ribbon=s('g',{class:'knot'},g),tails=s('g',{},ribbon)
 function silk(parent,d){
  path(parent,d,black,{opacity:.43,transform:'translate(4 7)'})
  path(parent,d,bordeaux,{stroke:black,'stroke-width':1.8})
  path(parent,d,light)
  path(parent,d,'url(#rib)')
 }
 silk(tails,'M-23 4C-85 100 -36 137 -135 207L-91 206L-73 244C4 186 -15 113 16 22Z')
 silk(tails,'M-17 1C9 55 42 39 63 126Q73 167 141 189L130 153L161 135C92 121 124 48 18 -4Z')
 path(tails,'M-128 203L-88 201L-72 233M137 181L126 150L150 136','none',{stroke:flax,opacity:.64,'stroke-dasharray':'3 2'})
 for(const scale of [-1,1]){
  const wing=s('g',{transform:`scale(${scale} 1) rotate(${scale<0?4:-6})`},ribbon)
  silk(wing,'M5 2C34 -23 78 -53 98 -40C120 -28 123 34 99 42Q80 52 15 18Z')
  path(wing,'M18 10Q89 -3 108 -28Q107 9 18 10Z',black,{opacity:.55})
  path(wing,'M11 4Q68 -38 106 -34Q97 -7 11 4Z','#f8c3b9',{opacity:.19})
  path(wing,'M28 10C76 13 113 8 103 38Q68 25 28 10Z',black)
  path(wing,'M34 14Q76 18 97 33Q78 25 34 14Z',bordeaux)
 }
 silk(ribbon,'M-23 -25Q-3 -32 23 -20Q16 4 25 26Q-1 35 -24 22Q-16 0 -23 -25Z')
 const wrap=v=>(v%360+360)%360,rad=Math.PI/180
 let angle=wrap(Number(p.angle)||0),drag=null
 const origin=angle
 function place(a,swing=0){
  angle=wrap(a)
  const t=a*rad,x=176*Math.cos(t),y=127*Math.sin(t)-12
  const rotate=Math.atan2(-127*Math.cos(t),176*Math.sin(t))/rad
  ribbon.setAttribute('transform',`translate(${x} ${y}) rotate(${rotate}) scale(.89 .87)`)
  tails.setAttribute('transform',`rotate(${swing})`)
  svg.setAttribute('aria-valuenow',Math.round(angle)%360)
  svg.setAttribute('aria-valuetext',Math.round(angle)%360+' degrees clockwise from the right')
 }
 function move(a){
  const start=angle,delta=wrap(a-start+180)-180
  const index=Math.round(wrap(a))%360
  api.tween(Math.min(770,p.duration*.31),t=>place(start+delta*(.5-.5*Math.cos(t*Math.PI)),Math.sin(2*t*Math.PI)*Math.min(17,Math.abs(delta)*.25)*Math.sign(delta)))
  root.dispatchEvent(new CustomEvent('select',{detail:{index,angle:index},bubbles:true,composed:true}))
 }
 function point(e){
  const m=g.getScreenCTM().inverse()
  const x=m.a*e.clientX+m.c*e.clientY+m.e,y=m.b*e.clientX+m.d*e.clientY+m.f+12
  return Math.hypot(x,y)<23?angle:wrap(Math.atan2(y/127,x/176)/rad)
 }
 api.on(svg,'pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  api.stop();drag={from:angle,x:e.clientX,y:e.clientY,offset:ribbon.contains(e.target)?angle-point(e):0}
  svg.setPointerCapture(e.pointerId)
 })
 api.on(svg,'pointermove',e=>{if(drag&&e.isPrimary)place(point(e)+drag.offset)})
 api.on(svg,'pointerup',e=>{
  if(!drag||!e.isPrimary)return
  const tap=Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<4
  const a=point(e)+(tap?0:drag.offset)
  drag=null;move(a)
 })
 api.on(svg,'lostpointercapture',()=>{if(drag){place(drag.from);drag=null}})
 api.on(svg,'keydown',e=>{
  const target={ArrowRight:angle+15,ArrowDown:angle+15,ArrowLeft:angle-15,ArrowUp:angle-15,Home:0,End:359}[e.key]
  if(target!=null){e.preventDefault();move(target)}
 })
 api.resize((w,h)=>{
  const tall=w/Math.max(1,h)<1
  svg.setAttribute('viewBox',tall?'-275 -403 550 806':'-403 -275 806 550')
  g.setAttribute('transform',tall?'rotate(70)':'rotate(-13)')
 })
 function seek(t){place(origin+270*(.5-.5*Math.cos(t*Math.PI)),19*Math.sin(Math.PI*t)*Math.sin(3*t*Math.PI))}
 place(origin)
 return {seek,play:()=>api.tween(p.duration,seek)}
}
