export const meta = {
  id:'parallel-play',kind:'layout',title:'Parallel Play',brand:'Parallel Play',role:'chooser',
  parts:['vault-contact'], tags:['photography','fashion','architecture','diptych','curved wall'],
  use:'Pair tailoring with architecture and edit two photographs together as a magazine spread.',
  interaction:'Roam the wall with a drag or the arrows. Tap a photograph to center it, keep that frame, then pick its partner. Swap the pair or select either print to replace it.',
  ratio:1.6,
  defaults:{
    brandName:'Parallel Play',
    paper:'#090909',ink:'#FFFFFF',accent:'#DEFB81',font:'Archivo, Arial, sans-serif',
    images:[
      '@fashion/0','@city/8','@fashion/3','@city/2','@fashion/1','@city/9','@fashion/4',
      '@city/3','@fashion/5','@city/0','@fashion/6','@city/6','@fashion/2','@city/4',
      '@fashion/9','@city/7','@fashion/8','@city/5','@fashion/7','@city/1'
    ],
    alts:[
      'Portrait framed by curls and foliage','A lone figure on one of many curved walkways',
      'Blue blazer and brown hat against concrete','A silver wall rising to a point',
      'Fedora and dark glasses in monochrome','A figure at the end of a vaulted passage',
      'Round mirrored sunglasses in black and white','A spiral stairwell seen from above',
      'Amber clutch against a silver blouse','Perforated panels curving around the sky',
      'A white dress crossing a yellow line','Bands of windows on a grey façade',
      'A cap in silhouette against the sunset','A row of dark columns receding into light',
      'Leather jacket and round sunglasses','Concrete balconies against a blue sky',
      'An orange blazer beneath Manhattan towers','Mirrored towers seen from below',
      'A seated couple in a black suit and white gown','A Paris street corner seen from below'
    ],
    duration:4100
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .pp{position:absolute;inset:0;isolation:isolate;--ease:cubic-bezier(.15,.83,.21,1);--size:min(6.6cqw,10cqh);--control:clamp(15px,1.35cqw,22px)}
    .wall,.spread,.scrim{position:absolute;inset:0}
    .wall{width:100%;height:100%}
    .scrim{pointer-events:none;background:radial-gradient(ellipse 66% 64% at 50% 50%,rgba(0,0,0,.62),rgba(0,0,0,.22) 50%,transparent 100%);transition:opacity .42s}
    .shade{opacity:0;background:linear-gradient(to bottom,#000c 0%,transparent 22%,transparent 74%,#000d 100%),linear-gradient(to right,#0007 0%,transparent 34%,transparent 66%,#0007 100%)}
    .close .shade{opacity:1}.close .center{opacity:0}
    .stamp{position:absolute;z-index:3;top:48.6%;left:50%;pointer-events:none;transform:translate(-50%,-50%);font-size:var(--size);font-weight:860;line-height:.79;letter-spacing:-.073em;text-align:center;transition:top .6s var(--ease),transform .6s var(--ease)}
    .stamp span{display:block;white-space:nowrap;padding-right:.075em}
    .stamp .lower{display:flex;align-items:center;justify-content:center;gap:.08em}
    .stamp svg{display:block;width:1.25em;height:.72em;fill:var(--accent)}
    .close .stamp,.paired .stamp{top:max(7.6%,27px);transform:translate(-50%,-50%) scale(.36)}
    button{display:inline-flex;align-items:center;justify-content:center;gap:.55em;color:inherit;padding:0;border:0;background:transparent;cursor:pointer;min-height:44px;font:550 var(--control)/1.15 "DM Sans",Arial,sans-serif;letter-spacing:-.04em;touch-action:manipulation}
    button:focus-visible{outline:2px solid var(--accent)}
    button[hidden]{display:none}
    button svg{width:1.5em;height:1.25em;display:block;flex-shrink:0}
    .act{position:absolute;left:50%;top:calc(48.6% + var(--size)*1.21);transform:translate(-50%,-50%);white-space:nowrap;transition:top .53s var(--ease);text-shadow:0 1px 5px #0009}
    .act svg{color:var(--accent);transition:transform .35s var(--ease)}
    .close .act{top:min(92%,100% - 25px)}
    .saved{width:2.1em;height:2.6em;display:block;object-fit:cover;transform:rotate(-5deg);box-shadow:0 2px 6px #0004}
    .act:not(.has-image) .saved{display:none}
    .spread{z-index:2;background:var(--paper);visibility:hidden;opacity:0;transition:opacity .3s ease,visibility 0s .3s}
    .paired .spread{visibility:visible;opacity:1;transition-delay:0s}
    .sheets{position:absolute;inset:14% 4.5% 15%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(3px,.41cqw,8px);align-items:stretch;max-width:130cqh;margin:auto}
    .photo{position:relative;width:100%;height:100%;min-height:0;min-width:0;overflow:hidden;transform:translateX(-4%);transition:transform .67s var(--ease)}
    .photo+ .photo{transform:translateX(4%)}
    .paired .photo{transform:none}
    .photo img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover}
    .photo span{position:absolute;left:0;bottom:0;right:0;text-align:center;padding:2.5em 0 1.1em;opacity:0;transform:translateY(.4em);transition:opacity .25s,transform .25s var(--ease);background:linear-gradient(transparent,#000b)}
    .photo:focus-visible span{opacity:1;transform:none}
    .actions{position:absolute;bottom:7.5%;left:50%;transform:translate(-50%,50%);display:flex;align-items:center;gap:3.2em;white-space:nowrap;font-size:var(--control)}
    .actions svg{color:var(--accent)}
    .pp.preview *{transition:none!important}
    @media(hover:hover){
      button:hover{color:var(--accent)}
      .act:hover svg{transform:translateX(.2em)}
      .photo:hover span{opacity:1;transform:none}
    }
    @media(hover:none){.photo span{opacity:1;transform:none;font-size:14px;padding-bottom:.8em}}
    @container(max-aspect-ratio: 1/1){
      .pp{--size:min(12.5cqw,9.3cqh);--control:clamp(15px,3.8cqw,21px)}
      .close .stamp,.paired .stamp{transform:translate(-50%,-50%) scale(.48)}
      .act{top:calc(48.6% + var(--size)*1.41)}
      .scrim.center{background:radial-gradient(ellipse 80% 47% at 50% 50%,#000a,#0004 49%,transparent)}
      .sheets{inset-inline:6%}
      .actions{gap:2.5em}
    }
    @container(max-aspect-ratio: 4/5){
      .sheets{grid-template-columns:100%;grid-template-rows:repeat(2,minmax(0,1fr));inset:14% 5%}
      .photo{transform:translateY(-5%)}.photo+.photo{transform:translateY(5%)}.paired .photo{transform:none}
    }
    @container(max-height: 390px){
      .act{top:calc(48.6% + var(--size)*1.5)}.pp{--control:14px}
      .close .stamp,.paired .stamp{transform:translate(-50%,-50%) scale(.55)}
    }
  `)
  const stage=api.el('div',{class:'pp'},root)
  const host=api.el('div',{class:'wall'},stage)
  api.el('div',{class:'scrim center'},stage)
  api.el('div',{class:'scrim shade'},stage)
  const stamp=api.el('div',{class:'stamp',role:'img','aria-label':brandName},stage)
  // Balance the two lines, reserving two capitals of space for the slashes.
  const words=brandName.toUpperCase().split(/\s+/)
  const gap=i=>Math.abs(words.slice(0,i).join(' ').length-words.slice(i).join(' ').length-2)
  let split=words.length>1?1:0
  for(let i=2;i<words.length;i++)if(gap(i)<gap(split))split=i
  if(split)api.el('span',{},stamp,words.slice(0,split).join(' '))
  const lower=api.el('span',{class:'lower'},stamp)
  const mark=api.svg('svg',{viewBox:'0 0 125 72','aria-hidden':'true'},lower)
  api.svg('path',{d:'M0 72L41 0H82L41 72ZM48 72L89 0H125L84 72Z'},mark)
  api.el('span',{},lower,words.slice(split).join(' '))
  if(brandName!==meta.brand){
    stamp.style.width='max-content'
    stamp.style.lineHeight='.87'
    const fitName=()=>{
      stamp.style.fontSize=''
      const limit=stage.clientWidth*.88
      if(limit>0&&stamp.offsetWidth>limit)stamp.style.fontSize='calc(var(--size) * '+limit/stamp.offsetWidth+')'
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  const action=api.el('button',{class:'act',type:'button'},stage)
  const saved=api.el('img',{class:'saved',alt:'',draggable:'false'},action)
  const caption=api.el('span',{},action)
  function lines(host,d){
    const vector=api.svg('svg',{viewBox:'0 0 28 22','aria-hidden':'true'},host)
    api.svg('path',{d,fill:'none',stroke:'currentColor','stroke-width':1.65},vector)
  }
  lines(action,'M1 11H26M16.5 1.5L26 11 16.5 20.5')
  const spread=api.el('div',{class:'spread',role:'group','aria-label':'Your diptych'},stage)
  const sheets=api.el('div',{class:'sheets'},spread)
  const panels=[0,1].map(side=>{
    const button=api.el('button',{type:'button',class:'photo'},sheets)
    const image=api.el('img',{alt:'',draggable:'false'},button)
    api.el('span',{},button,'Replace frame')
    api.on(button,'click',()=>{
      const current=pair[side]
      pair[side]=null
      render()
      move(current,true)
      action.focus({preventScroll:true})
    })
    return image
  })
  const controls=api.el('div',{class:'actions'},spread)
  const swap=api.el('button',{type:'button'},controls)
  lines(swap,'M1 6H25L20 1M27 16H3L8 21')
  api.el('span',{},swap,'Swap')
  const reset=api.el('button',{type:'button'},controls,'Back to wall')

  const images=(p.images||[]).filter(Boolean)
  const alts=images.map((_,i)=>p.alts?.[i]||'Photograph '+(i+1))
  // Decode the original plates for the spread before they are needed. The wall
  // draws on canvas, so expose the same sources to the host's readiness check.
  const negatives=api.el('div',{hidden:''},stage)
  images.forEach(src=>api.el('img',{src,alt:'',decoding:'async'},negatives))
  const focus={0:'50% 40%',1:'50% 28%',3:'50% 23%',4:'50% 17%',6:'50% 31%',14:'50% 30%',15:'50% 24%',16:'42% 50%'}
  const pair=[null,null]
  let active=0,close=false,busy=false
  function render(){
    const ready=pair.every(i=>i!=null)
    const held=pair.find(i=>i!=null)
    const second=held!=null
    stage.classList.toggle('paired',ready)
    stage.classList.toggle('close',close)
    host.inert=ready
    action.hidden=ready
    spread.inert=!ready
    if(ready){
      pair.forEach((id,i)=>{
        panels[i].src=images[id]
        panels[i].alt=alts[id]
        panels[i].style.objectPosition=focus[id]||'50% 50%'
      })
      return
    }
    if(second)saved.src=images[held]
    action.classList.toggle('has-image',second)
    let text
    if(!close)text=second?'Find a partner':'Make a diptych'
    else if(!second)text='Keep this frame'
    else text=active===held&&images.length>1?'Find a different frame':'See the pair'
    caption.textContent=text
    action.setAttribute('aria-label',close?text+' · '+alts[active]:text)
  }
  api.on(host,'contactchange',e=>{
    busy=false
    active=e.detail.index
    close=e.detail.open
    render()
  })
  const wall=api.part('vault-contact',host,{...p,images,alts,overview:true})
  function move(index,open){
    busy=true
    wall.root.dispatchEvent(new CustomEvent('contactselect',{detail:{index,open}}))
  }
  function restart(focus){
    pair.fill(null)
    close=false
    render()
    move(active,false)
    if(focus)action.focus({preventScroll:true})
  }
  api.on(action,'click',()=>{
    if(busy||!images.length)return
    const held=pair.find(i=>i!=null)
    if(!close){move(undefined,true);return}
    if(held===active&&images.length>1){move((active+1)%images.length,true);return}
    pair[pair.indexOf(null)]=active
    render()
    if(held==null)move((active+1)%images.length,true)
    else swap.focus({preventScroll:true})
  })
  api.on(swap,'click',()=>{pair.reverse();render()})
  api.on(reset,'click',()=>restart(true))
  api.on(stage,'keydown',e=>{
    if(e.key==='Escape'&&(close||pair.some(i=>i!=null))){
      e.preventDefault()
      restart(true)
    }
  })
  // The wall announces only settled frames. While scrubbing, keep the introduction visible.
  function prepare(){
    pair.fill(null)
    busy=false
    close=false
    render()
  }
  function seek(t){
    stage.classList.add('preview')
    prepare()
    wall.seek(t)
  }
  function play(){
    stage.classList.remove('preview')
    prepare()
    wall.play()
  }
  for(const name of ['pointerdown','keydown'])api.on(stage,name,()=>stage.classList.remove('preview'),true)
  render()
  return {seek,play}
}
