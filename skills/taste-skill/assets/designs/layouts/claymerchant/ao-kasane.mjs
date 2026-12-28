export const meta={
 id:'ao-kasane',title:'Kasane bowls',kind:'layout',brand:'Ao Ware',role:'ending',ratio:1.55,
 tags:['porcelain','configurator','order summary','tableware'],parts:['supper-nest','correspondence-fold'],
 use:'Specify a set of nesting bowls, then unfold a packing list showing the exact colours and price of the individual pieces.',
 interaction:'Lift the stack or use the plus and minus controls to set the quantity. Pick a glaze sequence and review the set. Return to adjust it at any time.',
 defaults:{brandName:'Ao Ware',paper:'#fffefb',ink:'#102c9d',accent:'#1e4fd6',seal:'#ec451e',font:'Newsreader, Georgia, serif',title:'Kasane',
   subtitle:'16 cm nesting bowls',description:'The unglazed foot sits inside the bowl below, leaving a little room for your fingers.',
   finishes:['Cobalt','Ink wash','Milk'],unitPrice:3800,currency:'¥',quantity:4,duration:4500}
}

function wordmark(parent,api,brandName){
 const mark=api.el('div',{class:'signature',role:'img','aria-label':brandName},parent)
 if(brandName!==meta.brand){
  // The hand-cut lettering is specific to Ao Ware. Fit new type in its original space.
  const svg=api.svg('svg',{viewBox:'-2 -82 '+(60*[...brandName].length+4)+' 104',fill:'currentColor','aria-hidden':true},mark)
  svg.style.width='100%'
  svg.style.aspectRatio='644 / 124'
  const text=api.svg('text',{'font-size':100,'font-weight':650,'letter-spacing':'-.04em'},svg,brandName)
  function fit(){
   if(api.signal.aborted||!mark.clientWidth)return
   const b=text.getBBox?.()
   if(b?.width&&b.height)svg.setAttribute('viewBox',[b.x-2,b.y-2,b.width+4,b.height+4].join(' '))
  }
  api.resize(fit)
  mark.ownerDocument?.fonts?.ready?.then(fit)
  return mark
 }
 const first=api.svg('svg',{viewBox:'0 0 217 124',fill:'currentColor','fill-rule':'evenodd','aria-hidden':true},mark)
 const last=api.svg('svg',{viewBox:'239 0 405 124',fill:'currentColor','fill-rule':'evenodd','aria-hidden':true},mark)
 // A curved crossbar borrows the lip of a shallow dish.
 api.svg('path',{d:'M1 117C12 116 16 111 22 97L63 3 70 1 114 106Q118 116 128 117V120H65V117Q87 117 81 104L73 84Q53 91 33 84L27 98Q20 116 43 117V120H1ZM35 79Q53 84 71 79L54 35Z'},first)
 api.svg('path',{d:'M122 77C122 50 142 30 170 30S216 50 216 75C216 103 196 123 168 123S122 104 122 77ZM151 78C151 106 156 119 169 119S187 103 187 73C187 47 182 34 170 34S151 45 151 78Z'},first)
 api.svg('path',{d:'M239 5H300V8C288 9 285 10 289 21L312 83 327 40 320 19Q316 8 306 8V5H364V8Q346 8 351 22L372 84 393 24Q399 8 378 8V5H421V8Q407 9 400 23L363 122H355L330 48 303 122H295L255 20Q251 9 239 8Z'},last)
 api.svg('path',{d:'M407 51C407 38 423 30 443 30C466 30 478 39 478 59V104Q478 119 489 110L491 113Q484 123 470 123Q455 123 452 109Q442 123 424 123C411 123 400 116 400 102C400 81 424 81 442 74Q451 70 451 63V51Q451 34 439 34C428 34 426 39 429 44C436 57 429 64 420 64C412 64 407 59 407 51ZM451 74C444 80 428 80 428 100Q428 114 437 114Q445 114 451 104Z'},last)
 api.svg('path',{d:'M490 39L525 30H527L526 52C532 35 540 30 551 30C572 30 572 60 555 60C541 60 545 47 539 47C534 47 529 56 528 65V106Q528 117 545 117V120H488V117Q501 117 501 106V54Q501 42 490 42Z'},last)
 api.svg('path',{transform:'translate(5)',d:'M639 93C635 111 620 123 599 123C574 123 557 105 557 78C557 50 576 30 602 30C625 30 638 45 638 70L584 76C585 97 594 109 610 109Q627 109 636 92ZM584 72L613 66C613 45 610 34 601 34C590 34 584 43 584 72Z'},last)
 return mark
}

