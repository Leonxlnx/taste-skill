export const meta={
  id:'how-long-is-a-crossing',title:'How long is a crossing?',kind:'layout',brand:'Longhand',role:'opening',
  parts:['loose-proof'],ratio:1.6,tags:['visual essay','woodblock','Hiroshige','bridge','reading'],
  use:'Open an illustrated essay on the pace of a river crossing. The cover enlarges one passage of the print. The first spread restores the margins.',
  interaction:'Press the illustration or Read the essay to lift the cover. Scroll the essay to the end and press Close or Escape to see the detail again.',
  defaults:{
    paper:'#f4f6ed',ink:'#152c32',accent:'#982f1c',font:'Newsreader, Georgia, serif',brandName:'Longhand',
    images:['@woodcut/1'],title:'How long is a crossing?',actions:['Read the essay','Close'],
    credit:'Utagawa Hiroshige, Sudden Shower over Shin-Ōhashi Bridge and Atake. Cleveland Museum of Art.',
    description:'Travellers crossing a wooden bridge in rain. A single figure stands on a raft further out on the river.',
    paragraphs:[
      'I try to follow the two people in red and green. They have very little bridge left. A few more steps and they will be out of the picture.',
      'Just as I get them to the edge, I see the raft. It comes so close to the brim of the umbrella higher up the bridge that I want to put a finger in the gap. I follow the raft back across the water to the figure with the pole. My two travellers are still here.',
      'The title of this woodblock print by Utagawa Hiroshige calls the shower sudden. It takes me a while to see how much time there is in it.',
      'Look at the underside of the bridge. The dark posts come down in pairs. A diagonal brace goes one way, another comes back to meet it. I can count my way along quite steadily until I reach the legs above. There the beat falls to pieces.',
      'The pair under the pale umbrella have a small problem to solve. Each has a stride of their own. The patch of dry ground, if there is one, moves at a single speed.'
    ],duration:1490
  }
}

