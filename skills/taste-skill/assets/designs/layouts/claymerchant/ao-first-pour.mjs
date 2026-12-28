export const meta={
 id:'ao-first-pour',title:'The first pour',kind:'layout',brand:'Ao Ware',role:'opening',
 parts:['kyusu-pour'],ratio:1.58,tags:['ceramics','tea','wordmark','porcelain'],
 use:'Introduce a porcelain studio with a working side-handled teapot and its matching cup.',
 interaction:'Hold the teapot to pour or tap for a sip. Tap the cup to empty it. The pot accepts Space, Enter and arrow keys.',
 defaults:{brandName:'Ao Ware',paper:'#fffefb',ink:'#102c9d',accent:'#193fd5',seal:'#ec451e',tea:'#c3a743',font:'Newsreader, Georgia, serif',
   product:'Kyūsu & cup',location:'Arita, Japan',price:'¥16,500',capacity:180,
   note:'A side-handled pot and one fluted cup. We glaze the pair together, down to the foot of each piece.',duration:3250}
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

export function mount(root,p,api){
 const brandName=String(p.brandName??'').trim()||meta.brand
 api.css(`
  .spread{position:absolute;inset:0;--measure:min(100cqw,188cqh);--small:min(1.34cqw,2.38cqh);--sans:'DM Sans',Arial,sans-serif}
  .signature{display:flex;position:absolute;left:50%;top:5.2%;width:min(87cqw,151cqh);transform:translateX(-50%);align-items:flex-start;justify-content:space-between}
  .signature svg{display:block;width:33.69%;height:auto;overflow:visible}
  .signature svg+svg{width:62.89%}
  .pour{position:absolute;left:calc(50% - var(--measure)*.488);--line:clamp(27.5cqh,14.86cqw + 7.8cqh,34.15cqh);top:var(--line);width:calc(var(--measure)*.73);height:calc(100% - var(--line))}
  .edition{position:absolute;left:calc(50% + var(--measure)*.215);top:64%;width:calc(var(--measure)*.222);transform:translateY(-50%)}
  .origin{display:flex;align-items:center;gap:1em;font:500 var(--small)/1.32 var(--sans);letter-spacing:-.025em}
  .seal{width:2.85em;flex:none;transform:rotate(-4deg);display:block}
  h1,p{margin:0;overflow-wrap:anywhere}
  h1{font:400 min(4.09cqw,7.3cqh)/.98 var(--font);letter-spacing:-.058em;margin:.77em 0 .11em;text-wrap:balance}
  .price{font:400 min(2.07cqw,3.8cqh)/1.07 var(--font);letter-spacing:-.04em}
  .description,.hint{max-width:29ch;font:400 var(--small)/1.39 var(--sans);letter-spacing:-.018em;text-wrap:pretty}
  .description{margin-top:1.32em;color:color-mix(in srgb,var(--ink) 46%,#171c33)}
  .hint{font-weight:550;margin-top:.93em}
  .description,h1,.price,.origin span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}
  h1{-webkit-line-clamp:2;padding-top:.12em}
  .price,.origin span{-webkit-line-clamp:2}
  @container (max-aspect-ratio: 23/20){
    .spread{--small:min(3.85cqw,2.08cqh)}
    .signature{width:min(85cqw,46cqh);top:3.8%;display:block}
    .signature svg{width:53%}
    .signature svg+svg{width:100%;margin-top:.7cqh}
    .origin{position:absolute;left:calc(50% + min(9cqw,5.3cqh));top:min(8.7cqw,4.7cqh);width:min(34cqw,19cqh);transform:translateY(-50%);gap:.45em;flex-direction:column;text-align:center;font-size:min(3.35cqw,1.9cqh)}
    .seal{width:2.7em}
    .pour{top:29%;left:0;width:100%;height:46%}
    .edition{inset:3.8% 0 2.8%;width:auto;transform:none;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center;pointer-events:none}
    .edition>*{pointer-events:auto}
    .info{display:flex;gap:1.2em;align-items:baseline;justify-content:center;max-width:90%;font-size:var(--small)}
    h1{margin:0;font-size:min(9cqw,5.15cqh);line-height:1.1;-webkit-line-clamp:1}
    .price{font-size:min(6cqw,3.3cqh);white-space:nowrap;flex-shrink:0;max-width:36cqw}
    .description,.hint{font-size:var(--small);line-height:1.3;max-width:min(87cqw,47cqh);text-wrap:balance}
    .description{margin-top:.55em;-webkit-line-clamp:3}
    .hint{margin-top:.55em}
  }
  @container (aspect-ratio < 7/10){
   .named .origin{left:50%;top:3.6cqh;transform:translate(-50%,-50%);flex-direction:row;justify-content:center;gap:.8em;width:84%}
   .named .signature{top:11.2%;width:89%;height:15.5%}
   .named .signature svg{height:100%}
  }
  @container (min-aspect-ratio: 7/10) and (max-aspect-ratio: 23/20){
   .signature{width:min(88cqw,88cqh);top:5%;display:flex}
   .signature svg{width:33.69%}
   .signature svg+svg{width:62.89%;margin:0}
   .pour{top:20%;height:52%}
   .edition{bottom:4%;display:grid;grid-template-columns:22% 64%;align-content:end;align-items:center;justify-content:center;text-align:left;gap:0 3%}
   .description,.hint{max-width:none;text-wrap:pretty}
   .info{justify-content:flex-start;max-width:100%}
   .origin{position:static;transform:none;grid-row:1/4;width:100%;font-size:var(--small)}
   .seal{width:3.8em}
  }
 `)
 const spread=api.el('section',{class:brandName===meta.brand?'spread':'spread named','aria-label':brandName+' porcelain'},root)
 wordmark(spread,api,brandName)
 const tea=api.el('div',{class:'pour'},spread)
 const entry=api.el('div',{class:'edition'},spread)
 const origin=api.el('div',{class:'origin'},entry)
 makersSeal(origin,api,p.seal,p.paper,brandName)
 api.el('span',{},origin,p.location)
 const info=api.el('div',{class:'info'},entry)
 api.el('h1',{},info,p.product)
 api.el('p',{class:'price'},info,p.price)
 api.el('p',{class:'description'},entry,p.note)
 const hint=api.el('p',{class:'hint'},entry)
 const max=Math.min(2000,Math.max(1,Math.round(p.capacity)||180))
 const pot=api.part('kyusu-pour',tea,{paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,tea:p.tea,capacity:max,duration:p.duration})
 let state=''
 function feedback(level){
  const next=level===max?'Tap the cup to empty it, then pour again.':level===0?'Hold the pot to fill the cup.':'Hold the pot to pour. Tap the cup to empty it.'
  if(state!==next)hint.textContent=state=next
 }
 feedback(Math.round(max*.38))
 api.on(tea,'pointerdown',api.stop,true)
 api.on(tea,'keydown',api.stop,true)
 api.on(tea,'select',e=>{if(Number.isFinite(e.detail?.millilitres))feedback(e.detail.millilitres)})
 function seek(t){
  pot.seek(t)
  feedback(Math.round(max*(.38+.62*Math.min(1,Math.max(0,(t-.15)/.7)))))
 }
 return {seek,play(){api.tween(p.duration,seek)}}
}
