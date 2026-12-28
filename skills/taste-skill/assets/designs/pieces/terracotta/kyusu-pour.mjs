export const meta={
 id:'kyusu-pour',title:'Kyusu pour',kind:'component',ratio:1.55,
 tags:['tea','pottery','capacity','hold'],
 use:'Compare a side-handled teapot with its matching cup by pouring a measured serving.',
 interaction:'Hold the teapot to pour or tap for a small measure. Select the cup to empty it. Space and arrow keys also work.',
 defaults:{paper:'#193334',ink:'#f3f5d7',accent:'#a6c7ad',font:'Instrument Serif, Georgia, serif',tea:'#dfa338',capacity:180,duration:3200}
}
export function mount(root,p,api){
 const S=api.svg,svg=S('svg',{width:'100%',height:'100%',viewBox:'0 0 760 490'},root),defs=S('defs',{},svg)
 api.css(`
 svg{display:block;touch-action:pan-y;user-select:none;overflow:visible}
 .pot,.cup{cursor:pointer;outline:none}
 .pot:active{cursor:grabbing}
 .pot:focus-visible .highlight,.cup:focus-visible .highlight{stroke:var(--ink);stroke-width:4}
 `)
 function gradient(id,colors,radial=false,angle=[1,0]){
  const g=S(radial?'radialGradient':'linearGradient',{id,...(radial?{cx:'.28',cy:'.17',r:'.75'}:{x2:angle[0],y2:angle[1]})},defs)
  for(const [offset,c,o=1] of colors)S('stop',{offset,'stop-color':c,'stop-opacity':o},g)
  return 'url(#'+id+')'
 }
 const glaze=gradient('kyusu-glaze',[[0,'#fbfff4',.83],[.27,'#f8ffdb',.26],[.54,'#316254',.05],[.91,'#152e2b',.68],[1,'#335b4a',.54]],true)
 const side=gradient('kyusu-side',[[0,'#274039',.3],[.21,'#fdfff4',.5],[.45,'#fcfff0',.07],[.88,'#102620',.54],[1,'#edfacc',.12]])
 const stem=gradient('kyusu-stem',[[0,'#ebffe6',.81],[.14,'#deffec',.38],[.53,'#395f4e',.27],[.88,'#0c312b',.71],[1,'#294d3f',.55]],false,[0,1])
 const cast=gradient('kyusu-shadow',[[0,'#010f10',.7],[.73,'#020f13',.27],[1,'#020f13',0]],true)
 const infusion=gradient('kyusu-infusion',[[0,'#fff4a8',.59],[.27,'#ffc635',.21],[.66,'#8e4313',.26],[1,'#602107',.69]],true)
 const cup=S('g',{class:'cup',role:'button',tabindex:0,'aria-label':'Empty cup'},svg)
 const pot=S('g',{class:'pot',role:'button',tabindex:0,'aria-label':'Hold to pour tea'},svg)
 function material(g,d,shade=glaze){
  S('path',{d,fill:p.accent},g)
  S('path',{d,fill:shade},g)
 }
 material(pot,'M-83 -29L-209 -54Q-221 -54 -221 -35Q-221 -13 -211 -12L-90 17Z',stem)
 S('ellipse',{cx:-212,cy:-33,rx:10,ry:20,fill:'#728f7c',stroke:'#cce6cc','stroke-width':3},pot)
 S('ellipse',{cx:-213,cy:-33,rx:4.7,ry:12,fill:'#26382f'},pot)
 material(pot,'M89 -39Q140 -49 176 -98Q183 -98 205 -81Q152 -22 140 10Q123 38 85 43Z',side)
 S('path',{d:'M101 -27Q147 -45 181 -91',stroke:'#e9f9d1','stroke-width':4,'stroke-linecap':'round',fill:'none',opacity:.68},pot)
 S('ellipse',{cx:190,cy:-90,rx:17,ry:5.7,transform:'rotate(34 190 -90)',fill:'#3c5143',stroke:'#d7e6bf','stroke-width':2.8},pot)
 S('ellipse',{cy:94,rx:74,ry:11,fill:'#4e6655'},pot)
 material(pot,'M-83 -74C-112 -63 -137 -26 -129 20Q-122 71 -68 95Q-3 109 68 94Q132 62 133 1Q133 -46 79 -76Q9 -96 -83 -74Z')
 for(let j=0;j<12;j++){
  const y=-52+j*10,r=130-Math.pow((y-2)/11,2)
  S('path',{d:'M-'+r+' '+y+'Q0 '+(y+32)+' '+r+' '+y,'stroke-width':1.4,stroke:'#021d14',opacity:.18,fill:'none'},pot)
  S('path',{d:'M-'+r+' '+(y-2)+'Q-55 '+(y+16)+' 33 '+(y+13),'stroke-width':1.1,stroke:'#f9fff3',opacity:.32,fill:'none'},pot)
 }
 S('ellipse',{cy:-72,rx:91,ry:18,fill:'#345140'},pot)
 material(pot,'M-94 -76Q-96 -84 -72 -86Q0 -130 71 -87Q96 -84 95 -74Q11 -40 -94 -76Z')
 S('path',{d:'M-92 -75Q0 -49 93 -76',stroke:'#e5f2d2',fill:'none','stroke-width':2.2,opacity:.81,class:'highlight'},pot)
 material(pot,'M-14 -96L-23 -116Q-22 -131 0 -131Q23 -131 22 -115L14 -96Q0 -91 -14 -96Z')
 S('ellipse',{cx:-40,cy:-90,rx:5,ry:3,fill:'#294e3e'},pot)
 S('path',{d:'M-101 -36Q-91 -49 -81 -51',fill:'none',stroke:'#ffffea',opacity:.66,'stroke-width':7,'stroke-linecap':'round'},pot)
 S('ellipse',{cx:29,cy:100,rx:130,ry:16,fill:cast},cup)
 S('ellipse',{cy:92,rx:57,ry:8,fill:'#a38f6e'},cup)
 material(cup,'M-105 0Q-96 67 -57 91Q2 103 58 91Q99 57 105 0Z',side)
 for(const x of [-85,-63,-39,-13,13,39,63,85]){
  const y=25-Math.abs(x)*.088,r=11-Math.abs(x)*.06
  S('path',{d:'M'+x+' '+y+'q'+(-r)+' 22 '+(-.47*x)+' 56q'+(.35*x+r)+' -30 '+(.47*x)+' -56Z',fill:'#183930',opacity:.32},cup)
 }
 S('ellipse',{rx:105,ry:31,fill:'#f1f0d7',stroke:'#d6e4c4','stroke-width':3,class:'highlight'},cup)
 S('ellipse',{rx:97,ry:26,fill:side},cup)
 const liquid=S('g',{},cup)
 for(const fill of [p.tea,infusion])S('ellipse',{rx:96,ry:25,fill},liquid)
 const waves=Array.from({length:3},()=>S('ellipse',{fill:'none',stroke:'#ffe7a0','stroke-width':1.2},liquid))
 const stream=S('g',{'pointer-events':'none'},svg)
 const flow=S('path',{fill:'none',stroke:p.tea,'stroke-width':6,'stroke-linecap':'round'},stream)
 const glint=S('path',{fill:'none',stroke:'#ffedac','stroke-width':1.5,transform:'translate(-1 0)'},stream)
 const amount=S('text',{fill:p.ink,'letter-spacing':-2,'font-size':78,'text-anchor':'middle'},svg)
 const volume=Math.max(1,Math.min(2000,Math.round(p.capacity)||180))
 let level=.38,angle=0,held=null,tall=false
 function render(l,a,phase){
  level=Math.min(1,Math.max(0,l));angle=a
  const x=tall?222:278,y=tall?193:190,cx=tall?381:568,cy=tall?405:337
  const deg=a*(tall?34:30),r=deg*Math.PI/180,s=tall?.83:1
  const px=x+(tall?-32:31)*a,py=y-17*a
  pot.setAttribute('transform','translate('+px+' '+py+') rotate('+deg+') scale('+s+')')
  cup.setAttribute('transform','translate('+cx+' '+cy+')')
  const sy=.22+.78*level,sx=.54+.46*level,drop=17*(1-level)
  liquid.setAttribute('transform','translate(0 '+drop+') scale('+sx+' '+sy+')')
  liquid.setAttribute('opacity',Math.min(1,level*14))
  amount.setAttribute('x',tall?126:218);amount.setAttribute('y',tall?467:420)
  amount.textContent=Math.round(level*volume)+' ml'
  amount.setAttribute('font-size',tall?59:78)
  const x0=px+s*(203*Math.cos(r)+82*Math.sin(r)),y0=py+s*(203*Math.sin(r)-82*Math.cos(r))
  const bend=Math.max(8,(cx-x0)*.95)
  const d='M'+x0+' '+y0+'Q'+(x0+bend)+' '+(y0+16)+' '+cx+' '+(cy+drop)
  flow.setAttribute('d',d);glint.setAttribute('d',d)
  stream.setAttribute('opacity',Math.min(1,Math.max(0,(a-.63)*3)))
  waves.forEach((g,i)=>{
   const t=(phase*6+i/3)%1
   g.setAttribute('rx',t*81);g.setAttribute('ry',t*19)
   g.setAttribute('opacity',a*(1-t))
  })
 }
 function report(){
  const ml=Math.round(level*volume)
  cup.setAttribute('aria-label','Empty cup, '+ml+' of '+volume+' millilitres')
  root.dispatchEvent(new CustomEvent('select',{detail:{index:ml,millilitres:ml},bubbles:true,composed:true}))
 }
 function finish(to){
  held=null
  const start=level,a=angle
  api.tween(385,t=>{
   const u=1-(1-t)**3
   render(start+(to-start)*u,a*(1-u),t)
   if(t===1)report()
  })
 }
 function begin(key){
  if(held!==null||level>=1)return
  held=key
  const start=level,a=angle
  if(api.reduced){finish(Math.min(1,level+.2));return}
  api.tween(340+2050*(1-start),t=>{
   const ms=t*(340+2050*(1-start)),pour=Math.min(1,ms/340)
   render(start+Math.max(0,ms-340)/2050,a+(1-a)*(.5-.5*Math.cos(pour*Math.PI)),t)
   if(t===1)finish(1)
  })
 }
 function release(key){
  if(key!==held)return
  if(angle>=.97){finish(level);return}
  held=null
  const start=level,a=angle
  api.tween(750,t=>{
   const up=Math.min(1,t/.35),down=Math.max(0,(t-.62)/.38)
   const tip=(a+(1-a)*(.5-.5*Math.cos(Math.PI*up)))*(.5+.5*Math.cos(Math.PI*down))
   render(start+.12*Math.max(0,Math.min(1,(t-.26)/.42)),tip,t)
   if(t===1)report()
  })
 }
 api.on(pot,'pointerdown',e=>{if(e.button===0){pot.setPointerCapture(e.pointerId);begin(e.pointerId)}})
 api.on(pot,'lostpointercapture',e=>release(e.pointerId))
 api.on(pot,'keydown',e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)begin('key')}
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();finish(Math.max(0,Math.min(1,level+(e.key==='ArrowUp'?.05:-.05))))}
 })
 api.on(pot,'keyup',e=>{if(e.key===' '||e.key==='Enter')release('key')})
 api.on(pot,'blur',()=>release('key'))
 api.on(cup,'click',()=>finish(0))
 api.on(cup,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();finish(0)}})
 api.resize((w,h)=>{tall=w<1.17*h;svg.setAttribute('viewBox',tall?'0 0 508 560':'0 0 760 490');render(level,angle,0)})
 function seek(t){
  held=null
  const u=Math.max(0,Math.min(1,(t-.15)/.7)),tilt=Math.min(1,t/.2,(1-t)/.18)
  render(.38+.62*u,.5-.5*Math.cos(tilt*Math.PI),t)
 }
 return {seek,play(){api.tween(p.duration,seek)}}
}
