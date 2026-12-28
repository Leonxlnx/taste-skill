export const meta={
 id:'palazzo-slingback',title:'Palazzo slingback',kind:'component',ratio:1.55,
 tags:['footwear','heel','slingback','product'],
 use:'Compare three heel profiles under the same high-cut patent slingback.',
 interaction:'Press the shoe to change the heel or select a profile by name. Use the left and right arrows to browse.',
 defaults:{paper:'#eccfe0',ink:'#260c23',accent:'#bd0a29',font:'Bodoni Moda, Georgia, serif',names:['Stiletto','Louis','Column'],duration:2400}
}
export function mount(root,p,api){
 api.css(`
  .last{position:absolute;inset:1% 2% 16%;width:96%;height:83%;cursor:pointer;outline-offset:-3px}
  .styles{position:absolute;left:8%;right:8%;top:83%;display:flex;justify-content:center;align-items:center;gap:6cqw;height:14%}
  button{border:0;background:none;cursor:pointer;position:relative;padding:.4em .1em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:29%;font-weight:550;font-size:min(3.2cqw,5.1cqh);opacity:.69}
  button::after{content:'';position:absolute;bottom:.12em;height:1.5px;left:.12em;right:.12em;background:currentColor;transform:scaleX(0)}
  button[aria-pressed=true],button:hover{opacity:1}
  button[aria-pressed=true]::after{transform:none}
  @container(aspect-ratio < 1){.last{top:5%;height:68%}.styles{top:68%;gap:5cqw;left:1%;right:1%}button{font-size:4.7cqw}}
 `)
 const s=api.svg,svg=s('svg',{viewBox:'0 0 760 395',class:'last',tabindex:0,role:'button','aria-label':'Change heel profile'},root)
 const defs=s('defs',{},svg)
 const path=(g,d,fill,attr={})=>s('path',{d,fill,...attr},g)
 function ramp(id,stops,x2=0,y2=1){
  const node=s('linearGradient',{id,x2,y2},defs)
  for(const [offset,c,v=1] of stops)s('stop',{offset,'stop-color':c,'stop-opacity':v},node)
  return 'url(#'+id+')'
 }
 const red='var(--accent)',dark='var(--ink)',cream='#f5b393',white='#ffedef'
 const gloss=ramp('patent',[[0,dark],[.07,red],[.12,white],[.17,red],[.55,red],[.87,dark],[.96,red],[1,dark]],.28,1)
 const trim=ramp('trim',[[0,'#2d1614'],[.18,'#d7ad6e'],[.27,'#fffada'],[.55,'#c49354'],[.72,'#775031'],[.8,'#f5d485'],[1,'#744326']],.75,.8)
 const spindle=ramp('spindle',[[0,dark],[.22,red],[.28,white],[.315,red],[.74,red],[.96,dark],[1,red]],1,0)
 const lining=ramp('lining',[[0,dark],[.25,'#b46457'],[.55,cream],[.92,'#a86052'],[1,dark]],.65,.4)
 const blur=s('radialGradient',{id:'shade'},defs)
 for(const [offset,opacity] of [[0,.57],[.36,.32],[1,0]])s('stop',{offset,'stop-color':dark,'stop-opacity':opacity},blur)
 for(const [cx,rx,ry] of [[370,351,26],[233,115,8],[592,72,8]])s('ellipse',{cx,cy:361,rx,ry,fill:'url(#shade)'},svg)
 const shoe=s('g',{},svg)
 const heel=path(shoe,'',spindle,{stroke:dark,'stroke-width':1.4})
 const heelLip=path(shoe,'',dark)
 const gleam=path(shoe,'','none',{stroke:white,'stroke-width':2.8,opacity:.65})
 path(shoe,'M51 337Q76 321 129 306Q283 276 368 216Q519 108 639 125L641 141C578 173 540 156 492 193C390 253 346 355 268 362Q157 369 51 346Z',dark)
 path(shoe,'M314 315C430 208 535 128 595 143C463 151 405 286 314 340Z','#ab6158')
 path(shoe,'M58 328Q248 275 389 193Q497 101 593 98L619 125C471 145 355 313 281 334Q177 350 58 328Z',lining)
 path(shoe,'M270 323C381 271 509 116 613 125','none',{stroke:cream,'stroke-width':3})
 path(shoe,'M425 178C498 101 623 36 683 45Q705 50 705 72Q603 83 517 149L472 176Z',lining)
 path(shoe,'M431 167Q558 38 679 44','none',{stroke:dark,'stroke-width':3})
 path(shoe,'M50 337C90 310 160 273 238 218Q259 201 276 224C309 261 358 261 453 195C498 159 514 131 524 104Q586 98 675 49Q697 36 708 60L709 84C667 101 646 119 641 140Q567 154 528 164C445 188 343 338 283 349Q164 365 50 343Z',gloss)
 path(shoe,'M50 339C132 296 205 256 238 219Q259 203 276 225C329 288 487 199 524 104Q603 96 676 49','none',{stroke:dark,'stroke-width':3})
 path(shoe,'M91 325Q178 287 245 225Q257 216 268 230C320 296 484 214 529 111Q608 103 679 56','none',{stroke:'#ffa5a1',opacity:.68,'stroke-width':1.45,'stroke-dasharray':'4 3'})
 path(shoe,'M78 335C161 308 216 258 265 249Q248 258 255 269C227 281 201 313 78 335ZM236 331Q350 290 394 251C363 304 328 336 236 331Z',white,{opacity:.35})
 path(shoe,'M178 315Q208 297 235 287Q223 298 218 301Z',white,{opacity:.84})
 path(shoe,'M338 302Q429 228 464 204Q400 259 338 302Z','#fff7ef')
 path(shoe,'M488 167Q526 114 588 106L584 124Q531 123 488 167Z',white,{opacity:.69})
 path(shoe,'M608 130Q655 90 701 82Q657 96 639 130Z',dark,{opacity:.72})
 const buckle=s('g',{transform:'translate(612 104) rotate(-23)'},shoe)
 s('rect',{x:-26,y:-32,width:51,height:64,rx:10,fill:'none',stroke:'#341813','stroke-width':10},buckle)
 s('rect',{x:-25,y:-33,width:51,height:64,rx:10,fill:'none',stroke:trim,'stroke-width':7.5},buckle)
 path(buckle,'M-8 -36H10V35H-8Z',spindle)
 path(buckle,'M-5 0H30','none',{stroke:trim,'stroke-width':5,'stroke-linecap':'round'})
 for(let i=0;i<3;i++)s('circle',{cx:39+i*13,cy:0,r:2.1,fill:dark},buckle)
 const links=api.el('div',{class:'styles',role:'group','aria-label':'Heel profiles'},root)
 const names=meta.defaults.names.map((n,i)=>String(p.names?.[i]||n))
 const buttons=names.map((name,i)=>{
  const b=api.el('button',{type:'button',title:name},links,name)
  api.on(b,'click',()=>choose(i))
  return b
 })
 // Both rails are cubic curves, from the heel seat to a replaceable top lift.
 const profiles=[
  [602,182,588,252,587,353,603,353,606,238,615,179],
  [607,201,550,266,529,351,614,351,564,253,599,180],
  [524,205,524,267,525,352,633,352,634,263,636,179]
 ]
 let index=1,value=1
 function draw(u,kick=0){
  value=u
  const i=Math.min(1,Math.floor(value)),f=value-i
  const [a,b,c,d,e,y,x,z,h,k,l,m]=profiles[i].map((v,n)=>v+(profiles[i+1][n]-v)*f)
  heel.setAttribute('d',`M519 144C${a} ${b} ${c} ${d} ${e} ${y}L${x} ${z}C${h} ${k} ${l} ${m} 640 125Z`)
  heelLip.setAttribute('d',`M${e-1} ${y-1}L${x+1} ${z-1}V361H${e-1}Z`)
  gleam.setAttribute('d',`M531 153C${a+4} ${b} ${c+5} ${d} ${e+4} ${y-2}`)
  shoe.setAttribute('transform','rotate('+(-5*kick)+' 228 361)')
  buttons.forEach((v,j)=>v.setAttribute('aria-pressed',j===Math.round(u)))
  svg.setAttribute('aria-label',names[Math.round(u)]+'. Change heel profile')
 }
 function choose(j){
  index=(j+3)%3
  const from=value,to=index
  api.tween(Math.min(620,p.duration*.32),t=>draw(from+(to-from)*t*t*(3-2*t),Math.sin(t*Math.PI)**2))
  root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
 }
 api.on(svg,'click',()=>choose(index+1))
 api.on(root,'keydown',e=>{
  if(e.target===svg&&(e.key===' '||e.key==='Enter')){e.preventDefault();choose(index+1);return}
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();choose(index+(e.key==='ArrowLeft'?-1:1))
  if(e.target!==svg)buttons[index].focus()
 })
 function seek(t){const u=Math.min(1,Math.floor(t*2)),q=t*2-u;draw(u+q*q*(3-2*q),Math.sin(Math.PI*q)**2);index=Math.round(value)}
 draw(1)
 return {seek,play:()=>api.tween(p.duration,seek)}
}
