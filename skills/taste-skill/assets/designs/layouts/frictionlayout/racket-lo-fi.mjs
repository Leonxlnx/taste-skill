export const meta={
  id:'racket-lo-fi',title:'Lo-Fi complete',brand:'Racket',kind:'layout',role:'chooser',parts:['kicktail-ply'],
  ratio:1.55,tags:['skateboard','shop','screen print','product'],
  use:'Pick a screen print for a complete skateboard, inspect both sides and adjust quantities in a local bag.',
  interaction:'Tap, swipe or press Space on the deck to flip it. Pick an ink, add a board and use the quantity controls to change or remove it.',
  defaults:{brandName:'Racket',paper:'#edff70',ink:'#201625',accent:'#5320d1',font:'Anton, Impact, sans-serif',
    images:['@motion/9'],alt:'The grip tape frames a skateboarder in midair above the steps, with palm trees in the distance.',text:'RACKET',price:119,duration:1320,inks:['Violet','Cherry','Bottle green']}
}

// Slit counters and a low kick on the K hold their shape on a second pass of ink.
function printMark(api,parent,brandName){
  const s=api.svg
  const mark=s('svg',{class:'logotype',viewBox:'0 0 1010 270',preserveAspectRatio:'none',role:'img','aria-label':brandName},parent)
  const plate=s('g',{transform:'translate(70 11) skewX(-15)','fill-rule':'evenodd',fill:'currentColor'},mark)
  if(brandName!==meta.brand){
    const size=Math.min(252,3650/Math.max(1,Array.from(brandName).length))
    const type=s('text',{x:464,y:size*.87,'font-size':size,'text-anchor':'middle','letter-spacing':'-.018em',lengthAdjust:'spacingAndGlyphs'},plate,brandName)
    type.style.textTransform='uppercase'
    const span=type.getComputedTextLength?.()||Array.from(brandName).length*size*.53
    type.setAttribute('textLength',Math.min(span,914))
    return
  }
  const letters=[
    'M0 0H107L148 23V119L116 135L153 232L77 241L59 148L56 151V235H-4ZM56 45V103L85 92V42Z',
    'M144 232L168 121L191 5L302 0L317 238L245 232L247 191L217 193L209 232ZM224 146L247 145L249 35Z',
    'M329 19L374 0H456L482 23V91L412 99L414 45L392 49L388 190L408 184L411 130L474 116L470 219L432 233H350L318 201Z',
    'M488 0H551L542 78L582 1L652 0L587 104L654 248L561 235L538 126L539 232L478 236Z',
    'M654 0H786L770 49L716 43L711 84L771 77L756 138L707 130L702 188L764 175L755 234H641Z',
    'M791 0H940L929 65L891 56L883 225L803 240L823 54L775 63Z'
  ]
  for(const d of letters)s('path',{d},plate)
  s('path',{d:'M-10 73L34 66L-7 76ZM170 83L219 78L165 86ZM321 153L384 144L318 156ZM477 17L533 11L472 20ZM603 166L564 171L605 162ZM642 200L688 192L639 204ZM883 85L851 94L891 82Z',fill:'var(--paper)'},plate)
}
export function mount(root,p,api){
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  api.css(`
    .rack{position:absolute;inset:0;isolation:isolate}
    .logotype{position:absolute;left:2.6%;width:95%;top:1.65%;height:34%;transform:rotate(-1.6deg);overflow:visible}
    .board{position:absolute;left:-3%;width:106%;height:72%;top:11%}
    .tip{position:absolute;top:36%;left:8%;width:11%;height:11%;transform:rotate(-12deg);pointer-events:none;fill:currentColor;overflow:visible}
    .board:focus-within+.tip{color:var(--swatch)}
    .rack:has(.board:focus-within) .tip{outline:2px solid currentColor;outline-offset:4px}
    .shop{position:absolute;inset:80% 4.7% 3.8%;display:grid;grid-template-columns:1.06fr .8fr 1fr;align-items:center;gap:3.7cqw}
    .model,.inkName,.summary{margin:0;font:800 min(1.48cqw,2.52cqh)/1.16 'Archivo',Arial,sans-serif;letter-spacing:-.03em}
    .model b{display:block;font:400 min(4.05cqw,6.45cqh)/1.04 var(--font);letter-spacing:-.023em;text-transform:uppercase;white-space:nowrap;margin-bottom:.18em}
    .pick{display:grid;justify-items:center;gap:.8cqh;align-content:center;min-width:0}
    button{cursor:pointer;background:none;border:0;padding:0;touch-action:manipulation}
    .inks{display:flex;align-items:center;gap:1cqw}
    .inks button{width:min(5.1cqw,9cqh);height:min(4.7cqw,7.8cqh);display:grid;place-items:center}
    .inks svg{height:100%;width:100%;overflow:visible;transition:transform .23s ease}
    .inks button:is(:hover,:focus-visible) svg{transform:translateY(-8%) rotate(-5deg)}
    .inks button[aria-pressed=false] .check{visibility:hidden}
    .inkName{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .bag{position:relative;font-size:min(2.82cqw,4.35cqh);transform:rotate(-2.2deg);width:100%;justify-self:end}
    .add,.edit{width:100%;height:min(11.9cqh,8.2cqw);background:var(--ink);color:var(--paper);align-items:center;display:flex;justify-content:center;text-transform:uppercase;gap:.6em;line-height:1;letter-spacing:-.02em}
    .edit{justify-content:space-between}
    .bag [hidden]{display:none}
    .add:is(:hover,:focus-visible),.edit button:is(:hover,:focus-visible){background:var(--swatch)}
    button:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
    .edit button{height:100%;width:24%;font:600 1.55em/1 'Archivo',sans-serif}
    .summary{white-space:nowrap;text-align:center;line-height:1.21;letter-spacing:0;font-weight:850;font-size:.55em}
    .summary strong{font:400 1.44em/1.1 var(--font);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.summary{max-width:52%;overflow:hidden}
    .only{width:1px;height:1px;position:absolute;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    @container(aspect-ratio < 1 / 1){
      .logotype{height:20%;top:1.5%;left:3%;width:94%}
      .board{left:-5%;width:110%;height:67%;top:12%}
      .tip{top:29%;left:7%;width:21%;height:9%}
      .shop{inset:76% 5.2% 3.6%;grid-template-columns:1fr .93fr;grid-template-rows:1fr 1fr;gap:1cqh 2.4cqw}
      .model,.inkName{font-size:min(3.55cqw,2.18cqh)}
      .model b{font-size:min(6.7cqw,4.05cqh)}
      .inks{gap:.7cqw}.inks button{width:min(13cqw,9cqh);height:min(10.3cqw,6.7cqh)}
      .pick{gap:.27cqh}
      .bag{grid-column:1/-1;font-size:min(6.9cqw,4.22cqh);transform:rotate(-1deg)}
      .add,.edit{height:min(15.7cqw,8.1cqh)}
      .summary{font-size:.57em;max-width:62%}
      .edit button{width:18%}
    }
    @container(min-aspect-ratio:.6) and (max-aspect-ratio:1.03){
      .board{height:61%;top:15%;width:98%;left:1%}
      .tip{top:21%;width:16%}
    }
  `)
  const e=api.el,s=api.svg,scene=e('section',{class:'rack','aria-label':brandName+' complete skateboard'},root)
  const colors=[p.accent,'#d51646','#006953']
  const names=colors.map((_,i)=>String(p.inks?.[i]||meta.defaults.inks[i]))
  const cost=Math.max(1,Math.round(Number(p.price)||119))
  printMark(api,scene,brandName)
  const deckBox=e('div',{class:'board'},scene)
  const board=api.part('kicktail-ply',deckBox,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration,text:p.text===meta.defaults.text?brandName.toUpperCase():p.text,images:p.images,alt:p.images?.[0]?String(p.alt??''):''})
  // Expose the lettering behind the turned-up nose, leaving room for the truck axles.
  api.resize(()=>{
    const w=deckBox.clientWidth,h=deckBox.clientHeight
    const ratio=w/Math.max(1,h)
    const angle=(ratio<.88?63:ratio<1.46?32:14)*Math.PI/180
    const a=Math.sin(angle),b=Math.cos(angle)
    const span=Math.min(.9*w/(b+.27*a),.88*h/(a+.27*b))
    const corner=(x,y)=>(w/2+span*(x*b+y*a))+'px '+(h/2+span*(y*b-x*a))+'px'
    const cut=[[-.61,-.184],[.58,-.184],[.62,.24],[-.61,.24]]
    deckBox.style.clipPath='polygon('+cut.map(pt=>corner(...pt)).join(',')+')'
  })
  const note=s('svg',{class:'tip',viewBox:'0 0 160 102','aria-hidden':true},scene)
  s('text',{x:0,y:33,'font-size':36,'font-family':'Archivo, sans-serif','font-weight':900,'font-style':'italic',textLength:149,lengthAdjust:'spacingAndGlyphs'},note,'TAP TO FLIP')
  s('path',{d:'M9 49Q41 104 99 68Q145 37 108 43Q77 48 109 76Q132 94 156 82M148 71L158 83L142 97',fill:'none',stroke:'currentColor','stroke-width':4,'stroke-linecap':'round','stroke-linejoin':'round'},note)
  const shop=e('div',{class:'shop'},scene)
  const product=e('p',{class:'model'},shop)
  e('b',{},product,'Lo-Fi Complete')
  e('span',{},product,'8.25″ maple  /  52 mm wheels')
  const pick=e('div',{class:'pick'},shop)
  const inks=e('div',{class:'inks',role:'group','aria-label':'Print ink'},pick)
  const label=e('span',{class:'inkName'},pick)
  const qty=[0,0,0]
  let index=0
  const buttons=colors.map((color,i)=>{
    const b=e('button',{type:'button','aria-label':names[i]},inks)
    const mark=s('svg',{viewBox:'0 0 65 54','aria-hidden':true},b)
    s('path',{fill:color,d:'M17 3L60 1L56 12L65 9L46 51L1 54L7 43L0 44Z'},mark)
    s('path',{class:'check',d:'M14 30L21 23L28 30L46 12L51 17L26 42Z',fill:'var(--paper)'},mark)
    api.on(b,'click',()=>choose(i))
    api.on(b,'keydown',ev=>{
      if(!['ArrowLeft','ArrowRight'].includes(ev.key))return
      ev.preventDefault()
      const j=(i+(ev.key==='ArrowRight'?1:2))%3
      buttons[j].focus({preventScroll:true});choose(j)
    })
    return b
  })
  const bag=e('div',{class:'bag'},shop)
  const add=e('button',{class:'add',type:'button'},bag)
  e('span',{},add,'Add to bag')
  e('span',{},add,'€'+cost)
  const edit=e('div',{class:'edit',role:'group','aria-label':'Bag quantity'},bag)
  const down=e('button',{type:'button'},edit,'−')
  const summary=e('div',{class:'summary'},edit)
  const units=e('strong',{},summary),sum=e('span',{},summary)
  const up=e('button',{type:'button'},edit,'+')
  const announce=e('span',{class:'only','aria-live':'polite'},bag)
  function receipt(){
    const n=qty[index],count=qty.reduce((a,b)=>a+b,0)
    add.hidden=!!n
    edit.hidden=!n
    add.setAttribute('aria-label','Add '+names[index]+' to bag for €'+cost)
    units.textContent=names[index]+' × '+n
    sum.textContent='Bag total €'+count*cost
    down.setAttribute('aria-label','Remove one '+names[index]+' board')
    up.setAttribute('aria-label','Add one '+names[index]+' board')
    announce.textContent=names[index]+', '+n+' selected. '+count+' in bag, €'+count*cost+' total.'
  }
  function choose(i,init=false){
    index=i
    label.textContent=names[i]
    scene.style.setProperty('--swatch',colors[i])
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    if(!init){
      board.update({accent:colors[i]})
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
    receipt()
  }
  api.on(deckBox,'select',ev=>ev.stopPropagation())
  api.on(add,'click',()=>{qty[index]=1;receipt();down.focus({preventScroll:true})})
  api.on(down,'click',()=>{qty[index]=Math.max(0,qty[index]-1);receipt();if(!qty[index])add.focus({preventScroll:true})})
  api.on(up,'click',()=>{qty[index]++;receipt()})
  choose(0,true)
  return {seek:t=>board.seek(t),play:()=>board.play()}
}
