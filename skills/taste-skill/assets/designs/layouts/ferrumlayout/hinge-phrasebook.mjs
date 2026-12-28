export const meta={
  id:'hinge-phrasebook',title:'The Fold 9 phrasebook',kind:'layout',brand:'Hinge Audio',role:'feature',
  parts:['mouth-drums'],ratio:1.55,tags:['drums','rhythm','performance','sound'],
  use:'Play and recompose three nine-step patterns on a working spread from the Fold 9 manual.',
  interaction:'Choose a pattern, then tap a word to change its sound or insert a rest. Watch follows the hits silently. Hear plays a bar. Edits stay with each pattern.',
  defaults:{brandName:'Hinge Audio',paper:'#4d33ef',ink:'#1a1b1e',accent:'#d8fa42',font:'Archivo, Arial, sans-serif',
    stock:'#f1f3f5',title:'Fold 9 patterns',guide:'Tap a word to change the hit. A dash gives you a rest.',
    names:['Lurch','Offset','Skips'],hits:['DUM','KA','TSS'],duration:2700,
    patterns:[[0,2,2,1,2,0,1,0,2],[0,3,1,2,0,2,2,1,3],[2,1,0,3,2,2,0,3,1]]}
}
function signature(api,host,brandName){
  const logo=api.svg('svg',{class:'hinge',viewBox:'0 0 794 96',role:'img','aria-label':brandName,fill:'currentColor'},host)
  if(brandName!==meta.brand){
    const type=api.svg('text',{x:5,y:81,'font-size':/[^\x20-\x7e]/.test(brandName)?84:100,'font-weight':900,'letter-spacing':'-.045em',lengthAdjust:'spacingAndGlyphs'},logo,brandName)
    type.style.textTransform='uppercase'
    const measured=type.getComputedTextLength?.()
    const width=measured||Array.from(brandName.toUpperCase()).reduce((w,c)=>w+(/[I!.:,' ]/.test(c) ? 25 : /[MW@]|[^\x00-\xff]/.test(c) ? 90 : 64),0)
    type.setAttribute('textLength',Math.min(780,width))
    return logo
  }
  const strokes=[
    'M0 2H23V43L58 29V2H81V94H58V51L23 65V94H0Z',
    'M89 2H112V94H89Z',
    'M120 2H145L181 56V2H203V94H180L142 38V94H120Z',
    'M299 43V94H282L280 85Q271 96 253 96C226 96 209 76 209 48C209 18 229 0 256 0Q291 0 298 31L274 35Q270 20 256 20C241 20 233 31 233 48C233 66 242 76 257 76Q274 76 277 61H254V43Z',
    'M307 2H377V21H330V38H371V56H330V75H378V94H307Z',
    'M398 94L431 2H460L493 94H468L462 76H428L422 94ZM434 57H456L445 23Z',
    'M495 2H518V57Q518 76 535 76T552 57V2H575V57C575 84 560 96 535 96S495 84 495 57Z',
    'M583 2H619Q666 2 666 48T619 94H583ZM606 22V74H618Q642 74 642 48T618 22Z',
    'M673 2H696V94H673Z',
    'M702 48Q702 0 748 0Q794 0 794 48Q794 96 748 96Q702 96 702 48ZM726 48Q726 76 748 76Q770 76 770 48Q770 20 748 20Q726 20 726 48Z'
  ]
  api.svg('path',{d:strokes.join(' '),'fill-rule':'evenodd'},logo)
  return logo
}

export function mount(root,p,api){
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  root.style.setProperty('--stock',p.stock)
  api.css(`
  .spread{position:absolute;inset:7.8% 6.7% 8.5% 6%;display:grid;grid-template-columns:31.5% minmax(0,1fr);
    --u:min(1cqw,1.66cqh);--spine:31.5%;--coil:calc(3.55 * var(--u));--strand:calc(.47 * var(--u));
    box-shadow:0 .2cqh 0 #706d8c,0 .35cqh 0 #ceccda,0 .54cqh 0 #817b9b,0 .75cqh 0 #d9d8e2,0 .9cqh .12cqh #878099,
      .1cqh 1.15cqh .4cqh #10102e70,.5cqh 2.21cqh 1.8cqh #1005447a,1.6cqh 3.2cqh 6cqh #0c03493e}
  .guide{min-width:0;min-height:0;position:relative;background:linear-gradient(90deg,#ffffff06 1%,transparent 73%,#09053223 94%,#12084873),
    color-mix(in srgb,var(--paper),black 10%);color:var(--stock);padding:0 12% 0 10%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
  .guide:before{content:'';position:absolute;left:0;top:0;right:4%;height:1px;background:#fff3}
  .heading{width:100%}
  .hinge{width:54%;display:block}
  h2{margin:calc(3.7 * var(--u)) 0 calc(1.05 * var(--u));max-width:100%;font-size:calc(5.04 * var(--u));font-weight:690;
    line-height:.91;letter-spacing:-.061em;word-spacing:.05em;padding:0 .05em .12em 0;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
  p{margin:0;line-height:1.23;font-size:calc(1.5 * var(--u));font-weight:450;letter-spacing:-.019em;max-width:15em;
    overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
  .parts{width:100%;margin-top:calc(3.4 * var(--u));display:grid;gap:calc(.46 * var(--u))}
  .parts button{width:100%;min-width:0;border:0;padding:0;cursor:pointer;background:none;font-weight:570;
    font-size:calc(1.6 * var(--u));position:relative;height:calc(3.85 * var(--u));display:flex;align-items:center;justify-content:space-between;gap:4%;letter-spacing:-.035em}
  .parts span{display:block;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
  .parts svg{width:53%;flex:none;display:block}
  .parts button[aria-pressed=true]{color:var(--accent)}
  .parts button[aria-pressed=true] span{text-decoration:underline;text-decoration-thickness:.08em;text-underline-offset:.2em}
  @media(hover:hover){.parts button:hover{color:var(--accent)}}
  .score{background:var(--stock);position:relative;min-width:0;min-height:0;overflow:hidden}
  .score:after{content:'';position:absolute;inset:0;pointer-events:none;
    background:linear-gradient(90deg,#16133149 0,#17143112 2.6%,transparent 8%,transparent 95%,#00000006 99%,transparent)}
  .page{position:absolute;inset:1% 0 1% 2.6%}
  .binding{position:absolute;top:1.5%;height:97%;left:var(--spine);width:0;pointer-events:none}
  .loop{position:absolute;left:0;top:var(--pos);width:var(--coil);height:var(--strand);transform:translate(-50%,-50%) rotate(-7deg);border-radius:1em;
    background:linear-gradient(90deg,#322f37,#f8f9ff 9%,#868599 16%,#eee 38%,#545466 80%,#61616d 95%,#161624);
    box-shadow:0 1px 1px #0507129c,.06cqh .23cqh .21cqh #100c2c61,.12cqh .53cqh .4cqh #130f3366,inset 0 1px 0 #fff8}
  .loop:before,.loop:after{content:'';position:absolute;top:50%;transform:translateY(-50%);width:calc(1.97 * var(--strand));aspect-ratio:1;border-radius:50%;
    z-index:-1;background:#141027;box-shadow:0 1px 0 #fff8}
  .loop:before{left:calc(-.55 * var(--strand))}.loop:after{right:calc(-.55 * var(--strand))}
  .loop i{position:absolute;inset:0;border-radius:inherit;background:inherit;box-shadow:inset 0 1px 0 #fff9,inset 0 -1px 0 #1410289c}
  @container(max-aspect-ratio:1/1){
    .spread{inset:3.5% 4.7% 4.8%;grid-template-columns:100%;grid-template-rows:34.5% minmax(0,1fr);
      --u:min(1cqw,.65cqh);--spine:34.5%;--coil:calc(7.5 * var(--u));--strand:calc(1.04 * var(--u))}
    .binding{top:var(--spine);height:0;left:1.5%;width:97%}
    .loop{left:var(--pos);top:0;transform:translate(-50%,-50%) rotate(84deg)}
    .guide{padding:0 5.2% 2.2%;background:linear-gradient(180deg,#ffffff0a,transparent 71%,#09053220 90%,#1208485e),color-mix(in srgb,var(--paper),black 10%)}
    .heading{display:flex;flex-direction:row-reverse;align-items:center;justify-content:space-between;gap:4%}
    h2{font-size:calc(7.4 * var(--u));margin:0;line-height:1.1;letter-spacing:-.065em;-webkit-line-clamp:1;min-width:0;white-space:nowrap;text-overflow:ellipsis}
    .hinge{width:26%;flex:none}
    p{font-size:calc(4.1 * var(--u));max-width:100%;margin-top:calc(1.5 * var(--u));-webkit-line-clamp:2}
    .parts{margin-top:calc(3.8 * var(--u));grid-template-columns:repeat(3,minmax(0,1fr));gap:5%}
    .parts button{height:calc(12.3 * var(--u));flex-direction:column-reverse;justify-content:center;gap:13%;font-size:calc(4.2 * var(--u))}
    .parts span{max-width:100%;line-height:1.4;padding-bottom:.1em}
    .parts svg{width:100%;max-height:calc(3 * var(--u))}
    .page{inset:3.2% 0 0}
    .score:after{background:linear-gradient(#12123035,#17143111 3.3%,transparent 9%)}
  }
  `)
  const spread=api.el('div',{class:'spread'},root)
  const guide=api.el('div',{class:'guide'},spread)
  const heading=api.el('div',{class:'heading'},guide)
  signature(api,heading,brandName)
  api.el('h2',{},heading,p.title)
  api.el('p',{},guide,p.guide)
  const parts=api.el('div',{class:'parts',role:'group','aria-label':'Choose a pattern'},guide)
  const score=api.el('div',{class:'score'},spread)
  const page=api.el('div',{class:'page'},score)
  const binding=api.el('div',{class:'binding','aria-hidden':'true'},spread)
  for(let i=0;i<16;i++){
    const loop=api.el('div',{class:'loop'},binding)
    loop.style.setProperty('--pos',((i+.5)*100/16)+'%')
    api.el('i',{},loop)
  }
  const bank=meta.defaults.patterns.map((pattern,i)=>pattern.map((v,j)=>[0,1,2,3].includes(p.patterns?.[i]?.[j])?p.patterns[i][j]:v))
  let active=0
  const drums=api.part('mouth-drums',page,{paper:p.stock,ink:p.ink,accent:p.paper,font:'Anton, Impact, sans-serif',hits:p.hits,pattern:bank[0],duration:p.duration})
  const marks=['M5 0A5 5 0 1 1 5 10A5 5 0 1 1 5 0','M0 0H10V2H0ZM0 4H10V6H0ZM0 8H10V10H0Z','M3 0H5L2 10H0ZM8 0H10L7 10H5Z','M0 4H10V6H0Z']
  const choices=bank.map((seq,i)=>{
    const button=api.el('button',{type:'button','aria-pressed':String(i===0)},parts)
    api.el('span',{},button,p.names?.[i]||meta.defaults.names[i])
    const print=api.svg('svg',{viewBox:'0 0 122 10',fill:'currentColor','aria-hidden':'true'},button)
    const icons=seq.map((v,j)=>api.svg('path',{d:marks[v],transform:'translate('+(14*j)+' 0)'},print))
    api.on(button,'click',()=>choose(i))
    return {button,icons}
  })
  function choose(i){
    choices[active].button.setAttribute('aria-pressed','false')
    if(i!==active)drums.update({pattern:bank[i]})
    active=i
    choices[i].button.setAttribute('aria-pressed','true')
    drums.play()
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,pattern:bank[i].slice()},bubbles:true,composed:true}))
  }
  api.on(page,'select',e=>{
    const {index,hit}=e.detail||{}
    if(!choices[active].icons[index]||!marks[hit])return
    bank[active][index]=hit
    choices[active].icons[index].setAttribute('d',marks[hit])
  })
  return {seek:t=>drums.seek(t),play:()=>drums.play()}
}