function makersSeal(parent,api,red,slip,brandName){
 const s=api.svg('svg',{class:'seal',viewBox:'0 0 60 62','aria-hidden':true},parent)
 api.svg('path',{fill:red,d:'M5 3Q19 1 34 3L52 2Q58 3 58 8L57 34L58 53Q59 59 52 59L26 58L9 60Q2 60 3 53L2 35L3 24L2 10Q2 4 5 3Z'},s)
 if(brandName!==meta.brand){
  const initial=brandName.toUpperCase().match(/[\p{L}\p{N}]/u)?.[0]??[...brandName][0]
  api.svg('text',{x:30,y:46,'text-anchor':'middle','font-size':42,'font-weight':700,fill:slip},s,initial)
  return s
 }
 api.svg('path',{fill:'none',stroke:slip,'stroke-width':2.7,d:'M11 13Q28 12 49 13M14 20L47 20M8 27Q25 26 52 27M30 7L30 26M15 54Q19 45 17 33L44 32L43 53L36 52M18 39Q32 38 44 39M18 45L43 45'},s)
 return s
}

// Arrange the actual pieces in the packing slip. Reflections always fall from the same side.
function overhead(host,api){
 const S=api.svg
 const art=S('svg',{class:'overhead',viewBox:'0 0 560 720',role:'img'},host)
 const defs=S('defs',{},art)
 function glaze(id,stops,attr={}){
  const g=S('radialGradient',{id,...attr},defs)
  for(const [offset,c,v] of stops)S('stop',{offset,'stop-color':c,'stop-opacity':v},g)
  return 'url(#'+id+')'
 }
 const blue='#011447'
 const wall=glaze('aoBowl',[[0,'white',.23],[.4,blue,.03],[.66,blue,.17],[.9,blue,.42],[.955,blue,.48],[.974,'#fffaf1',.89],[.993,'#fffdee',.72],[1,blue,.53]])
 const light=glaze('aoFlash',[[0,'#fff',.64],[.38,'white',.035],[.74,blue,.1],[1,blue,.49]],{cx:'.79',cy:'.77',r:'.8'})
 const shadow=glaze('aoBase',[[.2,blue,.43],[.72,blue,.28],[1,blue,0]])
 const forms=Array.from({length:6},()=>{
  const shell=S('g',{},art)
  S('circle',{r:116,fill:shadow,cx:6,cy:11},shell)
  const clay=S('circle',{r:100},shell)
  for(const fill of [wall,light])S('circle',{r:100,fill},shell)
  const brush=S('g',{stroke:'#fffdf8',fill:'none','stroke-linecap':'round'},shell)
  S('circle',{r:98,'stroke-width':.85,opacity:.76},brush)
  S('circle',{r:38,'stroke-width':.63,opacity:.29},brush)
  S('circle',{r:42,'stroke-width':.45,opacity:.12},brush)
  for(const [d,w,v] of [['M-93 -28A97 97 0 0 1 32 -92',1.8,.85],['M-80 -25A84 84 0 0 1 -42 -73',1.3,.24],['M57 53Q39 81 -9 81',4,.68],['M38 61Q25 72 -2 73',1.5,.65]])S('path',{d,'stroke-width':w,opacity:v},brush)
  return {shell,clay}
 })
 const positions=[
  [[280,360,219]],
  [[196,196,156],[359,509,156]],
  [[178,149,130],[400,347,130],[186,539,130]],
  [[185,183,116],[416,257,116],[131,431,116],[368,507,116]],
  [[158,122,108],[390,161,108],[260,350,108],[124,537,108],[367,572,108]],
  [[143,126,104],[375,105,104],[170,348,104],[404,330,104],[136,573,104],[369,557,104]]
 ]
 let count=0,palette=[],wide=false
 function draw(){
  art.setAttribute('viewBox',wide?'0 0 720 560':'0 0 560 720')
  forms.forEach(({shell,clay},i)=>{
   shell.style.display=i<count?'':'none'
   if(i>=count)return
   const [x,y,r]=positions[count-1][i]
   shell.setAttribute('transform','translate('+(wide?720-y:x)+' '+(wide?x:y)+') scale('+r/100+')')
   clay.setAttribute('fill',palette[i])
  })
 }
 api.resize((w,h)=>{wide=w<=h*1.14;draw()})
 return (n,colors,title)=>{
  count=n;palette=colors
  art.setAttribute('aria-label',n+(n===1?' bowl':' bowls')+' in '+title)
  draw()
 }
}

