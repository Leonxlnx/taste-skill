export const meta={
 id:'ao-breakfast-pair',title:'Breakfast for one',kind:'layout',brand:'Ao Ware',role:'chooser',ratio:1.55,
 tags:['porcelain','selection','brushwork','table setting'],parts:['indigo-scallop','pulled-loop'],
 use:'Choose a single piece or assemble a breakfast pair with a personal rim motif and handle profile.',
 interaction:'Toggle the plate and mug on the blue cloth to price a set. Choose a motif, rotate the plate or fit a handle. On narrow screens the two product titles switch views.',
 defaults:{brandName:'Ao Ware',paper:'#fffefb',ink:'#102c9d',accent:'#193fb7',slip:'#fffdf4',font:'Newsreader, Georgia, serif',
   title:'Breakfast for one',products:['Twin carp','Pinstripe'],motifs:['Bellflower','Reeds','Current'],handles:['Low arch','Ribbon','High loop'],
   descriptions:['Turn the rim or choose a motif.','Fit a handle to the striped mug.'],prices:[4800,3600],currency:'¥',duration:4600}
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

export function mount(root,p,api){
 const brandName=String(p.brandName??'').trim()||meta.brand
 api.css(`
  .place{position:absolute;inset:0;--type:'DM Sans',Arial,sans-serif;--unit:min(1cqw,1.8cqh)}
  .linen{position:absolute;left:38.2%;width:23.6%;height:94%;top:0;padding:0 2.5cqw 2cqh;color:var(--slip);background-color:var(--ink);
    background-image:repeating-linear-gradient(90deg,transparent 0 2px,#ffffff07 2px 3px),repeating-linear-gradient(0deg,#00000008 0 1px,transparent 1px 3px),linear-gradient(92deg,#00000018,#ffffff06 43%,#00000012 80%,#ffffff04);
    display:flex;flex-direction:column;justify-content:center;align-items:center;gap:7cqh}
  .linen:before{content:'';position:absolute;inset:auto 0 3cqh;height:1cqh;border-block:1px solid currentColor;opacity:.72}
  .linen:after{content:'';position:absolute;inset:100% 0 auto;height:1.3cqh;background:repeating-linear-gradient(91deg,var(--ink) 0 1.4px,transparent 1.4px 2px,var(--ink) 2px 3px,transparent 3px 4.5px);
    clip-path:polygon(0 0,100% 0,100% 85%,91% 67%,78% 96%,62% 74%,46% 92%,33% 78%,29% 99%,17% 69%,7% 85%,0 61%)}
  .signature{width:78%;display:flex;justify-content:space-between}
  .signature svg{width:33.69%;display:block;height:auto;overflow:visible}
  .signature svg+svg{width:62.89%}
  h2,h3,p{margin:0;text-wrap:balance;overflow-wrap:anywhere;display:-webkit-box;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:2}
  h2{font:400 calc(3.95*var(--unit))/1 var(--font);letter-spacing:-.055em;text-align:center;padding-top:.12em;-webkit-line-clamp:3}
  .choices{width:100%;display:grid;gap:2.1cqh}
  button{border:0;cursor:pointer;background:none;padding:0}
  .include{display:grid;grid-template-columns:1.28em minmax(0,1fr) auto;gap:.13em .58em;align-items:center;font:500 calc(1.33*var(--unit))/1.26 var(--type);letter-spacing:-.014em;text-align:left;padding:.7em 0}
  .check{width:100%;height:auto;grid-area:1/1}
  .tick{opacity:0}
  [aria-pressed=true] .tick{opacity:1}
  .include:hover .outline{fill:#fff2}
  .include[aria-pressed=false]>span{opacity:.68}
  .selection{grid-area:2/2/3/4;font-weight:400;font-size:.91em;opacity:.84;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .total{max-width:100%;text-align:center;font:400 calc(3.09*var(--unit))/1.14 var(--font);letter-spacing:-.045em;overflow-wrap:anywhere}
  .total span{display:block;font:400 calc(1.17*var(--unit))/1.5 var(--type);letter-spacing:0;margin-bottom:.31em}
  .piece{position:absolute;inset:0 auto 0 0;width:38.2%;text-align:center}
  .mug{left:auto;right:0}
  .piece h3{position:absolute;top:7.7%;width:100%;font:400 calc(4.4*var(--unit))/1.18 var(--font);letter-spacing:-.06em;-webkit-line-clamp:1;padding:0 .4em}
  .piece p{position:absolute;top:20%;width:100%;font:400 calc(1.32*var(--unit))/1.25 var(--type);letter-spacing:-.025em;padding:0 1em;color:color-mix(in srgb,var(--ink) 60%,#161c30)}
  .piece>div{position:absolute;left:2%;top:25%;width:96%;height:71%}
  .mug>div{left:1%;width:98%}
  .views{display:none}
  @container (min-aspect-ratio: 19/10){
   .piece>div,.mug>div{width:70cqh;left:50%;transform:translateX(-50%)}
  }
  @container (max-aspect-ratio: 6/5){
   .linen{width:100%;height:28%;left:0;padding:2.6cqh 6% 3.2cqh;display:grid;grid-template-columns:1fr auto;grid-template-rows:1fr 1fr;gap:1cqh 3cqw}
   .signature{display:none}
   .linen:before{bottom:.9cqh;height:.5cqh}
   .linen:after{height:.76cqh}
   h2{font-size:min(7.5cqw,5.1cqh);text-align:left;letter-spacing:-.052em;line-height:1.04;justify-self:start}
   .choices{grid-area:2/1/3/3;grid-template-columns:1fr 1fr;gap:4cqw}
   .include{font-size:min(3.77cqw,2.4cqh);padding:.38em 0;gap:.15em .42em}
   .total{grid-area:1/2;font-size:min(7cqw,4.2cqh);text-align:right;padding-top:.12em}
   .total span{font-size:min(3.45cqw,2.12cqh);line-height:1.07}
   .piece,.mug{width:100%;top:39%;left:0;right:auto;visibility:hidden}
   .piece.shown{visibility:visible}
   .views{position:absolute;top:31.1%;left:5%;width:90%;display:flex;justify-content:space-around;align-items:center}
   .views button{position:relative;font-size:min(7.8cqw,4.7cqh);line-height:1.4;letter-spacing:-.057em;max-width:47%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
   .views button[aria-pressed=false]{opacity:.64}
   .views button[aria-pressed=true]:after{content:'';height:2px;position:absolute;inset:auto 0 .11em;background:currentColor}
   .piece h3{display:none}
   .piece p{top:0;font-size:min(3.73cqw,2.35cqh)}
   .piece>div,.mug>div{left:50%;transform:translateX(-50%);width:min(97%,54cqh);height:88%;top:7%}
  }
  @container (min-aspect-ratio: 3/4) and (max-aspect-ratio: 6/5){
    .piece>div,.mug>div{width:90%}
    .piece,.mug{top:40%}
    .views{justify-content:center;gap:9cqw}
    .choices{gap:12cqw}
  }
 `)
 const page=api.el('section',{class:'place','aria-label':'Choose your breakfast set'},root)
 page.style.setProperty('--slip',p.slip)
 const field=(k,i)=>String(p[k]?.[i]||meta.defaults[k][i])
 const cloth=api.el('div',{class:'linen'},page)
 wordmark(cloth,api,brandName)
 api.el('h2',{},cloth,p.title)
 const list=api.el('div',{class:'choices',role:'group','aria-label':'Include in the set'},cloth)
 const total=api.el('output',{class:'total','aria-live':'polite'},cloth)
 const count=api.el('span',{},total)
 const amount=api.el('div',{},total)
 const views=api.el('div',{class:'views',role:'group','aria-label':'View a piece'},page)
 const prices=[0,1].map(i=>Math.max(0,Number(p.prices?.[i]??meta.defaults.prices[i])||0))
 const money=n=>String(p.currency??'¥')+n.toLocaleString('en-US',{maximumFractionDigits:2})
 const chosen=[true,true],config=[0,2]
 let active=0,compact=false
 const articles=['Plate','Mug'].map((name,i)=>{
  const toggle=api.el('button',{class:'include',type:'button'},list)
  const icon=api.svg('svg',{class:'check',viewBox:'0 0 26 26',fill:'none','aria-hidden':true},toggle)
  api.svg('circle',{class:'outline',cx:13,cy:13,r:11,stroke:'currentColor','stroke-width':1.4},icon)
  api.svg('path',{class:'tick',d:'M6 13L11 18 20 8',stroke:'currentColor','stroke-width':2.4},icon)
  api.el('span',{},toggle,name)
  api.el('span',{},toggle,money(prices[i]))
  const selection=api.el('span',{class:'selection'},toggle)
  const title=field('products',i)
  const tab=api.el('button',{type:'button','aria-label':'View '+title+' '+name.toLowerCase()},views,title)
  const item=api.el('div',{class:'piece '+(i?'mug':'plate'),role:'group','aria-label':title+' '+name.toLowerCase()},page)
  api.el('h3',{},item,title)
  api.el('p',{},item,field('descriptions',i))
  const host=api.el('div',{},item)
  const common={ink:p.ink,accent:p.accent,paper:'transparent',font:'DM Sans, Arial, sans-serif'}
  const part=i?api.part('pulled-loop',host,{...common,base:p.slip,handles:p.handles}):api.part('indigo-scallop',host,{...common,motifs:p.motifs})
  api.on(host,'select',e=>{
   if(!Number.isInteger(e.detail?.index))return
   config[i]=e.detail.index
   update()
  })
  api.on(toggle,'click',()=>{
   api.stop()
   chosen[i]=!chosen[i]
   if(chosen[i])view(i)
   const sum=update()
   root.dispatchEvent(new CustomEvent('select',{detail:{index:i,included:[...chosen],options:[...config],total:sum},bubbles:true,composed:true}))
  })
  api.on(tab,'click',()=>{api.stop();view(i)})
  return {part,selection,toggle,tab,item}
 })
 function view(n){
  active=n
  articles.forEach(({item,tab},i)=>{
   item.classList.toggle('shown',n===i)
   item.inert=compact&&n!==i
   tab.setAttribute('aria-pressed',String(n===i))
  })
 }
 function update(){
  let sum=0
  articles.forEach(({selection,toggle},i)=>{
   toggle.setAttribute('aria-pressed',String(chosen[i]))
   if(chosen[i])sum+=prices[i]
   const label=field(i?'handles':'motifs',config[i])
   if(selection.textContent!==label)selection.textContent=label
  })
  const qty=chosen.filter(Boolean).length
  const label=['Choose a piece','One piece','The pair'][qty]
  if(count.textContent!==label)count.textContent=label
  if(amount.textContent!==money(sum))amount.textContent=money(sum)
  return sum
 }
 api.on(page,'pointerdown',api.stop,true)
 api.on(page,'keydown',api.stop,true)
 api.resize((w,h)=>{compact=w<=h*1.2;view(active)})
 update()
 function seek(t){
  const dish=Math.min(t*2,1),cup=Math.max(0,t*2-1)
  articles[0].part.seek(dish)
  articles[1].part.seek(cup)
  config[0]=Math.min(2,Math.floor(dish*3))
  config[1]=cup<.25?2:cup<.75?0:1
  const n=+(t>=.5)
  if(active!==n)view(n)
  update()
 }
 return {seek,play(){api.tween(p.duration,seek)}}
}
