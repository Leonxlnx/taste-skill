export const meta={
  id:'afterpaint-tearoff',title:'The colour tear-off',brand:'Afterpaint',kind:'layout',role:'ending',
  parts:['pigment-concordance'],ratio:1.55,tags:['exhibition','painting','CSS','palette','colour'],
  use:'Send a visitor away with three CSS colours drawn from paintings in the Cleveland Museum of Art.',
  interaction:'Pick Blue, Ochre or Green with the brush labels or the arrow keys. Copy the three custom properties together. A selectable sheet opens if the clipboard is unavailable.',
  defaults:{brandName:'Afterpaint',paper:'#f8f8f3',ink:'#1a2126',accent:'#a72f1c',font:'Fraunces, Georgia, serif',
    images:['@art/0','@art/4','@art/6'],artists:['Van Gogh','Cézanne','Maufra'],
    titles:['Adeline Ravoux','Mount Sainte-Victoire','The Cliffs at Beg-ar-Fry, Saint-Jean-du-Doigt'],
    colours:['Blue','Ochre','Green'],samples:[['#0b3346','#709bc0','#164654'],['#e3ae69','#d6975b','#ac673e'],['#80ad8c','#547553','#7c8621']],
    credit:'Paintings from the Cleveland Museum of Art',duration:3600}
}

