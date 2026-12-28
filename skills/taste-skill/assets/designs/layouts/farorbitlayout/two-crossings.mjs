export const meta={
  id:'two-crossings',title:'Two crossings',kind:'layout',brand:'River Almanac',role:'story',ratio:1.55,
  parts:['snow-parasol'],tags:['woodblock','Japan','weather','reading'],
  use:'Read a pair of close observations of Japanese woodblock prints, following travellers from Meguro to Senju.',
  interaction:'Roll the parasol, use the arrows on the print, or follow the words below the story to change seasons.',
  defaults:{brandName:'River Almanac',paper:'#eef4ee',ink:'#152c3e',accent:'#aa3023',font:'Newsreader, Georgia, serif',
    imprint:'River Almanac',images:['@woodcut/5','@woodcut/4'],duration:1980,
    views:[
      {title:'Snow at Meguro',observation:'A white line follows the curve of Hiroshige’s bridge. The snow lies just as thick on the narrow rail as it does under the travellers’ feet.',link:'Cross over to Senju'},
      {title:'Sun at Senju',observation:'A man leans forward, the rope goes taut, and the horse goes on eating. Hokusai makes the whole journey wait for one mouthful of grass.',link:'Return to the bridge'}
    ]}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const passages=[0,1].map(i=>({...meta.defaults.views[i],...p.views?.[i]}))
  api.css(`
    .folio{position:absolute;inset:0;display:grid;grid-template-rows:61% 39%}
    .landscape{width:100%;height:100%;clip-path:ellipse(96% 100% at 50% 0%)}
    .landscape:focus-within{outline:3px solid var(--ink);outline-offset:-4px}
    .colophon{position:absolute;top:0;left:5cqw;background:var(--accent);color:var(--paper);
      display:flex;flex-direction:column;align-items:center;gap:1em;padding:1.35em .72em 1.05em;
      font-size:min(1.81cqw,2.95cqh);pointer-events:none;line-height:1;box-shadow:0 .2em .5em #37190017}
    .colophon span{writing-mode:vertical-rl;letter-spacing:-.038em;max-height:34cqh;overflow-wrap:anywhere;white-space:pre-line}
    .colophon svg{width:1.5em;height:1.5em;fill:none;stroke:currentColor;stroke-width:2}
    .poem{overflow:auto;scrollbar-width:thin;padding:2.9cqh 7cqw 2cqh;display:flex;flex-direction:column;align-items:center;
      text-align:center;gap:1.7cqh}
    .passage{margin-top:auto}
    h2,p{margin:0;overflow-wrap:anywhere;text-wrap:balance}
    h2{font-size:min(7.65cqw,11.35cqh);font-weight:420;letter-spacing:-.064em;line-height:.98}
    p{font-size:min(2.07cqw,3.35cqh);letter-spacing:-.02em;line-height:1.2;max-width:48ch;margin-top:1.3cqh}
    button{display:flex;align-items:center;gap:.77em;color:var(--accent);cursor:pointer;padding:.33em .15em;
      border:0;background:transparent;font-size:min(1.63cqw,2.59cqh);letter-spacing:-.025em;font-weight:560;
      margin-bottom:auto;text-wrap:balance;overflow-wrap:anywhere}
    button svg{flex:none;width:2.6em;stroke:currentColor;stroke-width:1.4;fill:none;transition:translate .26s}
    button:hover svg{translate:.35em}
    button:hover span{text-decoration:underline;text-underline-offset:.2em}
    @container (aspect-ratio < 1){
      .folio{grid-template-rows:56% 44%}
      .landscape{clip-path:ellipse(111% 100% at 50% 0%)}
      .colophon{font-size:min(4cqw,2.2cqh);padding:1.1em .6em .9em;gap:.7em}
      .poem{padding:3cqh 6cqw;gap:1.9cqh}
      h2{font-size:min(12.1cqw,8.5cqh);line-height:1.03}
      p{font-size:min(5.42cqw,3.4cqh);line-height:1.26;max-width:34ch;margin-top:2cqh}
      button{font-size:min(4.76cqw,2.95cqh);min-height:44px}
    }
    @container (min-aspect-ratio:1) and (max-aspect-ratio:6/5){
      h2{font-size:8.7cqw}
      p{font-size:2.54cqw}
      button{font-size:2.15cqw}
    }
  `)
  const imprint=String(p.imprint&&p.imprint!==meta.defaults.imprint?p.imprint:brandName)
  const folio=api.el('section',{class:'folio','aria-label':imprint},root)
  const landscape=api.el('div',{class:'landscape'},folio)
  const lens=api.part('snow-parasol',landscape,{images:p.images,paper:p.paper,ink:p.ink,accent:p.accent,
    places:passages.map(view=>view.title),duration:p.duration})
  const colophon=api.el('div',{class:'colophon'},folio)
  const stamp=api.svg('svg',{viewBox:'0 0 42 42','aria-hidden':true},colophon)
  api.svg('circle',{cx:21,cy:21,r:19},stamp)
  api.svg('path',{d:'M2 23Q12 11 22 22T40 23M4 28Q13 17 21 27T38 29M8 34Q14 24 20 32T32 36M22 18A6 6 0 1 1 32 19'},stamp)
  const publisher=api.el('span',{},colophon,imprint)
  if(imprint!==meta.brand){
    publisher.style.whiteSpace='nowrap'
    publisher.style.maxHeight='none'
    function fit(){
      publisher.style.fontSize=''
      const em=stamp.getBoundingClientRect().height/1.5
      const space=root.clientHeight*.34
      if(em&&space>0&&publisher.scrollHeight>space)publisher.style.fontSize=em*space/publisher.scrollHeight+'px'
    }
    api.resize(fit)
    root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  const poem=api.el('div',{class:'poem'},folio)
  const passage=api.el('div',{class:'passage','aria-live':'polite','aria-atomic':'true'},poem)
  const head=api.el('h2',{},passage)
  const body=api.el('p',{},passage)
  const link=api.el('button',{type:'button'},poem)
  const text=api.el('span',{},link)
  const arrow=api.svg('svg',{viewBox:'0 0 49 14','aria-hidden':true},link)
  api.svg('path',{d:'M0 7H47L39 1M47 7 39 13'},arrow)
  let current=-1,position=0,press=null,dragged=false
  function read(i){
    if(i===current)return
    current=i
    const entry=passages[i]
    head.textContent=entry.title
    head.style.fontSize=String(entry.title).length>22?'min(8cqw,7.3cqh)':''
    body.textContent=entry.observation
    text.textContent=entry.link
    arrow.style.transform=i?'rotate(180deg)':'none'
    arrow.style.order=i?'-1':'1'
    poem.scrollTop=0
  }
  function turn(t){
    position=t
    read(t>.43?1:0)
    const phase=api.reduced?1:Math.min(1,Math.abs(t-.43)/.16)
    passage.style.opacity=String(.62+.38*phase)
    passage.style.translate='0 '+((t>.43?1:-1)*.52*(1-phase))+'em'
  }
  function seek(t){lens.seek(t);turn(t)}
  function cross(i,byHand){
    const from=position
    if(from===i&&!byHand)return
    api.tween(Math.abs(i-from)*p.duration,t=>{
      const value=from+(i-from)*t*t*(3-2*t)
      if(!byHand)lens.seek(value)
      turn(value)
    })
    if(!byHand)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  api.on(landscape,'pointerdown',e=>{press=e.clientX;dragged=false},true)
  api.on(landscape,'pointermove',e=>{if(press!=null&&Math.abs(e.clientX-press)>5)dragged=true},true)
  api.on(landscape,'pointercancel',()=>{press=null;dragged=false},true)
  api.on(landscape,'select',e=>{
    if(dragged)turn(e.detail.index)
    else cross(e.detail.index,true)
    press=null;dragged=false
  })
  for(const name of ['keydown','pointerdown'])api.on(landscape,name,()=>api.stop(),true)
  api.on(link,'click',()=>cross(1-current,false))
  read(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
