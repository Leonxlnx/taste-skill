export const meta = {
  id:'on-loan',title:'On Loan',brand:'On Loan',kind:'layout',role:'chooser',parts:['proof-table'],
  tags:['art library','reproductions','framing','museum'],
  use:'Choose a museum reproduction from a moving print drawer and try it at its original proportions in three frames.',
  interaction:'Pull the prints in any direction or use the arrow keys. Tap any painting, or press Enter for the central one. Try a frame finish, then return to the same point in the drawer.',
  ratio:1.55,
  defaults:{
    brandName:'On Loan',
    paper:'#591335',ink:'#F9E8ED',accent:'#FFB6D7',ground:'#DDDDD5',
    font:'Instrument Serif, Georgia, serif',duration:3900,
    images:Array.from({length:10},(_,i)=>'@art/'+i),
    works:[
      ['Adeline Ravoux','Vincent van Gogh','1890'],
      ['Corn Fields','Félix Vallotton','1900'],
      ['Water Lilies (Agapanthus)','Claude Monet','c. 1915–26'],
      ['Reading','Berthe Morisot','1873'],
      ['Mount Sainte-Victoire','Paul Cezanne','c. 1904'],
      ['Fight Between a Tiger and a Buffalo','Henri Rousseau','1908'],
      ['The Cliffs at Beg-ar-Fry, Saint-Jean-du-Doigt','Maxime Maufra','1895'],
      ['Portrait of Renoir','Frédéric Bazille','1867'],
      ['Spring Flowers','Claude Monet','1864'],
      ['The Red Kerchief','Claude Monet','c. 1868–73']
    ]
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .ol{position:absolute;inset:0;isolation:isolate;--edge:28%;--ease:cubic-bezier(.15,.83,.21,1);--small:clamp(14px,1.3cqw,22px);--sans:"DM Sans",Arial,sans-serif}
    .table{position:absolute;inset:0 0 auto;width:100%;height:calc(104% - var(--edge))}
    .jacket{position:absolute;bottom:0;left:0;width:100%;height:var(--edge);filter:drop-shadow(0 -3px 4px #18081023) drop-shadow(0 -13px 15px #1f001426);transition:transform .55s var(--ease)}
    .stock{position:absolute;inset:0;width:100%;height:100%;fill:var(--paper)}
    .logo{position:absolute;left:3.3%;top:54%;width:44%;height:80%;transform:translateY(-50%);color:var(--ink);display:block}
    .logo text{font:400 134px var(--font);letter-spacing:-4.8px;fill:currentColor}
    button{background:transparent;cursor:pointer;border:0;padding:0;display:inline-flex;align-items:center;justify-content:center;min-height:44px;font:550 var(--small)/1.16 var(--sans);letter-spacing:-.03em;touch-action:manipulation}
    .ticket{position:absolute;right:3.3%;width:39.7%;height:75%;top:53%;transform:translateY(-50%);display:flex;align-items:center;text-align:left;justify-content:flex-start;gap:2.1cqw}
    .sample{position:relative;display:grid;place-items:center;flex:0 0 min(10.3cqw,15cqh);height:83%;transform:rotate(-5deg);transition:transform .42s var(--ease)}
    .sample img{display:block;position:absolute;max-width:100%;max-height:100%;border:clamp(3px,.41cqw,7px) solid #fbf8f2;box-shadow:0 1px 3px #1f000844,0 6px 12px #1f000830}
    .slip{display:flex;flex-direction:column;align-items:flex-start;min-width:0;gap:.22em}
    .work,.artist{display:block;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .work{font:400 clamp(24px,3.55cqw,6.8cqh)/1.1 var(--font);letter-spacing:-.026em}
    .artist{font-weight:420}
    .hang{display:inline-flex;align-items:center;gap:.5em;color:var(--accent);margin-top:clamp(6px,1.9cqh,20px)}
    .hang svg{width:1.45em;height:1.25em;display:block;transition:transform .3s var(--ease)}
    .room{position:absolute;inset:0;visibility:hidden;opacity:0;background:linear-gradient(112deg,#ffffff33,#1d140b16),var(--ground);color:#271e1e;transition:opacity .5s var(--ease),visibility 0s .5s;overflow:hidden}
    .sun{position:absolute;left:-9%;width:82%;height:126%;top:-12%;transform:skewX(-26deg);filter:blur(max(7px,1.65cqmin));opacity:.58;background:linear-gradient(to right,#fff9,transparent 83%);pointer-events:none}
    .sun::before{position:absolute;inset:0;content:"";background:linear-gradient(to right,transparent 28%,#4c38161c 28% 35%,transparent 35% 63%,#4c381621 63% 67%,transparent 67%),linear-gradient(to bottom,transparent 39%,#4c381619 39% 45%,transparent 45%)}
    .room::after{position:absolute;inset:71% 0 0;content:"";background:linear-gradient(transparent,#00000008);pointer-events:none}
    .mount{position:absolute;left:50%;top:44%;transform:translate(-50%,-44%) perspective(1000px) rotateX(10deg) scale(.8);transition:transform .67s var(--ease);padding:clamp(5px,1.2cqmin,15px);background:repeating-linear-gradient(86deg,#38210a12 0 1px,transparent 1px 3px),var(--finish);box-shadow:inset 0 2px 2px #fff3,inset 0 -2px 2px #0003,1px 2px 0 #34281d,2px 4px 0 #34281d,4px 7px 4px #2417066b,10px 15px 25px #21130938,16px 21px 55px #251d1024}
    .rag{display:grid;place-content:center;position:relative;background:#f8f6ef;padding:4.7cqmin;box-shadow:inset 1px 3px 7px #260d0130}
    .rag img{width:var(--w);height:var(--h);display:block;box-shadow:0 1px #fff,0 -1px #47291e1a}
    .rag:after{position:absolute;inset:0;content:"";pointer-events:none;background:linear-gradient(120deg,#fff1,transparent 48%,#fff1 48%,transparent 65%)}
    .frame-controls{position:absolute;left:4%;right:4%;bottom:3.5%;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:3%;z-index:1}
    .legend{min-width:0;justify-self:start;max-width:100%;font:400 var(--small)/1.3 var(--sans);letter-spacing:-.03em}
    .legend .work{font-size:clamp(21px,2.1cqw,36px);line-height:1.13;white-space:normal;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow-wrap:anywhere}
    .legend .artist{font-size:.87em}
    .finishes{display:flex;gap:1.2em;align-items:center;font-size:var(--small)}
    .choice{gap:.4em;font-weight:480}
    .choice::before{content:"";width:.9em;height:.9em;background-color:var(--wood);display:block}
    .choice[aria-pressed=true]{text-decoration:underline;text-underline-offset:.34em}
    .back{justify-self:end;gap:.48em}
    .back svg{width:1.5em;height:1.3em;rotate:180deg}
    .framed .room{visibility:visible;opacity:1;transition-delay:0s}
    .framed .jacket{transform:translateY(112%)}
    .framed .mount{transform:translate(-50%,-50%) scale(1)}
    @media(hover:hover){
      .ticket:hover .sample{transform:translateY(-5%) rotate(2deg)}
      .ticket:hover .hang svg{transform:translateX(21%)}
      .back:hover,.choice:hover{text-decoration:underline;text-underline-offset:.34em}
    }
    @container(max-aspect-ratio: 6/5){
      .ol{--edge:26%}
      .ticket{width:46%;right:2.8%}.sample{flex-basis:10cqw}
      .work{font-size:3.7cqw}
      .frame-controls{grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto;gap:.6cqh;bottom:2.5%}
      .finishes{grid-column:1/-1;grid-row:1;justify-self:center;gap:2em}
      .mount{top:41%}
    }
    @container(max-aspect-ratio: 4/5){
      .ol{--edge:36%;--small:clamp(13px,3.8cqw,18px)}
      .table{top:-8%;height:84%;width:128%;left:-14%}
      .ol:has(.table:focus-within):not(:active):after{position:absolute;inset:4px 4px 36%;content:"";outline:2px solid var(--paper);pointer-events:none}
      .jacket{background:linear-gradient(to bottom,transparent 62%,var(--paper) 62%)}
      .stock{height:64%}
      .logo{left:10%;width:80%;height:44%;top:28%}
      .ticket{left:6.5%;width:87%;height:44%;top:75%;gap:5.5cqw}
      .sample{flex-basis:23cqw;height:83%}
      .slip{gap:.1em}
      .work{font-size:min(7cqw,4.35cqh)}
      .hang{margin-top:1cqh}
      .frame-controls{left:5%;right:5%;gap:1.4cqh 4cqw}
      .finishes{gap:7cqw}
      .legend .work{font-size:clamp(21px,5.1cqw,32px)}
    }
    @container(max-height:460px) and (min-aspect-ratio: 1/1){
      .ol{--edge:32%;--small:12px}
      .work{font-size:min(3.6cqw,6.2cqh)}
      .hang{margin-top:4px}
      .frame-controls{bottom:1.7%}
      .legend .work{font-size:17px}
      .mount{top:40%}
    }
  `)
  const stage=api.el('div',{class:'ol'},root)
  stage.style.setProperty('--ground',p.ground)
  const host=api.el('div',{class:'table'},stage)
  const jacket=api.el('div',{class:'jacket'},stage)
  const stock=api.svg('svg',{class:'stock',viewBox:'0 0 1200 240',preserveAspectRatio:'none','aria-hidden':'true'},jacket)
  api.svg('path',{d:'M0 0H531Q537 0 541 6C555 32 566 38 600 38S645 32 659 6Q663 0 669 0H1200V240H0Z'},stock)
  const logo=api.svg('svg',{class:'logo',viewBox:'0 0 377 119',role:'img','aria-label':brandName},jacket)
  const imprint=api.svg('text',{x:0,y:107,textLength:371,lengthAdjust:'spacingAndGlyphs'},logo,brandName)
  if(brandName!==meta.brand){
    const fitName=()=>{
      imprint.removeAttribute('textLength')
      const box=imprint.getBBox()
      if(!box.width||!box.height){imprint.setAttribute('textLength',371);return}
      const scale=Math.min(1,369/box.width,113/box.height)
      const x=188.5-(box.x+box.width/2)*scale,y=59.5-(box.y+box.height/2)*scale
      imprint.setAttribute('transform','translate('+x+' '+y+') scale('+scale+')')
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  const ticket=api.el('button',{class:'ticket',type:'button'},jacket)
  const sample=api.el('img',{alt:'',draggable:'false'},api.el('span',{class:'sample'},ticket))
  const slip=api.el('span',{class:'slip'},ticket)
  const title=api.el('span',{class:'work'},slip)
  const artist=api.el('span',{class:'artist'},slip)
  const hang=api.el('span',{class:'hang'},slip,'Try a frame')
  function arrow(parent){
    const icon=api.svg('svg',{viewBox:'0 0 27 22','aria-hidden':'true'},parent)
    api.svg('path',{d:'M1 11H25M15 1L25 11 15 21',fill:'none',stroke:'currentColor','stroke-width':1.7},icon)
  }
  arrow(hang)
  const room=api.el('div',{class:'room',role:'group','aria-label':'Frame preview'},stage)
  api.el('div',{class:'sun'},room)
  const frame=api.el('div',{class:'mount'},room)
  const reproduction=api.el('img',{alt:'',draggable:'false'},api.el('div',{class:'rag'},frame))
  const controls=api.el('div',{class:'frame-controls'},room)
  const legend=api.el('div',{class:'legend'},controls)
  const current=api.el('span',{class:'work'},legend)
  const credit=api.el('span',{class:'artist'},legend)
  const finishes=api.el('div',{class:'finishes',role:'group','aria-label':'Frame finish'},controls)
  const woods=[['Walnut','#664125'],['Ash','#c8ae83'],['Ink','#201e1c']]
  let finish=0
  const options=woods.map(([name,color],i)=>{
    const btn=api.el('button',{type:'button',class:'choice'},finishes,name)
    btn.style.setProperty('--wood',color)
    api.on(btn,'click',()=>choose(i))
    return btn
  })
  const back=api.el('button',{class:'back',type:'button'},controls)
  arrow(back)
  api.el('span',{},back,'Back to prints')
  function choose(i){
    finish=i
    frame.style.setProperty('--finish',woods[i][1])
    options.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  }
  choose(0)
  let w=1,h=1,active=0,framed=false
  const images=(p.images||[]).filter(Boolean)
  const work=i=>p.works?.[i]||['Untitled print',brandName,'']
  function caption(i){
    const [name,maker,date]=work(i)
    return [name,[maker,date].filter(Boolean).join(', ')]
  }
  function display(i){
    active=i
    if(!images[i])return
    sample.src=images[i]
    const [name,maker]=caption(i)
    title.textContent=name
    artist.textContent=maker
    ticket.setAttribute('aria-label','Try a frame for '+name+' by '+maker)
  }
  function fit(){
    const ratio=reproduction.naturalWidth/Math.max(1,reproduction.naturalHeight)||1
    const width=Math.min(w-.23*Math.min(w,h),h*(w/h<=1.2?.62:.72)*ratio-.118*Math.min(w,h)*ratio)
    frame.style.setProperty('--w',Math.max(1,width)+'px')
    frame.style.setProperty('--h',Math.max(1,width/ratio)+'px')
  }
  api.on(reproduction,'load',fit)
  api.resize((width,height)=>{w=width;h=height;fit()})
  function view(i){
    if(!images[i])return
    drawer.stop()
    const [name,maker]=caption(i)
    reproduction.src=images[i]
    reproduction.alt=name+' · '+maker
    current.textContent=name
    credit.textContent=maker
    fit()
    framed=true
    host.inert=jacket.inert=true
    room.inert=false
    stage.classList.add('framed')
    options[finish].focus({preventScroll:true})
  }
  function close(focus){
    framed=false
    room.inert=true
    host.inert=jacket.inert=false
    stage.classList.remove('framed')
    if(focus)ticket.focus({preventScroll:true})
  }
  close(false)
  // The panorama repeats on both axes. Space duplicate impressions apart,
  // including across the seams and along the diagonals visible on a phone.
  const sheet=images.length===10?[
    [3,8,4,0,5,2,6,1,0],
    [1,9,6,1,7,9,3,4,2],
    [3,5,2,3,4,0,7,9,6],
    [8,7,0,8,6,1,8,5,4],
    [1,2,9,5,3,4,6,2,0],
    [9,4,1,0,9,7,3,5,6],
    [5,6,7,2,8,1,4,8,7]
  ]:undefined
  api.on(host,'tablechange',e=>display(e.detail.index))
  api.on(host,'tablepick',e=>{e.preventDefault();view(e.detail.index)})
  const drawer=api.part('proof-table',host,{...p,images,sheet,paper:p.ground,scale:1.13,defocus:1.17})
  api.on(ticket,'click',()=>view(active))
  api.on(back,'click',()=>close(true))
  api.on(room,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();close(true)}})
  function seek(t){if(framed)close(false);drawer.seek(t)}
  function play(){if(framed)close(false);drawer.play()}
  return {seek,play}
}