function contrast(hex){
  const rgb=hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255)
  const [r,g,b]=rgb.map(c=>c<.04045?c/12.92:((c+.055)/1.055)**2.4)
  return .2126*r+.7152*g+.0722*b>.179?'#000000':'#ffffff'
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .desk{position:absolute;inset:0;font:500 min(1.38cqw,2.38cqh)/1.2 'DM Sans',Arial,sans-serif;letter-spacing:-.03em}
    .mast{position:absolute;inset:3% 35.8% 79% 4.1%;display:flex;align-items:center;gap:3.3cqw}
    .imprint{flex:none;display:flex;align-items:center;gap:.12em;font-size:min(5.2cqw,8.85cqh);font-weight:770;
      line-height:.97;letter-spacing:-.086em}
    .imprint svg{display:block;width:1em;height:1.13em}
    .source{margin:0;max-width:14.5em;text-wrap:balance;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
    .art{position:absolute;inset:21% 33.25% 4.4% 2.85%}
    .stub{position:absolute;inset:0 0 0 68.3%;display:grid;grid-template-rows:repeat(3,1fr) 21%;isolation:isolate;
      background:var(--ink);mask:radial-gradient(circle at 0 50%,transparent 0 .39cqw,#000 .42cqw) 0 0 / 100% 1.47cqw}
    .swatch{padding:1cqh 3.1cqw 2.6cqh;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;
      gap:.38em;min-width:0;height:100%;overflow:hidden}
    .work{line-height:1.18;max-width:100%;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
    .value{font-size:min(4.35cqw,7.64cqh);font-weight:510;letter-spacing:-.073em;line-height:1.08;white-space:nowrap}
    .save{display:flex;align-items:center;justify-content:space-between;gap:.3em;padding:0 3cqw 0 3.1cqw;cursor:pointer;
      background:var(--ink);color:var(--paper);border:0;font-size:min(2.84cqw,5.25cqh);font-weight:560;letter-spacing:-.065em;line-height:1}
    .save svg{width:1.26em;height:1.26em;flex:none}
    .save:hover span{text-decoration:underline;text-underline-offset:.17em;text-decoration-thickness:.04em}
    .save:focus-visible{outline-offset:-10px}
    .manual{position:absolute;inset:0;display:flex;align-items:flex-start;justify-content:center;flex-direction:column;
      background:var(--ink);color:var(--paper);gap:2.5cqh;padding:2cqh 2.6cqw 2cqh 3.3cqw}
    .manual[hidden]{display:none}
    .manual p{font-size:min(2.5cqw,4.2cqh);line-height:1.13;letter-spacing:-.048em;margin:0}
    textarea{width:100%;height:13em;max-height:46%;font:400 min(1.06cqw,2.14cqh)/1.55 'IBM Plex Mono',monospace;
      color:var(--ink);background:var(--paper);padding:1em .74em;overflow:auto;resize:none;border:0;border-radius:0}
    .done{background:transparent;color:inherit;padding:.45em 0;cursor:pointer;border:0;font-weight:650;font-size:1.2em;text-decoration:underline;text-underline-offset:.2em}
    @container(max-aspect-ratio:6/5){
      .desk{font-size:min(3.55cqw,2.14cqh)}
      .mast{inset:1.9% 5% 88.9%;justify-content:space-between;gap:5cqw}
      .imprint{font-size:min(8.35cqw,6.45cqh)}
      .source{width:43%;font-size:min(3.14cqw,2cqh);line-height:1.13}
      .art{inset:12.3% 0 30%}
      .stub{inset:71% 0 0;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:62% 38%;
        mask:radial-gradient(circle at 50% 0,transparent 0 .9cqw,#000 1cqw) 0 0 / 3.4cqw 100%}
      .swatch{padding:2cqh 2.6cqw;gap:.65em}
      .work{-webkit-line-clamp:3;font-size:min(3.26cqw,2cqh);letter-spacing:-.025em}
      .value{font-size:min(6.08cqw,4.8cqh)}
      .save{grid-column:1/-1;padding:0 6cqw;font-size:min(7.5cqw,5cqh)}
      .manual{display:grid;grid-template-columns:1fr 54%;grid-template-rows:1fr auto;gap:.9cqh 3cqw;padding:2.5cqh 4cqw 2cqh;align-items:center}
      .manual p{font-size:min(4.65cqw,3.8cqh)}
      textarea{grid-area:1/2/3/3;height:100%;max-height:100%;font-size:min(3.1cqw,1.8cqh);padding:.6em}
      .done{justify-self:start}
    }
    @container(min-aspect-ratio:11/5){
      .mast{gap:4cqw}.art{inset:21% 37% 3% 6%}
    }
  `)
  const fallback=meta.defaults
  // Artist and work labels belong to image slots. Never fill a cleared slot with demo attribution.
  const labels=key=>fallback[key].map((_,i)=>String(p[key]?.[i]??'').trim())
  const artists=labels('artists'),titles=labels('titles')
  const colours=fallback.colours.map((v,i)=>String(p.colours?.[i]||v))
  const samples=fallback.samples.map((row,i)=>row.map((v,j)=>{
    const value=p.samples?.[i]?.[j]
    return typeof value==='string'&&/^#[a-f\d]{6}$/i.test(value)?value.toLowerCase():v
  }))
  const ids=new Set()
  const properties=artists.map((a,i)=>{
    const word=a.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,36)||'paint'
    let name=word,suffix=i+1
    while(ids.has(name))name=word+'-'+suffix++
    ids.add(name)
    return '--'+name
  })
  const desk=api.el('div',{class:'desk'},root)
  const mast=api.el('header',{class:'mast'},desk)
  const brand=api.el('div',{class:'imprint'},mast)
  const stamp=api.svg('svg',{viewBox:'0 0 99 108','aria-hidden':true},brand)
  const stamps=[[-14,'#0b3346'],[10,'#b56322'],[34,'#537457']]
  const blades=stamps.map(([angle,fill])=>api.svg('path',{
    d:'M29 96Q20 77 19 50L17 12L27 17L31 7L37 15L46 4L54 57Q59 81 47 97Q37 106 29 96Z M29 84A7 7 0 1 0 43 84A7 7 0 1 0 29 84',
    fill,transform:'rotate('+angle+' 36 84)','fill-rule':'evenodd'
  },stamp))
  const imprint=api.el('span',{},brand,brandName)
  if(brandName!==meta.brand){
    // Leave the neighbouring source credit its original column.
    const breaks=Array.from(brandName.matchAll(/\s+/g),m=>m.index)
    const cut=breaks.sort((a,b)=>Math.abs(a-brandName.length/2)-Math.abs(b-brandName.length/2))[0]
    imprint.style.whiteSpace='pre'
    if(cut&&brandName.length>11)imprint.textContent=brandName.slice(0,cut)+'\n'+brandName.slice(cut).trimStart()
    const fit=()=>{
      brand.style.fontSize=''
      const em=stamp.getBoundingClientRect().width
      const share=root.clientWidth<=1.2*root.clientHeight?.50:.58
      const scale=Math.min(1,mast.clientWidth*share/Math.max(1,brand.scrollWidth),mast.clientHeight*.96/Math.max(1,brand.scrollHeight))
      if(em&&scale>0&&scale<1)brand.style.fontSize=em*scale+'px'
    }
    api.resize(fit)
    root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  api.el('p',{class:'source'},mast,p.credit)
  const art=api.el('div',{class:'art'},desk)
  const study=api.part('pigment-concordance',art,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,
    images:p.images,artists:artists.filter(Boolean).map(a=>a.slice(0,21)),colours,samples,duration:p.duration})
  const tail=api.el('section',{class:'stub','aria-label':'Takeaway palette'},desk)
  const swatches=titles.map((title,i)=>{
    const label=[artists[i],title].filter(Boolean).join(' — ')
    const block=api.el('div',{class:'swatch',title:label||null},tail)
    api.el('span',{class:'work'},block,title)
    const value=api.el('span',{class:'value'},block)
    return {block,value}
  })
  const save=api.el('button',{class:'save',type:'button'},tail)
  const response=api.el('span',{'aria-live':'polite'},save,'Copy CSS')
  const icon=api.svg('svg',{viewBox:'0 0 42 42',stroke:'currentColor','stroke-width':2.6,fill:'none','aria-hidden':true},save)
  const line=api.svg('path',{},icon)
  const manual=api.el('div',{class:'manual',hidden:''},tail)
  api.el('p',{},manual,'Copy the selected CSS to keep this palette.')
  const box=api.el('textarea',{'aria-label':'CSS custom properties',readonly:'',spellcheck:'false'},manual)
  const done=api.el('button',{class:'done',type:'button'},manual,'Done')
  let selected=-1,revision=0
  function state(copied){
    response.textContent=copied?'CSS copied':'Copy CSS'
    line.setAttribute('d',copied?'M4 23L15 34L38 8':'M12 12H38V38H12ZM29 7V4H4V29H7')
  }
  function close(focus){
    manual.hidden=true;save.inert=false
    if(focus)save.focus({preventScroll:true})
  }
  function choose(index){
    if(index===selected||!samples[index])return
    const focused=!manual.hidden&&manual.contains(root.getRootNode().activeElement)
    selected=index;revision++;close(focused);state(false)
    swatches.forEach(({block,value},i)=>{
      const hex=samples[index][i]
      block.style.backgroundColor=hex
      block.style.color=contrast(hex)
      value.textContent=hex.toUpperCase()
      blades[i].setAttribute('fill',hex)
    })
    box.value=':root {\n'+samples[index].map((c,i)=>'  '+properties[i]+': '+c+';').join('\n')+'\n}'
  }
  api.on(save,'click',async()=>{
    const job=++revision
    try{
      await root.ownerDocument.defaultView.navigator.clipboard.writeText(box.value)
      if(!api.signal.aborted&&job===revision)state(true)
    }catch{
      if(api.signal.aborted||job!==revision)return
      manual.hidden=false;save.inert=true
      box.focus({preventScroll:true});box.select()
    }
  })
  api.on(done,'click',()=>close(true))
  api.on(manual,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();close(true)}})
  api.on(art,'select',e=>{api.stop();choose(e.detail?.index)})
  for(const name of ['keydown','pointerdown'])api.on(art,name,()=>api.stop(),true)
  function seek(t){
    study.seek(t)
    choose(t<=.133?0:t<=.673?1:2)
  }
  choose(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