function brushSample(button,tones,key,api){
 const S=api.svg
 const sample=S('svg',{viewBox:'0 0 125 46','aria-hidden':true},button)
 const defs=S('defs',{},sample)
 const glaze=S('linearGradient',{id:'aoStroke'+key,x1:0,x2:0,y1:0,y2:1},defs)
 for(const [offset,c,v] of [[0,'#0e1747',.36],[.06,'white',.55],[.29,'white',.07],[.82,'#021a54',.07],[1,'#0c183d',.29]])S('stop',{offset,'stop-color':c,'stop-opacity':v},glaze)
 const brush='M4 13Q18 7 28 8L52 7Q85 6 120 10L119 14L122 16L118 19L122 23L119 27L120 31L115 32L120 35Q94 39 61 37Q37 36 8 40L11 36L5 34L8 30L3 25L6 19Z'
 S('path',{d:brush},S('clipPath',{id:'aoSample'+key},defs))
 const colors=S('g',{'clip-path':'url(#aoSample'+key+')'},sample)
 tones.forEach((color,i)=>S('path',{d:'M'+(i*20-2)+' 2h24l-4 42h-25Z',fill:color},colors))
 S('path',{d:brush,fill:'url(#aoStroke'+key+')',stroke:'#092550','stroke-opacity':.22,'stroke-width':.7},sample)
 S('path',{d:'M13 14Q42 10 92 12M9 18Q38 15 43 15M62 15Q93 14 112 16',fill:'none',stroke:'#fffdf7','stroke-opacity':.49,'stroke-linecap':'round'},sample)
}

