export const meta={
 id:'fluted-godets',title:'Fluted godets',kind:'component',ratio:1.45,
 tags:['skirt','pleat','fashion','silhouette'],
 use:'Check how much of a contrasting inset shows as the hem of a pleated skirt opens.',
 interaction:'Pull either side of the hem out, press to compare with the closed silhouette or use the arrow keys.',
 defaults:{paper:'#501838',ink:'#f3acd1',accent:'#f34b4e',spread:.66,duration:2700}
}
export function mount(root,p,api){
 api.css(`.godets{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:ew-resize;user-select:none;outline-offset:-4px;color:var(--ink)}`)
 const s=api.svg,svg=s('svg',{class:'godets',role:'slider',tabindex:0,'aria-label':'Hem spread','aria-valuemin':0,'aria-valuemax':100},root)
 const defs=s('defs',{},svg),path=(g,d,fill,a)=>s('path',{d,fill,...a},g)
 const silk='var(--ink)',lining='var(--accent)',claret='#4c0527',ivory='#fff1d2'
 function tint(id,stops,vertical=false){
  const r=s('linearGradient',{id,x2:vertical?0:1,y2:vertical?1:0},defs)
  for(const [offset,c,v=1] of stops)s('stop',{offset,'stop-color':c,'stop-opacity':v},r)
  return 'url(#'+id+')'
 }
 const fold=tint('knife',[[0,claret,.45],[.04,claret,.12],[.36,'white',.24],[.79,'white',.05],[.98,claret,.25],[1,claret,.53]])
 const hollow=tint('hollow',[[0,claret,.81],[.22,claret,.54],[.46,claret,.08],[.5,claret,.28],[.93,claret,.37],[1,claret,.86]])
 const waist=tint('wool',[[0,claret,.55],[.2,claret,0],[.4,ivory,.4],[.86,ivory,.08],[1,claret,.45]])
 const steel=tint('steel',[[0,'#5e3a32'],[.2,'#daa573'],[.4,'#fff6dd'],[.59,'#ae6f50'],[.88,'#fcc694'],[1,'#674530']])
 const rail=tint('rail',[[0,'#754027'],[.18,'#ffdea6'],[.5,'#c2875b'],[.89,'#8e4435'],[1,'#471d23']],true)
 const hanger=s('g',{},svg)
 const hook='M-26 3C-24 -35 29 -26 26 5C25 25 0 23 0 43V58'
 for(const [w,c] of [[9,'#351524'],[7,'#c89275'],[2,'#fee6c2']])path(hanger,hook,'none',{stroke:c,'stroke-width':w,'stroke-linecap':'round'})
 s('rect',{x:-186,y:43,width:372,height:21,rx:9,fill:rail},hanger)
 s('rect',{x:-12,y:41,width:24,height:25,rx:3,fill:steel},hanger)
 for(const x of [-158,131])s('rect',{x,y:36,width:27,height:58,rx:4,fill:steel},hanger)
 const cloth=s('g',{},svg)
 const N=14
 const gussets=Array.from({length:N-1},()=>[path(cloth,'',lining),path(cloth,'',hollow),path(cloth,'','none',{stroke:ivory,'stroke-width':3,opacity:.77})])
 const pleats=Array.from({length:N},()=>[
  path(cloth,'',silk),path(cloth,'',fold),
  path(cloth,'',lining),path(cloth,'',ivory),
  path(cloth,'','none',{stroke:claret,'stroke-width':.85,'stroke-dasharray':'3 2',opacity:.68})
 ])
 const band='M-159 72Q0 91 159 72L166 132Q0 155 -166 132Z'
 path(svg,band,'#300a1e',{transform:'translate(1 5)',opacity:.43})
 path(svg,band,silk)
 path(svg,'M-160 83Q0 102 160 83L161 89Q0 109 -161 89ZM-164 117Q0 139 164 117L165 127Q0 149 -165 127Z',lining)
 path(svg,band,waist)
 path(svg,'M-161 77Q0 96 161 77M-165 129Q0 152 165 129','none',{stroke:claret,'stroke-dasharray':'3 2',opacity:.54})
 for(const x of [-145,145]){
  const clip=s('g',{transform:'translate('+x+' 0)'},svg)
  s('rect',{x:-14,y:40,width:28,height:53,rx:3,fill:steel,stroke:'#572722','stroke-width':2},clip)
  s('rect',{x:-9,y:46,width:18,height:28,rx:3,fill:'none',stroke:'#804535','stroke-width':2},clip)
  for(let i=0;i<3;i++)path(clip,`M-8 ${80+i*3}h16`,'none',{stroke:'#77372e'})
 }
 for(const sign of [-1,1])path(svg,'M0 113C9 97 25 100 19 109Q14 114 4 114Q16 114 13 121Q11 127 0 113Z',claret,{transform:'scale('+sign+' 1)'})
 const clamp=u=>Math.max(0,Math.min(1,u)),base=clamp(Number(p.spread)||0)
 let v=base,grip=null,scale=1
 function draw(u,ripple=0){
  v=clamp(u)
  function vertex(i,edge,t){
   const f=(2*i+1-N)/N,r=f+edge/N
   const gap=(.04+.48*v)*(1-Math.cos(t*Math.PI*.5))
   const a=r-edge*gap/N,w=164+(44+127*v)*t**1.18
   const sway=ripple*Math.sin(6*r-3*t+v*2)*t*t
   const x=a*w+6*sway
   const y=137+322*t-(12+t*t*(17+37*v))*r*r-4*edge*edge*t*t+10*sway
   return [x.toFixed(2),y.toFixed(2)]
  }
  function line(a,b,t){return 'M'+vertex(a[0],a[1],t)+'L'+vertex(b[0],b[1],t)}
  function face(a,b){
   let d='M'+vertex(...a,0)
   for(let j=1;j<=6;j++)d+='L'+vertex(...a,j/6)
   d+='Q'+vertex((a[0]+b[0])/2,0,1)+' '+vertex(...b,1)
   for(let j=5;j>=0;j--)d+='L'+vertex(...b,j/6)
   return d+'Z'
  }
  function strip(i,a,b){
   return 'M'+vertex(i,-1,a)+'Q'+vertex(i,0,a)+' '+vertex(i,1,a)+'L'+vertex(i,1,b)+'Q'+vertex(i,0,b)+' '+vertex(i,-1,b)+'Z'
  }
  for(let i=0;i<N;i++){
   const [baseLayer,shade,wide,thin,hem]=pleats[i],left=[i,-1],right=[i,1]
   const panel=face(left,right)
   baseLayer.setAttribute('d',panel);shade.setAttribute('d',panel)
   wide.setAttribute('d',strip(i,.882,.925));thin.setAttribute('d',strip(i,.94,.954))
   hem.setAttribute('d',line(left,right,.982))
   if(i<N-1){
    const seam=face(right,[i+1,-1]),g=gussets[i]
    g[0].setAttribute('d',seam);g[1].setAttribute('d',seam)
    g[2].setAttribute('d',line(right,[i+1,-1],.916))
   }
  }
  svg.setAttribute('aria-valuenow',Math.round(v*100))
  svg.setAttribute('aria-valuetext',Math.round(v*100)+'% open')
 }
 function release(target){
  const start=v,to=clamp(target)
  api.tween(Math.min(700,p.duration*.31),t=>draw(start+(to-start)*(1-(1-t)**3),Math.sin(t*Math.PI*2)*(1-t)*Math.abs(to-start)*1.3))
  root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round(to*100),spread:to},bubbles:true,composed:true}))
 }
 api.on(svg,'pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  api.stop();const b=svg.getBoundingClientRect()
  grip=[e.clientX,v,e.clientX>b.left+b.width*.5?1:-1]
  svg.setPointerCapture(e.pointerId)
 })
 api.on(svg,'pointermove',e=>{if(grip&&e.isPrimary)draw(grip[1]+(e.clientX-grip[0])*scale*grip[2]/140)})
 api.on(svg,'pointerup',e=>{
  if(!grip||!e.isPrimary)return
  const tap=Math.abs(grip[0]-e.clientX)<5
  grip=null;release(tap?(v>.5?.02:1):Math.round(v*20)/20)
 })
 api.on(svg,'lostpointercapture',()=>{if(grip){draw(grip[1]);grip=null}})
 api.on(svg,'keydown',e=>{
  const u={ArrowRight:v+.1,ArrowLeft:v-.1,ArrowUp:v+.1,ArrowDown:v-.1,Home:0,End:1}[e.key]
  if(u!=null){e.preventDefault();release(u)}
 })
 api.resize((w,h)=>{
  const ratio=Math.max(.35,w/Math.max(1,h)),height=Math.max(492,Math.min(1100,640/ratio)),width=height*ratio
  scale=width/Math.max(w,1)
  svg.setAttribute('viewBox',`${-width/2} ${232-height*.5} ${width} ${height}`)
 })
 function seek(t){draw(base*(1-t)**3+.08+.92*Math.sin(Math.PI*t*.83)**2,.75*Math.sin(t*Math.PI*3))}
 draw(base)
 return {seek,play:()=>api.tween(p.duration,seek)}
}
