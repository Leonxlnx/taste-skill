export const meta = {
  id:'cloudpost-collection', title:'The last collection', kind:'layout', brand:'Cloudpost',
  role:'opening', parts:['saddle-crossing'], ratio:1.63,
  tags:['magazine','mountains','walking','post','birds'],
  use:'Open an illustrated letter from a walker racing the clouds to the postbox by the sea.',
  interaction:'Open and close the letter with the envelope, a sideways swipe or the arrow keys. A mountain crest carries the view from the ridge to the page.',
  defaults:{
    brandName:'Cloudpost', paper:'#fcfaec', ink:'#113945', accent:'#edab6f',
    font:'Newsreader, Georgia, serif', images:['@alpine/8','@alpine/1'], duration:1980,
    title:'The last collection', open:'Open the letter', close:'Back to the ridge',
    greeting:'Dear Kit,', sign:'Nell',
    paragraphs:[
      'One postcard every Sunday, even if it’s only a picture of the weather. That was our bargain when you moved down to the harbour.',
      'This morning I woke up above the clouds. I could hear the swifts, but the whole village had gone missing.',
      'I have a stamp, a blank card and a morning to walk to the postbox. Let’s see who gets to the sea first, the cloud or me.'
    ]
  }
}

export function mount(root,p,api) {
  const name=String(p.brandName??'').trim()||meta.brand
  const images=p.images||[]
  api.css(`
    .passage,.cover,.inside{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}
    .passage{touch-action:pan-y pinch-zoom}
    .cover{background:var(--paper)}
    .peak{position:absolute;width:100%;height:100%;object-fit:cover;object-position:58% 47%;left:0;bottom:0;
      filter:saturate(.64) contrast(.96);user-select:none;pointer-events:none}
    .mist{position:absolute;left:-18%;bottom:21%;width:115%;height:44%;pointer-events:none;opacity:.38;
      mask:radial-gradient(ellipse 45% 45% at 45% 55%,black 4%,transparent 100%);overflow:hidden}
    .mist img{position:absolute;left:0;bottom:-72%;width:162%;height:217%;object-fit:cover;object-position:0 74%;
      user-select:none;filter:saturate(.34) brightness(1.05) blur(.21cqmin)}
    .atmosphere{position:absolute;inset:0;pointer-events:none;
      background:linear-gradient(180deg,var(--paper) -12%,color-mix(in srgb,var(--paper) 76%,transparent) 14%,
      color-mix(in srgb,var(--paper) 53%,transparent) 28%,transparent 50%),
      linear-gradient(14deg,color-mix(in srgb,var(--ink) 98%,transparent) 1%,color-mix(in srgb,var(--ink) 71%,transparent) 18%,transparent 46%)}
    .mast{position:absolute;top:5%;left:4.7%;width:90.6%;height:30%;margin:0;pointer-events:none}
    .mast svg{display:block;width:100%;height:100%;overflow:visible}
    .mast text{fill:var(--ink);font-family:var(--font);font-weight:620;letter-spacing:-.075em;font-kerning:normal}
    .swifts{position:absolute;width:21%;height:auto;left:22%;top:40%;color:var(--ink);pointer-events:none}
    .caption{position:absolute;left:6.1%;bottom:6%;width:68%;color:var(--paper);overflow-wrap:anywhere}
    .caption h2{margin:0;font:italic 390 min(6.11cqw,10cqh)/1 var(--font);letter-spacing:-.044em;text-wrap:balance;
      text-shadow:.01em .02em .36em #0d25364f}
    .action{background:none;appearance:none;border:0;padding:0;max-width:100%;min-height:44px;
      display:flex;align-items:center;gap:.8em;cursor:pointer;text-align:left;
      font:600 min(1.46cqw,2.4cqh)/1.2 'DM Sans',Arial,sans-serif;letter-spacing:-.018em;overflow-wrap:anywhere}
    .action svg{width:2.08em;height:auto;flex:none}
    .open{margin-top:1.4cqh}
    .open svg{color:var(--accent)}
    .action:hover span{text-decoration:underline;text-underline-offset:.24em}
    .action:focus-visible{outline:2px solid currentColor;outline-offset:5px}
    .inside{position:relative;background:var(--paper);color:var(--ink)}
    .page{position:absolute;top:6.5%;left:8.1%;height:76%;width:43.9%;
      display:flex;flex-direction:column;justify-content:center;overflow-wrap:anywhere;
      font-size:min(2.15cqw,3.54cqh);line-height:1.25;letter-spacing:-.01em}
    .page *{flex:none}
    .page h2,.page .name{margin:0;font-weight:450;font-style:italic;letter-spacing:-.04em}
    .page h2{font-size:2.24em;line-height:1.08}
    .page p{margin:.65em 0 0;text-wrap:pretty}
    .page .name{font-size:1.48em;margin-top:.3em}
    .close{position:absolute;left:8.1%;bottom:6.5%}
    .stamp{position:absolute;right:9.5%;top:13%;width:29%;height:68%;padding:1.6%;
      transform:rotate(8deg);background:var(--accent);user-select:none;pointer-events:none;
      mask:radial-gradient(circle,transparent .63cqmin,#000 .68cqmin) -.99cqmin -.99cqmin/2cqmin 2cqmin,
        linear-gradient(black,black) center/95% 96% no-repeat}
    .stamp img{display:block;object-fit:cover;width:100%;height:100%;object-position:center;filter:saturate(.8)}
    .seal{position:absolute;width:27%;height:auto;right:1%;bottom:12%;color:var(--ink);opacity:.91;
      transform:rotate(-12deg);pointer-events:none}
    @container(max-aspect-ratio:6/5){
      .mast{height:25%}
      .swifts{width:27%;top:35%;left:20%}
      .caption{width:76%;bottom:8%}.caption h2{font-size:8cqw}
      .action{font-size:2cqw}
      .page{width:49%;left:6%;font-size:min(2.75cqw,3.13cqh)}
      .stamp{right:7%;top:17%;height:54%;width:31%}.seal{bottom:22%}
      .close{left:6%}
    }
    @container(max-aspect-ratio:4/5){
      .mast{height:18%;top:6.4%;left:5%;width:90%}
      .peak{height:86%;object-position:68% 50%}
      .atmosphere{background:linear-gradient(180deg,var(--paper) 14%,color-mix(in srgb,var(--paper) 72%,transparent) 22%,
        transparent 43%,transparent 53%,color-mix(in srgb,var(--ink) 66%,transparent) 81%,var(--ink) 108%)}
      .mist{width:143%;left:-22%;bottom:25%}
      .swifts{width:43%;top:27%;left:13%}
      .caption{width:86%;left:7%;bottom:7%}
      .caption h2{font-size:min(14.9cqw,8.65cqh);line-height:.95}
      .action{font-size:min(4.4cqw,2.38cqh)}
      .open{margin-top:2.3cqh}
      .page{width:85%;left:7.5%;height:65%;top:22%;font-size:min(5.05cqw,2.99cqh)}
      .page h2{font-size:1.89em;padding-right:24%}
      .page p{margin:.62em 0 0}
      .stamp{top:4.2%;right:9.7%;height:17%;width:25%;padding:1.8%}
      .seal{width:37%;bottom:auto;top:9%;right:24%}
      .close{left:7.5%;bottom:3.7%}
    }
  `)
  const passage=api.el('div',{class:'passage'},root)
  const cover=api.el('div',{class:'cover'})
  api.el('img',{class:'peak',src:images[0]||null,alt:'',draggable:false},cover)
  const mist=api.el('div',{class:'mist'},cover)
  api.el('img',{src:images[0]||null,alt:'',draggable:false},mist)
  api.el('div',{class:'atmosphere'},cover)
  const mast=api.el('h1',{class:'mast','aria-label':name},cover)
  const banner=api.svg('svg',{'aria-hidden':true,preserveAspectRatio:'xMidYMid meet'},mast)
  const word=api.svg('text',{x:0,y:0,'font-size':180},banner,name)
  const birds=api.svg('svg',{class:'swifts',viewBox:'0 0 280 126','aria-hidden':true},cover)
  function swift(parent,transform){
    return api.svg('path',{transform,fill:'currentColor',
      d:'M50 19Q28 0 0 1Q26 6 46 23L38 30L49 25L61 29L54 22Q77 9 95 14Q77 4 54 18L53 15L55 13L50 14Z'},parent)
  }
  swift(birds,'translate(143 6) rotate(8) scale(.66)')
  swift(birds,'translate(8 68) rotate(-17) scale(.94)')
  swift(birds,'translate(89 95) rotate(-6) scale(.43)')
  const caption=api.el('div',{class:'caption'},cover)
  const headline=api.el('h2',{},caption,p.title)
  function action(parent,style,value,d){
    const button=api.el('button',{class:'action '+style,type:'button'},parent)
    const icon=api.svg('svg',{viewBox:'0 0 40 27',fill:'none',stroke:'currentColor','stroke-width':1.9,
      'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true},button)
    api.svg('path',{d},icon)
    api.el('span',{},button,value)
    return button
  }
  const open=action(caption,'open',p.open,'M2 3H38V24H2ZM2 3L20 16L38 3M2 24L15 13M38 24L25 13')
  const inside=api.el('article',{class:'inside'})
  const page=api.el('div',{class:'page'},inside)
  api.el('h2',{},page,p.greeting)
  for(const s of Array.isArray(p.paragraphs)?p.paragraphs:meta.defaults.paragraphs)api.el('p',{},page,s)
  api.el('p',{class:'name'},page,p.sign)
  const stamp=api.el('div',{class:'stamp'},inside)
  api.el('img',{src:images[1%images.length]||null,alt:'',draggable:false},stamp)
  const seal=api.svg('svg',{class:'seal',viewBox:'0 0 296 134',stroke:'currentColor',fill:'none',
    'stroke-width':2.7,'aria-hidden':true},inside)
  for(const r of [62,54])api.svg('circle',{cx:71,cy:67,r},seal)
  for(let i=0;i<4;i++)api.svg('path',{d:'M131 '+(40+i*18)+'q20 -14 40 0t40 0t40 0t40 0'},seal)
  swift(seal,'translate(25 66) rotate(-13)')
  const close=action(inside,'close',p.close,'M38 14H2L14 3M2 14L14 25')
  const flight=api.transition('saddle-crossing',passage,cover,inside,{paper:p.paper,ink:p.ink,accent:p.accent})
  let position=0,grab=null,drift=0,goal=0,rest=null
  function breeze(t){
    if(api.reduced)return
    drift=t
    birds.style.transform='translate('+(t*34)+'%,'+(-t*14)+'%) rotate('+(-t*5)+'deg)'
    mist.style.transform='translateX('+(t*10)+'%)'
  }
  function settle(){
    rest?.();rest=null
  }
  function wind(to){
    goal=to
    if(api.reduced||rest)return
    rest=api.frame((_,dt)=>{
      breeze(drift+(goal-drift)*(1-Math.exp(-dt/145)))
      if(Math.abs(goal-drift)<.0008){breeze(goal);settle()}
    })
  }
  function shrink(node,limit){
    node.style.fontSize=''
    const base=parseFloat(root.ownerDocument.defaultView.getComputedStyle(node).fontSize)
    for(let i=1;i<=13&&node.scrollHeight>limit+1;i++)node.style.fontSize=base*(1-i*.05)+'px'
  }
  function fit(){
    if(mast.clientWidth){
      const b=word.getBBox()
      if(b.width&&b.height)banner.setAttribute('viewBox',[b.x-2,b.y-2,b.width+4,b.height+4].join(' '))
      shrink(headline,root.clientHeight*.31)
      shrink(open,Math.max(46,root.clientHeight*.105))
    }
    if(page.clientWidth){
      shrink(page,page.clientHeight)
      shrink(close,Math.max(46,root.clientHeight*.105))
    }
  }
  function seek(t){
    position=Math.max(0,Math.min(1,t))
    settle()
    flight.seek(position)
    breeze(position)
  }
  function turn(target,focus=false,from=position){
    const duration=Math.max(1,p.duration*Math.abs(target-from))
    api.tween(duration,t=>{
      seek(from+(target-from)*t)
      if(t===1){
        if(focus)(target?close:open).focus({preventScroll:true})
        root.dispatchEvent(new CustomEvent('select',{detail:{index:target},bubbles:true,composed:true}))
      }
    })
  }
  api.on(open,'click',()=>turn(1,true))
  api.on(close,'click',()=>turn(0,true))
  api.on(passage,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Escape'].includes(e.key))return
    e.preventDefault();turn(e.key==='ArrowRight'?1:0,true)
  })
  api.on(cover,'pointermove',e=>{
    if(grab||position!==0||e.pointerType!=='mouse'||api.reduced)return
    const box=cover.getBoundingClientRect()
    wind((e.clientX-box.left)/Math.max(1,box.width)-.5)
  })
  api.on(cover,'pointerleave',()=>{if(!grab&&position===0)wind(0)})
  api.on(passage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest?.('button'))return
    api.stop();passage.setPointerCapture(e.pointerId)
    grab={x:e.clientX,id:e.pointerId,from:position,w:Math.max(1,passage.clientWidth),moved:false}
  })
  api.on(passage,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    const u=(grab.x-e.clientX)/grab.w
    if(Math.abs(u)>.018)grab.moved=true
    if(grab.moved&&!api.reduced)seek(grab.from+u/.68)
  })
  function release(e){
    if(e.pointerId!==grab?.id)return
    const u=(grab.x-e.clientX)/grab.w
    const end=e.type==='pointerup'&&Math.abs(u)>.11?Number(u>0):Math.round(grab.from)
    grab=null
    if(position!==end)turn(end)
  }
  api.on(passage,'pointerup',release)
  api.on(passage,'pointercancel',release)
  api.on(passage,'lostpointercapture',release)
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  return {seek,play(){api.tween(p.duration,seek)},destroy(){api.stop();settle();grab=null}}
}