export function mount(root,p,api){
 const brandName=String(p.brandName??'').trim()||meta.brand
 api.css(`
  .mail,.view{position:absolute;inset:0;width:100%;height:100%}
  .view{--type:'DM Sans',Arial,sans-serif;--unit:min(1cqw,1.66cqh);--width:min(94cqw,150cqh);--axis:calc(48.5% + .271*var(--width));--base:calc(1.43*var(--unit));background:var(--paper);text-align:center;overflow:hidden}
  .stack{position:absolute;top:50%;left:48.5%;width:var(--width);height:calc(var(--width)*.645);transform:translate(-50%,-50%)}
  .identity{position:absolute;inset:auto auto 5.2% 5.2%;display:flex;gap:calc(.83*var(--unit));align-items:center}
  .signature{display:flex;width:calc(12.2*var(--unit));justify-content:space-between}
  .signature svg{width:33.69%;display:block;height:auto;overflow:visible}
  .signature svg+svg{width:62.89%}
  .seal{width:calc(2.75*var(--unit));transform:rotate(-4deg);display:block}
  .name,.menu{position:absolute;left:var(--axis);width:calc(var(--width)*.383);transform:translateX(-50%)}
  .name{top:10.4%}
  h2,h3,p{margin:0;overflow-wrap:anywhere;display:-webkit-box;overflow:hidden;-webkit-line-clamp:2;-webkit-box-orient:vertical}
  h2,h3{font:400 calc(7.7*var(--unit))/1 var(--font);letter-spacing:-.067em;-webkit-line-clamp:1;padding-top:.12em}
  p{font:400 var(--base)/1.3 var(--type);letter-spacing:-.025em;text-wrap:pretty}
  .menu{top:66%;display:flex;align-items:center;flex-direction:column;gap:5.7cqh}
  .swatches{width:94%;display:grid;grid-template-columns:repeat(3,1fr);gap:7%}
  button{border:0;background:none;cursor:pointer;padding:0}
  .finish{display:flex;flex-direction:column;align-items:center;gap:.32em;font:500 calc(1.34*var(--unit))/1.18 var(--type);letter-spacing:-.02em}
  .finish svg{display:block;width:94%;height:auto;transform:rotate(-2deg);transition:transform .28s ease}
  .finish:hover svg{transform:translateY(-.22em) rotate(2deg)}
  .finish span{display:-webkit-box;overflow:hidden;overflow-wrap:anywhere;-webkit-line-clamp:1;-webkit-box-orient:vertical;padding-bottom:.19em}
  .finish[aria-pressed=true] span{box-shadow:0 2px currentColor}
  .action{display:inline-flex;align-items:center;justify-content:center;gap:.77em;font:500 calc(1.56*var(--unit))/1.2 var(--type);letter-spacing:-.028em;background:var(--ink);color:var(--paper);padding:.8em 1.45em}
  .action:focus-visible{outline-color:var(--ink)}
  .action svg{width:2.1em;height:auto;transition:transform .28s ease}
  .action:hover svg{transform:translateX(.27em)}
  .overhead{display:block;position:absolute;top:5%;left:4%;width:49%;height:90%}
  .receipt{position:absolute;left:74%;top:50%;width:36%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:3.2cqh}
  .receipt .identity{position:static;margin-bottom:3.7cqh}
  h3{font-size:calc(5.5*var(--unit))}
  .receipt .details{margin-top:-1.6cqh}
  .receipt .amount{font:400 calc(3.66*var(--unit))/1.1 var(--font);letter-spacing:-.046em}
  .desc{font-size:calc(1.31*var(--unit));max-width:31ch;-webkit-line-clamp:4;color:color-mix(in srgb,var(--ink) 45%,#202338)}
  .receipt .action{margin-top:2cqh}
  @container (max-aspect-ratio: 57/50){
   .view{--base:min(4cqw,2.2cqh);--unit:min(2.74cqw,1.62cqh);--axis:50%}
   .stack{top:41.1%;left:50%;width:min(100%,62cqh);height:61%}
   .name,.menu{width:91%}
   .name{top:2.7%}
   h2{font-size:min(13cqw,7cqh);line-height:1.05}
   .menu{top:71%;gap:4.5cqh}
   .swatches{width:min(85cqw,48cqh);gap:6%}
   .identity{bottom:4%;left:5%}
   .edit .signature{display:none}
   .edit .seal{width:min(9.3cqw,5.26cqh)}
   .finish{font-size:min(3.68cqw,2.1cqh);gap:.43em}
   .action{font-size:min(4.33cqw,2.45cqh)}
   .overhead{left:4%;top:1%;width:92%;height:49%}
   .receipt{left:5%;transform:none;width:90%;top:51%;gap:1.8cqh}
   .receipt .identity{margin-bottom:0}
   .receipt .signature{width:min(34cqw,18cqh)}
   .receipt .seal{width:min(7.6cqw,4.2cqh)}
   h3{font-size:min(10cqw,5.6cqh)}
   .receipt .details{margin:0}
   .receipt .amount{font-size:min(8.7cqw,4.7cqh)}
   .desc{font-size:min(3.8cqw,2.03cqh);max-width:36ch;-webkit-line-clamp:3}
   .receipt .action{margin-top:.7cqh}
  }
 `)
 const box=api.el('div',{class:'mail'},root)
 const edit=api.el('section',{class:'view edit','aria-label':'Choose a set'})
 const read=api.el('section',{class:'view review','aria-label':'Packing list'})
 const fold=api.transition('correspondence-fold',box,edit,read,{paper:p.paper,ink:p.ink,accent:'#b5caff',font:p.font})
 function identity(parent){
  const id=api.el('div',{class:'identity'},parent)
  const logo=wordmark(id,api,brandName)
  if(brandName!==meta.brand&&[...brandName].length>12)logo.style.width='calc(17.5 * var(--unit))'
  makersSeal(id,api,p.seal,p.paper,brandName)
 }
 const tones=[
  [p.ink,'#fcf9eb',p.accent,'#fcf9eb',p.ink,'#fcf9eb'],
  ['#182973','#2542a5','#4464c2','#7599dc','#a6c1ed','#d5e0f3'],
  Array(6).fill('#fffdf3')
 ]
 const max=n=>Math.min(6,Math.max(1,Math.round(n)))
 let count=max(+p.quantity||4),start=count,finish=0,progress=0
 const names=tones.map((_,i)=>String(p.finishes?.[i]||meta.defaults.finishes[i]))
 const unit=Math.max(0,Number(p.unitPrice)||0)
 const money=n=>String(p.currency??'¥')+n.toLocaleString('en-US',{maximumFractionDigits:2})
 const stack=api.el('div',{class:'stack'},edit)
 function glaze(i){
  const [a,b,accent,c,d,e]=tones[i]
  return {glazes:[a,b,c,d,e],accent,quantity:count}
 }
 const bowls=api.part('supper-nest',stack,{paper:p.paper,ink:p.ink,font:p.font,currency:p.currency,unitPrice:unit,...glaze(finish)})
 identity(edit)
 const name=api.el('div',{class:'name'},edit)
 api.el('h2',{},name,p.title)
 api.el('p',{},name,p.subtitle)
 const menu=api.el('div',{class:'menu'},edit)
 const swatches=api.el('div',{class:'swatches',role:'group','aria-label':'Glaze sequence'},menu)
 const picks=tones.map((row,i)=>{
  const pick=api.el('button',{class:'finish',type:'button','aria-pressed':String(i===0)},swatches)
  brushSample(pick,row,i,api)
  api.el('span',{},pick,names[i])
  api.on(pick,'click',()=>{
   resumeEdit()
   if(i===finish)return
   finish=i
   picks.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
   start=count
   bowls.update(glaze(i))
   render()
   root.dispatchEvent(new CustomEvent('select',{detail:{index:i,finish:names[i],quantity:count,total:count*unit},bubbles:true,composed:true}))
  })
  return pick
 })
 function action(parent,label,forward){
  const b=api.el('button',{type:'button',class:'action'},parent)
  api.el('span',{},b,label)
  const arrow=api.svg('svg',{viewBox:'0 0 42 17','aria-hidden':true},b)
  api.svg('path',{d:forward?'M1 8.5H40L31 1M40 8.5L31 16':'M41 8.5H2L11 1M2 8.5L11 16',stroke:'currentColor','stroke-width':1.65,fill:'none'},arrow)
  return b
 }
 const submit=action(menu,'Review set',true)
 const arrange=overhead(read,api)
 const receipt=api.el('div',{class:'receipt'},read)
 identity(receipt)
 const title=api.el('h3',{},receipt)
 const contents=api.el('p',{class:'details'},receipt)
 const total=api.el('p',{class:'amount'},receipt)
 api.el('p',{class:'desc'},receipt,p.description)
 const again=action(receipt,'Edit set',false)
 function render(){
  const label=count===1?' bowl':' bowls'
  title.textContent=p.title+label
  contents.textContent=names[finish]+' · '+count+' × '+money(unit)
  total.textContent=money(count*unit)
  arrange(count,tones[finish],names[finish])
 }
 function setPhase(f){
  progress=f
  fold.seek(f)
 }
 function turn(to){
  const from=progress
  api.tween(1340*Math.abs(to-from),t=>{
   setPhase(from+(to-from)*t)
   if(t===1)(to?again:submit).focus({preventScroll:true})
  })
 }
 function resumeEdit(){api.stop();if(progress>0&&progress<.5)setPhase(0)}
 api.on(stack,'pointerdown',resumeEdit,true)
 api.on(stack,'keydown',resumeEdit,true)
 api.on(stack,'select',e=>{
  if(!Number.isFinite(e.detail?.quantity))return
  count=max(e.detail.quantity)
  render()
 })
 api.on(submit,'click',()=>turn(1))
 api.on(again,'click',()=>turn(0))
 api.on(read,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();turn(0)}})
 render()
 setPhase(0)
 function seek(t){
  const a=Math.min(1,t/.56)
  const s=a<=.5?a:1-a
  bowls.seek(s)
  const n=max(start+(2-start)*Math.sin(s*Math.PI)**2)
  if(n!==count){count=n;render()}
  setPhase(Math.max(0,Math.min(1,(t-.56)/.44)))
 }
 return {seek,play(){api.tween(p.duration,seek)}}
}
