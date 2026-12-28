export const meta={
  id:'yard-work',title:'Nine hits for the roundhouse',kind:'layout',brand:'Yard Work',role:'feature',
  tags:['percussion','railway','photomontage','composition'],parts:['mouth-drums','deckle-break'],ratio:1.55,
  use:'A percussion commission in response to Jack Delano’s wartime railway photographs. Rewrite nine strokes to suggest the sound of the shop.',
  interaction:'Tap a sound to change it. Watch conducts silently. Hear plays your phrase once. Open the photograph for the original frame and score notes.',
  defaults:{
    brandName:'Yard Work',
    paper:'#f8d3e2',ink:'#171416',accent:'#bc153d',font:'Anton, Impact, sans-serif',
    images:['@people/5'],title:'Yard Work',credit:'Jack Delano, 1942–43',instrument:'Nine hits for the roundhouse',
    hits:['BOOM','KAK','TSH'],pattern:[0,1,2,2,3,1,0,1,2],duration:3550,
    notes:'A brush sweeps the boiler. A wrench drops. A boot lands on steel. In this score for one percussionist, each shift lasts nine beats. Change any stroke, or leave a beat empty.'
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const project=p.title===meta.defaults.title?brandName:p.title
  api.css(`
    .press,.poster,.negative{position:absolute;inset:0;width:100%;height:100%;isolation:isolate}
    .poster{background:var(--paper);overflow:hidden}
    .rhythm{position:absolute;top:-.5%;left:0;width:100%;height:66.75%}
    .train{position:absolute;width:110cqw;aspect-ratio:1024/807;top:66%;left:-5cqw;
      transform-origin:30% 35%;transform:translateY(-28.5%) rotate(-5deg);pointer-events:none;overflow:visible}
    .halftone{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.24;
      background:radial-gradient(circle,#111 0 .4px,transparent .78px) 0 0/max(2px,.21cqmin) max(2px,.21cqmin)}
    .train image{filter:grayscale(1) contrast(1.33)}
    .slug{position:absolute;left:4.7%;bottom:5.2%;color:white;display:flex;align-items:center;gap:.22em;
      font:870 min(4.05cqw,7.8cqh)/.93 'Unbounded',Arial,sans-serif;letter-spacing:-.085em;max-width:52%;text-shadow:0 .06em .5em #0007}
    .slug svg{width:1.22em;height:1.06em;flex:none;fill:currentColor}
    .slug span{min-width:0;display:block;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;padding:.08em .12em .12em 0}
    .opening{position:absolute;right:4.7%;bottom:11%;max-width:33%;text-align:right;font:750 min(2.28cqw,4.1cqh)/1.02 'Archivo',Arial,sans-serif;
      letter-spacing:-.055em;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .flip{position:absolute;right:4.7%;bottom:3.85%;display:flex;align-items:center;gap:.5em;max-width:37%;
      font:580 min(1.64cqw,2.7cqh)/1.12 'Archivo',Arial,sans-serif;letter-spacing:-.028em;cursor:pointer;background:none;border:none;padding:.55em 0}
    .flip:hover span{text-decoration:underline;text-underline-offset:.18em}
    .flip span{min-width:0;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
    .flip svg{width:1.96em;height:1.3em;flex:none;fill:none;stroke:currentColor;stroke-width:2.1}
    .negative{color:var(--paper);background:var(--ink);font-family:'Archivo',Arial,sans-serif}
    .original{display:block;position:absolute;top:5%;left:3.9%;width:61%;height:90%;object-fit:contain}
    .essay{position:absolute;left:68%;right:5.6%;bottom:23%;text-wrap:balance}
    .essay h2{margin:0 0 .18em;font:400 min(6.5cqw,10cqh)/1 var(--font);letter-spacing:-.02em;overflow-wrap:anywhere}
    .essay p{margin:0;font:500 min(1.73cqw,3cqh)/1.17 'Archivo',Arial,sans-serif;letter-spacing:-.032em;
      overflow:auto;max-height:34cqh;scrollbar-width:thin}
    .essay small{display:block;margin-top:1.38em;font-size:min(1.21cqw,2cqh);letter-spacing:-.018em;line-height:1.15}
    .flip[data-frame]{color:var(--paper)}
    .flip[data-frame] svg{transform:rotate(180deg)}
    @container(max-aspect-ratio: 6/5){
      .rhythm{height:63%;top:.7%}
      .train{width:129cqw;left:-9cqw;top:62%;transform:translateY(-28.5%) rotate(-7deg)}
      .slug{font-size:min(5.5cqw,6.6cqh)}
      .opening,.flip{color:white;text-shadow:0 1px 5px #000b}
      .opening{bottom:11%;font-size:min(3cqw,3.8cqh)}
      .flip{font-size:min(2.4cqw,3cqh)}
    }
    @container(max-aspect-ratio: 1/1){
      .train{width:max(155cqw,103cqh);left:50%;top:63%;transform:translate(-42%,-28.5%) rotate(-5deg)}
      .slug{bottom:6%;font-size:min(5.8cqw,5.6cqh)}
      .opening{font-size:min(3.35cqw,3.2cqh);max-width:38%;bottom:11.2%}
      .flip{font-size:min(3cqw,2.8cqh);bottom:4.3%;max-width:42%}
      .original{left:6%;top:3.5%;width:88%;height:50%;object-position:center bottom}
      .essay{left:8%;right:8%;top:56%;bottom:11%}
      .essay h2{font-size:min(12cqw,7cqh)}
      .essay p{font-size:min(3.96cqw,2.6cqh);max-height:17.2cqh;line-height:1.16}
      .essay small{font-size:min(4cqw,2.1cqh);margin-top:.7em}
      .flip[data-frame]{font-size:min(4cqw,2.5cqh);right:8%}
    }
    @container(max-aspect-ratio: 2/3){
      .rhythm{height:58%;width:102%;left:-1%}
      .train{top:59.5%;left:50%;width:107cqh;transform:translate(-42%,-28.5%) rotate(-4deg)}
      .slug{max-width:91%;font-size:9cqw;bottom:13%;left:6%}
      .opening{max-width:53%;text-align:left;left:6%;right:auto;font-size:4.1cqw;bottom:4.8%;line-height:1.14}
      .flip{font-size:4.2cqw;right:6%;bottom:2.55%;gap:.34em;min-height:min(44px,6.6cqh)}
      .flip svg{width:1.22em}
    }
    @container(min-aspect-ratio: 2/3) and (max-aspect-ratio: 6/5){
      .slug{bottom:11.2%}
      .opening{bottom:5%;left:5%;right:auto;font-size:min(3.2cqw,3.8cqh);max-width:60%;text-align:left}
      .flip:not([data-frame]){background:var(--ink);padding:.5em .7em;transform:rotate(-3deg)}
    }
    @container(min-aspect-ratio: 2/1){
      .train{width:112cqw;top:66%;left:-8%;transform:translateY(-28.5%) rotate(-4deg)}
    }
  `)
  const press=api.el('div',{class:'press'},root)
  const sheet=api.el('div',{class:'poster'})
  const picture=api.el('div',{class:'negative'})
  const cut=api.transition('deckle-break',press,sheet,picture,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font})
  const host=api.el('div',{class:'rhythm'},sheet)
  const score=api.part('mouth-drums',host,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration,hits:p.hits,pattern:p.pattern})
  // Trace the upper line of the boiler, fittings and workers in the original transparency.
  const contour='M23 232L62 242L61 237L77 242L85 240L89 248L116 253L125 248L140 256L147 269L204 294Q286 263 396 294L401 292L426 302L433 309Q443 258 504 271Q527 278 537 314L556 360L560 366L568 363L581 369L578 380L585 392L594 395L594 404L603 403L605 396L617 398L619 409L632 411L635 422L714 450L726 454L734 447L750 445L745 439L755 434L766 437L777 450L779 458L786 454L799 456L799 463L810 455L824 459L842 475L888 485L920 499L947 514L951 519L970 527L969 748L26 758Z'
  const train=api.svg('svg',{class:'train',viewBox:'0 0 1024 807','aria-hidden':'true'},sheet)
  const clip=api.svg('clipPath',{id:'yard-boiler'},api.svg('defs',{},train))
  api.svg('path',{d:contour},clip)
  const bleed=api.svg('path',{d:contour,fill:p.accent,transform:'translate(2 -8)'},train)
  const frame=api.svg('g',{'clip-path':'url(#yard-boiler)'},train)
  api.svg('path',{d:contour,fill:p.ink},frame)
  if(p.images?.length){
    api.svg('image',{href:p.images[0],x:0,y:0,width:1024,height:807,preserveAspectRatio:'xMidYMid slice'},frame)
    api.el('img',{class:'original',src:p.images[0],alt:p.credit,draggable:false},picture)
  }
  api.svg('path',{d:contour,fill:p.ink,opacity:.22},frame)
  api.el('div',{class:'halftone','aria-hidden':'true'},sheet)
  const name=api.el('div',{class:'slug'},sheet)
  const logo=api.svg('svg',{viewBox:'0 0 82 66','aria-hidden':'true'},name)
  if(project===meta.brand){
    api.svg('path',{d:'M0 5H23L35 25L50 5H73L46 42V61H26V42ZM51 46L78 10V25L51 61Z'},logo)
  }else{
    const initial=String(project).toUpperCase().match(/[\p{L}\p{N}]/u)?.[0]||Array.from(String(project))[0]||''
    api.svg('text',{x:1,y:56,textLength:54,lengthAdjust:'spacingAndGlyphs','font-family':'Unbounded, Arial, sans-serif',
      'font-size':65,'font-weight':890},logo,initial)
    api.svg('path',{d:'M59 39L80 10V25L59 54Z'},logo)
  }
  const labelName=api.el('span',{},name,project)
  api.el('div',{class:'opening'},sheet,p.instrument)
  const essay=api.el('div',{class:'essay'},picture)
  const heading=api.el('h2',{},essay,project)
  if(project!==meta.brand){
    function fit(w,h){
      labelName.style.fontSize=''
      labelName.style.letterSpacing='-.075em'
      if(labelName.clientWidth&&labelName.scrollWidth>labelName.clientWidth){
        labelName.style.fontSize=.97*labelName.clientWidth/labelName.scrollWidth+'em'
      }
      // Reserve the space below the title for the score notes on the reverse.
      heading.style.fontSize=''
      const limit=h*(w>h?.22:.093)
      if(limit>0&&heading.offsetHeight>limit){
        let size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(heading).fontSize)
        for(let i=0;i<8&&heading.offsetHeight>limit;i++){
          size*=.88
          heading.style.fontSize=size+'px'
        }
      }
    }
    api.resize(fit)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit(root.clientWidth,root.clientHeight)})
  }
  api.el('p',{},essay,p.notes)
  api.el('small',{},essay,p.credit)
  const button=api.el('button',{class:'flip',type:'button'},root)
  const label=api.el('span',{},button)
  const arrow=api.svg('svg',{viewBox:'0 0 45 26','aria-hidden':'true'},button)
  api.svg('path',{d:'M1 13H43M29 1L43 13L29 25'},arrow)
  let t=0,goal=0,open=null
  function page(u){
    t=u
    cut.seek(u)
    if(open===(u>=.5))return
    open=u>=.5
    sheet.inert=open
    picture.inert=!open
    button.toggleAttribute('data-frame',open)
    button.setAttribute('aria-expanded',open)
    button.setAttribute('aria-label',open?'Back to score':project+' · Score notes')
    if(open)button.setAttribute('aria-description',p.notes+' '+p.credit)
    else button.removeAttribute('aria-description')
    label.textContent=open?'Back to score':'Score notes'
  }
  function edit(){
    api.stop()
    page(0)
    goal=0
  }
  function shade(u){
    bleed.setAttribute('transform','translate('+(2+3*u)+' '+(-8-8*u)+')')
  }
  api.on(host,'pointerdown',edit,{capture:true})
  api.on(host,'keydown',edit,{capture:true})
  api.on(host,'select',()=>api.tween(360,u=>shade(Math.sin(u*Math.PI))))
  api.on(button,'click',()=>{
    const a=t,b=goal=1-goal
    if(b)score.seek(0)
    shade(0)
    api.tween(1160,u=>page(a+(b-a)*u))
  })
  function seek(u){
    if(t)edit()
    score.seek(u)
    shade(Math.sin(Math.PI*(u*9%1))**2)
  }
  page(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
