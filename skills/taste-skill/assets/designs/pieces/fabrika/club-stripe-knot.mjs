export const meta={
 id:'club-stripe-knot',title:'Club stripe knots',kind:'component',ratio:1.55,
 tags:['menswear','tie','formal','knot'],
 use:'Fit three tie knots in the spread of a button-down collar. The blade follows the knot and the back label records the cut.',
 interaction:'Press a collar point to change knots, tap the tie to cycle or swipe across the knot. The arrow keys work too.',
 defaults:{paper:'#fffef7',ink:'#192f37',accent:'#aa202f',font:'Newsreader, Georgia, serif',names:['Four-in-hand','Half Windsor','Windsor'],duration:2600}
}
export function mount(root,p,api){
 api.css(`
  .oxford{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:pointer;user-select:none;outline-offset:-4px}
  .label{font-family:var(--font);font-weight:550;letter-spacing:.3px}`)
 const s=api.svg,svg=s('svg',{class:'oxford',role:'slider',tabindex:0,'aria-label':'Necktie knot','aria-valuemin':1,'aria-valuemax':3},root)
 const defs=s('defs',{},svg)
 const path=(g,d,fill,more)=>s('path',{d,fill,...more},g)
 function satin(id,stops,vertical=false){
  const node=s('linearGradient',{id,x2:vertical?0:1,y2:vertical?1:0},defs)
  for(const [offset,c,v] of stops)s('stop',{offset,'stop-color':c,'stop-opacity':v},node)
  return 'url(#'+id+')'
 }
 const midnight='#061425',silk=satin('folds',[[0,midnight,.8],[.11,'#fff6d8',.22],[.26,midnight,.14],[.37,midnight,.62],[.47,midnight,.9],[.62,'#fff7e2',.15],[.9,midnight,.15],[1,midnight,.82]])
 const bias=satin('bias',[[0,midnight,.78],[.22,'#fff9e0',.26],[.54,'#fff',0],[.8,midnight,.31],[1,midnight,.9]],true)
 const cotton=satin('poplin',[[0,'#677f98',.23],[.21,'#607c9b',.35],[.48,'#fff',0],[.85,'#fff',.15],[1,'#42607f',.33]])
 const inside=satin('neck',[[0,midnight,.63],[.7,midnight,.18],[1,midnight,.44]],true)
 const pearl=satin('pearl',[[0,'#8ca2ac',1],[.28,'#fff',1],[.7,'#ebecdd',1],[1,'#a9b5b4',1]])
 const stripe=s('pattern',{id:'shirtings',patternUnits:'userSpaceOnUse',width:15,height:12,patternTransform:'skewX(4)'},defs)
 s('rect',{width:15,height:12,fill:'var(--paper)'},stripe)
 for(const x of [1,4,7])s('rect',{x,width:x===4?2:1.5,height:12,fill:'#6999c1',opacity:.68},stripe)
 const grain=s('pattern',{id:'twill',patternUnits:'userSpaceOnUse',width:3.3,height:6,patternTransform:'rotate(41)'},defs)
 path(grain,'M0 0V6M2 0V6','none',{stroke:'#050e16',opacity:.15})
 path(grain,'M1 0V6','none',{stroke:'#fef5d0','stroke-width':.85,opacity:.2})
 function ribbon(id,angle){
  const pattern=s('pattern',{id,width:28,height:90,patternUnits:'userSpaceOnUse',patternTransform:'rotate('+angle+')'},defs)
  for(const [y,h,fill] of [[0,90,'var(--ink)'],[9,2,'#d7aa57'],[17,27,'var(--paper)'],[19,23,'var(--accent)'],[50,2,'#d7aa57'],[72,3,'#d7aa57']])s('rect',{width:28,y,height:h,fill},pattern)
  return 'url(#'+id+')'
 }
 const tie=ribbon('rep',-37),band=ribbon('band',24)
 const ox='url(#shirtings)',shirt=s('g',{},svg)
 s('rect',{x:-1800,y:-800,width:3600,height:3200,fill:ox},shirt)
 for(const side of [1,-1]){
  const half=s('g',{transform:'scale('+side+' 1)'},shirt)
  const d='M0 -700H1800V2400H0Z'
  path(half,d,ox);path(half,d,cotton)
  path(half,'M54 210L47 1800M59 210L52 1800','none',{stroke:'#557ca1','stroke-width':2,opacity:.45})
  path(half,'M222 126L1110 332M220 130L1110 336','none',{stroke:'#557ca1','stroke-width':2,opacity:.32})
  path(half,'M223 110L724 194L255 24Z','#425f76',{opacity:.15})
 }
 const inner='M-230 -19Q0 -72 230 -19L170 164L0 286L-170 164Z'
 path(svg,inner,ox);path(svg,inner,inside)
 path(svg,'M-163 83Q0 62 163 83','none',{stroke:'#192939',opacity:.23,'stroke-width':5})
 const tag=s('g',{transform:'translate(0 60)'},svg)
 s('rect',{x:-106,y:-33,width:212,height:72,fill:'#092135',opacity:.4},tag)
 s('rect',{x:-106,y:-36,width:212,height:72,fill:'var(--paper)'},tag)
 for(const x of [-101,101])path(tag,'M'+x+' -36v72','none',{stroke:'#b6b5aa','stroke-width':1.5,'stroke-dasharray':'3 2'})
 path(tag,'M-3 -28L-14 -12H-3ZM0 -30L12 -12H0ZM-18 -9H18L10 -5H-11Z','var(--accent)')
 const caption=s('text',{class:'label',x:0,y:23,'text-anchor':'middle',fill:'var(--ink)'},tag)
 path(svg,'M-224 90Q1 196 224 90L148 240L-127 238Z',tie)
 path(svg,'M-224 90Q1 196 224 90L148 240L-127 238Z',bias)
 const blade=s('g',{},svg)
 const bladePaths=['#0b172a',tie,'url(#twill)',silk].map(fill=>path(blade,'',fill))
 bladePaths[0].setAttribute('transform','translate(5 8) scale(1.09 1)')
 bladePaths[0].setAttribute('opacity',.22)
 const dimple=path(blade,'','#0c1123',{opacity:.58})
 const knot=s('g',{},svg)
 const face=['#0a1422',band,'url(#twill)',bias].map(fill=>path(knot,'',fill))
 face[0].setAttribute('opacity',.61)
 face[0].setAttribute('transform','translate(1 7)')
 const shine=path(knot,'','none',{stroke:'#fff8e4','stroke-width':3,opacity:.29})
 for(const k of [-1,1]){
  const g=s('g',{transform:'scale('+k+' 1)'},svg)
  const collar='M257 -98Q194 89 77 165C83 211 135 297 220 376Q233 246 370 132Q344 26 257 -98Z'
  path(g,collar,'#152c44',{transform:'translate(6 15)',opacity:.23})
  path(g,collar,'#152c44',{transform:'translate(3 5)',opacity:.28})
  path(g,collar,'var(--paper)')
  path(g,collar,cotton)
  path(g,'M257 -91Q199 92 85 168Q110 250 215 362Q232 235 360 130','none',{stroke:'#9cacb5','stroke-dasharray':'3 2','stroke-width':1.4})
  path(g,'M251 -72Q206 102 83 165','none',{stroke:'white',opacity:.66,'stroke-width':4})
  const b=s('g',{transform:'translate(200 311)'},g)
  path(b,'M-10 -19L11 19','none',{stroke:'#536571','stroke-width':4})
  s('circle',{cy:4,r:14,fill:'#253a48',opacity:.36},b)
  s('circle',{r:14,fill:pearl,stroke:'#e8e8d9'},b)
  s('circle',{r:10,fill:'none',stroke:'#9caaaf'},b)
  for(const x of [-3,3])for(const y of [-3,3])s('circle',{cx:x,cy:y,r:1.9,fill:'#5f6468'},b)
  path(b,'M-3 -3L3 3M3 -3L-3 3','none',{stroke:'white','stroke-width':1.7})
 }
 let pos=1,index=1,hold=null
 function paint(a,lift=0){
  pos=Math.max(0,Math.min(2,a))
  const i=Math.round(pos),w=61+20*pos,x=15*(2-pos),y=142-12*lift-3*pos,b=y+91+12*pos,n=34+6*pos
  const body=`M${x-n} ${b-24}Q${x-54} ${b+28} -81 675L-97 1600H95L81 675Q${x+49} ${b+51} ${x+n} ${b-24}Z`
  for(const v of bladePaths)v.setAttribute('d',body)
  dimple.setAttribute('d',`M${x-17} ${b-4}q15 26 ${-x/2} 138Q${x+25} ${b+39} ${x+18} ${b-4}Z`)
  const outline=`M${-w} ${y+10}Q-11 ${y-15} ${w} ${y+3}Q${w+18} ${y+33} ${x+n} ${b-4}Q${x} ${b+12} ${x-n} ${b}Q${-w-19} ${y+38} ${-w} ${y+10}Z`
  for(const v of face)v.setAttribute('d',outline)
  shine.setAttribute('d',`M${-w+6} ${y+16}Q0 ${y-4} ${w-3} ${y+9}`)
  const label=String(p.names?.[i]||meta.defaults.names[i])
  caption.textContent=label.length>24?label.slice(0,23)+'…':label
  caption.setAttribute('font-size',Math.min(26,330/caption.textContent.length))
  svg.setAttribute('aria-valuenow',i+1)
  svg.setAttribute('aria-valuetext',label)
 }
 function pick(j){
  index=(j+3)%3
  const from=pos,to=index
  api.tween(Math.min(p.duration/3,610),u=>paint(from+(to-from)*(.5-.5*Math.cos(Math.PI*u)),Math.sin(Math.PI*u)))
  root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
 }
 api.on(svg,'pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  api.stop();hold=[e.clientX,pos];svg.setPointerCapture(e.pointerId)
 })
 api.on(svg,'pointermove',e=>{if(hold&&e.isPrimary)paint(hold[1]+(e.clientX-hold[0])/Math.max(1,svg.clientWidth*.25))})
 api.on(svg,'pointerup',e=>{
  if(!hold||!e.isPrimary)return
  const moved=Math.abs(hold[0]-e.clientX)>5,left=e.clientX<svg.getBoundingClientRect().left+svg.clientWidth*.35
  hold=null
  pick(moved?Math.round(pos):index+(left?-1:1))
 })
 api.on(svg,'lostpointercapture',()=>{if(hold){hold=null;paint(index)}})
 api.on(svg,'keydown',e=>{
  const j={ArrowDown:index-1,ArrowLeft:index-1,ArrowRight:index+1,ArrowUp:index+1,Home:0,End:2}[e.key]
  if(j!=null){e.preventDefault();pick(j)}
 })
 api.resize((w,h)=>{
  const ratio=Math.max(.35,w/Math.max(h,1)),a=Math.max(525,ratio*447)
  svg.setAttribute('viewBox',`${-a/2} -10 ${a} ${a/ratio}`)
 })
 paint(1)
 function seek(t){const u=.5-.5*Math.cos(Math.PI*t);index=Math.round(2*u);paint(2*u,Math.sin(2*Math.PI*u)**2)}
 return {seek,play:()=>api.tween(p.duration,seek)}
}