function imprint(api,host,name){
  const mark=api.el('div',{class:'logotype'},host)
  const type=api.el('span',{},mark,name)
  const pen=api.svg('svg',{viewBox:'0 0 170 15',fill:'none','aria-hidden':'true'},mark)
  api.svg('path',{d:'M3 9C31 7 125 -2 163 4C174 6 129 9 98 11C77 12 69 14 92 13L145 12',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round'},pen)
  function fit(){
    type.style.fontSize=''
    if(!mark.clientWidth||type.offsetWidth<=mark.clientWidth)return
    const base=parseFloat(host.ownerDocument.defaultView.getComputedStyle(type).fontSize)
    type.style.fontSize=(base*mark.clientWidth/type.offsetWidth)+'px'
  }
  api.resize(fit)
  host.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
}

export function mount(root,p,api){
  const {el,svg}=api
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .journal{position:absolute;inset:0;container:volume / size;--ground:var(--paper);--type:var(--ink);--red:var(--accent);--hand:var(--font)}
    .press,.cover,.inside{position:relative;width:100%;height:100%;overflow:hidden}
    .cover,.inside{font-family:var(--hand);color:var(--type);background:var(--ground)}
    .cover{cursor:pointer;isolation:isolate}
    .detail{position:absolute;left:-5.5%;top:-5%;width:111%;height:109%;object-fit:cover;object-position:50% 60%;z-index:-2}
    .cover::after{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(to bottom,color-mix(in srgb,var(--ground) 82%,transparent),color-mix(in srgb,var(--ground) 56%,transparent) 17%,transparent 34%)}
    .opening{height:27%;padding-top:2.5cqh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.8cqh}
    .logotype{position:relative;text-align:center;align-self:center;justify-self:center;line-height:1;width:min(42cqw,65cqh);font-family:Newsreader,Georgia,serif;font-style:italic;font-weight:720;letter-spacing:-.061em}
    .logotype span{display:inline-block;width:max-content;white-space:nowrap;letter-spacing:-.061em}
    .logotype svg{position:absolute;bottom:.03em;left:50%;transform:translate(-50%,41%);width:3.88em;height:auto;color:var(--red)}
    .logotype{font-size:min(3.35cqw,5.1cqh)}
    h1{width:93%;margin:0;font-size:min(9.8cqw,15cqh);line-height:1.03;letter-spacing:-.069em;font-weight:385;text-align:center;text-wrap:balance;overflow-wrap:anywhere}
    .turn{appearance:none;position:absolute;bottom:0;left:50%;transform:translateX(-50%);border:0;background:var(--ground);color:var(--type);padding:.8em 1.5em .9em;min-height:44px;min-width:10em;max-width:85%;display:flex;align-items:center;justify-content:center;gap:.92em;cursor:pointer;font:550 min(1.55cqw,2.52cqh)/1.12 'DM Sans',Arial,sans-serif;letter-spacing:-.034em}
    .turn span{overflow-wrap:anywhere}
    .turn svg{color:var(--red);width:2.25em;flex:none;transition:translate .24s ease}
    .turn:focus-visible{outline-offset:-5px}
    @media(prefers-reduced-motion:no-preference){.turn:hover svg{translate:.25em 0}}
    .turn[aria-expanded=true] svg{rotate:180deg}
    .inside{display:grid;grid-template-columns:45% minmax(0,1fr);gap:6.4%;padding:5.5cqh 6.8cqw 9.5cqh}
    figure{height:100%;margin:0;min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:1.5cqh}
    figure img{display:block;width:100%;height:100%;min-height:0;object-fit:contain}
    figcaption{font:460 clamp(13px,min(1.07cqw,1.9cqh),19px)/1.35 'DM Sans',Arial,sans-serif;letter-spacing:-.012em;max-width:49ch;margin:auto;text-align:center;text-wrap:balance;overflow-wrap:anywhere}
    article{overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--red) transparent;font-size:clamp(19px,min(1.91cqw,3.15cqh),40px);font-weight:420;letter-spacing:-.018em;line-height:1.35;overflow-wrap:anywhere;padding:.65em 1.6cqw 1.6em .1em}
    article p{margin:0 0 .94em;text-wrap:pretty}
    article p:first-of-type::first-letter{float:left;font-size:4.15em;color:var(--red);line-height:.75;padding:.057em .09em 0 0;font-weight:500}
    @container volume (aspect-ratio < 11/10){
      .logotype{font-size:min(7cqw,5.35cqh);width:71%}
      .opening{padding-top:2.8cqh;height:29%;gap:2.7cqh}
      .detail{object-position:46% 56%}
      h1{font-size:min(14.55cqw,10cqh);line-height:.95;width:92%}
      .cover::after{background:linear-gradient(to bottom,var(--ground),color-mix(in srgb,var(--ground) 83%,transparent) 15%,transparent 41%)}
      .turn{font-size:clamp(15px,min(4.5cqw,2.95cqh),25px)}
      .inside{display:block;padding:0 0 8.5cqh;overflow-y:auto;scrollbar-width:thin}
      article{overflow:visible;font-size:clamp(18px,min(5.35cqw,3.2cqh),28px);padding:6.8cqh 7.3cqw 1.1em}
      figure{height:auto;max-width:85%;margin:auto}
      figure img{height:auto;max-height:73cqh}
    }
    @container volume (min-aspect-ratio:11/10) and (max-height:490px){
      .turn{font-size:14px}.inside{padding-bottom:14cqh}article{font-size:17px}
    }
  `)
  const spread=el('div',{class:'journal'},root)
  const host=el('div',{class:'press'},spread)
  const cover=el('div',{class:'cover'})
  const picture=el('img',{src:p.images?.[0],alt:p.description,class:'detail',draggable:false},cover)
  const top=el('div',{class:'opening'},cover)
  imprint(api,top,brandName)
  const title=el('h1',{},top,p.title)
  const inside=el('div',{class:'inside',role:'region','aria-label':p.title})
  const story=el('article',{'aria-label':p.title},inside)
  for(const copy of p.paragraphs||[])el('p',{},story,copy)
  const art=el('figure',{},inside)
  el('img',{src:p.images?.[0],alt:p.description,draggable:false},art)
  el('figcaption',{},art,p.credit)
  const lift=api.transition('loose-proof',host,cover,inside,{paper:p.paper,ink:p.ink,accent:p.paper,font:p.font,duration:p.duration})
  const turn=el('button',{class:'turn',type:'button'},spread)
  const label=el('span',{},turn)
  const arrow=svg('svg',{viewBox:'0 0 56 26',fill:'none','aria-hidden':true},turn)
  svg('path',{d:'M1 14Q27 11 53 13M37 2Q43 10 54 13Q46 15 38 24',stroke:'currentColor','stroke-width':2.2,'stroke-linecap':'round'},arrow)
  let current=0,target=0,state=-1
  function fit(w,h){
    const tall=w/h<1.1
    story.tabIndex=tall?-1:0
    inside.tabIndex=tall?0:-1
    if(tall)inside.appendChild(art)
    else inside.insertBefore(art,story)
    title.style.fontSize=''
    if(!w||!h)return
    const max=h*(tall?.192:.159)
    const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(title).fontSize)
    for(let i=1;i<=16&&title.scrollHeight>max;i++)title.style.fontSize=size*.925**i+'px'
    const ratio=w/h
    picture.style.objectPosition=ratio>2?'50% 62%':tall?'46% 56%':'50% 60%'
  }
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit(root.clientWidth,root.clientHeight)})
  function draw(t){
    current=t
    lift.seek(t)
    const n=Number(t>=.5)
    if(n===state)return
    state=n
    label.textContent=p.actions?.[n]||meta.defaults.actions[n]
    turn.setAttribute('aria-expanded',String(!!n))
  }
  function move(to,keyboard=false){
    const from=current
    target=to
    api.tween(Math.abs(to-from)*p.duration,t=>{
      draw(from+(to-from)*t)
      if(keyboard&&t===1&&to===1)(inside.tabIndex===0?inside:story).focus({preventScroll:true})
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index:to},bubbles:true,composed:true}))
  }
  api.on(cover,'click',()=>move(1))
  api.on(turn,'click',e=>move(1-target,e.detail===0))
  api.on(spread,'keydown',e=>{
    if(e.key==='Escape'&&current>0){e.preventDefault();turn.focus({preventScroll:true});move(0)}
  })
  draw(0)
  return {seek(t){target=Number(t>=.5);draw(t)},play(){target=1;api.tween(p.duration,draw)},destroy(){api.stop()}}
}
