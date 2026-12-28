export const meta={
  id:'glass-register',title:'The Glass Register',kind:'layout',role:'gallery',
  brand:'The Glass Register',parts:['ruler-index'],ratio:1.55,
  tags:['decorative arts','Tiffany','museum','archive','glass'],
  use:'Locate five natural motifs in glass from the Cleveland Museum of Art. Compare a close crop with the whole object and its museum record.',
  interaction:'Move along the index or tap a name. The arrow keys choose an object too. Press the lit detail for the full photograph and record. Press again or use Escape to return.',
  defaults:{brandName:'The Glass Register',
    paper:'#070908',ink:'#F8F6EA',accent:'#DBF09D',font:'"Newsreader", Georgia, serif',duration:3960,
    images:[2,8,5,4,6].map(i=>'@studio/'+i),
    items:['Daffodil','Nautilus','Poppy','Mushroom','Grape vine'],
    titles:['Daffodil Table Lamp','Nautilus Reading Lamp','Poppy Inkwell','Mushroom Night Lamp','Grape Trellis Hanging Shade'],
    dates:['c. 1910–13','c. 1899–1902','c. 1898–1906','c. 1896–1902','c. 1905–10'],
    makers:['Tiffany Studios','Tiffany Glass & Decorating Company','Clara Wolcott Driscoll, Tiffany Glass & Decorating Company and Tiffany Studios','Tiffany Glass & Decorating Company and Tiffany Studios','Tiffany Studios'],
    sources:Array(5).fill('Cleveland Museum of Art'),
    credits:['Bequest of Charles Maurer, 2018.263','Bequest of Virginia Hubbell, 1997.298','Bequest of Charles Maurer, 2018.289','Bequest of Charles Maurer, 2018.288','Bequest of Charles Maurer, 2018.270']
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .ledger{position:absolute;inset:0;isolation:isolate}
    .nameplate{position:absolute;inset:5% auto auto 4.2%;display:flex;align-items:center;gap:.45em;z-index:3;pointer-events:none;
      font:500 min(2.4cqw,4.35cqh)/1 'DM Sans',Arial,sans-serif;letter-spacing:-.052em}
    .nameplate svg{width:1.6em;height:1.6em;color:var(--accent)}
    .register{position:absolute;left:1%;width:min(55%,102cqh);height:83%;top:13%;z-index:2;
      transition:opacity .28s,translate .52s cubic-bezier(.15,.83,.3,1)}
    .study{position:absolute;top:0;right:0;width:58%;height:100%;appearance:none;display:block;
      border:none;padding:0;background:transparent;overflow:hidden;cursor:zoom-in;outline-offset:-5px}
    .study:focus-visible{outline:2px solid var(--accent)}
    .lantern{position:absolute;inset:0;mask-image:linear-gradient(to right,transparent 0%,black 29%)}
    .face{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;
      opacity:0;scale:calc(var(--crop) + .09);transform-origin:var(--at);transition:opacity .34s,scale .74s cubic-bezier(.22,.7,.25,1)}
    .face[data-lit]{opacity:1;scale:var(--crop)}
    .study::after{content:"";position:absolute;inset:55% 0 0;pointer-events:none;
      background:linear-gradient(transparent,var(--paper));opacity:.97}
    .folio{position:absolute;bottom:5.2%;right:7%;width:82%;display:flex;align-items:center;gap:.7em;justify-content:flex-end;
      z-index:1;font:500 min(1.65cqw,3.8cqh)/1.22 'DM Sans',Arial,sans-serif;letter-spacing:-.03em}
    .folio span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
    .folio svg{color:var(--accent);height:1.25em;width:1.25em;flex:none;transition:rotate .45s}
    .record{position:absolute;z-index:2;left:4.2%;top:20%;bottom:8%;width:39%;display:flex;flex-direction:column;
      justify-content:safe center;gap:3.3cqh;overflow:auto;opacity:0;translate:-2cqw 0;
      font:400 min(2.25cqw,4.8cqh)/1.15 'DM Sans',Arial,sans-serif;letter-spacing:-.03em;
      transition:opacity .3s,translate .44s}
    .record h2{color:var(--accent);font:500 min(6.7cqw,10cqh)/.93 var(--font);letter-spacing:-.048em;margin:0;text-wrap:balance}
    .record small{font-size:.62em;line-height:1.36;white-space:pre-line;letter-spacing:-.005em}
    .record>*{flex:none;overflow-wrap:anywhere}
    .ledger[data-open] .register{opacity:0;translate:-6cqw 0}
    .ledger[data-open] .record{opacity:1;translate:0;transition-delay:.12s}
    .ledger[data-open] .study{cursor:zoom-out;width:56%}
    .ledger[data-open] .lantern{inset:4% 5% 13%;mask-image:none}
    .ledger[data-open] .face{scale:1;object-fit:contain}
    .ledger[data-open] .study::after{display:none}
    .ledger[data-open] .folio svg{rotate:180deg}
    .ledger[data-seek] *{transition:none!important}
    @container(max-aspect-ratio:9/10){
      .nameplate{left:6.25%;top:3.4%;font-size:min(5.5cqw,3.5cqh);text-shadow:0 1px 5px #000b}
      .register{top:auto;bottom:1.8%;height:44%;width:min(98%,57cqh);left:50%;transform:translateX(-50%)}
      .study,.ledger[data-open] .study{top:0;width:100%;height:56%}
      .lantern{mask-image:linear-gradient(transparent,#000 20%,#000 84%,transparent)}
      .study::after{inset:60% 0 0}
      .folio{right:6%;bottom:5.5%;width:88%;font-size:min(4cqw,2.7cqh)}
      .ledger[data-open] .lantern{inset:17% 3% 15%}
      .record{inset:57.5% 6.25% 4%;width:auto;font-size:min(5.05cqw,3.1cqh);justify-content:flex-start;gap:2.6cqh}
      .record h2{font-size:min(11.9cqw,7.2cqh)}
      .record small{font-size:.73em}
    }
    @container(aspect-ratio > 9/10) and (max-aspect-ratio:13/10){
      .register{width:61%;top:12%;height:82%}
      .study{width:61%}
      .nameplate{font-size:3.05cqw}
      .folio{font-size:2.05cqw}
    }
  `)
  const grid=api.el('div',{class:'ledger'},root)
  const name=api.el('div',{class:'nameplate'},grid)
  const bloom=api.svg('svg',{viewBox:'-52 -52 104 104','aria-hidden':true},name)
  for(let i=0;i<12;i++){
    api.svg('path',{d:'M0 -7Q-16 -23 0 -49Q16 -23 0 -7Z',transform:'rotate('+(i*30)+')',
      stroke:'currentColor','stroke-width':2.4,fill:'none'},bloom)
  }
  api.el('span',{},name,brandName)
  if(brandName!==meta.brand){
    name.style.width='max-content'
    name.style.maxWidth='none'
    function fitName(){
      name.style.fontSize=''
      const w=root.clientWidth,h=root.clientHeight
      if(!w||!h)return
      const room=w*(w<=h*.9 ? .86 : .37)
      const ratio=room/Math.max(1,name.offsetWidth)
      if(ratio<1)name.style.fontSize=parseFloat(getComputedStyle(name).fontSize)*ratio*.985+'px'
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  const count=5
  const get=(k,i)=>String(p[k]?.[i]??meta.defaults[k][i]).trim()
  const index=api.el('div',{class:'register'},grid)
  const ruler=api.part('ruler-index',index,{
    paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,duration:1520,
    items:Array.from({length:count},(_,i)=>get('items',i))
  })
  const photo=api.el('button',{class:'study',type:'button','aria-expanded':'false'},grid)
  const light=api.el('span',{class:'lantern'},photo)
  const crops=[[1.66,'47% 25%'],[2.04,'53% 32%'],[1.52,'48% 58%'],[2.47,'51% 38%'],[1.62,'54% 46%']]
  const plates=crops.map(([size,origin],i)=>{
    const img=api.el('img',{class:'face',alt:'',src:p.images?.[i%p.images.length]||null,draggable:false},light)
    img.style.setProperty('--crop',size)
    img.style.setProperty('--at',origin)
    return img
  })
  const label=api.el('span',{class:'folio'},photo)
  const text=api.el('span',{},label)
  const glyph=api.svg('svg',{viewBox:'0 0 26 26','aria-hidden':true},label)
  api.svg('path',{d:'M4 22L22 4M6 4H22V20',fill:'none',stroke:'currentColor','stroke-width':2.3},glyph)
  const record=api.el('article',{class:'record'},grid)
  const title=api.el('h2',{},record),maker=api.el('div',{},record),credit=api.el('small',{},record)
  let current=-1,selected=0,expanded=false,holding=false
  function show(i){
    if(i===current)return
    current=i
    plates.forEach((plate,j)=>plate.toggleAttribute('data-lit',j===i))
    const work=get('titles',i)||get('items',i)||'Photograph '+(i+1)
    const date=get('dates',i)
    const caption=[work,date].filter(Boolean).join(', ')
    title.textContent=work
    maker.textContent=[get('makers',i),date].filter(Boolean).join(' · ')
    credit.textContent=[get('sources',i),get('credits',i)].filter(Boolean).join('\n')
    maker.hidden=!maker.textContent
    credit.hidden=!credit.textContent
    text.textContent=expanded?'Back to the register':caption
    photo.setAttribute('aria-label',expanded?'Back to the register':'See full photograph and record for '+caption)
  }
  function open(on){
    expanded=on
    grid.toggleAttribute('data-open',on)
    index.inert=on
    record.inert=!on
    photo.setAttribute('aria-expanded',String(on))
    current=-1
    show(selected)
  }
  function interrupt(){api.stop();grid.removeAttribute('data-seek')}
  api.on(photo,'click',()=>{interrupt();open(!expanded)})
  api.on(root,'keydown',e=>{if(e.key==='Escape'&&expanded){open(false);photo.focus({preventScroll:true})}})
  api.on(index,'select',e=>{
    if(!Number.isInteger(e.detail?.index))return
    interrupt()
    selected=e.detail.index
    show(selected)
  })
  // All five names remain on the rule. Pointer previews and committed records are separate.
  function preview(e){
    const box=index.getBoundingClientRect()
    const step=Math.min(box.height*.905/count,box.width*.17)
    if(!step)return
    const i=Math.round((e.clientY-box.top-box.height*.521)/step+(count-1)/2)
    show(Math.max(0,Math.min(count-1,i)))
  }
  api.on(index,'pointerdown',e=>{if(e.isPrimary&&e.button===0){interrupt();holding=true;preview(e)}})
  api.on(index,'pointermove',e=>{
    if(holding||e.pointerType==='mouse'){interrupt();preview(e)}
  })
  api.on(index,'pointerleave',()=>{if(!holding)show(selected)})
  api.on(index,'pointerup',()=>{holding=false;show(selected)})
  api.on(index,'pointercancel',()=>{holding=false;show(selected)})
  api.on(index,'keydown',interrupt)
  open(false)
  function seek(t){
    grid.toggleAttribute('data-seek',true)
    if(expanded)open(false)
    ruler.seek(t)
    const phase=Math.min(1,Math.max(0,(t-.045)/.885))
    selected=Math.round((count-1)*phase*phase*(3-2*phase))
    show(selected)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
