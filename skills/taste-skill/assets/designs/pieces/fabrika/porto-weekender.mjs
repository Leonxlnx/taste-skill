export const meta={
 id:'porto-weekender',title:'Porto weekender',kind:'component',ratio:1.55,
 tags:['accessories','beach','packing','canvas'],
 use:'Show which essentials fit in a striped canvas beach tote. Each object can remain in the bag independently.',
 interaction:'Press the towel, paperback or bottle to pack it. Press again to unpack. Tab to an object and use Space or Enter.',
 defaults:{paper:'#ffe9ad',ink:'#173ba5',accent:'#f15336',font:'Archivo, Arial, sans-serif',text:'PORTO',book:'Isola',duration:3300}
}
export function mount(root,p,api){
 api.css(`
  .tote{position:absolute;inset:0;width:100%;height:100%;user-select:none}
  .tote text{font-family:var(--font)}
  .tote [role=button]{cursor:pointer;outline:none}
  .tote [role=button]:focus-visible{filter:drop-shadow(0 0 3px white) drop-shadow(0 0 5px var(--ink))}
 `)
 const s=api.svg,svg=s('svg',{class:'tote','aria-label':'Pack a beach tote',role:'group'},root),defs=s('defs',{},svg)
 const blue='var(--ink)',red='var(--accent)',milk='#fff8e4',shade='#0f1948',gold='#ffd046'
 const path=(g,d,fill,a)=>s('path',{d,fill,...a},g)
 const line=(g,d,stroke,w,a)=>path(g,d,'none',{stroke,'stroke-width':w,...a})
 const rect=(g,x,y,width,height,fill,rx=0)=>s('rect',{x,y,width,height,fill,rx},g)
 function ramp(id,stops,vertical=false){
  const r=s('linearGradient',{id,x2:vertical?0:1,y2:vertical?1:0},defs)
  for(const [offset,c,v=1] of stops)s('stop',{offset,'stop-color':c,'stop-opacity':v},r)
  return 'url(#'+id+')'
 }
 const volume=ramp('volume',[[0,shade,.36],[.18,shade,.06],[.24,milk,.24],[.57,milk,.03],[.72,shade,.09],[.86,shade,.29],[1,shade,.04]])
 const roll=ramp('roll',[[0,shade,.48],[.2,milk,.24],[.38,milk,.05],[.7,shade,.08],[.9,shade,.31],[1,shade,.56]])
 const crease=ramp('crease',[[0,shade,.44],[.08,shade,.02],[.7,milk,.07],[.94,shade,.16],[1,shade,.55]],true)
 const weave=s('pattern',{id:'weave',width:5,height:4,patternUnits:'userSpaceOnUse'},defs)
 line(weave,'M1 0V4M3 0V4',shade,.75,{opacity:.19})
 line(weave,'M0 1H5M0 3H5',milk,1,{opacity:.27})
 const bag=s('g',{},svg)
 s('ellipse',{cx:3,cy:478,rx:251,ry:22,fill:'#c47d2d',opacity:.22},bag)
 s('ellipse',{cx:2,cy:475,rx:197,ry:11,fill:'#994d21',opacity:.37},bag)
 function strap(g,d){
  line(g,d,shade,27);line(g,d,blue,24)
  for(const side of [-1,1])line(g,d,milk,1.5,{transform:'translate('+(side*8)+' 0)','stroke-dasharray':'4 3',opacity:.7})
 }
 strap(bag,'M-98 264C-168 19 157 19 98 264')
 path(bag,'M-253 209Q-125 169 228 198L256 222L161 357L-192 325Z',shade)
 line(bag,'M-250 206Q-87 173 229 200',blue,10)
 const items=['Beach towel','Paperback','Water bottle'].map(label=>s('g',{tabindex:0,role:'button','aria-label':label},bag))
 const [towel,book,bottle]=items
 rect(towel,-52,-103,104,224,milk,11)
 for(let j=0;j<7;j++)rect(towel,-52,-98+j*32,104,16,red)
 rect(towel,-52,-103,104,224,roll,11);rect(towel,-52,-103,104,224,'url(#weave)',11)
 s('ellipse',{cy:-97,rx:52,ry:21,fill:milk,stroke:red,'stroke-width':6},towel)
 line(towel,'M42 -101C53 -77 -43 -76 -44 -96C-49 -116 32 -117 32 -98C32 -86 -30 -85 -30 -98C-30 -108 15 -106 15 -98Q15 -93 -10 -98',red,5)
 for(let k=0;k<13;k++)line(towel,`M${k*7-42} 114l2 ${11+k%4}`,milk,4)
 rect(book,-73,-93,150,193,shade,3)
 rect(book,-70,-97,143,194,milk,2)
 rect(book,-70,-97,143,186,red,2)
 const title=String(p.book||'Isola').slice(0,14)
 s('text',{x:3,y:-45,fill:milk,'text-anchor':'middle','font-weight':900,'font-size':Math.min(49,203/title.length),'letter-spacing':-1.6},book,title)
 s('circle',{cx:17,cy:-7,r:31,fill:gold},book)
 path(book,'M-70 9L-4 -21L-20 1L5 22L73 -4V89H-70Z',blue)
 path(book,'M-70 35Q-20 13 12 28T73 20V35Q39 48 10 38T-70 50ZM-70 69Q-22 49 21 59T73 53V63Q38 77 13 69T-70 80Z',milk)
 line(book,'M-61 -96V89',shade,3,{opacity:.35})
 rect(book,-70,-97,143,186,volume)
 rect(bottle,-22,-113,44,55,shade,6)
 rect(bottle,-28,-124,56,39,red,8)
 rect(bottle,-28,-124,56,39,roll,8)
 line(bottle,'M20 -104Q66 -122 38 -62',red,9)
 const vessel='M-42 102V-47C-42 -69 -18 -68 -19 -82H19C20 -67 42 -69 42 -47V102Q42 116 28 116H-28Q-42 116 -42 102Z'
 path(bottle,vessel,gold)
 rect(bottle,-42,-23,84,92,milk)
 s('circle',{cy:21,r:25,fill:red},bottle)
 path(bottle,'M-33 23Q-11 17 0 22T33 19V28Q13 37 -2 31T-33 31Z',milk)
 path(bottle,vessel,roll)
 const face=s('g',{'pointer-events':'none'},bag)
 const panel='M-253 207Q-18 236 255 216L213 442Q207 473 188 478Q-5 492 -199 473L-216 436Z'
 path(face,panel,milk)
 const clip=s('clipPath',{id:'canvas-body'},defs)
 path(clip,panel,milk)
 const fabric=s('g',{'clip-path':'url(#canvas-body)'},face)
 for(let j=-5;j<6;j++){
  const x=j*54
  path(fabric,`M${x-13} 200h27l${-x*.18-3} 296h-21Z`,blue)
 }
 path(fabric,'M-231 415Q-2 444 229 419L200 502H-204Z',blue)
 path(fabric,'M-239 214Q-141 262 -214 444L-275 303ZM251 216Q196 255 213 366L259 303Z',shade,{opacity:.21})
 path(fabric,panel,volume);path(fabric,panel,crease);path(fabric,panel,'url(#weave)')
 line(face,'M-253 207Q-18 236 255 216',blue,13)
 line(face,'M-251 211Q-18 240 254 220',milk,1.5,{'stroke-dasharray':'5 3'})
 const handles=s('g',{'pointer-events':'none'},face)
 strap(handles,'M-110 427L-125 220C-144 68 142 61 125 219L111 429')
 for(const x of [-124,124]){
  line(handles,`M${x-9} 229l18 37m-18 0l18 -37`,milk,1.5,{'stroke-dasharray':'3 2'})
  s('circle',{cx:x,cy:222,r:5,fill:gold},handles)
 }
 const patch=s('g',{transform:'translate(0 333) rotate(2)'},face)
 s('ellipse',{rx:82,ry:62,fill:milk,stroke:red,'stroke-width':5},patch)
 s('ellipse',{rx:76,ry:56,fill:'none',stroke:red,'stroke-width':1.4,'stroke-dasharray':'3 2'},patch)
 path(patch,'M-5 -43L-33 -5H-5ZM1 -39V-5H27ZM-39 0H39L27 12H-25Z',blue)
 s('circle',{cx:25,cy:-28,r:9,fill:red},patch)
 const word=String(p.text||'PORTO').slice(0,16)
 s('text',{x:0,y:38,fill:blue,'text-anchor':'middle','font-weight':900,'font-size':Math.min(26,158/word.length)},patch,word)
 const state=[0,1,0],target=[0,1,0]
 let small=false
 function place(i,u){
  state[i]=u
  const rest=small?[[-169,-79,-14],[-16,-112,6],[162,-98,15]]:[[-294,135,-22],[0,63,8],[300,116,22]]
  const [x,y,a]=rest[i], [tx,ty,ta]=[[-184,243,-9],[0,223,-4],[177,231,8]][i]
  const lift=Math.sin(u*Math.PI)
  items[i].setAttribute('transform',`translate(${x+(tx-x)*u} ${y+(ty-y)*u-(small?25:86)*lift}) rotate(${a+(ta-a)*u+7*lift})`)
  items[i].setAttribute('aria-pressed',u>=.5)
 }
 function toggle(i){
  target[i]=1-target[i]
  const starts=state.slice()
  api.tween(Math.min(680,p.duration*.24),t=>starts.forEach((v,j)=>place(j,v+(target[j]-v)*(.5-.5*Math.cos(t*Math.PI)))))
  root.dispatchEvent(new CustomEvent('select',{detail:{index:i,packed:target.map(Boolean)},bubbles:true,composed:true}))
 }
 items.forEach((node,i)=>{
  api.on(node,'click',()=>toggle(i))
  api.on(node,'keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();toggle(i)}})
 })
 api.resize((w,h)=>{
  small=w/h<1.09
  svg.setAttribute('viewBox',small?'-288 -245 576 794':'-410 -56 820 579')
  state.forEach((v,i)=>place(i,v))
 })
 function seek(t){
  const phase=[.06,.31,.56]
  phase.forEach((d,i)=>{
   const q=Math.max(0,Math.min(1,(t-d)/.36))
   const u=.5-.5*Math.cos(Math.PI*q)
   target[i]=Math.round(u);place(i,u)
  })
 }
 return {seek,play:()=>api.tween(p.duration,seek)}
}
